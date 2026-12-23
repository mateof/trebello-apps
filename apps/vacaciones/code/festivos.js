const BASE = 'https://calendariosnacionales.com/es/v1/';
const say = (text, values) => String(text).replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? ''));
const SLUG = /^[a-z0-9-]{1,80}$/;

function plain(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function display(name) {
  const match = /^(.*), (A|O|As|Os|El|La|Los|Las|L'|Les|Els|Es|Sa|Ses|Lo)$/i.exec(name);
  return match ? `${match[2]}${match[2].endsWith("'") ? '' : ' '}${match[1]}` : name;
}

function variants(name) {
  return new Set([plain(name), plain(display(name))]);
}

async function getJson(url) {
  const response = await http.get(url, { headers: { accept: 'application/json' } });
  if (response.status === 404) return null;
  if (response.status !== 200) throw new Error(say(T.importHttp, { status: response.status }));
  return response.json();
}

async function finish(request, values) {
  const fresh = await records.get('importaciones', request.id);
  await records.update('importaciones', request.id, values, fresh.version);
}

const id = params.input && typeof params.input.id === 'string' ? params.input.id : null;
if (!id) throw new Error('missing_request');
const request = await records.get('importaciones', id);
const year = Number(request.data.anio);
const ccaa = String(request.data.ccaa || '');
const province = String(request.data.provincia || '');
const typed = plain(request.data.municipio);
const chosen = SLUG.test(String(request.data.slug || '')) ? String(request.data.slug) : null;
const listing = Boolean(params.input && params.input.mode === 'towns');

try {
  if (!SLUG.test(ccaa) || !SLUG.test(province) || (!listing && !typed && !chosen) || !Number.isInteger(year)) throw new Error(T.importBadRequest);
  const list = await getJson(`${BASE}${year}/regiones/${ccaa}/provincias/${province}/localidades.json`);
  if (!list || !Array.isArray(list.municipalities)) {
    await finish(request, { estado: T.vImportError, mensaje: say(T.importNoYear, { year }), sugerencias: [] });
    return { ok: false };
  }
  const towns = list.municipalities.filter((item) => item && SLUG.test(String(item.slug)));
  if (listing) {
    const names = towns.slice(0, 1000).map((item) => [String(item.slug), display(String(item.name || item.slug)).slice(0, 120), String(item.ine || '').slice(0, 10)]);
    await finish(request, { estado: T.vImportDone, mensaje: say(T.townsLoaded, { n: names.length }), municipios: names, sugerencias: [] });
    return { ok: true, towns: names.length };
  }
  const exact = chosen ? towns.filter((item) => item.slug === chosen) : towns.filter((item) => variants(item.name).has(typed));
  const found = exact.length === 1 ? exact[0] : null;
  if (!found) {
    const close = towns
      .map((item) => ({ item, names: [...variants(item.name)] }))
      .filter(({ names }) => names.some((name) => name.includes(typed) || typed.includes(name)))
      .slice(0, 10)
      .map(({ item }) => display(item.name));
    await finish(request, { estado: T.vImportError, mensaje: close.length ? T.importChoose : say(T.importNotFound, { name: request.data.municipio }), sugerencias: close });
    return { ok: false, suggestions: close.length };
  }
  const town = await getJson(`${BASE}${year}/localidades/${ccaa}/${province}/${found.slug}.json`);
  if (!town || !town.holidays) {
    await finish(request, { estado: T.vImportError, mensaje: say(T.importNoYear, { year }), sugerencias: [] });
    return { ok: false };
  }
  const ine = String(found.ine || (town.municipality && town.municipality.ine) || found.slug).slice(0, 10);
  const name = display(String(found.name));
  const first = Date.UTC(year, 0, 1);
  const last = Date.UTC(year, 11, 31);
  const known = new Set();
  let cursor = null;
  do {
    const page = await records.list('calendario', { where: { municipio: ine, fecha: { $gte: first, $lte: last } }, limit: 200, cursor });
    for (const item of page.items) known.add(item.data.fecha);
    cursor = page.cursor;
  } while (cursor);
  const seen = new Set();
  let created = 0;
  for (const holiday of town.holidays.calendar || []) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(holiday.date || ''));
    if (!match) continue;
    const day = Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
    if (day < first || day > last || known.has(day) || seen.has(day)) continue;
    seen.add(day);
    const link = typeof holiday.sourceUrl === 'string' && /^https:\/\//.test(holiday.sourceUrl) ? holiday.sourceUrl.slice(0, 500) : null;
    await records.create('calendario', {
      fecha: day,
      nombre: String(holiday.name || T.vDayHoliday).slice(0, 80),
      tipo: T.vDayHoliday,
      municipio: ine,
      municipioNombre: name.slice(0, 120),
      origen: `Calendarios Nacionales · ${String(holiday.source || '').slice(0, 150)}`.slice(0, 200),
      ...(link ? { enlace: link } : {}),
    });
    created += 1;
  }
  if (request.data.persona) {
    const persona = await records.get('personas', request.data.persona);
    await records.update('personas', persona.id, { municipio: ine, municipioNombre: name.slice(0, 120), municipioRuta: `${ccaa}/${province}/${found.slug}` }, persona.version);
  }
  const pending = town.municipality && town.municipality.localStatus && town.municipality.localStatus !== 'publicado';
  const text = created ? say(T.importAdded, { n: created, name, year }) : say(T.importNothing, { name, year });
  await finish(request, { estado: T.vImportDone, mensaje: pending ? `${text} ${T.importLocalPending}` : text, sugerencias: [], ine, nombre: name.slice(0, 120), creados: created });
  return { ok: true, created };
} catch (error) {
  const code = error && error.name;
  const known = { host_not_allowed: T.importHostPending, blocked_destination: T.importBlocked, unresolvable_host: T.importUnreachable, request_timeout: T.importUnreachable };
  await finish(request, { estado: T.vImportError, mensaje: known[code] || String(error && error.message ? error.message : error).slice(0, 900), sugerencias: [], codigo: code ? String(code).slice(0, 40) : null });
  throw error;
}
