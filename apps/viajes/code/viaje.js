const FORM = {
  viajes: ['nombre', 'destino', 'inicio', 'fin', 'estado', 'presupuesto', 'infoUtil', 'notas'],
  transportes: ['titulo', 'tipo', 'compania', 'numero', 'origen', 'destino', 'salida', 'llegada', 'localizador', 'terminal', 'asientos', 'pasajeros', 'equipaje', 'checkinAbre', 'checkinHecho', 'enlace', 'precio', 'notas'],
  alojamientos: ['nombre', 'tipo', 'pegarMaps', 'entrada', 'salida', 'horaEntrada', 'horaSalida', 'direccion', 'localizador', 'telefono', 'email', 'enlace', 'web', 'precio', 'pago', 'cancelacionHasta', 'regimen', 'wifi', 'notas'],
  lugares: ['nombre', 'pegarMaps', 'categoria', 'dia', 'cuando', 'orden', 'prioridad', 'estado', 'direccion', 'horario', 'duracion', 'precio', 'reservaNecesaria', 'web', 'notas'],
  rutas: ['titulo', 'modo', 'notas'],
  documentos: ['titulo', 'tipo', 'persona', 'viaje', 'caduca', 'enlace', 'notas'],
  notas: ['titulo', 'tipo', 'texto', 'fijada', 'viaje'],
  tareas: ['tarea', 'responsable', 'fechaLimite', 'hecha', 'notas'],
  contactos: ['nombre', 'tipo', 'telefono', 'email', 'direccion', 'web', 'viaje', 'notas'],
};
const FILES = { transportes: ['billete', 'Billetes'], alojamientos: ['reserva', 'Alojamientos'], lugares: ['entradas', 'Sitios'], documentos: ['archivo', 'Documentos'], notas: ['foto', 'Notas'] };
const SECTIONS = [
  ['resumen', '🏠', 'Resumen', ['viajes']],
  ['itinerario', '📅', 'Itinerario', ['transportes', 'alojamientos', 'lugares']],
  ['billetes', '🎫', 'Billetes', ['transportes']],
  ['alojamientos', '🏨', 'Alojamientos', ['alojamientos']],
  ['sitios', '📍', 'Sitios', ['lugares']],
  ['mapa', '🗺️', 'Mapa', ['lugares', 'alojamientos']],
  ['rutas', '🧭', 'Rutas', ['rutas']],
  ['maleta', '🧳', 'Maleta', ['equipaje']],
  ['documentos', '🪪', 'Documentos', ['documentos']],
  ['notas', '📝', 'Notas', ['notas']],
  ['pendientes', '✅', 'Pendientes', ['tareas']],
  ['contactos', '☎️', 'Contactos', ['contactos']],
];
const ESTADO = { 'idea': '💡', 'planificando': '🗒️', 'reservado': '✅', 'en curso': '🧭', 'terminado': '🏁', 'cancelado': '✖️' };
const NOTA = { 'idea': '💡', 'info': 'ℹ️', 'importante': '❗', 'recuerdo': '📸' };
const CONTACTO = { 'emergencias': '🚑', 'embajada o consulado': '🏛️', 'seguro de viaje': '🛡️', 'alojamiento': '🏨', 'médico': '🩺', 'guía': '🧑‍🏫', 'taxi': '🚕', 'alquiler de coche': '🚗', 'familia': '👪', 'otro': '☎️' };
const NOMBRE = { viajes: 'viaje', transportes: 'billete', alojamientos: 'alojamiento', lugares: 'sitio', rutas: 'ruta', documentos: 'documento', notas: 'nota', tareas: 'tarea', contactos: 'contacto' };
const MODOS = ['andando', 'coche', 'transporte público', 'bici'];
const hubCss = el('style', {}, `
  .h-top{display:grid;gap:10px;margin-bottom:12px}
  .h-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
  .h-bar select{flex:1 1 220px}
  .h-hero{display:flex;flex-wrap:wrap;gap:6px 12px;align-items:baseline}
  .h-edit{margin-left:auto;padding:4px 10px;font-size:.88em}
  .h-tabs{display:flex;gap:6px;overflow-x:auto;padding:2px 0 8px;scrollbar-width:thin;position:sticky;top:0;z-index:2;background:var(--t-surface-sunken, transparent)}
  .h-tab{font:inherit;white-space:nowrap;padding:6px 12px;border-radius:999px;border:1px solid var(--t-border);background:var(--t-surface-strong);color:var(--t-fg);cursor:pointer}
  .h-tab.on{background:var(--t-accent);color:#fff;border-color:transparent}
  .h-tab small{opacity:.75;margin-left:4px}
  .h-list{display:grid;gap:10px}
  .h-card{padding:12px 14px;display:grid;gap:4px}
  .h-card.dim{opacity:.6}
  .h-ttl{display:flex;gap:8px;align-items:baseline;flex-wrap:wrap}
  .h-ttl b{font-size:1.02em}
  .h-acts{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
  .h-acts .v-btn{padding:4px 10px;font-size:.88em}
  .h-link{font-size:.8em}
  .h-pre{white-space:pre-wrap}
  .h-warn{color:#e03131}
  .h-tiles{display:grid;gap:10px;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));margin-bottom:12px}
  .h-tile{padding:12px;cursor:pointer;text-align:left;font:inherit;color:var(--t-fg)}
  .h-tile .n{font-size:1.5em;font-weight:700}
  .h-form{display:grid;gap:10px;grid-template-columns:1fr 1fr}
  .h-form label{display:grid;gap:4px;font-size:.88em;color:var(--t-muted)}
  .h-form label.wide{grid-column:1/-1}
  .h-form label.chk{display:flex;align-items:center;gap:8px;color:var(--t-fg)}
  .h-form textarea{min-height:70px;resize:vertical}
  .h-quick{display:grid;gap:8px;grid-template-columns:2fr 1fr 1fr auto;margin-bottom:12px}
  .h-group{font-weight:700;margin:14px 0 6px;text-transform:capitalize}
  .h-row{display:grid;grid-template-columns:28px 1fr auto;gap:8px;align-items:center;padding:8px 10px;border-radius:var(--t-radius);background:var(--t-surface-strong);border:1px solid var(--t-border)}
  .h-row.done .h-main{text-decoration:line-through;opacity:.55}
  .h-mini{display:flex;gap:4px}
  .h-mini button{font:inherit;border:1px solid var(--t-border);background:var(--t-surface-strong);color:var(--t-fg);border-radius:8px;min-width:30px;height:30px;cursor:pointer}
  @media (max-width:560px){.h-form{grid-template-columns:1fr}.h-quick{grid-template-columns:1fr 1fr}}
`);

