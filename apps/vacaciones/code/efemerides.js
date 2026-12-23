const DAY = 86400000;
const BASE = 'https://api.wikimedia.org/feed/v1/wikipedia/';
const LANG = T.historyLang === 'en' ? 'en' : 'es';
const SAINT = /^(San|Santa|Santo|Santos|Santas|Beato|Beata|Beatos|Beatas|Nuestra Señora|Nuestro Señor)\b/;
const AHEAD = 3;
const KEEP = 7;

function pad(value) {
  return String(value).padStart(2, '0');
}

function pageUrl(page) {
  const url = page && page.content_urls && page.content_urls.desktop ? page.content_urls.desktop.page : null;
  return typeof url === 'string' && /^https:\/\/[a-z]{2,3}\.wikipedia\.org\//.test(url) ? url.slice(0, 400) : null;
}

function clip(text, size) {
  const value = String(text || '').replace(/\s+/g, ' ').trim();
  return value.length > size ? `${value.slice(0, size - 1).trim()}…` : value;
}

async function feed(type, day) {
  const date = new Date(day);
  const response = await http.get(`${BASE}${LANG}/onthisday/${type}/${pad(date.getUTCMonth() + 1)}/${pad(date.getUTCDate())}`, { headers: { accept: 'application/json' } });
  if (response.status === 404) return null;
  if (response.status !== 200) throw new Error(`Wikipedia ${response.status}`);
  return response.json();
}

function saintsOf(holidays) {
  const out = [];
  for (const item of holidays || []) {
    const text = String(item.text || '');
    if (LANG === 'es') {
      if (!SAINT.test(text)) continue;
      const cut = text.indexOf(').');
      const name = cut > 0 ? text.slice(0, cut + 1) : text.split('.')[0];
      const rest = cut > 0 ? text.slice(cut + 2) : '';
      out.push({ nombre: clip(name, 160), texto: clip(rest, 420), enlace: pageUrl((item.pages || [])[0]) });
    } else {
      if (!/^christian feast day/i.test(text)) continue;
      const page = (item.pages || [])[0];
      const name = text.split('\n').slice(1).join(' ').trim() || (page && page.titles ? page.titles.normalized : '');
      if (!name) continue;
      out.push({ nombre: clip(name, 160), texto: clip(page && page.extract, 420), enlace: pageUrl(page) });
    }
    if (out.length >= 8) break;
  }
  return out;
}

const MAX_EVENTS = 15;

function eventsOf(selected, events) {
  const seen = new Set();
  const out = [];
  for (const [list, highlight] of [[selected, true], [events, false]]) {
    for (const item of list || []) {
      if (!item || !item.text || out.length >= MAX_EVENTS) continue;
      const key = `${item.year}:${String(item.text).slice(0, 60)}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ anio: Number.isInteger(item.year) ? item.year : null, texto: clip(item.text, 400), enlace: pageUrl((item.pages || [])[0]), destacado: highlight });
    }
  }
  return out.sort((a, b) => (b.anio ?? 0) - (a.anio ?? 0));
}

function shortSaint(name) {
  return clip(String(name).split(',')[0].replace(/\s*\(.*$/, ''), 120);
}

const now = new Date();
const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
const existing = await records.list('efemerides', { where: { fecha: { $gte: today - KEEP * DAY } }, limit: 50 });
const byDay = new Map(existing.items.map((item) => [item.data.fecha, item]));
let created = 0;
for (let offset = 0; offset < AHEAD; offset += 1) {
  const day = today + offset * DAY;
  const known = byDay.get(day);
  if (known && known.data.idioma === LANG && Array.isArray(known.data.eventos) && known.data.eventos.some((item) => item && 'destacado' in item)) continue;
  const [holidays, selected, events] = [await feed('holidays', day), await feed('selected', day), await feed('events', day)];
  const saints = saintsOf(holidays && holidays.holidays);
  const data = { fecha: day, santo: saints.length ? shortSaint(saints[0].nombre) : null, santos: saints, eventos: eventsOf(selected && selected.selected, events && events.events), idioma: LANG };
  if (known) await records.update('efemerides', known.id, data, known.version);
  else await records.create('efemerides', data);
  created += 1;
}
const old = await records.list('efemerides', { where: { fecha: { $lt: today - KEEP * DAY } }, limit: 50 });
for (const item of old.items) await records.delete('efemerides', item.id);
return { ok: true, updated: created, removed: old.items.length };
