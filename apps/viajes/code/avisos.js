const DAY = 86400000;
const now = Date.now();
const ICON = { [T.vFlight]: '✈️', [T.vTrain]: '🚆', [T.vBus]: '🚌', [T.vBoat]: '⛴️', [T.vRentalCar]: '🚗', [T.vTransfer]: '🚕', [T.vOther]: '🎫' };
const say = (text, values) => text.replace(/\{(\w+)\}/g, (m, k) => (k in values ? values[k] : m));

function madridOffset(ms) {
  const y = new Date(ms).getUTCFullYear();
  const lastSun = m => { const t = new Date(Date.UTC(y, m + 1, 0, 1)); return t.getTime() - t.getUTCDay() * DAY; };
  return ms >= lastSun(2) && ms < lastSun(9) ? 2 : 1;
}
function fmt(ms, withTime) {
  const s = new Date(ms + madridOffset(ms) * 3600000).toISOString();
  const date = s.slice(8, 10) + '/' + s.slice(5, 7);
  return withTime ? date + ' ' + s.slice(11, 16) : date;
}
async function all(col) {
  const out = [];
  let cursor;
  do {
    const page = await records.list(col, { limit: 200, cursor });
    out.push(...page.items);
    cursor = page.cursor;
  } while (cursor);
  return out;
}
async function once(key, line, list) {
  if (await state.get(key)) return;
  list.push(line);
  await state.set(key, now);
}

const [viajes, transportes, alojamientos, documentos, tareas, equipaje, viajeros] = await Promise.all(
  ['viajes', 'transportes', 'alojamientos', 'documentos', 'tareas', 'equipaje', 'viajeros'].map(all)
);
const nombre = new Map(viajeros.map(v => [v.id, v.data.nombre]));
const lines = [];

for (const v of viajes) {
  const d = v.data;
  if (!d.inicio || d.estado === T.vCancelled || d.estado === T.vFinished) continue;
  const days = Math.ceil((d.inicio - now) / DAY);
  if (days === 7 || days === 1) {
    const maleta = equipaje.filter(e => e.data.viaje === v.id && !e.data.hecho).length;
    const pend = tareas.filter(t => t.data.viaje === v.id && !t.data.hecha).length;
    await once('viaje:' + v.id + ':' + days, '🧳 ' + say(days === 1 ? T.nTomorrow : T.nWeek, { trip: d.nombre, bag: maleta, tasks: pend }), lines);
  }
}

for (const t of transportes) {
  const d = t.data;
  if (!d.salida || d.salida < now || d.salida > now + 30 * 3600000) continue;
  let line = (ICON[d.tipo] || '🎫') + ' ' + say(T.nDeparts, { title: d.titulo, when: fmt(d.salida, true) });
  if (d.origen || d.destino) line += ' (' + [d.origen, d.destino].filter(Boolean).join(' → ') + ')';
  if (d.localizador) line += '. ' + say(T.locator, { code: d.localizador });
  if (d.terminal) line += '. ' + d.terminal;
  if (d.tipo === T.vFlight && !d.checkinHecho) line += '. ⚠️ ' + T.nCheckinUnmarked;
  await once('trans:' + t.id + ':' + d.salida, line + '.', lines);
}
for (const t of transportes) {
  const d = t.data;
  if (d.tipo !== T.vFlight || d.checkinHecho || !d.checkinAbre) continue;
  if (d.checkinAbre <= now && d.checkinAbre > now - DAY) await once('checkin:' + t.id + ':' + d.checkinAbre, '🛂 ' + say(T.nCheckinOpen, { title: d.titulo }), lines);
}

for (const a of alojamientos) {
  const d = a.data;
  if (d.entrada && d.entrada > now && d.entrada < now + 30 * 3600000) {
    await once('in:' + a.id + ':' + d.entrada, '🏨 ' + say(T.nCheckIn, { name: d.nombre, date: fmt(d.entrada) }) + (d.horaEntrada ? ' ' + say(T.fromHour, { time: d.horaEntrada }) : '') + (d.direccion ? '. ' + d.direccion : '') + (d.localizador ? '. ' + say(T.bookingRef, { code: d.localizador }) : '') + '.', lines);
  }
  if (d.cancelacionHasta && d.cancelacionHasta > now && d.cancelacionHasta < now + 3 * DAY) {
    await once('cancel:' + a.id + ':' + d.cancelacionHasta, '⏳ ' + say(T.nCancel, { name: d.nombre, when: fmt(d.cancelacionHasta, true) }), lines);
  }
  if (d.pago === T.vPayPending && d.entrada && d.entrada > now && d.entrada < now + 7 * DAY) {
    await once('pago:' + a.id, '💶 ' + say(T.nPayment, { name: d.nombre }), lines);
  }
}

for (const doc of documentos) {
  const d = doc.data;
  if (!d.caduca) continue;
  const quien = d.persona ? nombre.get(d.persona) : null;
  const label = quien ? say(T.docOf, { doc: d.titulo, who: quien }) : d.titulo;
  if (d.caduca > now && d.caduca < now + 30 * DAY) await once('cad30:' + doc.id, '🪪 ' + say(T.alertExpires, { doc: label, date: fmt(d.caduca) }) + '.', lines);
  for (const v of viajes) {
    const vd = v.data;
    if (!vd.inicio || vd.inicio < now || (d.viaje && d.viaje !== v.id)) continue;
    if (d.caduca < (vd.fin || vd.inicio)) await once('cadv:' + doc.id + ':' + v.id, '⚠️ ' + say(T.nExpiresBefore, { doc: label, date: fmt(d.caduca), trip: vd.nombre }), lines);
    else if ((d.tipo === T.vPassport || d.tipo === T.vVisa) && d.caduca < (vd.fin || vd.inicio) + 183 * DAY) await once('cad6:' + doc.id + ':' + v.id, 'ℹ️ ' + say(T.nSixMonths, { doc: label, trip: vd.nombre }), lines);
  }
}

for (const t of tareas) {
  const d = t.data;
  if (d.hecha || !d.fechaLimite || d.fechaLimite > now + 2 * DAY) continue;
  const quien = d.responsable ? ' (' + (nombre.get(d.responsable) || '') + ')' : '';
  await once('tarea:' + t.id + ':' + d.fechaLimite, (d.fechaLimite < now ? '🔴 ' + say(T.nOverdue, { task: d.tarea }) : '✅ ' + say(T.nDueOn, { date: fmt(d.fechaLimite), task: d.tarea })) + quien, lines);
}

if (lines.length) {
  const text = lines.slice(0, 30).join('\n');
  const title = lines.length === 1 ? T.nTitleOne : say(T.nTitleMany, { n: lines.length });
  await notify({ title, text, to: 'owner' });
  try { await notify({ title, text, to: { role: 'adulto' } }); } catch (e) { log(T.logNoAdult, String(e)); }
}
return { avisos: lines.length };