const sectionOf = nav => (nav?.path || '').split('/')[0] || 'resumen';
let tab = sectionOf(T.context.nav);
let focusId = T.context.nav?.focus?.id ?? null;
let shell = null;
let editing = null;
let dirty = false;
const can = (c, op) => !!T.context.collections?.[c]?.can?.[op];
const cents = v => v == null ? null : typeof v === 'object' ? (v.amount ?? null) : v;
const euros = v => cents(v) == null ? '' : (cents(v) / 100).toLocaleString(LOC, { style: 'currency', currency: 'EUR' });
const pad = n => String(n).padStart(2, '0');
const localDT = ms => { const d = new Date(ms); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()); };
const fmtDT = ms => fmtDate(ms, { weekday: 'short', day: 'numeric', month: 'short' }) + ', ' + fmtTime(ms);
const fmtD = ms => fmtDate(ms, { weekday: 'short', day: 'numeric', month: 'short' });
const fileName = v => v ? (typeof v === 'object' ? (v.name || v.filename || 'adjunto') : 'adjunto') : null;
const linkBox = (label, url) => url ? el('label', { class: 'v-muted', style: 'display:grid;gap:2px;font-size:.82em' }, label, el('input', { class: 'v-input h-link', readOnly: true, value: url, onfocus: e => e.target.select() })) : null;
const pill = (text, color) => text ? el('span', { class: 'v-pill', style: color ? 'background:' + color + ';color:#fff' : null }, text) : null;
const line = (...parts) => { const t = parts.filter(Boolean).join(' · '); return t ? el('div', { class: 'v-muted' }, t) : null; };
const toastErr = e => T.ui.toast(e.message || String(e), 'danger');

function armed(label, fn) {
  const b = el('button', { class: 'v-btn', onclick: async () => {
    if (!b.dataset.armed) { b.dataset.armed = '1'; b.textContent = '¿Seguro? Otra vez'; setTimeout(() => { delete b.dataset.armed; b.textContent = label; }, 4000); return; }
    b.disabled = true;
    try { await fn(); } catch (e) { toastErr(e); b.disabled = false; }
  } }, label);
  return b;
}

async function forTrip(col, viaje, general) {
  if (!can(col, 'read')) return [];
  const own = await all(col, { where: { viaje: viaje.id } });
  if (!general) return own;
  let gen;
  try { gen = await all(col, { where: { viaje: null } }); }
  catch (e) { gen = (await all(col)).filter(r => !r.data.viaje); }
  return [...own, ...gen];
}

function openEditor(col, rec, preset) { editing = { col, rec, preset: preset || {} }; rerender(); T.root.scrollIntoView?.({ block: 'start' }); }

