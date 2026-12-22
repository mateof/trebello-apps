const ICON = { [T.vFlight]: '✈️', [T.vTrain]: '🚆', [T.vBus]: '🚌', [T.vBoat]: '⛴️', [T.vRentalCar]: '🚗', [T.vTransfer]: '🚕', [T.vOther]: '🎫' };
const CAT = { [T.vMonument]: '🏛️', [T.vMuseum]: '🖼️', [T.vNature]: '🌲', [T.vBeach]: '🏖️', [T.vRestaurant]: '🍽️', [T.vShopping]: '🛍️', [T.vActivity]: '🎢', [T.vViewpoint]: '🌄', [T.vPlayground]: '🛝', [T.vShow]: '🎭', [T.vOther]: '📍' };
const itCss = el('style', {}, `
  .it-day{margin:0 0 14px;padding:12px 14px}
  .it-day.today{outline:2px solid var(--t-accent)}
  .it-day h3{margin:0 0 8px;font-size:1em;text-transform:capitalize;display:flex;justify-content:space-between;gap:8px}
  .it-row{display:grid;grid-template-columns:52px 28px 1fr auto;gap:8px;align-items:start;padding:7px 0;border-top:1px solid var(--t-border)}
  .it-row:first-of-type{border-top:0}
  .it-time{font-variant-numeric:tabular-nums;color:var(--t-muted);font-size:.9em;padding-top:2px}
  .it-ico{font-size:1.15em;line-height:1.2}
  .it-main b{font-weight:600}
  .it-done .it-main{text-decoration:line-through;opacity:.55}
  .it-check{font:inherit;border:1px solid var(--t-border);background:var(--t-surface-strong);color:var(--t-fg);border-radius:999px;width:30px;height:30px;cursor:pointer}
`);

async function renderItinerario(box, viaje) {
  const where = { viaje: viaje.id };
  const [trans, alo, lug] = await Promise.all([all('transportes', { where }), all('alojamientos', { where }), all('lugares', { where })]);
  const days = new Map();
  const add = (k, item) => { if (!days.has(k)) days.set(k, []); if (item) days.get(k).push(item); };
  const { inicio, fin } = viaje.data;
  if (inicio && fin && fin >= inicio && fin - inicio < 120 * DAY) for (let t = inicio; dayKey(t) <= dayKey(fin); t += DAY) add(dayKey(t));
  for (const r of trans) if (r.data.salida) add(dayKey(r.data.salida), { t: r.data.salida, kind: 'trans', r });
  for (const r of alo) {
    if (r.data.entrada) add(dayKey(r.data.entrada), { t: r.data.entrada, kind: 'in', r });
    if (r.data.salida) add(dayKey(r.data.salida), { t: r.data.salida, kind: 'out', r });
  }
  const sinFecha = [];
  for (const r of lug) {
    if (r.data.estado === T.vDiscarded) continue;
    const when = r.data.cuando || r.data.dia;
    if (when) add(dayKey(when), { t: r.data.cuando || null, kind: 'lugar', r, o: r.data.orden ?? 999 });
    else sinFecha.push(r);
  }
  const keys = [...days.keys()].sort();
  const today = dayKey(Date.now());
  const sections = keys.map((k, i) => {
    const items = days.get(k).sort((a, b) => {
      if (a.t != null && b.t != null) return a.t - b.t;
      if (a.t != null) return -1;
      if (b.t != null) return 1;
      return (a.o ?? 0) - (b.o ?? 0);
    });
    const label = fmtDate(keyToDate(k), { weekday: 'long', day: 'numeric', month: 'long' });
    const box = el('div', { class: 't-card it-day' + (k === today ? ' today' : ''), id: 'd' + k },
      el('h3', {}, el('span', {}, label), el('span', { class: 'v-muted' }, inicio ? say(T.dayN, { n: Math.round((keyToDate(k) - keyToDate(dayKey(inicio))) / DAY) + 1 }) : '')));
    if (!items.length) box.append(el('div', { class: 'v-muted' }, T.freeDay));
    for (const it of items) box.append(row(it));
    return box;
  });
  if (sinFecha.length) {
    const box = el('div', { class: 't-card it-day' }, el('h3', {}, T.noDay, el('span', { class: 'v-muted' }, sinFecha.length)));
    for (const r of sinFecha) box.append(row({ kind: 'lugar', r, t: null }));
    sections.push(box);
  }
  if (!sections.length) sections.push(emptyState(T.itEmpty));
  box.replaceChildren(itCss, ...sections);
}

function row(it) {
  const d = it.r.data;
  let ico, main, extra = [];
  if (it.kind === 'trans') {
    ico = ICON[d.tipo] || '🎫';
    main = [el('b', {}, d.titulo), ' ', el('span', { class: 'v-muted' }, [d.origen, d.destino].filter(Boolean).join(' → '))];
    if (d.llegada) extra.push(say(T.arrives, { time: fmtTime(d.llegada) }) + (dayKey(d.llegada) !== dayKey(d.salida) ? ' (' + fmtDate(d.llegada) + ')' : ''));
    if (d.localizador) extra.push(say(T.locShort, { code: d.localizador }));
    if (d.terminal) extra.push(d.terminal);
    if (d.asientos) extra.push(say(T.seatsN, { seats: d.asientos }));
    if (d.tipo === T.vFlight && !d.checkinHecho) extra.push('⚠️ ' + T.checkinPending);
  } else if (it.kind === 'in' || it.kind === 'out') {
    ico = it.kind === 'in' ? '🏨' : '🧳';
    main = [el('b', {}, say(it.kind === 'in' ? T.checkInName : T.checkOutName, { name: d.nombre }))];
    if (it.kind === 'in' && d.horaEntrada) extra.push(say(T.fromTime, { time: d.horaEntrada }));
    if (it.kind === 'out' && d.horaSalida) extra.push(say(T.untilTime, { time: d.horaSalida }));
    if (d.direccion) extra.push(d.direccion);
    if (d.localizador) extra.push(say(T.bookingRef, { code: d.localizador }));
  } else {
    ico = CAT[d.categoria] || '📍';
    main = [el('b', {}, d.nombre || T.unnamedPlace)];
    if (d.prioridad === T.vMustSee) main.push(' ', el('span', { class: 'v-pill' }, '⭐ ' + T.vMustSee));
    if (d.horario) extra.push(d.horario);
    if (d.duracion) extra.push(d.duracion);
    if (d.reservaNecesaria) extra.push('🎟️ ' + T.bookingNeeded);
    if (d.lat == null) extra.push(T.noLocation);
  }
  const done = it.kind === 'lugar' && d.estado === T.vVisited;
  const check = it.kind === 'lugar' && tb.context.collections.lugares?.can?.update
    ? el('button', { class: 'it-check', title: done ? T.markToVisit : T.markVisited, onclick: async () => {
        try { await tb.records.update('lugares', it.r.id, { estado: done ? T.vToVisit : T.vVisited }); } catch (e) { tb.ui.toast(e.message, 'danger'); }
      } }, done ? '↺' : '✓')
    : el('span');
  return el('div', { class: 'it-row' + (done ? ' it-done' : '') },
    el('div', { class: 'it-time' }, it.t != null ? fmtTime(it.t) : ''),
    el('div', { class: 'it-ico' }, ico),
    el('div', { class: 'it-main' }, main, extra.length ? el('div', { class: 'v-muted' }, extra.join(' · ')) : null, d.notas ? el('div', { class: 'v-muted', style: 'white-space:pre-wrap' }, d.notas) : null),
    check);
}

