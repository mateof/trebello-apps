const SCHEMA = {"viajes":{"nombre":{"type":"string","label":"Nombre","required":true},"destino":{"type":"string","label":"Destino"},"inicio":{"type":"datetime","label":"Ida","format":"date"},"fin":{"type":"datetime","label":"Vuelta","format":"date"},"estado":{"type":"enum","label":"Estado","values":["idea","planificando","reservado","en curso","terminado","cancelado"],"default":"planificando"},"portada":{"type":"file","label":"Foto de portada"},"presupuesto":{"type":"money","label":"Presupuesto"},"infoUtil":{"type":"text","label":"Info útil del destino","format":"markdown"},"notas":{"type":"text","label":"Notas","format":"markdown"}},"viajeros":{"nombre":{"type":"string","label":"Nombre","required":true},"nacimiento":{"type":"datetime","label":"Fecha de nacimiento","format":"date"},"telefono":{"type":"string","label":"Teléfono","format":"phone"},"alergias":{"type":"text","label":"Alergias e intolerancias"},"medicacion":{"type":"text","label":"Medicación"},"tallas":{"type":"string","label":"Tallas (ropa, calzado)"},"color":{"type":"string","label":"Color","format":"color"},"notas":{"type":"text","label":"Notas"}},"transportes":{"titulo":{"type":"string","label":"Título","required":true},"viaje":{"type":"relation","label":"Viaje","required":true,"to":"viajes"},"tipo":{"type":"enum","label":"Tipo","values":["vuelo","tren","autobús","barco","coche de alquiler","transfer","otro"],"default":"vuelo"},"compania":{"type":"string","label":"Compañía"},"numero":{"type":"string","label":"N.º de vuelo / tren"},"origen":{"type":"string","label":"Origen"},"destino":{"type":"string","label":"Destino"},"salida":{"type":"datetime","label":"Salida","format":"datetime"},"llegada":{"type":"datetime","label":"Llegada","format":"datetime"},"localizador":{"type":"string","label":"Localizador"},"terminal":{"type":"string","label":"Terminal / estación / puerta"},"asientos":{"type":"string","label":"Asientos"},"pasajeros":{"type":"string","label":"Pasajeros"},"equipaje":{"type":"string","label":"Equipaje incluido"},"checkinAbre":{"type":"datetime","label":"Abre el check-in online","format":"datetime"},"checkinHecho":{"type":"boolean","label":"Check-in hecho","default":false},"billete":{"type":"file","label":"Billete / tarjeta de embarque"},"enlace":{"type":"string","label":"Enlace a la reserva","format":"url"},"precio":{"type":"money","label":"Precio"},"notas":{"type":"text","label":"Notas"}},"alojamientos":{"nombre":{"type":"string","label":"Nombre"},"viaje":{"type":"relation","label":"Viaje","required":true,"to":"viajes"},"tipo":{"type":"enum","label":"Tipo","values":["hotel","apartamento","casa rural","camping","albergue","familia o amigos","otro"],"default":"hotel"},"entrada":{"type":"datetime","label":"Entrada","format":"date"},"salida":{"type":"datetime","label":"Salida","format":"date"},"horaEntrada":{"type":"string","label":"Hora de entrada"},"horaSalida":{"type":"string","label":"Hora de salida"},"pegarMaps":{"type":"text","label":"Pegar de Google Maps"},"direccion":{"type":"string","label":"Dirección"},"mapsUrl":{"type":"string","label":"Enlace a Google Maps","format":"url"},"lat":{"type":"number","label":"Latitud"},"lng":{"type":"number","label":"Longitud"},"estadoMapa":{"type":"enum","label":"Ubicación","values":["ubicado","sin coordenadas"]},"importado":{"type":"text","label":"Último pegado procesado"},"localizador":{"type":"string","label":"N.º de reserva"},"telefono":{"type":"string","label":"Teléfono","format":"phone"},"email":{"type":"string","label":"Email","format":"email"},"enlace":{"type":"string","label":"Enlace a la reserva","format":"url"},"web":{"type":"string","label":"Web","format":"url"},"reserva":{"type":"file","label":"Confirmación (PDF)"},"precio":{"type":"money","label":"Precio total"},"pago":{"type":"enum","label":"Pago","values":["pagado","pendiente","pagar en destino"],"default":"pagado"},"cancelacionHasta":{"type":"datetime","label":"Cancelación gratis hasta","format":"datetime"},"regimen":{"type":"enum","label":"Régimen","values":["solo alojamiento","desayuno","media pensión","pensión completa","todo incluido"]},"wifi":{"type":"string","label":"Wifi (red y clave)"},"notas":{"type":"text","label":"Notas"}},"lugares":{"nombre":{"type":"string","label":"Nombre"},"viaje":{"type":"relation","label":"Viaje","required":true,"to":"viajes"},"categoria":{"type":"enum","label":"Categoría","values":["monumento","museo","naturaleza","playa","restaurante","compras","actividad","mirador","parque infantil","espectáculo","otro"],"default":"otro"},"dia":{"type":"datetime","label":"Día","format":"date"},"cuando":{"type":"datetime","label":"Hora (si tiene)","format":"datetime"},"orden":{"type":"integer","label":"Orden en el día"},"prioridad":{"type":"enum","label":"Prioridad","values":["imprescindible","si da tiempo","opcional"],"default":"si da tiempo"},"estado":{"type":"enum","label":"Estado","values":["pendiente","visitado","descartado"],"default":"pendiente"},"pegarMaps":{"type":"text","label":"Pegar de Google Maps"},"direccion":{"type":"string","label":"Dirección"},"mapsUrl":{"type":"string","label":"Enlace a Google Maps","format":"url"},"lat":{"type":"number","label":"Latitud"},"lng":{"type":"number","label":"Longitud"},"estadoMapa":{"type":"enum","label":"Ubicación","values":["ubicado","sin coordenadas"]},"importado":{"type":"text","label":"Último pegado procesado"},"horario":{"type":"string","label":"Horario"},"duracion":{"type":"string","label":"Duración aprox."},"precio":{"type":"money","label":"Precio entradas"},"reservaNecesaria":{"type":"boolean","label":"Hay que reservar","default":false},"entradas":{"type":"file","label":"Entradas"},"web":{"type":"string","label":"Web","format":"url"},"foto":{"type":"file","label":"Foto"},"notas":{"type":"text","label":"Notas"}},"rutas":{"titulo":{"type":"string","label":"Ruta","required":true},"viaje":{"type":"relation","label":"Viaje","to":"viajes"},"fecha":{"type":"datetime","label":"Día","format":"date"},"modo":{"type":"enum","label":"Cómo","values":["andando","coche","transporte público","bici"],"default":"andando"},"enlaceMaps":{"type":"string","label":"Abrir en Google Maps","format":"url"},"paradas":{"type":"text","label":"Paradas"},"numParadas":{"type":"integer","label":"N.º de paradas"},"distanciaKm":{"type":"number","label":"Km en línea recta"},"clave":{"type":"string","label":"Clave"},"notas":{"type":"text","label":"Notas"}},"documentos":{"titulo":{"type":"string","label":"Título","required":true},"tipo":{"type":"enum","label":"Tipo","values":["DNI","pasaporte","visado","seguro de viaje","tarjeta sanitaria europea","carné de conducir","reserva de coche","entradas","vacunas","autorización de menores","otro"],"default":"otro"},"viaje":{"type":"relation","label":"Viaje (vacío = vale para todos)","to":"viajes"},"persona":{"type":"relation","label":"De quién","to":"viajeros"},"caduca":{"type":"datetime","label":"Caduca","format":"date"},"archivo":{"type":"file","label":"Archivo"},"enlace":{"type":"string","label":"Enlace","format":"url"},"notas":{"type":"text","label":"Notas"}},"equipaje":{"objeto":{"type":"string","label":"Objeto","required":true},"categoria":{"type":"enum","label":"Categoría","values":["documentación","ropa","calzado","aseo","botiquín","electrónica","niños","playa y piscina","comida y viaje","otros"],"default":"otros"},"persona":{"type":"relation","label":"Para quién (vacío = común)","to":"viajeros"},"cantidad":{"type":"integer","label":"Cantidad","default":1},"hecho":{"type":"boolean","label":"En la maleta","default":false},"viaje":{"type":"relation","label":"Viaje","to":"viajes"},"plantilla":{"type":"boolean","label":"Lista base (se repite en cada viaje)","default":false},"notas":{"type":"string","label":"Notas"}},"notas":{"titulo":{"type":"string","label":"Título","required":true},"viaje":{"type":"relation","label":"Viaje (vacío = general)","to":"viajes"},"texto":{"type":"text","label":"Texto","format":"markdown"},"tipo":{"type":"enum","label":"Tipo","values":["idea","info","importante","recuerdo"],"default":"info"},"fijada":{"type":"boolean","label":"Fijada","default":false},"foto":{"type":"file","label":"Foto"}},"tareas":{"tarea":{"type":"string","label":"Tarea","required":true},"viaje":{"type":"relation","label":"Viaje","to":"viajes"},"responsable":{"type":"relation","label":"Quién","to":"viajeros"},"fechaLimite":{"type":"datetime","label":"Antes del","format":"date"},"hecha":{"type":"boolean","label":"Hecha","default":false},"notas":{"type":"text","label":"Notas"}},"contactos":{"nombre":{"type":"string","label":"Nombre","required":true},"tipo":{"type":"enum","label":"Tipo","values":["emergencias","embajada o consulado","seguro de viaje","alojamiento","médico","guía","taxi","alquiler de coche","familia","otro"],"default":"otro"},"viaje":{"type":"relation","label":"Viaje (vacío = siempre)","to":"viajes"},"telefono":{"type":"string","label":"Teléfono","format":"phone"},"email":{"type":"string","label":"Email","format":"email"},"direccion":{"type":"string","label":"Dirección"},"web":{"type":"string","label":"Web","format":"url"},"notas":{"type":"text","label":"Notas"}}};
const T = trebello;
const LOC = T.context.locale === 'en' ? 'en-GB' : T.context.locale === 'gl' ? 'gl-ES' : 'es-ES';
const DAY = 86400000;
function el(tag, props, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'style') e.style.cssText = v;
    else if (k === 'class') e.className = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k in e && k !== 'list') e[k] = v;
    else e.setAttribute(k, v);
  }
  for (const c of kids.flat()) if (c != null && c !== false) e.append(c instanceof Node ? c : String(c));
  return e;
}
async function all(col, opts) {
  const out = [];
  let cursor;
  do {
    const page = await T.records.list(col, { ...(opts || {}), limit: 200, cursor });
    out.push(...page.items);
    cursor = page.cursor;
  } while (cursor && out.length < 3000);
  return out;
}
function dayKey(ms) {
  const d = new Date(ms);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function keyToDate(k) { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); }