function editorView(viaje, refs) {
  const { col, rec, preset } = editing;
  const S = SCHEMA[col];
  const inputs = {};
  const form = el('div', { class: 'h-form' });
  for (const f of FORM[col]) {
    const d = S[f];
    if (!d) continue;
    const v = rec ? rec.data[f] : (f in preset ? preset[f] : d.default ?? null);
    let inp;
    let wide = false;
    if (d.type === 'text') { inp = el('textarea', { class: 'v-input', value: v ?? '' }); wide = true; }
    else if (d.type === 'enum') inp = el('select', { class: 'v-input' }, d.required ? null : el('option', { value: '' }, '—'), d.values.map(x => el('option', { value: x, selected: v === x }, x)));
    else if (d.type === 'boolean') inp = el('input', { type: 'checkbox', checked: !!v });
    else if (d.type === 'datetime') inp = el('input', { class: 'v-input', type: d.format === 'date' ? 'date' : 'datetime-local', value: v == null ? '' : d.format === 'date' ? dayKey(v) : localDT(v) });
    else if (d.type === 'money') inp = el('input', { class: 'v-input', type: 'number', step: '0.01', min: '0', inputMode: 'decimal', value: cents(v) == null ? '' : cents(v) / 100 });
    else if (d.type === 'integer' || d.type === 'number') inp = el('input', { class: 'v-input', type: 'number', step: d.type === 'integer' ? '1' : 'any', value: v ?? '' });
    else if (d.type === 'relation') {
      const opts = d.to === 'viajes' ? refs.viajes.map(r => [r.id, r.data.nombre]) : refs.viajeros.map(r => [r.id, r.data.nombre]);
      const empty = d.to === 'viajes' ? 'General (todos los viajes)' : 'Nadie en concreto';
      inp = el('select', { class: 'v-input' }, el('option', { value: '' }, empty), opts.map(([id, n]) => el('option', { value: id, selected: v === id }, n)));
    }
    else inp = el('input', { class: 'v-input', type: d.format === 'url' ? 'url' : d.format === 'email' ? 'email' : d.format === 'phone' ? 'tel' : 'text', value: v ?? '' });
    inputs[f] = inp;
    const label = d.label + (d.required ? ' *' : '');
    form.append(d.type === 'boolean'
      ? el('label', { class: 'chk' + (wide ? ' wide' : '') }, inp, label)
      : el('label', { class: wide || f === 'pegarMaps' ? 'wide' : null }, label, inp));
  }
  const read = f => {
    const d = S[f], inp = inputs[f];
    if (d.type === 'boolean') return inp.checked;
    const raw = inp.value.trim();
    if (raw === '') return null;
    if (d.type === 'datetime') return d.format === 'date' ? keyToDate(raw).getTime() : new Date(raw).getTime();
    if (d.type === 'money') return Math.round(Number(raw.replace(',', '.')) * 100);
    if (d.type === 'integer') return parseInt(raw, 10);
    if (d.type === 'number') return Number(raw.replace(',', '.'));
    return raw;
  };
  const save = el('button', { class: 'v-btn primary', onclick: async () => {
    const data = {};
    for (const f of Object.keys(inputs)) {
      const v = read(f);
      if (v === null && S[f].required) { T.ui.toast('Falta «' + S[f].label + '»', 'info'); inputs[f].focus(); return; }
      if (Number.isNaN(v)) { T.ui.toast('«' + S[f].label + '» no es un número', 'info'); inputs[f].focus(); return; }
      data[f] = v;
    }
    if (!rec && col !== 'viajes' && !('viaje' in data)) data.viaje = viaje.id;
    if ((col === 'lugares' || col === 'alojamientos') && data.pegarMaps && data.pegarMaps !== (rec?.data.pegarMaps ?? null)) {
      const p = parseMaps(data.pegarMaps);
      if (p.lat != null) { data.lat = p.lat; data.lng = p.lng; data.estadoMapa = 'ubicado'; }
      if (p.address && !data.direccion) data.direccion = p.address;
      if (p.url || p.lat != null) data.mapsUrl = p.url || `https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lng}`;
      if (!data.nombre && p.name) data.nombre = p.name;
    }
    if (col === 'lugares' && !rec && !data.estado) data.estado = 'pendiente';
    save.disabled = true;
    try {
      const out = rec ? await T.records.update(col, rec.id, data) : await T.records.create(col, data);
      if (col === 'viajes' && !rec && out?.id) { focusId = out.id; T.nav.focus(out.id).catch(() => undefined); }
      T.ui.toast('Guardado', 'success');
      editing = null;
      rerender();
    } catch (e) { toastErr(e); save.disabled = false; }
  } }, rec ? 'Guardar cambios' : 'Añadir');
  const cancel = el('button', { class: 'v-btn', onclick: () => { editing = null; rerender(); } }, 'Cancelar');
  const acts = el('div', { class: 'h-acts' }, save, cancel);
  if (rec && can(col, 'delete')) acts.append(armed('🗑️ Borrar', async () => { await T.records.delete(col, rec.id); editing = null; rerender(); }));
  const fileHint = FILES[col] ? el('div', { class: 'v-muted' }, '📎 Para adjuntar el ' + S[FILES[col][0]].label.toLowerCase() + ' usa la pestaña «' + FILES[col][1] + '» de la barra de la app.') : null;
  const title = col === 'viajes' && !rec ? 'Nuevo viaje' : (rec ? 'Editar ' : 'Añadir ') + (NOMBRE[col] || col);
  return el('div', { class: 't-card h-card' }, el('h3', { style: 'margin:0 0 6px' }, title), form, fileHint, acts);
}

function recCard(col, rec, { icon, title, pills, lines, links, extra, dim }) {
  const acts = el('div', { class: 'h-acts' });
  for (const x of extra || []) if (x) acts.append(x);
  if (can(col, 'update')) acts.append(el('button', { class: 'v-btn', onclick: () => openEditor(col, rec) }, '✏️ Editar'));
  const f = FILES[col] && fileName(rec.data[FILES[col][0]]);
  return el('div', { class: 't-card h-card' + (dim ? ' dim' : '') },
    el('div', { class: 'h-ttl' }, icon ? el('span', {}, icon) : null, el('b', {}, title), ...(pills || [])),
    ...(lines || []),
    f ? el('div', { class: 'v-muted' }, '📎 ' + f + ' (se abre desde la pestaña «' + FILES[col][1] + '»)') : null,
    ...(links || []),
    acts.childElementCount ? acts : null);
}

function addBtn(col, label, preset) {
  return can(col, 'create') ? el('button', { class: 'v-btn primary', onclick: () => openEditor(col, null, preset) }, '＋ ' + label) : null;
}

function goTab(id) {
  if (id === tab && !editing) return;
  tab = id;
  editing = null;
  T.nav.set({ path: id === 'resumen' ? '' : id, push: true }).catch(() => undefined);
  rerender();
}

function markTabs() {
  if (!shell) return;
  for (const [id, b] of shell.buttons) {
    const on = id === tab && !editing;
    b.classList.toggle('on', on);
    b.setAttribute('aria-selected', String(on));
  }
  const strip = shell.tabs, b = shell.buttons.get(tab);
  if (!b) return;
  const left = b.offsetLeft - strip.offsetLeft, right = left + b.offsetWidth;
  if (left < strip.scrollLeft) strip.scrollLeft = Math.max(0, left - 12);
  else if (right > strip.scrollLeft + strip.clientWidth) strip.scrollLeft = right - strip.clientWidth + 12;
}

