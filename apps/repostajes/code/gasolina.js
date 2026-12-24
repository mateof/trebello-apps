const ctx = trebello.context;
const fill = (template, values) => template.replace(/\{(\w+)\}/g, (_match, key) => String(values[key] ?? ''));
const RADII = [5, 10, 25];

const style = document.createElement('style');
style.textContent = `
.gs{display:flex;flex-direction:column;gap:1rem}
.gs h2{margin:0;font-size:1.1rem}
.gs-tabs,.gs-chips{display:flex;gap:.4rem;flex-wrap:wrap}
.gs-chip{min-height:2.5rem;padding:0 .9rem;border-radius:999px;border:1px solid var(--t-border);background:transparent;color:var(--t-fg);font:inherit;cursor:pointer}
.gs-chip[aria-pressed="true"]{background:var(--t-accent-soft);border-color:var(--t-accent)}
.gs-btn{min-height:2.75rem;padding:0 .9rem;border-radius:999px;border:1px solid var(--t-accent);background:var(--t-accent);color:#fff;font:inherit;font-weight:600;cursor:pointer}
.gs-list{display:flex;flex-direction:column;gap:.5rem}
.gs-item{border:1px solid var(--t-border);border-radius:var(--t-radius);background:var(--t-surface-strong);padding:.65rem .8rem;display:flex;gap:.6rem;align-items:center;flex-wrap:wrap}
.gs-item.best{border-color:var(--t-color-green)}
.gs-main{flex:1;min-width:11rem;display:flex;flex-direction:column;gap:.15rem}
.gs-main small{color:var(--t-muted)}
.gs-price{font-size:1.2rem;font-weight:700}
.gs-link{min-height:2.25rem;padding:0 .7rem;border-radius:999px;border:1px solid var(--t-border);background:var(--t-surface-sunken);color:var(--t-fg);font:inherit;cursor:pointer}
.gs-stats{display:grid;gap:.5rem;grid-template-columns:repeat(auto-fit,minmax(8rem,1fr))}
.gs-stat{border:1px solid var(--t-border);border-radius:var(--t-radius);background:var(--t-surface-strong);padding:.6rem .75rem}
.gs-stat small{display:block;color:var(--t-muted);font-size:.75rem}
.gs-stat strong{font-size:1.15rem}
.gs-hint{margin:0;color:var(--t-muted);font-size:.85rem}
.gs select{min-height:2.75rem;padding:0 .6rem;border-radius:calc(var(--t-radius) * .7);border:1px solid var(--t-border);background:var(--t-surface-sunken);color:var(--t-fg);font:inherit}
`;
document.head.append(style);

function el(tag, attrs, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs || {})) {
    if (value === undefined || value === null || value === false) continue;
    if (key === 'class') node.className = value;
    else if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else if (key in node) node[key] = value;
    else node.setAttribute(key, value === true ? '' : value);
  }
  for (const child of children.flat()) if (child !== null && child !== undefined && child !== false) node.append(child instanceof Node ? child : String(child));
  return node;
}

const euro = (value) => `${value.toFixed(3).replace('.', ctx.locale === 'en' ? '.' : ',')} €`;
let tab = 'near';
let origin = null;
let radius = 10;
let zoneId = null;

async function locate() {
  try {
    const position = await trebello.ui.locate({ reason: T.locateReason, precise: true });
    if (position) origin = { lat: position.lat, lng: position.lng };
  } catch {
    trebello.ui.toast(T.noLocation, 'danger');
  }
  await render();
}

