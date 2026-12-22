const BATCH = 40;
const tracker = connection('seguimiento');
const STATUS = {
  NotFound: T.unknown,
  InfoReceived: T.registered,
  InTransit: T.transit,
  Expired: T.problem,
  AvailableForPickup: T.pickup,
  OutForDelivery: T.delivery,
  DeliveryFailure: T.problem,
  Delivered: T.delivered,
  Exception: T.problem,
};

const active = [];
let cursor;
do {
  const page = await records.list('envios', { where: { estado: { $ne: T.delivered } }, limit: 200, cursor });
  active.push(...page.items);
  cursor = page.cursor;
} while (cursor);
const clean = (value) => String(value || '').replace(/\s+/g, '').toUpperCase();
const parcels = active.filter((item) => clean(item.data.numero));
if (!parcels.length) return { parcels: 0 };

const fresh = parcels.filter((item) => !item.data.seguido);
for (let at = 0; at < fresh.length; at += BATCH) {
  const part = fresh.slice(at, at + BATCH);
  const answer = await tracker.call('register', { items: part.map((item) => ({ number: clean(item.data.numero) })) });
  const data = (answer.ok && answer.data && answer.data.data) || {};
  const done = new Set([...(data.accepted || []).map((item) => item.number), ...(data.rejected || []).filter((item) => item.error && item.error.code === -18019901).map((item) => item.number)]);
  for (const item of part) if (done.has(clean(item.data.numero))) await records.update('envios', item.id, { seguido: true });
}

let changed = 0;
for (let at = 0; at < parcels.length; at += BATCH) {
  const part = parcels.slice(at, at + BATCH);
  const answer = await tracker.call('info', { items: part.map((item) => ({ number: clean(item.data.numero) })) });
  if (!answer.ok) throw new Error(`17track_${answer.status}`);
  const byNumber = new Map(((answer.data && answer.data.data && answer.data.data.accepted) || []).map((item) => [item.number, item.track_info || {}]));
  for (const item of part) {
    const info = byNumber.get(clean(item.data.numero));
    if (!info) continue;
    const status = STATUS[(info.latest_status && info.latest_status.status) || 'NotFound'] || T.unknown;
    const event = info.latest_event || {};
    const when = event.time_utc || event.time_iso;
    const providers = (info.tracking && info.tracking.providers) || [];
    const carrier = providers[0] && providers[0].provider && providers[0].provider.name;
    const text = [event.description, event.location].filter(Boolean).join(' · ').slice(0, 1000);
    const changes = {};
    if (status !== item.data.estado) changes.estado = status;
    if (text && text !== item.data.ultimoEvento) changes.ultimoEvento = text;
    if (when && Date.parse(when) !== item.data.ultimaFecha) changes.ultimaFecha = Date.parse(when);
    if (carrier && carrier !== item.data.transportista) changes.transportista = String(carrier).slice(0, 120);
    if (status === T.delivered && !item.data.entregado) changes.entregado = when ? Date.parse(when) : Date.now();
    if (Object.keys(changes).length) {
      await records.update('envios', item.id, changes);
      changed += 1;
    }
  }
}

return { parcels: parcels.length, registered: fresh.length, changed };