function header(viaje, visible) {
  const d = viaje.data;
  const now = Date.now(), today = dayKey(now);
  let status = '';
  if (d.inicio && now < d.inicio) { const n = Math.round((keyToDate(dayKey(d.inicio)) - keyToDate(today)) / DAY); status = n === 1 ? 'Mañana' : n === 0 ? 'Hoy' : 'Faltan ' + n + ' días'; }
  else if (d.inicio && d.fin && now <= d.fin + DAY) status = 'Día ' + (Math.round((keyToDate(today) - keyToDate(dayKey(d.inicio))) / DAY) + 1) + ' de ' + (Math.round((keyToDate(dayKey(d.fin)) - keyToDate(dayKey(d.inicio))) / DAY) + 1);
  const hero = el('div', { class: 'h-hero' }, el('h2', { class: 'v-title' }, d.nombre),
    el('span', { class: 'v-muted' }, [d.destino, d.inicio && fmtDate(d.inicio, { day: 'numeric', month: 'long' }) + (d.fin ? ' – ' + fmtDate(d.fin, { day: 'numeric', month: 'long', year: 'numeric' }) : '')].filter(Boolean).join(' · ')),
    d.estado ? pill((ESTADO[d.estado] || '') + ' ' + d.estado) : null, status ? pill(status) : null,
    can('viajes', 'update') ? el('button', { class: 'v-btn h-edit', onclick: () => openEditor('viajes', viaje) }, '✏️ Editar') : null);
  const buttons = new Map();
  const tabs = el('div', { class: 'h-tabs', role: 'tablist' }, SECTIONS.filter(s => visible.includes(s[0])).map(([id, ico, label]) => {
    const b = el('button', { class: 'h-tab', role: 'tab', onclick: () => goTab(id) }, ico + ' ' + label);
    buttons.set(id, b);
    return b;
  }));
  return { top: el('div', { class: 'h-top' }, hero, tabs), tabs, buttons };
}

async function renderResumen(box, viaje, refs) {
  const [trans, alo, lug, tar, eq, notas, docs] = await Promise.all([
    forTrip('transportes', viaje), forTrip('alojamientos', viaje), forTrip('lugares', viaje), forTrip('tareas', viaje),
    forTrip('equipaje', viaje), forTrip('notas', viaje, true), forTrip('documentos', viaje, true)]);
  const d = viaje.data, now = Date.now();
  const coste = [...trans, ...alo, ...lug.filter(r => r.data.estado !== 'descartado')].reduce((a, r) => a + (cents(r.data.precio) || 0), 0);
  const metidas = eq.filter(r => r.data.hecho).length;
  const abiertas = tar.filter(r => !r.data.hecha);
  const tile = (id, n, label, sub) => el('button', { class: 't-card h-tile', onclick: () => goTab(id) }, el('div', { class: 'n' }, n), el('div', {}, label), sub ? el('div', { class: 'v-muted' }, sub) : null);
  const tiles = el('div', { class: 'h-tiles' },
    can('transportes', 'read') ? tile('billetes', trans.length, 'Billetes', trans.filter(r => r.data.tipo === 'vuelo' && !r.data.checkinHecho).length ? '⚠️ check-in pendiente' : null) : null,
    can('alojamientos', 'read') ? tile('alojamientos', alo.length, 'Alojamientos', alo.filter(r => r.data.pago === 'pendiente').length ? '💳 pago pendiente' : null) : null,
    can('lugares', 'read') ? tile('sitios', lug.filter(r => r.data.estado !== 'descartado').length, 'Sitios', lug.filter(r => r.data.estado === 'visitado').length + ' visitados') : null,
    can('equipaje', 'read') ? tile('maleta', eq.length ? Math.round(metidas / eq.length * 100) + ' %' : '—', 'Maleta', metidas + ' de ' + eq.length) : null,
    can('tareas', 'read') ? tile('pendientes', abiertas.length, 'Pendientes', abiertas.filter(r => r.data.fechaLimite && r.data.fechaLimite < now).length ? '⏰ alguno vencido' : null) : null,
    el('div', { class: 't-card h-tile', style: 'cursor:default' }, el('div', { class: 'n', style: 'font-size:1.2em' }, euros(coste) || '0 €'), el('div', {}, 'Reservado'), cents(d.presupuesto) ? el('div', { class: 'v-muted' }, 'de ' + euros(d.presupuesto) + ' de presupuesto') : null));
  const alerts = [];
  for (const r of trans) {
    const x = r.data;
    if (x.salida && x.salida > now && !x.checkinHecho && x.tipo === 'vuelo' && ((x.checkinAbre && x.checkinAbre <= now) || x.salida - now < 2 * DAY)) alerts.push('✈️ Check-in pendiente: ' + x.titulo + ' (' + fmtDT(x.salida) + ')');
    else if (x.checkinAbre && x.checkinAbre > now && x.checkinAbre - now < 3 * DAY && !x.checkinHecho) alerts.push('🕑 El check-in de ' + x.titulo + ' abre ' + fmtDT(x.checkinAbre));
  }
  for (const r of alo) {
    const x = r.data;
    if (x.pago === 'pendiente') alerts.push('💳 Pago pendiente: ' + x.nombre);
    if (x.cancelacionHasta && x.cancelacionHasta > now && x.cancelacionHasta - now < 7 * DAY) alerts.push('↩️ Cancelación gratis de ' + x.nombre + ' hasta ' + fmtDT(x.cancelacionHasta));
  }
  const pname = new Map(refs.viajeros.map(p => [p.id, p.data.nombre]));
  for (const r of docs) {
    const x = r.data;
    if (!x.caduca) continue;
    const limite = (d.fin || d.inicio || now) + (x.tipo === 'pasaporte' ? 183 * DAY : 0);
    if (x.caduca < limite) alerts.push('🪪 ' + x.titulo + (x.persona ? ' (' + (pname.get(x.persona) || '') + ')' : '') + ' caduca el ' + fmtDate(x.caduca, { day: 'numeric', month: 'short', year: 'numeric' }) + (x.tipo === 'pasaporte' ? ': muchos países piden 6 meses de validez' : ''));
  }
  for (const r of abiertas) if (r.data.fechaLimite && r.data.fechaLimite < now + 2 * DAY) alerts.push('✅ ' + r.data.tarea + ' (antes del ' + fmtD(r.data.fechaLimite) + ')');
  const next = [];
  const nt = trans.filter(r => r.data.salida && r.data.salida > now).sort((a, b) => a.data.salida - b.data.salida)[0];
  if (nt) next.push((ICON[nt.data.tipo] || '🎫') + ' ' + nt.data.titulo + ': ' + fmtDT(nt.data.salida) + (nt.data.localizador ? ' · loc. ' + nt.data.localizador : ''));
  const na = alo.filter(r => r.data.entrada && r.data.entrada + DAY > now).sort((a, b) => a.data.entrada - b.data.entrada)[0];
  if (na) next.push('🏨 ' + na.data.nombre + ': entrada ' + fmtD(na.data.entrada) + (na.data.horaEntrada ? ' desde las ' + na.data.horaEntrada : ''));
  const fijadas = notas.filter(r => r.data.fijada);
  box.replaceChildren(tiles,
    alerts.length ? el('div', { class: 't-card h-card' }, el('b', {}, 'Ojo con esto'), alerts.map(a => el('div', {}, a))) : null,
    next.length ? el('div', { class: 't-card h-card', style: 'margin-top:10px' }, el('b', {}, 'Lo próximo'), next.map(a => el('div', {}, a))) : null,
    d.infoUtil ? el('div', { class: 't-card h-card', style: 'margin-top:10px' }, el('b', {}, 'Info útil del destino'), el('div', { class: 'h-pre' }, d.infoUtil)) : null,
    d.notas ? el('div', { class: 't-card h-card', style: 'margin-top:10px' }, el('b', {}, 'Notas del viaje'), el('div', { class: 'h-pre' }, d.notas)) : null,
    fijadas.length ? el('div', { class: 't-card h-card', style: 'margin-top:10px' }, el('b', {}, '📌 Notas fijadas'), fijadas.map(r => el('div', {}, el('b', {}, (NOTA[r.data.tipo] || '') + ' ' + r.data.titulo), r.data.texto ? el('div', { class: 'h-pre v-muted' }, r.data.texto.slice(0, 400)) : null))) : null,
    !d.infoUtil && can('viajes', 'update') ? el('div', { class: 'v-muted', style: 'margin-top:10px' }, 'Consejo: en «Editar viaje» puedes apuntar la info útil del destino (moneda, enchufes, n.º de emergencias…) y saldrá aquí.') : null);
}