const fmtTime = ms => new Date(ms).toLocaleTimeString(LOC, { hour: '2-digit', minute: '2-digit' });
const fmtDate = (ms, o) => new Date(ms).toLocaleDateString(LOC, o || { day: 'numeric', month: 'short' });
function emptyState(text) { return el('div', { class: 't-card', style: 'padding:24px;text-align:center' }, text); }
const STYLE = el('style', {}, `
  .v-head{display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;margin-bottom:14px}
  .v-title{font-size:1.3em;font-weight:700;margin:0}
  .v-pill{display:inline-block;padding:2px 8px;border-radius:999px;background:var(--t-accent-soft);color:var(--t-fg);font-size:.8em;margin-right:4px}
  .v-muted{color:var(--t-muted);font-size:.88em}
  .v-btn{font:inherit;padding:6px 12px;border-radius:var(--t-radius);border:1px solid var(--t-border);background:var(--t-surface-strong);color:var(--t-fg);cursor:pointer}
  .v-btn.primary{background:var(--t-accent);color:#fff;border-color:transparent}
  .v-input{font:inherit;padding:7px 10px;border-radius:var(--t-radius);border:1px solid var(--t-border);background:var(--t-surface-strong);color:var(--t-fg);width:100%;box-sizing:border-box}
`);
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
