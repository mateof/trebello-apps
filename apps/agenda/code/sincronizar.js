const DAY = 86400000;
const MAX_WRITES = 420;
const from = Date.now() - DAY;
const to = Date.now() + 45 * DAY;
const seen = new Map();
const failed = new Set();
const sources = [];

function add(source, event) {
  if (!event.title || !Number.isFinite(event.start)) return;
  const end = Number.isFinite(event.end) && event.end > event.start ? event.end : event.start + (event.allDay ? DAY : 3600000);
  if (end < from || event.start > to) return;
  const key = `${source}|${event.id}|${event.start}`.slice(0, 300);
  seen.set(key, { clave: key, titulo: String(event.title).slice(0, 300), inicio: event.start, fin: end, todoElDia: Boolean(event.allDay), lugar: String(event.place || '').slice(0, 300), calendario: String(event.calendar || '').slice(0, 120), origen: source });
}

async function attempt(source, run) {
  try {
    await run();
    sources.push(source);
  } catch (error) {
    if (error && error.name === 'connection_missing') return;
    failed.add(source);
    log(source, error && (error.name || error.message));
  }
}

const dateOnly = (text) => {
  const [y, m, d] = text.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
};

await attempt(T.google, async () => {
  const google = connection('google');
  const list = await google.call('calendars', {});
  if (!list.ok) throw new Error(`google_${list.status}`);
  const calendars = (list.data.items || []).filter((item) => item.primary || item.selected).slice(0, 10);
  for (const calendar of calendars) {
    const answer = await google.call('events.list', { calendarId: calendar.id, timeMin: new Date(from).toISOString(), timeMax: new Date(to).toISOString(), maxResults: 250, orderBy: 'startTime' });
    if (!answer.ok) throw new Error(`google_${answer.status}`);
    for (const item of answer.data.items || []) {
      if (item.status === 'cancelled') continue;
      const allDay = Boolean(item.start && item.start.date);
      add(T.google, {
        id: item.id,
        title: item.summary || T.untitled,
        start: allDay ? dateOnly(item.start.date) : Date.parse(item.start && item.start.dateTime),
        end: allDay ? dateOnly(item.end.date) : Date.parse(item.end && item.end.dateTime),
        allDay,
        place: item.location,
        calendar: calendar.summaryOverride || calendar.summary,
      });
    }
  }
});

await attempt(T.outlook, async () => {
  const answer = await connection('outlook').call('calendar.view', { startDateTime: new Date(from).toISOString(), endDateTime: new Date(to).toISOString(), $top: 250 });
  if (!answer.ok) throw new Error(`outlook_${answer.status}`);
  const utc = (part) => (part && part.dateTime ? Date.parse(/[zZ]|[+-]\d\d:\d\d$/.test(part.dateTime) ? part.dateTime : `${part.dateTime}Z`) : NaN);
  for (const item of answer.data.value || []) {
    if (item.isCancelled) continue;
    add(T.outlook, { id: item.id, title: item.subject || T.untitled, start: utc(item.start), end: utc(item.end), allDay: item.isAllDay, place: item.location && item.location.displayName, calendar: 'Outlook' });
  }
});

function hrefIn(node, name) {
  if (!node || typeof node !== 'object') return null;
  if (Array.isArray(node)) {
    for (const item of node) {
      const found = hrefIn(item, name);
      if (found) return found;
    }
    return null;
  }
  if (name in node) {
    const value = node[name];
    const href = value && typeof value === 'object' ? value.href : null;
    if (typeof href === 'string') return href;
    if (Array.isArray(href) && typeof href[0] === 'string') return href[0];
  }
  for (const value of Object.values(node)) {
    const found = hrefIn(value, name);
    if (found) return found;
  }
  return null;
}

const WEEKDAYS = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];