async function renderBilletes(box, viaje) {
  const list = (await forTrip('transportes', viaje)).sort((a, b) => (a.data.salida || 9e15) - (b.data.salida || 9e15));
  const now = Date.now();
  box.replaceChildren(el('div', { class: 'h-bar', style: 'margin-bottom:10px' }, addBtn('transportes', 'Añadir billete', { tipo: 'vuelo' })),
    list.length ? el('div', { class: 'h-list' }, list.map(r => {
      const x = r.data;
      const ck = x.tipo === 'vuelo' || x.checkinAbre ? (x.checkinHecho ? pill('✅ check-in hecho') : pill('⚠️ check-in pendiente' + (x.checkinAbre && x.checkinAbre > now ? ' (abre ' + fmtDT(x.checkinAbre) + ')' : ''))) : null;
      return recCard('transportes', r, {
        icon: ICON[x.tipo] || '🎫', title: x.titulo, pills: [ck], dim: x.llegada && x.llegada < now,
        lines: [line([x.origen, x.destino].filter(Boolean).join(' → '), [x.compania, x.numero].filter(Boolean).join(' ')),
          line(x.salida && 'Sale ' + fmtDT(x.salida), x.llegada && 'llega ' + (x.salida && dayKey(x.llegada) === dayKey(x.salida) ? fmtTime(x.llegada) : fmtDT(x.llegada))),
          line(x.localizador && 'Localizador ' + x.localizador, x.terminal, x.asientos && 'Asientos ' + x.asientos),
          line(x.pasajeros, x.equipaje && '🧳 ' + x.equipaje, euros(x.precio)),
          x.notas ? el('div', { class: 'h-pre v-muted' }, x.notas) : null],
        links: [linkBox('Enlace a la reserva', x.enlace)],
        extra: [!x.checkinHecho && (x.tipo === 'vuelo' || x.checkinAbre) && can('transportes', 'update') ? el('button', { class: 'v-btn', onclick: () => T.records.update('transportes', r.id, { checkinHecho: true }).catch(toastErr) }, '✅ Check-in hecho') : null],
      });
    })) : emptyState('Aún no hay billetes en este viaje.'));
}

async function renderAlojamientos(box, viaje) {
  const list = (await forTrip('alojamientos', viaje)).sort((a, b) => (a.data.entrada || 9e15) - (b.data.entrada || 9e15));
  const now = Date.now();
  const PAGO = { 'pagado': '#2f9e44', 'pendiente': '#f08c00', 'pagar en destino': '#1c7ed6' };
  box.replaceChildren(el('div', { class: 'h-bar', style: 'margin-bottom:10px' }, addBtn('alojamientos', 'Añadir alojamiento', { tipo: 'hotel', pago: 'pagado' })),
    list.length ? el('div', { class: 'h-list' }, list.map(r => {
      const x = r.data;
      const noches = x.entrada && x.salida ? Math.round((keyToDate(dayKey(x.salida)) - keyToDate(dayKey(x.entrada))) / DAY) : null;
      return recCard('alojamientos', r, {
        icon: '🏨', title: x.nombre || 'Alojamiento', pills: [x.pago ? pill(x.pago, PAGO[x.pago]) : null, x.tipo && x.tipo !== 'hotel' ? pill(x.tipo) : null], dim: x.salida && x.salida + DAY < now,
        lines: [line(x.entrada && fmtD(x.entrada) + (x.horaEntrada ? ' desde ' + x.horaEntrada : ''), x.salida && 'hasta ' + fmtD(x.salida) + (x.horaSalida ? ' a las ' + x.horaSalida : ''), noches != null && noches + (noches === 1 ? ' noche' : ' noches')),
          line(x.direccion, x.lat == null && x.pegarMaps ? 'ubicando…' : null),
          line(x.localizador && 'Reserva ' + x.localizador, x.telefono && '📞 ' + x.telefono, x.email),
          line(x.regimen, x.wifi && '📶 ' + x.wifi, euros(x.precio)),
          x.cancelacionHasta ? el('div', { class: 'v-muted' + (x.cancelacionHasta > now && x.cancelacionHasta - now < 7 * DAY ? ' h-warn' : '') }, 'Cancelación gratis hasta ' + fmtDT(x.cancelacionHasta)) : null,
          x.notas ? el('div', { class: 'h-pre v-muted' }, x.notas) : null],
        links: [linkBox('Google Maps', x.mapsUrl), linkBox('Reserva', x.enlace), linkBox('Web', x.web)],
      });
    })) : emptyState('Aún no hay alojamientos en este viaje.'));
}

