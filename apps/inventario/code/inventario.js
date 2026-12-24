const ctx = trebello.context;
const can = (collection, grant) => Boolean(ctx.collections[collection] && ctx.collections[collection].can[grant]);
const fill = (template, values) => template.replace(/\{(\w+)\}/g, (_match, key) => String(values[key] ?? ''));
const money = (cents) => (trebello.format ? trebello.format.money(cents, 'EUR') : `${(cents / 100).toFixed(2)} €`);
const format = { money, date: (ms) => trebello.format.date(ms, { dateOnly: true }) };

const style = document.createElement('style');
style.textContent = `
.iv{display:flex;flex-direction:column;gap:1rem}
.iv-top{display:flex;gap:.5rem;align-items:center;flex-wrap:wrap}
.iv-top h2{flex:1;margin:0;font-size:1.1rem;min-width:10rem}
.iv-total{border:1px solid var(--t-border);border-radius:var(--t-radius);background:var(--t-surface-strong);padding:.9rem}
.iv-total small{display:block;color:var(--t-muted)}
.iv-total strong{font-size:1.5rem}
.iv-room{border:1px solid var(--t-border);border-radius:var(--t-radius);background:var(--t-surface-strong);padding:.8rem;display:flex;flex-direction:column;gap:.5rem}
.iv-room header{display:flex;justify-content:space-between;gap:.5rem;align-items:baseline}
.iv-room h3{margin:0;font-size:1rem}
.iv-item{display:flex;align-items:center;gap:.6rem;flex-wrap:wrap;padding:.45rem 0;border-top:1px solid var(--t-border)}
.iv-thumb{width:3rem;height:3rem;border-radius:calc(var(--t-radius) * .6);object-fit:cover;background:var(--t-surface-sunken);flex:none}
.iv-main{flex:1;min-width:9rem;display:flex;flex-direction:column}
.iv-main small{color:var(--t-muted);font-size:.8rem}
.iv-btn{display:inline-flex;align-items:center;gap:.35rem;min-height:2.5rem;padding:0 .8rem;border-radius:999px;border:1px solid var(--t-border);background:var(--t-surface-strong);color:var(--t-fg);font:inherit;cursor:pointer}
.iv-miss{color:var(--t-color-amber);font-size:.8rem}
.iv-muted{color:var(--t-muted);margin:0}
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

async function all(collection, query) {
  if (trebello.records.listAll) return trebello.records.listAll(collection, query || {});
  return (await trebello.records.list(collection, { ...(query || {}), limit: 200 })).items;
}

const labels = T;
let latest = null;

async function capture(item) {
  if (await trebello.files.capture('objetos', item.id, 'foto', { title: fill(T.photoOf, { name: item.data.nombre }), maxSide: 1600 })) trebello.ui.toast(T.saved, 'success');
  await render();
}

async function attach(item) {
  if (await trebello.files.attach('objetos', item.id, 'factura', { title: fill(T.receiptOf, { name: item.data.nombre }) })) trebello.ui.toast(T.saved, 'success');
  await render();
}

function thumb(item) {
  const image = el('img', { class: 'iv-thumb', alt: '' });
  if (item.data.foto && trebello.files.thumbnail) {
    trebello.files
      .thumbnail('objetos', item.id, 'foto', { size: 160 })
      .then((url) => {
        if (url) image.src = url;
      })
      .catch(() => null);
  }
  return image;
}

let generation = 0;

async function render() {
  const mine = ++generation;
  const [rooms, items] = await Promise.all([all('estancias', { order: 'nombre' }), all('objetos')]);
  if (mine !== generation) return;
  latest = roomTotals(rooms, items, T.noRoom);
  const editable = can('objetos', 'update');
  trebello.root.replaceChildren(
    el(
      'div',
      { class: 'iv' },
      el(
        'div',
        { class: 'iv-top' },
        el('h2', {}, T.title),
        el('button', { type: 'button', class: 'iv-btn', disabled: !items.length, onclick: () => void trebello.ui.print({ title: T.reportTitle, markdown: reportMarkdown(latest, labels, format) }) }, T.print),
        el('button', { type: 'button', class: 'iv-btn', disabled: !items.length, onclick: () => void trebello.ui.download(`${T.file}.csv`, trebello.files.csv(csvRows(latest, labels))) }, T.csv),
      ),
      el('div', { class: 'iv-total' }, el('small', {}, T.total), el('strong', { 'data-total': String(latest.total) }, money(latest.total)), el('small', {}, latest.count === 1 ? T.itemOne : fill(T.items, { n: latest.count }))),
      latest.rooms.length
        ? latest.rooms.map((room) =>
            el(
              'section',
              { class: 'iv-room', 'data-room': room.id },
              el('header', {}, el('h3', {}, room.name), el('strong', { 'data-value': String(room.value) }, money(room.value))),
              room.items.map((item) =>
                el(
                  'div',
                  { class: 'iv-item' },
                  thumb(item),
                  el(
                    'div',
                    { class: 'iv-main' },
                    el('strong', {}, item.data.nombre),
                    el('small', {}, [item.data.marca, item.data.modelo, money(worth(item))].filter(Boolean).join(' · ')),
                    !item.data.foto || !item.data.factura ? el('span', { class: 'iv-miss' }, [!item.data.foto ? T.noPhoto : '', !item.data.factura ? T.noReceipt : ''].filter(Boolean).join(' · ')) : null,
                  ),
                  editable ? el('button', { type: 'button', class: 'iv-btn', 'aria-label': fill(T.photoOf, { name: item.data.nombre }), onclick: () => void capture(item) }, T.photo) : null,
                  editable ? el('button', { type: 'button', class: 'iv-btn', 'aria-label': fill(T.receiptOf, { name: item.data.nombre }), onclick: () => void attach(item) }, T.receipt) : null,
                ),
              ),
            ),
          )
        : el('p', { class: 'iv-muted' }, T.empty),
    ),
  );
}

let timer = null;
trebello.on('change', (change) => {
  if (!change || !['estancias', 'objetos'].includes(change.collection)) return;
  clearTimeout(timer);
  timer = setTimeout(() => void render(), 300);
});

await render();
