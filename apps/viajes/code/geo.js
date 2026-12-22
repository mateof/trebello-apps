function parseMaps(input) {
  const raw = String(input || '').trim();
  let dec = raw;
  try { dec = decodeURIComponent(raw.replace(/\+/g, ' ')); } catch (e) {}
  const lines = raw.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  const urlMatch = raw.match(/https?:\/\/\S+/);
  const url = urlMatch ? urlMatch[0] : null;
  const short = url && /^(https?:\/\/)(maps\.app\.goo\.gl|goo\.gl\/maps)\//.test(url) ? url : null;
  let lat, lng;
  const m = dec.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/)
    || dec.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/)
    || dec.match(/[?&](?:q|query|ll|center|destination)=(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)/)
    || dec.match(/(-?\d{1,2}\.\d{3,})\s*,\s*(-?\d{1,3}\.\d{3,})/);
  if (m) { lat = +m[1]; lng = +m[2]; }
  else {
    const d = dec.match(/(\d{1,2})°\s*(\d{1,2})['′]\s*([\d.]+)["″]?\s*([NS])[\s,]+(\d{1,3})°\s*(\d{1,2})['′]\s*([\d.]+)["″]?\s*([EWO])/i);
    if (d) {
      lat = (+d[1] + d[2] / 60 + d[3] / 3600) * (/s/i.test(d[4]) ? -1 : 1);
      lng = (+d[5] + d[6] / 60 + d[7] / 3600) * (/[wo]/i.test(d[8]) ? -1 : 1);
    }
  }
  if (lat != null && (Math.abs(lat) > 90 || Math.abs(lng) > 180)) { lat = undefined; lng = undefined; }
  let name = null, address = null;
  const p = dec.match(/\/maps\/place\/([^/@?]+)/);
  if (p) name = p[1].trim();
  const textLines = lines.filter(l => !/^https?:\/\//.test(l) && !/^-?\d{1,2}\.\d+\s*,/.test(l) && !/^\d{1,2}°/.test(l));
  if (!name && textLines.length) name = textLines[0].slice(0, 120);
  if (textLines.length > 1) address = textLines.slice(1).join(', ').slice(0, 300);
  if (lat != null) { lat = Math.round(lat * 1e6) / 1e6; lng = Math.round(lng * 1e6) / 1e6; }
  return { lat, lng, name, address, url, short };
}
const DAY = 86400000;
const MODES = { [T.vWalking]: 'walking', [T.vDriving]: 'driving', [T.vTransit]: 'transit', [T.vCycling]: 'bicycling' };
const say = (text, values) => text.replace(/\{(\w+)\}/g, (m, k) => (k in values ? values[k] : m));

function madridOffset(ms) {
  const y = new Date(ms).getUTCFullYear();
  const lastSun = m => { const t = new Date(Date.UTC(y, m + 1, 0, 1)); return t.getTime() - t.getUTCDay() * DAY; };
  return ms >= lastSun(2) && ms < lastSun(9) ? 2 : 1;
}
function dayKey(ms) { return new Date(ms + madridOffset(ms) * 3600000).toISOString().slice(0, 10); }
function coordUrl(lat, lng) { return 'https://www.google.com/maps/search/?api=1&query=' + lat + ',' + lng; }

function header(r, name) {
  const h = r.headers || {};
  if (typeof h.get === 'function') return h.get(name);
  return h[name] || h[name.toLowerCase()] || h[name.charAt(0).toUpperCase() + name.slice(1)];
}

async function resolveShort(url) {
  let cur = url;
  for (let i = 0; i < 6; i++) {
    const r = await http.request({ method: 'GET', url: cur, redirect: 'manual' });
    let loc = header(r, 'location');
    if (r.status >= 300 && r.status < 400 && loc) {
      if (!/^https?:/.test(loc)) loc = cur.match(/^https?:\/\/[^/]+/)[0] + loc;
      const consent = loc.match(/consent\.google\.[^/]+\/.*[?&]continue=([^&]+)/);
      if (consent) loc = decodeURIComponent(consent[1]);
      cur = loc;
      const p = parseMaps(cur);
      if (p.lat != null) return { ...p, url: cur };
      continue;
    }
    const finalUrl = r.url || cur;
    const p = parseMaps(finalUrl);
    if (p.lat != null) return { ...p, url: finalUrl };
    const t = r.text || '';
    const m = t.match(/center=(-?\d+\.\d+)%2C(-?\d+\.\d+)/) || t.match(/\[null,null,(-?\d+\.\d+),(-?\d+\.\d+)\]/);
    if (m) return { lat: +m[1], lng: +m[2], name: p.name, url: finalUrl };
    return { url: finalUrl, name: p.name };
  }
  return { url: cur };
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

async function fix(col, r) {
  const d = r.data;
  const patch = {};
  if (d.pegarMaps && d.pegarMaps !== d.importado) {
    let p = parseMaps(d.pegarMaps);
    if (p.lat == null && p.short) {
      try {
        const q = await resolveShort(p.short);
        p = { ...p, lat: q.lat, lng: q.lng, name: p.name || q.name };
      } catch (e) { log(T.logShortFailed, p.short, String(e)); }
    }
    patch.importado = d.pegarMaps;
    if (p.lat != null) { patch.lat = Math.round(p.lat * 1e6) / 1e6; patch.lng = Math.round(p.lng * 1e6) / 1e6; }
    if (!d.nombre && p.name) patch.nombre = p.name;
    if (!d.direccion && p.address) patch.direccion = p.address;
    patch.mapsUrl = p.url || (p.lat != null ? coordUrl(patch.lat, patch.lng) : d.mapsUrl || null);
    patch.estadoMapa = p.lat != null ? T.vLocated : T.vNoCoords;
  } else if (!d.mapsUrl) {
    if (d.lat != null && d.lng != null) patch.mapsUrl = coordUrl(d.lat, d.lng);
    else if (d.direccion || d.nombre) patch.mapsUrl = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent([d.nombre, d.direccion].filter(Boolean).join(', '));
  }
  if (d.lat != null && d.lng != null && d.estadoMapa !== T.vLocated && !('estadoMapa' in patch)) patch.estadoMapa = T.vLocated;
  if (Object.keys(patch).length) { await records.update(col, r.id, patch); return 1; }
  return 0;
}

function km(a, b) {
  const R = 6371, rad = x => x * Math.PI / 180;
  const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

async function rebuildRoutes() {
  const lugares = (await all('lugares')).filter(r => r.data.viaje && r.data.dia && r.data.lat != null && r.data.lng != null && r.data.estado !== T.vDiscarded);
  const rutas = await all('rutas');
  const byKey = new Map(rutas.filter(r => r.data.clave).map(r => [r.data.clave, r]));
  const groups = new Map();
  for (const l of lugares) {
    const k = l.data.viaje + '|' + dayKey(l.data.dia);
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(l);
  }
  const keep = new Set();
  let writes = 0;
  for (const [k, list] of groups) {
    if (list.length < 2) continue;
    list.sort((a, b) => (a.data.orden ?? 999) - (b.data.orden ?? 999) || (a.data.cuando ?? 0) - (b.data.cuando ?? 0));
    const chunks = [];
    for (let i = 0; i < list.length - 1; i += 9) chunks.push(list.slice(i, i + 10));
    for (let n = 0; n < chunks.length; n++) {
      const c = chunks[n];
      if (c.length < 2) continue;
      const clave = k + '|' + (n + 1);
      keep.add(clave);
      const prev = byKey.get(clave);
      const modo = (prev && prev.data.modo) || T.vWalking;
      const pt = r => r.data.lat + ',' + r.data.lng;
      let url = 'https://www.google.com/maps/dir/?api=1&origin=' + pt(c[0]) + '&destination=' + pt(c[c.length - 1]) + '&travelmode=' + (MODES[modo] || 'walking');
      if (c.length > 2) url += '&waypoints=' + c.slice(1, -1).map(pt).join('%7C');
      let dist = 0;
      for (let i = 1; i < c.length; i++) dist += km(c[i - 1].data, c[i].data);
      const day = dayKey(c[0].data.dia);
      const data = {
        viaje: c[0].data.viaje,
        fecha: c[0].data.dia,
        clave,
        titulo: day.split('-').reverse().join('/') + (chunks.length > 1 ? ' ' + say(T.leg, { n: n + 1 }) : '') + ': ' + c[0].data.nombre + ' → ' + c[c.length - 1].data.nombre,
        paradas: c.map((r, i) => (i + 1) + '. ' + (r.data.nombre || T.unnamed)).join('\n'),
        numParadas: c.length,
        distanciaKm: Math.round(dist * 10) / 10,
        enlaceMaps: url,
        modo
      };
      if (!prev) { await records.create('rutas', data); writes++; }
      else if (prev.data.enlaceMaps !== data.enlaceMaps || prev.data.paradas !== data.paradas || prev.data.titulo !== data.titulo) { await records.update('rutas', prev.id, data); writes++; }
    }
  }
  for (const [clave, r] of byKey) if (!keep.has(clave)) { await records.delete('rutas', r.id); writes++; }
  return writes;
}

const rec = params.record;
let fixed = 0;
if (rec && rec.op !== 'delete' && (rec.collection === 'lugares' || rec.collection === 'alojamientos')) {
  const r = await records.get(rec.collection, rec.id);
  if (r) fixed += await fix(rec.collection, r);
} else if (!rec) {
  for (const col of ['lugares', 'alojamientos']) for (const r of await all(col)) fixed += await fix(col, r);
}
const routes = (!rec || rec.collection !== 'alojamientos') ? await rebuildRoutes() : 0;
return { fixed, routes };