async function renderSitios(box, viaje) {
  const list = await forTrip('lugares', viaje);
  const canU = can('lugares', 'update');
  const groups = new Map();
  const descartados = [];
  for (const r of list) {
    if (r.data.estado === 'descartado') { descartados.push(r); continue; }
    const k = r.data.dia ? dayKey(r.data.dia) : '';
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(r);
  }
  const sortDay = l => l.sort((a, b) => (a.data.orden ?? 999) - (b.data.orden ?? 999) || (a.data.cuando ?? 0) - (b.data.cuando ?? 0) || (a.data.nombre || '').localeCompare(b.data.nombre || '', 'es'));
  const move = async (l, i, dir) => {
    const j = i + dir;
    if (j < 0 || j >= l.length) return;
    const arr = [...l];
    [arr[i], arr[j]] = [arr[j], arr[i]];
    try { for (let n = 0; n < arr.length; n++) if (arr[n].data.orden !== n + 1) await T.records.update('lugares', arr[n].id, { orden: n + 1 }); }
    catch (e) { toastErr(e); }
  };
  const row = (r, l, i) => {
    const x = r.data, done = x.estado === 'visitado';
    return el('div', { class: 'h-row' + (done ? ' done' : '') },
      el('div', { style: 'font-size:1.2em' }, CAT[x.categoria] || '📍'),
      el('div', { class: 'h-main' }, el('b', {}, x.nombre || 'Sitio sin nombre'), x.prioridad === 'imprescindible' ? el('span', { class: 'v-pill', style: 'margin-left:6px' }, '⭐') : null,
        line(x.cuando && fmtTime(x.cuando), x.horario, x.duracion, euros(x.precio), x.reservaNecesaria && '🎟️ reservar', x.lat == null && 'sin ubicación'),
        x.mapsUrl ? el('input', { class: 'v-input h-link', readOnly: true, value: x.mapsUrl, onfocus: e => e.target.select() }) : null),
      el('div', { class: 'h-mini' },
        canU && l ? el('button', { title: 'Subir', onclick: () => move(l, i, -1), disabled: i === 0 }, '↑') : null,
        canU && l ? el('button', { title: 'Bajar', onclick: () => move(l, i, 1), disabled: i === l.length - 1 }, '↓') : null,
        canU ? el('button', { title: done ? 'Marcar pendiente' : 'Marcar visitado', onclick: () => T.records.update('lugares', r.id, { estado: done ? 'pendiente' : 'visitado' }).catch(toastErr) }, done ? '↺' : '✓') : null,
        canU ? el('button', { title: 'Editar', onclick: () => openEditor('lugares', r) }, '✏️') : null));
  };
  const out = [];
  for (const k of [...groups.keys()].sort((a, b) => (a || 'z').localeCompare(b || 'z'))) {
    const l = sortDay(groups.get(k));
    out.push(el('div', { class: 'h-group' }, k ? keyToDate(k).toLocaleDateString(LOC, { weekday: 'long', day: 'numeric', month: 'long' }) : 'Sin día asignado'));
    out.push(el('div', { class: 'h-list', style: 'gap:6px' }, l.map((r, i) => row(r, k ? l : null, i))));
  }
  if (descartados.length) out.push(el('details', { style: 'margin-top:14px' }, el('summary', { class: 'v-muted', style: 'cursor:pointer' }, 'Descartados (' + descartados.length + ')'), el('div', { class: 'h-list', style: 'gap:6px;margin-top:6px' }, descartados.map(r => row(r)))));
  box.replaceChildren(el('div', { class: 'h-bar', style: 'margin-bottom:10px' }, addBtn('lugares', 'Añadir sitio con todos los datos', { prioridad: 'si da tiempo', categoria: 'otro' })),
    addForm(viaje, [...groups.keys()].filter(Boolean)) || '',
    out.length ? el('div', {}, out) : emptyState('Aún no hay sitios. Pega uno de Google Maps arriba.'));
}

async function renderRutas(box, viaje) {
  const list = (await forTrip('rutas', viaje)).sort((a, b) => (a.data.fecha || 0) - (b.data.fecha || 0));
  box.replaceChildren(el('div', { class: 'v-muted', style: 'margin-bottom:10px' }, 'Se crean solas con los sitios que tienen día y ubicación. Cambia el modo y el enlace se recalcula en unos segundos.'),
    list.length ? el('div', { class: 'h-list' }, list.map(r => {
      const x = r.data;
      const modo = el('select', { class: 'v-input', style: 'width:auto', disabled: !can('rutas', 'update'), onchange: e => T.records.update('rutas', r.id, { modo: e.target.value }).catch(toastErr) }, MODOS.map(m => el('option', { value: m, selected: x.modo === m }, m)));
      return recCard('rutas', r, {
        icon: '🧭', title: x.fecha ? keyToDate(dayKey(x.fecha)).toLocaleDateString(LOC, { weekday: 'long', day: 'numeric', month: 'long' }) : x.titulo,
        lines: [line(x.numParadas && x.numParadas + ' paradas', x.distanciaKm && String(x.distanciaKm).replace('.', ',') + ' km en línea recta'),
          x.paradas ? el('div', { class: 'h-pre' }, x.paradas) : null, el('div', { class: 'h-bar' }, el('span', { class: 'v-muted' }, 'Cómo:'), modo),
          x.modo === 'transporte público' ? el('div', { class: 'v-muted' }, 'Con transporte público Google Maps solo usa el origen y el destino.') : null,
          x.notas ? el('div', { class: 'h-pre v-muted' }, x.notas) : null],
        links: [linkBox('Abrir en Google Maps', x.enlaceMaps)],
      });
    })) : emptyState('Aún no hay rutas. Pon día y ubicación a los sitios y aparecerán aquí.'));
}

