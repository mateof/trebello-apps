const DAY = 86400000;
const WEEKDAYS = T.weekdays.split(',');
const fill = (template, values) => template.replace(/\{(\w+)\}/g, (_match, key) => String(values[key] ?? ''));
const minutesOf = (text) => {
  const match = /^(\d{1,2}):(\d{2})$/.exec(String(text || '').trim());
  return match ? Number(match[1]) * 60 + Number(match[2]) : null;
};
const two = (n) => String(n).padStart(2, '0');
const digits = (phone) => String(phone || '').replace(/[^\d]/g, '').replace(/^(00)?34(?=\d{9}$)/, '');

function lastSunday(year, month) {
  const last = new Date(Date.UTC(year, month + 1, 0));
  return Date.UTC(year, month, last.getUTCDate() - last.getUTCDay(), 1);
}

function local(ms) {
  const year = new Date(ms).getUTCFullYear();
  const offset = ms >= lastSunday(year, 2) && ms < lastSunday(year, 9) ? 2 : 1;
  const shifted = new Date(ms + offset * 3600000);
  const day = Date.UTC(shifted.getUTCFullYear(), shifted.getUTCMonth(), shifted.getUTCDate());
  return { day, weekday: (shifted.getUTCDay() + 6) % 7, minutes: shifted.getUTCHours() * 60 + shifted.getUTCMinutes(), text: `${two(shifted.getUTCDate())}/${two(shifted.getUTCMonth() + 1)} ${two(shifted.getUTCHours())}:${two(shifted.getUTCMinutes())}` };
}

async function listAll(collection, where) {
  const out = [];
  let cursor;
  do {
    const page = await records.list(collection, { where, limit: 200, cursor });
    out.push(...page.items);
    cursor = page.cursor;
  } while (cursor);
  return out;
}

async function tell(phone, email, subject, body) {
  const to = digits(phone);
  const attempts = [];
  if (to) attempts.push(() => connection('whatsapp').call('send', { message: { messaging_product: 'whatsapp', to: to.length === 9 ? `34${to}` : to, type: 'text', text: { body } } }));
  if (email) attempts.push(() => connection('outlook').call('mail.send', { message: { subject, body: { contentType: 'Text', content: body }, toRecipients: [{ emailAddress: { address: email } }] }, saveToSentItems: true }));
  for (const attempt of attempts) {
    try {
      const answer = await attempt();
      if (answer && answer.ok !== false) return true;
    } catch (error) {
      if (!error || error.name !== 'connection_missing') log('message failed', error && error.name);
    }
  }
  return false;
}

const services = new Map((await listAll('servicios', {})).map((item) => [item.id, item]));
const hours = (await listAll('horario', {})).map((item) => ({ weekday: WEEKDAYS.indexOf(item.data.dia), from: minutesOf(item.data.abre), to: minutesOf(item.data.cierra) }));
const closed = new Set((await listAll('cierres', {})).map((item) => item.data.fecha));
const shop = (params && params.app && params.app.name) || T.shopFallback;
const now = Date.now();

function refusal(request) {
  const service = services.get(request.data.servicio);
  if (!service || service.data.activo === false) return T.badService;
  const start = request.data.inicio;
  if (typeof start !== 'number' || start < now) return T.past;
  const when = local(start);
  const duration = Number(service.data.minutos) || 30;
  if (closed.has(when.day)) return T.closedDay;
  const open = hours.filter((row) => row.weekday === when.weekday && row.from !== null && row.to !== null);
  if (!open.some((row) => when.minutes >= row.from && when.minutes + duration <= row.to)) return T.outsideHours;
  return null;
}

async function clash(start, duration) {
  const near = await listAll('citas', { estado: T.confirmed, inicio: { $gte: start - DAY, $lt: start + duration * 60000 } });
  return near.some((item) => {
    const from = item.data.inicio;
    const to = item.data.fin || from + 30 * 60000;
    return start < to && from < start + duration * 60000;
  });
}

const result = { booked: 0, refused: 0, cancelled: 0, notFound: 0 };
for (const request of await listAll('solicitudes', { estado: T.newRequest })) {
  const data = request.data;
  if (data.tipo === T.cancelKind) {
    const when = typeof data.inicio === 'number' ? local(data.inicio) : null;
    const phone = digits(data.telefono);
    const candidates = when ? await listAll('citas', { estado: T.confirmed, inicio: { $gte: when.day - DAY, $lt: when.day + 2 * DAY } }) : [];
    const match = candidates.find((item) => digits(item.data.telefono) === phone && local(item.data.inicio).day === when.day);
    if (match) {
      await records.update('citas', match.id, { estado: T.cancelled });
      await records.update('solicitudes', request.id, { estado: T.accepted, cita: match.id, respuesta: T.cancelledAnswer });
      await tell(data.telefono, match.data.email, fill(T.subject, { shop }), fill(T.msgCancelled, { shop, when: local(match.data.inicio).text }));
      result.cancelled++;
    } else {
      await records.update('solicitudes', request.id, { estado: T.refused, respuesta: T.noBooking });
      result.notFound++;
    }
    continue;
  }
  let reason = refusal(request);
  const service = services.get(data.servicio);
  const duration = service ? Number(service.data.minutos) || 30 : 30;
  if (!reason && (await clash(data.inicio, duration))) reason = T.taken;
  if (reason) {
    await records.update('solicitudes', request.id, { estado: T.refused, respuesta: reason });
    await tell(data.telefono, data.email, fill(T.subject, { shop }), fill(T.msgRefused, { shop, reason }));
    result.refused++;
    continue;
  }
  const booking = await records.create('citas', {
    cliente: String(data.nombre || '').slice(0, 120) || T.noName,
    telefono: data.telefono,
    ...(data.email ? { email: data.email } : {}),
    servicio: data.servicio,
    inicio: data.inicio,
    fin: data.inicio + duration * 60000,
    estado: T.confirmed,
    origen: T.web,
    ...(data.notas ? { notas: String(data.notas).slice(0, 2000) } : {}),
  });
  await records.update('solicitudes', request.id, { estado: T.accepted, cita: booking.id, respuesta: T.bookedAnswer });
  await tell(data.telefono, data.email, fill(T.subject, { shop }), fill(T.msgBooked, { shop, when: local(data.inicio).text, service: service.data.nombre }));
  result.booked++;
}
return result;