async function nearView() {
  const zones = (await trebello.records.list('zonas', { limit: 20 })).items;
  if (!zones.length) return [el('p', { class: 'gs-hint' }, T.noZone)];
  const zone = zones.find((item) => item.id === zoneId) || zones[0];
  zoneId = zone.id;
  const stations = (await trebello.records.list('gasolineras', { where: { zona: zone.id }, limit: 200 })).items;
  const shown = nearby(stations, origin, radius).slice(0, 15);
  return [
    zones.length > 1
      ? el(
          'select',
          { 'aria-label': T.zone, onchange: (event) => { zoneId = event.target.value; void render(); } },
          zones.map((item) => el('option', { value: item.id, selected: item.id === zone.id }, `${item.data.nombre} · ${item.data.combustible}`)),
        )
      : el('p', { class: 'gs-hint' }, fill(T.zoneLine, { zone: zone.data.nombre, fuel: zone.data.combustible, province: zone.data.provincia })),
    origin
      ? el('div', { class: 'gs-chips', role: 'group', 'aria-label': T.radius }, RADII.map((value) => el('button', { type: 'button', class: 'gs-chip', 'aria-pressed': String(radius === value), onclick: () => { radius = value; void render(); } }, fill(T.within, { n: value }))))
      : el('button', { type: 'button', class: 'gs-btn', onclick: () => void locate() }, T.useLocation),
    shown.length
      ? el(
          'div',
          { class: 'gs-list' },
          shown.map((item, index) =>
            el(
              'div',
              { class: `gs-item${index === 0 ? ' best' : ''}` },
              el('span', { class: 'gs-price' }, euro(item.precio)),
              el('div', { class: 'gs-main' }, el('strong', {}, item.rotulo), el('small', {}, [item.direccion, item.localidad, item.distance !== null ? fill(T.km, { n: item.distance.toFixed(1) }) : null].filter(Boolean).join(' · '))),
              Number.isFinite(item.lat) ? el('button', { type: 'button', class: 'gs-link', onclick: () => void trebello.ui.openUrl(`https://www.openstreetmap.org/?mlat=${item.lat}&mlon=${item.lng}#map=17/${item.lat}/${item.lng}`) }, T.map) : null,
            ),
          ),
        )
      : el('p', { class: 'gs-hint' }, origin ? T.noneNear : T.noPrices),
    zone.data.actualizado ? el('p', { class: 'gs-hint' }, fill(T.updated, { time: trebello.format.relative(zone.data.actualizado) })) : null,
  ];
}

async function usageView() {
  const [vehicles, fills] = await Promise.all([trebello.records.list('vehiculos', { limit: 20 }), trebello.records.listAll('repostajes', { order: 'fecha' }, { max: 5000 })]);
  if (!vehicles.items.length) return [el('p', { class: 'gs-hint' }, T.noVehicle)];
  const year = new Date().getFullYear();
  return vehicles.items.map((vehicle) => {
    const own = fills.filter((item) => item.data.vehiculo === vehicle.id);
    const stats = consumption(own);
    const spent = own.filter((item) => new Date(item.data.fecha).getFullYear() === year).reduce((sum, item) => sum + (Number(item.data.importe) || 0), 0);
    return el(
      'section',
      { class: 'gs', 'data-vehicle': vehicle.id },
      el('h2', {}, vehicle.data.nombre),
      el(
        'div',
        { class: 'gs-stats' },
        el('div', { class: 'gs-stat' }, el('small', {}, T.per100), el('strong', {}, stats.per100 === null ? '-' : fill(T.litres, { n: trebello.format.number(stats.per100) }))),
        el('div', { class: 'gs-stat' }, el('small', {}, T.costPer100), el('strong', {}, stats.costPer100 === null ? '-' : trebello.format.money(stats.costPer100, 'EUR'))),
        el('div', { class: 'gs-stat' }, el('small', {}, fill(T.spentYear, { year })), el('strong', {}, trebello.format.money(spent, 'EUR'))),
        el('div', { class: 'gs-stat' }, el('small', {}, T.fills), el('strong', {}, String(own.length))),
      ),
      stats.legs.length ? el('p', { class: 'gs-hint' }, fill(T.lastLegs, { list: stats.legs.slice(-5).map((leg) => trebello.format.number(leg.per100)).join(' · ') })) : el('p', { class: 'gs-hint' }, T.needTwo),
    );
  });
}

async function render() {
  const chip = (id, label) => el('button', { type: 'button', class: 'gs-chip', 'aria-pressed': String(tab === id), onclick: () => { tab = id; void render(); } }, label);
  const body = tab === 'near' ? await nearView() : await usageView();
  trebello.root.replaceChildren(el('div', { class: 'gs' }, el('div', { class: 'gs-tabs', role: 'group', 'aria-label': T.title }, chip('near', T.near), chip('usage', T.usage)), ...body));
}

await render();
trebello.on('change', () => void render());