function occurrences(event) {
  if (!event.rrule) return [event.start];
  const rule = Object.fromEntries(event.rrule.split(';').map((part) => part.split('=')));
  const step = Math.max(1, Number(rule.INTERVAL || 1));
  const count = rule.COUNT ? Number(rule.COUNT) : Infinity;
  const until = rule.UNTIL ? Date.parse(rule.UNTIL.replace(/^(\d{4})(\d\d)(\d\d)(T(\d\d)(\d\d)(\d\d)Z?)?$/, (_, y, m, d, t, hh, mm, ss) => `${y}-${m}-${d}T${hh || '23'}:${mm || '59'}:${ss || '59'}Z`)) : Infinity;
  const days = rule.BYDAY ? rule.BYDAY.split(',').map((day) => WEEKDAYS.indexOf(day.slice(-2))).filter((day) => day >= 0) : null;
  const skip = new Set(event.exdates || []);
  const out = [];
  let made = 0;
  const base = new Date(event.start);
  for (let index = 0; index < 1000 && made < count; index++) {
    const anchor = new Date(base);
    if (rule.FREQ === 'DAILY') anchor.setUTCDate(base.getUTCDate() + index * step);
    else if (rule.FREQ === 'WEEKLY') anchor.setUTCDate(base.getUTCDate() + index * 7 * step);
    else if (rule.FREQ === 'MONTHLY') anchor.setUTCMonth(base.getUTCMonth() + index * step);
    else if (rule.FREQ === 'YEARLY') anchor.setUTCFullYear(base.getUTCFullYear() + index * step);
    else return [event.start];
    const candidates = [];
    if (rule.FREQ === 'WEEKLY' && days) {
      const monday = anchor.getTime() - ((anchor.getUTCDay() + 6) % 7) * DAY;
      for (const day of days) candidates.push(monday + ((day + 6) % 7) * DAY);
      candidates.sort((a, b) => a - b);
    } else candidates.push(anchor.getTime());
    for (const at of candidates) {
      if (at < event.start || made >= count) continue;
      if (at > until || at > to) return out;
      made += 1;
      if (!skip.has(at)) out.push(at);
    }
  }
  return out;
}

const caldavTime = (ms) => new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

await attempt(T.caldav, async () => {
  const caldav = connection('caldav');
  const principal = await caldav.call('principal', {});
  if (!principal.ok) throw new Error(`caldav_${principal.status}`);
  const principalHref = hrefIn(principal.data, 'current-user-principal');
  if (!principalHref) throw new Error('caldav_no_principal');
  const home = await caldav.call('home', { href: principalHref });
  const homeHref = hrefIn(home.data, 'calendar-home-set');
  if (!homeHref) throw new Error('caldav_no_home');
  const calendars = await caldav.call('calendars', { href: homeHref });
  for (const calendar of ((calendars.data && calendars.data.items) || []).filter((item) => item.calendar && item.href).slice(0, 10)) {
    const answer = await caldav.call('events', { href: calendar.href, start: caldavTime(from - 366 * DAY), end: caldavTime(to) });
    if (!answer.ok) throw new Error(`caldav_${answer.status}`);
    for (const resource of answer.data.items || []) {
      for (const event of resource.events || []) {
        const length = event.end - event.start;
        for (const start of occurrences(event)) add(T.caldav, { id: event.uid, title: event.title || T.untitled, start, end: start + length, allDay: event.allDay, place: event.location, calendar: calendar.name || '' });
      }
    }
  }
});

let writes = 0;
let removed = 0;
for (const source of sources) {
  if (failed.has(source)) continue;
  const existing = [];
  let cursor;
  do {
    const page = await records.list('eventos', { where: { origen: source, fin: { $gte: from } }, limit: 200, cursor });
    existing.push(...page.items);
    cursor = page.cursor;
  } while (cursor);
  const byKey = new Map(existing.map((item) => [item.data.clave, item]));
  for (const [key, data] of seen) {
    if (data.origen !== source || writes >= MAX_WRITES) continue;
    const current = byKey.get(key);
    if (!current) {
      await records.create('eventos', data);
      writes += 1;
    } else if (['titulo', 'inicio', 'fin', 'todoElDia', 'lugar', 'calendario'].some((field) => current.data[field] !== data[field])) {
      await records.update('eventos', current.id, data);
      writes += 1;
    }
  }
  for (const item of existing) {
    if (writes >= MAX_WRITES) break;
    if (!seen.has(item.data.clave) && item.data.inicio <= to) {
      await records.delete('eventos', item.id);
      removed += 1;
      writes += 1;
    }
  }
}

const old = await records.list('eventos', { where: { fin: { $lt: Date.now() - 60 * DAY } }, limit: 100 });
for (const item of old.items) await records.delete('eventos', item.id);

return { sources, failed: [...failed], events: seen.size, writes, removed };
