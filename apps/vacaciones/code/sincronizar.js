const say = (text, values) => String(text).replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? ''));
const DAY = 86400000;
const MAX_CALLS = 170;

function hex(text) {
  let out = '';
  for (const char of String(text)) out += char.charCodeAt(0).toString(16).padStart(4, '0');
  return out;
}

function hash(text) {
  let value = 5381;
  for (let i = 0; i < text.length; i += 1) value = ((value * 33) ^ text.charCodeAt(i)) >>> 0;
  return value.toString(36);
}

function isoDay(ms) {
  return new Date(ms).toISOString().slice(0, 10);
}

function utcDay(ms) {
  const date = new Date(ms);
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

async function listAll(collection, query) {
  const items = [];
  let cursor = null;
  do {
    const page = await records.list(collection, { ...query, limit: 200, cursor });
    items.push(...page.items);
    cursor = page.cursor;
  } while (cursor && items.length < 5000);
  return items;
}

async function finish(config, values) {
  const fresh = await records.get('sincros', config.id);
  await records.update('sincros', config.id, { ...values, hecho: Date.now() }, fresh.version);
}

function eventFor(entry, persona, team) {
  const d = entry.data;
  const start = utcDay(d.inicio);
  const end = utcDay(typeof d.fin === 'number' ? d.fin : d.inicio);
  const name = String(d.nombre || '').trim();
  const title = name || (d.tipo === T.vPermit && d.permiso && d.permiso !== T.vPermOther ? d.permiso : d.tipo) || T.vOther;
  const lines = [d.tipo, d.tipo === T.vPermit ? d.permiso : null, d.medio && d.medio !== T.vFullDay ? d.medio : null, d.estado === T.vPlanned ? d.estado : null, d.notas || null, say(T.syncFrom, { name: persona ? persona.data.nombre : '' })];
  return {
    summary: team && persona ? `${persona.data.nombre}: ${title}` : title,
    description: lines.filter(Boolean).join('\n'),
    start: { date: isoDay(Math.min(start, end)) },
    end: { date: isoDay(Math.max(start, end) + DAY) },
    transparency: team ? 'transparent' : 'opaque',
    status: 'confirmed',
    extendedProperties: { private: { trebello: 'vacaciones' } },
  };
}

const inputId = params.input && typeof params.input.id === 'string' ? params.input.id : null;
let config = null;
if (inputId) config = await records.get('sincros', inputId);
else {
  const page = await records.list('sincros', { where: { auto: true }, order: '-hecho', limit: 1 });
  config = page.items[0] || null;
}
if (!config) return { ok: true, skipped: true };

const calendarId = String(config.data.calendario || 'primary').trim() || 'primary';
const team = config.data.alcance === T.vSyncTeam;
const personas = await listAll('personas', {});
const byId = new Map(personas.map((item) => [item.id, item]));
const year = new Date().getUTCFullYear();
const from = Date.UTC(year - 1, 0, 1);
const to = Date.UTC(year + 1, 11, 31);
const entries = (await listAll('ausencias', {})).filter((entry) => {
  if (typeof entry.data.inicio !== 'number') return false;
  if (!team && entry.data.persona !== config.data.persona) return false;
  const end = typeof entry.data.fin === 'number' ? entry.data.fin : entry.data.inicio;
  return end >= from && entry.data.inicio <= to;
});

const previous = new Map();
for (const item of Array.isArray(config.data.eventos) ? config.data.eventos : []) {
  const [id, mark] = String(item).split(':');
  if (id) previous.set(id, mark || '');
}

const google = connection('google');
const next = new Map();
let calls = 0;
let created = 0;
let changed = 0;
let removed = 0;
let failed = 0;
let pending = 0;

try {
  for (const entry of entries) {
    const eventId = `tv${hex(entry.id)}`;
    const event = eventFor(entry, byId.get(entry.data.persona), team);
    const mark = hash(JSON.stringify(event));
    if (previous.get(eventId) === mark) {
      next.set(eventId, mark);
      continue;
    }
    if (calls >= MAX_CALLS) {
      pending += 1;
      if (previous.has(eventId)) next.set(eventId, previous.get(eventId));
      continue;
    }
    calls += 1;
    let result = await google.call('events.update', { calendarId, eventId, event });
    if (result.status === 404) {
      calls += 1;
      result = await google.call('events.create', { calendarId, event: { ...event, id: eventId } });
      if (result.ok) created += 1;
    } else if (result.ok) changed += 1;
    if (result.ok) next.set(eventId, mark);
    else {
      failed += 1;
      if (previous.has(eventId)) next.set(eventId, previous.get(eventId));
    }
  }
  for (const eventId of previous.keys()) {
    if (next.has(eventId)) continue;
    if (calls >= MAX_CALLS) {
      pending += 1;
      next.set(eventId, previous.get(eventId));
      continue;
    }
    calls += 1;
    const result = await google.call('events.delete', { calendarId, eventId });
    if (result.ok || result.status === 404 || result.status === 410) removed += 1;
    else {
      failed += 1;
      next.set(eventId, previous.get(eventId));
    }
  }
} catch (error) {
  const code = error && error.name;
  const text = code === 'connection_missing' ? T.syncNoConnection : code === 'operation_not_allowed' ? T.syncNoPermission : say(T.syncFailed, { error: String(error && error.message ? error.message : error).slice(0, 300) });
  await finish(config, { estado: T.vImportError, mensaje: text, eventos: [...next.entries()].map(([id, mark]) => `${id}:${mark}`).slice(0, 3000) });
  return { ok: false, code };
}

const parts = [say(T.syncDone, { created, changed, removed })];
if (pending) parts.push(say(T.syncPending, { n: pending }));
if (failed) parts.push(say(T.syncSomeFailed, { n: failed }));
await finish(config, { estado: failed ? T.vImportError : T.vImportDone, mensaje: parts.join(' '), eventos: [...next.entries()].map(([id, mark]) => `${id}:${mark}`).slice(0, 3000) });
return { ok: !failed, created, changed, removed, pending, failed };