async function renderDocumentos(box, viaje, refs) {
  const list = (await forTrip('documentos', viaje, true)).sort((a, b) => (a.data.caduca || 9e15) - (b.data.caduca || 9e15));
  const pname = new Map(refs.viajeros.map(p => [p.id, p.data.nombre]));
  const limite = viaje.data.fin || viaje.data.inicio || Date.now();
  box.replaceChildren(el('div', { class: 'h-bar', style: 'margin-bottom:10px' }, addBtn('documentos', 'Añadir documento', { viaje: viaje.id, tipo: 'otro' }), el('span', { class: 'v-muted' }, 'Se ven los de este viaje y los generales (DNI, pasaportes…).')),
    list.length ? el('div', { class: 'h-list' }, list.map(r => {
      const x = r.data;
      const malo = x.caduca && x.caduca < limite + (x.tipo === 'pasaporte' ? 183 * DAY : 0);
      return recCard('documentos', r, {
        icon: '🪪', title: x.titulo, pills: [pill(x.tipo), x.viaje ? null : pill('general')],
        lines: [line(x.persona && '👤 ' + (pname.get(x.persona) || '')),
          x.caduca ? el('div', { class: 'v-muted' + (malo ? ' h-warn' : '') }, (malo ? '⚠️ ' : '') + 'Caduca el ' + fmtDate(x.caduca, { day: 'numeric', month: 'long', year: 'numeric' })) : null,
          x.notas ? el('div', { class: 'h-pre v-muted' }, x.notas) : null],
        links: [linkBox('Enlace', x.enlace)],
      });
    })) : emptyState('No hay documentos para este viaje.'));
}

async function renderNotas(box, viaje) {
  const list = await forTrip('notas', viaje, true);
  list.reverse().sort((a, b) => Number(!!b.data.fijada) - Number(!!a.data.fijada));
  let quick = null;
  if (can('notas', 'create')) {
    const tit = el('input', { class: 'v-input', placeholder: 'Título de la nota' });
    const tipo = el('select', { class: 'v-input' }, ['info', 'idea', 'importante', 'recuerdo'].map(t => el('option', { value: t }, (NOTA[t] || '') + ' ' + t)));
    const txt = el('textarea', { class: 'v-input', placeholder: 'Escribe aquí… (se avisa a toda la familia)', style: 'grid-column:1/-1;min-height:60px' });
    const go = el('button', { class: 'v-btn primary', onclick: async () => {
      if (!tit.value.trim()) { T.ui.toast('Ponle un título', 'info'); tit.focus(); return; }
      go.disabled = true;
      try { await T.records.create('notas', { titulo: tit.value.trim(), tipo: tipo.value, texto: txt.value.trim() || null, viaje: viaje.id, fijada: false }); tit.value = ''; txt.value = ''; }
      catch (e) { toastErr(e); }
      go.disabled = false;
    } }, 'Publicar');
    quick = el('div', { class: 'h-quick', style: 'grid-template-columns:2fr 1fr auto' }, tit, tipo, go, txt);
  }
  box.replaceChildren(quick || '', list.length ? el('div', { class: 'h-list' }, list.map(r => {
    const x = r.data;
    return recCard('notas', r, {
      icon: NOTA[x.tipo] || '📝', title: x.titulo, pills: [x.fijada ? pill('📌 fijada') : null, x.viaje ? null : pill('general')],
      lines: [x.texto ? el('div', { class: 'h-pre' }, x.texto) : null],
      extra: [can('notas', 'update') ? el('button', { class: 'v-btn', onclick: () => T.records.update('notas', r.id, { fijada: !x.fijada }).catch(toastErr) }, x.fijada ? 'Desfijar' : '📌 Fijar') : null],
    });
  })) : emptyState('Aún no hay notas.'));
}

async function renderPendientes(box, viaje, refs) {
  const list = (await forTrip('tareas', viaje)).sort((a, b) => Number(!!a.data.hecha) - Number(!!b.data.hecha) || (a.data.fechaLimite || 9e15) - (b.data.fechaLimite || 9e15));
  const pname = new Map(refs.viajeros.map(p => [p.id, p.data.nombre]));
  const now = Date.now();
  let quick = null;
  if (can('tareas', 'create')) {
    const t = el('input', { class: 'v-input', placeholder: 'Nueva tarea (renovar DNI, reservar parking…)' });
    const who = el('select', { class: 'v-input' }, el('option', { value: '' }, 'Quién'), refs.viajeros.map(p => el('option', { value: p.id }, p.data.nombre)));
    const when = el('input', { class: 'v-input', type: 'date' });
    const go = async () => {
      if (!t.value.trim()) return;
      try { await T.records.create('tareas', { tarea: t.value.trim(), responsable: who.value || null, fechaLimite: when.value ? keyToDate(when.value).getTime() : null, viaje: viaje.id, hecha: false }); t.value = ''; when.value = ''; t.focus(); }
      catch (e) { toastErr(e); }
    };
    t.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
    quick = el('div', { class: 'h-quick' }, t, who, when, el('button', { class: 'v-btn primary', onclick: go }, 'Añadir'));
  }
  box.replaceChildren(quick || '', list.length ? el('div', { class: 'h-list', style: 'gap:6px' }, list.map(r => {
    const x = r.data;
    const late = !x.hecha && x.fechaLimite && x.fechaLimite < now;
    const cb = el('input', { type: 'checkbox', checked: !!x.hecha, disabled: !can('tareas', 'update'), style: 'width:20px;height:20px;accent-color:var(--t-accent)' });
    cb.addEventListener('change', () => T.records.update('tareas', r.id, { hecha: cb.checked }).catch(e => { cb.checked = !cb.checked; toastErr(e); }));
    return el('div', { class: 'h-row' + (x.hecha ? ' done' : '') }, cb,
      el('div', { class: 'h-main' }, el('b', {}, x.tarea), el('div', { class: 'v-muted' + (late ? ' h-warn' : '') }, [x.responsable && '👤 ' + (pname.get(x.responsable) || ''), x.fechaLimite && (late ? '⏰ ' : '') + 'antes del ' + fmtD(x.fechaLimite), x.notas].filter(Boolean).join(' · '))),
      can('tareas', 'update') ? el('div', { class: 'h-mini' }, el('button', { title: 'Editar', onclick: () => openEditor('tareas', r) }, '✏️')) : el('span'));
  })) : emptyState('Nada pendiente para este viaje.'));
}

