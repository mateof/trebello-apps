const COLORS = ['#e8590c', '#1c7ed6', '#2f9e44', '#ae3ec9', '#f08c00', '#0c8599', '#e03131', '#5f3dc4', '#66a80f', '#c2255c'];
const NS = 'http://www.w3.org/2000/svg';
const svgEl = (tag, attrs, ...kids) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs || {})) e.setAttribute(k, v); for (const c of kids) if (c != null) e.append(c instanceof Node ? c : String(c)); return e; };
const mpCss = el('style', {}, `
  .mp-wrap{display:grid;gap:14px}
  .mp-svg{width:100%;height:auto;border-radius:var(--t-radius);background:var(--t-surface-sunken);border:1px solid var(--t-border);touch-action:manipulation}
  .mp-legend{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:.88em}
  .mp-dot{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:5px;vertical-align:middle}
  .mp-list{display:grid;gap:6px}
  .mp-item{display:grid;grid-template-columns:28px 1fr;gap:8px;padding:8px 10px;border-radius:var(--t-radius);background:var(--t-surface-strong);border:1px solid var(--t-border)}
  .mp-item.hl{outline:2px solid var(--t-accent)}
  .mp-n{width:24px;height:24px;border-radius:50%;color:#fff;display:grid;place-items:center;font-size:.8em;font-weight:700}
  .mp-link{font-size:.8em;width:100%;margin-top:4px}
  .mp-form{display:grid;gap:8px;grid-template-columns:1fr 1fr}
  .mp-form textarea{grid-column:1/-1;min-height:64px;resize:vertical}
  @media (max-width:520px){.mp-form{grid-template-columns:1fr}}
`);
const mercY = lat => { const r = lat * Math.PI / 180; return Math.log(Math.tan(Math.PI / 4 + r / 2)); };
function km(a, b) {
  const R = 6371, rad = x => x * Math.PI / 180;
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
let highlight = null;
let filterDay = 'all';

async function renderMapa(box, viaje) {
  const where = { viaje: viaje.id };
  const [lug, alo] = await Promise.all([all('lugares', { where }), all('alojamientos', { where })]);
  const places = lug.filter(r => r.data.lat != null && r.data.lng != null && r.data.estado !== 'descartado');
  const hotels = alo.filter(r => r.data.lat != null && r.data.lng != null);
  const dayKeys = [...new Set(places.filter(r => r.data.dia).map(r => dayKey(r.data.dia)))].sort();
  const colorOf = k => k ? COLORS[dayKeys.indexOf(k) % COLORS.length] : '#868e96';
  const shown = places.filter(r => filterDay === 'all' || (filterDay === 'none' ? !r.data.dia : r.data.dia && dayKey(r.data.dia) === filterDay));
  const pts = [...shown.map(r => r.data), ...hotels.map(r => r.data)];

  const head = el('div', { class: 'v-muted' }, 'Croquis sin conexión: abre cada sitio en Google Maps para navegar.');
  const dayFilter = el('select', { class: 'v-input', style: 'width:auto', onchange: e => { filterDay = e.target.value; rerender(); } },
    el('option', { value: 'all', selected: filterDay === 'all' }, 'Todos los días'),
    dayKeys.map(k => el('option', { value: k, selected: filterDay === k }, keyToDate(k).toLocaleDateString(LOC, { weekday: 'short', day: 'numeric', month: 'short' }))),
    places.some(r => !r.data.dia) ? el('option', { value: 'none', selected: filterDay === 'none' }, 'Sin día') : null);

  const W = 800, H = 520, PAD = 40;
  const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, class: 'mp-svg', role: 'img', 'aria-label': 'Croquis de los sitios del viaje' });
  if (pts.length) {
    let minX = Math.min(...pts.map(p => p.lng)), maxX = Math.max(...pts.map(p => p.lng));
    let minY = Math.min(...pts.map(p => mercY(p.lat))), maxY = Math.max(...pts.map(p => mercY(p.lat)));
    const minSpan = 0.004;
    if (maxX - minX < minSpan) { const c = (maxX + minX) / 2; minX = c - minSpan / 2; maxX = c + minSpan / 2; }
    const ySpan = (maxX - minX) * Math.PI / 180 * (H / W);
    if (maxY - minY < ySpan * 0.2) { const c = (maxY + minY) / 2; minY = c - ySpan * 0.1; maxY = c + ySpan * 0.1; }
    const sx = (W - 2 * PAD) / ((maxX - minX) * Math.PI / 180), sy = (H - 2 * PAD) / (maxY - minY);
    const s = Math.min(sx, sy);
    const ox = (W - s * (maxX - minX) * Math.PI / 180) / 2, oy = (H - s * (maxY - minY)) / 2;
    const P = p => [ox + s * (p.lng - minX) * Math.PI / 180, H - (oy + s * (mercY(p.lat) - minY))];
    const g = svgEl('g', { stroke: 'currentColor', 'stroke-opacity': '0.08' });
    for (let i = 1; i < 8; i++) { g.append(svgEl('line', { x1: i * W / 8, y1: 0, x2: i * W / 8, y2: H })); g.append(svgEl('line', { x1: 0, y1: i * H / 6, x2: W, y2: i * H / 6 })); }
    svg.append(g);
    const groups = new Map();
    for (const r of shown) { const k = r.data.dia ? dayKey(r.data.dia) : ''; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(r); }
    for (const [k, list] of groups) {
      list.sort((a, b) => (a.data.orden ?? 999) - (b.data.orden ?? 999) || (a.data.cuando ?? 0) - (b.data.cuando ?? 0));
      if (k && list.length > 1) svg.append(svgEl('polyline', { points: list.map(r => P(r.data).join(',')).join(' '), fill: 'none', stroke: colorOf(k), 'stroke-width': 3, 'stroke-dasharray': '7 5', 'stroke-linecap': 'round', opacity: 0.85 }));
    }
    for (const r of hotels) {
      const [x, y] = P(r.data);
      svg.append(svgEl('g', { transform: `translate(${x},${y})` },
        svgEl('rect', { x: -13, y: -13, width: 26, height: 26, rx: 6, fill: 'var(--t-surface-strong)', stroke: 'var(--t-fg)', 'stroke-width': 1.5 }),
        svgEl('text', { 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-size': 15 }, '🏨'),
        svgEl('text', { y: 26, 'text-anchor': 'middle', 'font-size': 12, fill: 'var(--t-fg)', 'paint-order': 'stroke', stroke: 'var(--t-surface-sunken)', 'stroke-width': 4 }, r.data.nombre || '')));
    }
    for (const [k, list] of groups) list.forEach((r, i) => {
      const [x, y] = P(r.data);
      const hl = highlight === r.id;
      const node = svgEl('g', { transform: `translate(${x},${y})`, style: 'cursor:pointer' },
        svgEl('circle', { r: hl ? 15 : 12, fill: colorOf(k), stroke: '#fff', 'stroke-width': 2.5, opacity: r.data.estado === 'visitado' ? 0.5 : 1 }),
        svgEl('text', { 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-size': 12, 'font-weight': 700, fill: '#fff' }, k ? String(i + 1) : '·'),
        svgEl('text', { y: -19, 'text-anchor': 'middle', 'font-size': hl ? 14 : 12, 'font-weight': hl ? 700 : 500, fill: 'var(--t-fg)', 'paint-order': 'stroke', stroke: 'var(--t-surface-sunken)', 'stroke-width': 4 }, (r.data.nombre || '').slice(0, 28)));
      node.addEventListener('click', () => { highlight = r.id; rerender().then(() => box.querySelector('[data-id="' + r.id + '"]')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })); });
      svg.append(node);
    });
  } else {
    svg.append(svgEl('text', { x: W / 2, y: H / 2, 'text-anchor': 'middle', fill: 'var(--t-muted)', 'font-size': 16 }, 'Aún no hay sitios con ubicación. Pega uno de Google Maps aquí abajo.'));
  }

  const legend = el('div', { class: 'mp-legend' }, dayKeys.map(k => {
    const list = places.filter(r => r.data.dia && dayKey(r.data.dia) === k).sort((a, b) => (a.data.orden ?? 999) - (b.data.orden ?? 999) || (a.data.cuando ?? 0) - (b.data.cuando ?? 0));
    let d = 0;
    for (let i = 1; i < list.length; i++) d += km(list[i - 1].data, list[i].data);
    return el('span', {}, el('span', { class: 'mp-dot', style: 'background:' + colorOf(k) }), keyToDate(k).toLocaleDateString(LOC, { weekday: 'short', day: 'numeric' }), el('span', { class: 'v-muted' }, ' · ' + list.length + ' sitios' + (d ? ' · ' + d.toFixed(1).replace('.', ',') + ' km en línea recta' : '')));
  }));

  const listBox = el('div', { class: 'mp-list' });
  const ordered = [...shown].sort((a, b) => (a.data.dia || 9e15) - (b.data.dia || 9e15) || (a.data.orden ?? 999) - (b.data.orden ?? 999) || (a.data.cuando ?? 0) - (b.data.cuando ?? 0));
  const counter = new Map();
  for (const r of ordered) {
    const k = r.data.dia ? dayKey(r.data.dia) : '';
    counter.set(k, (counter.get(k) || 0) + 1);
    const link = r.data.mapsUrl || `https://www.google.com/maps/search/?api=1&query=${r.data.lat},${r.data.lng}`;
    listBox.append(el('div', { class: 'mp-item' + (highlight === r.id ? ' hl' : ''), 'data-id': r.id },
      el('div', { class: 'mp-n', style: 'background:' + colorOf(k) }, k ? counter.get(k) : '·'),
      el('div', {}, el('b', {}, r.data.nombre || 'Sin nombre'),
        el('div', { class: 'v-muted' }, [k && keyToDate(k).toLocaleDateString(LOC, { weekday: 'short', day: 'numeric', month: 'short' }), r.data.cuando && fmtTime(r.data.cuando), r.data.direccion].filter(Boolean).join(' · ')),
        el('input', { class: 'v-input mp-link', readOnly: true, value: link, title: 'Toca para seleccionar y copia el enlace', onfocus: e => e.target.select() }))));
  }
  const missing = lug.filter(r => r.data.lat == null && r.data.estado !== 'descartado');
  if (missing.length) listBox.append(el('div', { class: 'v-muted' }, 'Sin ubicación todavía: ' + missing.map(r => r.data.nombre || 'sin nombre').join(', ') + '. Pega su enlace de Google Maps en el campo «Pegar de Google Maps».'));

  box.replaceChildren(mpCss, el('div', { class: 'mp-wrap' }, head, addForm(viaje, dayKeys), el('div', { class: 't-row', style: 'gap:10px;align-items:center;flex-wrap:wrap' }, dayFilter, legend), svg, listBox));
}

function addForm(viaje, dayKeys) {
  if (!T.context.collections.lugares?.can?.create) return null;
  const txt = el('textarea', { class: 'v-input', placeholder: 'Pega aquí lo que copies de Google Maps: coordenadas (40.4138, -3.6921), el enlace del sitio o el texto de «Compartir» del móvil.' });
  const name = el('input', { class: 'v-input', placeholder: 'Nombre (opcional, se detecta solo)' });
  const day = el('input', { class: 'v-input', type: 'date', value: filterDay !== 'all' && filterDay !== 'none' ? filterDay : '' });
  if (viaje.data.inicio) day.min = dayKey(viaje.data.inicio);
  if (viaje.data.fin) day.max = dayKey(viaje.data.fin);
  const cat = el('select', { class: 'v-input' }, ['monumento', 'museo', 'naturaleza', 'playa', 'restaurante', 'compras', 'actividad', 'mirador', 'parque infantil', 'espectáculo', 'otro'].map(c => el('option', { value: c, selected: c === 'otro' }, c)));
  const btn = el('button', { class: 'v-btn primary', onclick: async () => {
    const raw = txt.value.trim();
    if (!raw && !name.value.trim()) { T.ui.toast('Pega algo de Google Maps o escribe un nombre', 'info'); return; }
    const p = parseMaps(raw);
    const data = { viaje: viaje.id, pegarMaps: raw || null, nombre: name.value.trim() || p.name || null, categoria: cat.value, estado: 'pendiente', prioridad: 'si da tiempo' };
    if (p.lat != null) { data.lat = p.lat; data.lng = p.lng; data.estadoMapa = 'ubicado'; }
    if (p.address) data.direccion = p.address;
    if (p.url || p.lat != null) data.mapsUrl = p.url || `https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lng}`;
    if (day.value) data.dia = keyToDate(day.value).getTime();
    btn.disabled = true;
    try {
      await T.records.create('lugares', data);
      T.ui.toast(p.lat != null ? 'Sitio añadido al mapa' : p.short ? 'Añadido. La ubicación del enlace corto llega en unos segundos' : 'Añadido sin coordenadas', 'success');
      txt.value = ''; name.value = '';
    } catch (e) { T.ui.toast(e.message, 'danger'); }
    btn.disabled = false;
  } }, 'Añadir sitio');
  return el('details', { class: 't-card', style: 'padding:12px 14px', open: true },
    el('summary', { style: 'cursor:pointer;font-weight:600;margin-bottom:8px' }, '📍 Añadir desde Google Maps'),
    el('div', { class: 'mp-form' }, txt, name, cat, day, btn));
}