async function renderContactos(box, viaje) {
  const list = (await forTrip('contactos', viaje, true)).sort((a, b) => (a.data.tipo === 'emergencias' ? -1 : 0) - (b.data.tipo === 'emergencias' ? -1 : 0) || (a.data.nombre || '').localeCompare(b.data.nombre || '', 'es'));
  box.replaceChildren(el('div', { class: 'h-bar', style: 'margin-bottom:10px' }, addBtn('contactos', 'Añadir contacto', { viaje: viaje.id, tipo: 'otro' })),
    list.length ? el('div', { class: 'h-list' }, list.map(r => {
      const x = r.data;
      return recCard('contactos', r, {
        icon: CONTACTO[x.tipo] || '☎️', title: x.nombre, pills: [pill(x.tipo), x.viaje ? null : pill('general')],
        lines: [line(x.telefono && '📞 ' + x.telefono, x.email && '✉️ ' + x.email), line(x.direccion), x.notas ? el('div', { class: 'h-pre v-muted' }, x.notas) : null],
        links: [linkBox('Web', x.web)],
      });
    })) : emptyState('No hay contactos para este viaje.'));
}

const RENDER = { resumen: renderResumen, itinerario: renderItinerario, billetes: renderBilletes, alojamientos: renderAlojamientos, sitios: renderSitios, mapa: renderMapa, rutas: renderRutas, maleta: renderMaleta, documentos: renderDocumentos, notas: renderNotas, pendientes: renderPendientes, contactos: renderContactos };

async function draw() {
  const viajes = await all('viajes');
  const viajeros = can('viajeros', 'read') ? await all('viajeros') : [];
  const refs = { viajes: [...viajes].sort((a, b) => (a.data.inicio || 0) - (b.data.inicio || 0)), viajeros };
  const viaje = viajes.find(v => v.id === focusId) || null;
  if (!viaje) {
    shell = null;
    const box = el('div');
    if (editing) box.append(editorView(null, refs));
    else if (!viajes.length) box.append(emptyState('Todavía no hay viajes.'), can('viajes', 'create') ? el('div', { style: 'text-align:center;margin-top:12px' }, el('button', { class: 'v-btn primary', onclick: () => openEditor('viajes', null, { estado: 'planificando' }) }, '＋ Crear el primer viaje')) : null);
    else box.append(emptyState('Elige un viaje en el selector de arriba.'));
    T.root.replaceChildren(STYLE, hubCss, box);
    return;
  }
  const visible = SECTIONS.filter(s => s[3].every(c => can(c, 'read'))).map(s => s[0]);
  if (!visible.includes(tab)) tab = visible[0] || 'resumen';
  const body = el('div');
  if (editing) body.append(editorView(viaje, refs));
  else await RENDER[tab](body, viaje, refs);
  const sig = viaje.id + ':' + viaje.version + ':' + visible.join(',');
  if (!shell || shell.sig !== sig) {
    const keep = shell && shell.id === viaje.id ? shell.tabs.scrollLeft : 0;
    const h = header(viaje, visible);
    shell = { sig, id: viaje.id, ...h, content: el('div') };
    T.root.replaceChildren(STYLE, hubCss, shell.top, shell.content);
    shell.tabs.scrollLeft = keep;
  }
  shell.content.replaceChildren(body);
  markTabs();
  if (tab === 'itinerario' && !editing && draw.scrolled !== viaje.id) {
    const t = body.querySelector('#d' + dayKey(Date.now()));
    if (t) { draw.scrolled = viaje.id; t.scrollIntoView({ block: 'start' }); }
  }
}

let busy = false, again = false;
async function rerender() {
  if (busy) { again = true; return; }
  busy = true;
  try { await draw(); }
  catch (e) { T.root.replaceChildren(STYLE, hubCss, emptyState('No se pudo cargar: ' + (e.message || e))); }
  busy = false;
  if (again) { again = false; await rerender(); }
}

function typing() {
  const a = document.activeElement;
  return a && T.root.contains(a) && (a.tagName === 'TEXTAREA' || (a.tagName === 'INPUT' && !a.readOnly && a.type !== 'checkbox')) && a.value;
}
let pending;
T.on('change', () => {
  if (editing) { dirty = true; return; }
  if (typing()) { if (!dirty) { dirty = true; document.activeElement.addEventListener('blur', () => { dirty = false; rerender(); }, { once: true }); } return; }
  clearTimeout(pending);
  pending = setTimeout(() => void rerender(), 250);
});
T.on('nav', nav => {
  const nextTab = sectionOf(nav), nextFocus = nav?.focus?.id ?? null;
  if (nextTab === tab && nextFocus === focusId) return;
  if (nextFocus !== focusId) editing = null;
  tab = nextTab;
  focusId = nextFocus;
  rerender();
});
await rerender();
