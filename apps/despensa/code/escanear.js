const ctx = trebello.context;
const can = (grant) => Boolean(ctx.collections.productos && ctx.collections.productos.can[grant]);
const places = ctx.collections.productos.fields.ubicacion.values;
const GTIN = /^(\d{8}|\d{12,14})$/;
const FORMATS = ['ean13', 'ean8', 'upca', 'upce', 'code128', 'qr'];
const fill = (template, values) => template.replace(/\{(\w+)\}/g, (_match, key) => String(values[key] ?? ''));
const cleanCode = (value) => String(value || '').replace(/\s+/g, '').slice(0, 64);

const style = document.createElement('style');
style.textContent = `
.ds{display:flex;flex-direction:column;gap:1rem}
.ds h2{margin:0;font-size:1.1rem;font-weight:600}
.ds h3{margin:0;font-size:.95rem;font-weight:600}
.ds-card{border:1px solid var(--t-border);border-radius:var(--t-radius);background:var(--t-surface-strong);padding:1rem;display:flex;flex-direction:column;gap:.75rem}
.ds-btn{display:inline-flex;align-items:center;justify-content:center;gap:.4rem;min-height:2.75rem;padding:0 .9rem;border-radius:999px;border:1px solid var(--t-border);background:var(--t-surface-strong);color:var(--t-fg);font:inherit;cursor:pointer}
.ds-btn:disabled{opacity:.5;cursor:default}
.ds-btn.primary{background:var(--t-accent);border-color:var(--t-accent);color:#fff}
.ds-btn.big{min-height:3.5rem;font-size:1.05rem;font-weight:600;width:100%}
.ds-modes{display:grid;grid-template-columns:1fr 1fr;gap:.4rem}
.ds-mode{min-height:2.75rem;border-radius:999px;border:1px solid var(--t-border);background:transparent;color:var(--t-fg);font:inherit;font-weight:600;cursor:pointer}
.ds-mode[aria-pressed="true"]{background:var(--t-accent-soft);border-color:var(--t-accent)}
.ds-line{display:flex;gap:.5rem;align-items:flex-end;flex-wrap:wrap}
.ds-field{display:flex;flex-direction:column;gap:.3rem;flex:1;min-width:7rem}
.ds-field span{font-size:.8rem;color:var(--t-muted)}
.ds input,.ds select{min-height:2.75rem;padding:0 .75rem;border-radius:calc(var(--t-radius) * .7);border:1px solid var(--t-border);background:var(--t-surface-sunken);color:var(--t-fg);font:inherit;width:100%;box-sizing:border-box}
.ds-hint{margin:0;color:var(--t-muted);font-size:.8rem}
.ds-list{display:flex;flex-direction:column;gap:.5rem}
.ds-item{display:flex;gap:.75rem;align-items:center;flex-wrap:wrap;border:1px solid var(--t-border);border-radius:var(--t-radius);background:var(--t-surface-strong);padding:.65rem .75rem}
.ds-item img{width:3rem;height:3rem;object-fit:contain;border-radius:.5rem;background:#fff}
.ds-main{flex:1;min-width:10rem;display:flex;flex-direction:column;gap:.15rem}
.ds-main small{color:var(--t-muted);font-size:.8rem;overflow-wrap:anywhere}
.ds-main em{color:var(--t-muted)}
.ds-qty{font-weight:600;font-size:1rem;white-space:nowrap}
.ds-empty{color:var(--t-muted);text-align:center;padding:1rem .5rem}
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

function button(label, onclick, options = {}) {
  const node = el('button', { type: 'button', class: `ds-btn ${options.kind || ''}`.trim(), onclick, disabled: options.disabled, 'aria-label': options.aria });
  if (options.icon && trebello.ui.icon) node.append(trebello.ui.icon(options.icon, { size: 18 }));
  node.append(label);
  return node;
}

let mode = ctx.nav && ctx.nav.query && ctx.nav.query.m === 'use' ? 'use' : 'add';
let place = places[0];
let recent = [];
let unnamed = [];
let busy = false;
let pendingCode = '';

function remember(product) {
  recent = [product, ...recent.filter((item) => item.id !== product.id)].slice(0, 10);
}

async function loadUnnamed() {
  unnamed = can('read') ? (await trebello.records.list('productos', { where: { busqueda: T.notFound }, order: '-createdAt', limit: 20 })).items : [];
}

async function findByCode(code) {
  const page = await trebello.records.list('productos', { where: { codigo: code }, limit: 20 });
  if (!page.items.length) return null;
  if (mode === 'use') return page.items.find((item) => Number(item.data.cantidad) > 0) || page.items[0];
  return page.items[0];
}

async function askName(product) {
  const name = await trebello.ui.prompt(T.nameAsk, { title: fill(T.nameTitle, { code: product.data.codigo }), placeholder: T.namePlaceholder });
  if (!name || !name.trim()) return product;
  const updated = await trebello.records.update('productos', product.id, { nombre: name.trim().slice(0, 120), busqueda: T.manual });
  remember(updated);
  unnamed = unnamed.filter((item) => item.id !== updated.id);
  render();
  return updated;
}

async function waitForName(productId) {
  for (let attempt = 0; attempt < 15; attempt++) {
    await new Promise((resolve) => setTimeout(resolve, 2000));
    const product = await trebello.records.get('productos', productId).catch(() => null);
    if (!product) return;
    if (product.data.busqueda === T.searching) continue;
    remember(product);
    if (product.data.busqueda === T.found) trebello.ui.toast(fill(T.foundToast, { name: product.data.nombre }), 'success');
    else {
      await loadUnnamed();
      trebello.ui.toast(fill(T.notFoundToast, { code: product.data.codigo }), 'info');
    }
    render();
    return;
  }
}

async function handleCode(raw, quantity) {
  const code = cleanCode(raw);
  if (!code || busy) return;
  const amount = Math.max(1, Number(quantity) || 1);
  busy = true;
  render();
  try {
    const product = await findByCode(code);
    if (mode === 'use') {
      if (!product) {
        trebello.ui.toast(fill(T.notInPantry, { code }), 'danger');
        return;
      }
      const left = Number(product.data.cantidad) || 0;
      if (left <= 0) {
        trebello.ui.toast(fill(T.nothingLeft, { name: product.data.nombre }), 'danger');
        return;
      }
      const updated = await trebello.records.update('productos', product.id, { cantidad: Math.max(0, left - amount) }, { expectedVersion: product.version });
      remember(updated);
      trebello.ui.toast(fill(T.used, { n: Math.min(amount, left), name: updated.data.nombre, left: updated.data.cantidad }), 'success');
      return;
    }
    if (product) {
      const updated = await trebello.records.update('productos', product.id, { cantidad: (Number(product.data.cantidad) || 0) + amount }, { expectedVersion: product.version });
      remember(updated);
      trebello.ui.toast(fill(T.added, { n: amount, name: updated.data.nombre, total: updated.data.cantidad }), 'success');
      return;
    }
    if (!can('create')) {
      trebello.ui.toast(fill(T.notInPantry, { code }), 'danger');
      return;
    }
    const barcode = GTIN.test(code);
    const created = await trebello.records.create('productos', { codigo: code, nombre: fill(T.pendingName, { code }), cantidad: amount, ubicacion: place, busqueda: barcode ? T.searching : T.notFound });
    remember(created);
    if (barcode) {
      trebello.ui.toast(fill(T.searchingToast, { code }), 'info');
      void waitForName(created.id);
    } else {
      await askName(created);
    }
  } catch (error) {
    trebello.ui.toast(error && error.code === 'conflict' ? T.conflict : T.failed, 'danger');
  } finally {
    busy = false;
    render();
  }
}

async function scan() {
  const reading = await trebello.ui.scan({ formats: FORMATS, reason: mode === 'use' ? T.scanUseReason : T.scanAddReason });
  if (reading && reading.text) await handleCode(reading.text, document.querySelector('#ds-qty') ? document.querySelector('#ds-qty').value : 1);
}

function photoOf(product) {
  const url = product.data.fotoUrl;
  if (!url || !trebello.external || !trebello.external.allows('images', url)) return null;
  return el('img', { src: url, alt: '', loading: 'lazy', referrerPolicy: 'no-referrer' });
}

function itemView(product, withName) {
  const data = product.data;
  const searching = data.busqueda === T.searching;
  return el(
    'div',
    { class: 'ds-item', 'data-code': data.codigo || '' },
    photoOf(product),
    el(
      'div',
      { class: 'ds-main' },
      searching ? el('em', {}, T.searchingName) : el('strong', {}, data.nombre),
      el('small', {}, [data.marca, data.ubicacion, data.codigo].filter(Boolean).join(' · ')),
      data.alergenos ? el('small', {}, fill(T.allergensLine, { list: data.alergenos })) : null,
    ),
    el('span', { class: 'ds-qty' }, `${data.cantidad ?? 0} ${data.unidad || ''}`.trim()),
    withName && can('update') ? button(T.writeName, () => void askName(product), { icon: 'pencil' }) : null,
  );
}

function render() {
  const active = document.activeElement && document.activeElement.id === 'ds-code';
  const code = el('input', {
    id: 'ds-code',
    value: pendingCode,
    placeholder: T.codePlaceholder,
    autocomplete: 'off',
    enterKeyHint: 'go',
    oninput: (event) => {
      pendingCode = event.target.value;
    },
    onkeydown: (event) => {
      if (event.key !== 'Enter') return;
      event.preventDefault();
      const value = event.target.value;
      pendingCode = '';
      void handleCode(value, document.querySelector('#ds-qty').value);
    },
  });
  const quantity = el('input', { id: 'ds-qty', type: 'number', inputMode: 'decimal', min: 1, value: document.querySelector('#ds-qty') ? document.querySelector('#ds-qty').value : 1 });
  const where = el(
    'select',
    {
      'aria-label': T.place,
      onchange: (event) => {
        place = event.target.value;
      },
    },
    places.map((value) => el('option', { value, selected: value === place }, value)),
  );
  const modeButton = (id, label) =>
    el(
      'button',
      {
        type: 'button',
        class: 'ds-mode',
        'aria-pressed': String(mode === id),
        onclick: () => {
          mode = id;
          void trebello.nav.set({ query: id === 'use' ? { m: 'use' } : {} }).catch(() => null);
          render();
        },
      },
      label,
    );
  trebello.root.replaceChildren(
    el(
      'div',
      { class: 'ds' },
      el('h2', {}, T.title),
      el(
        'div',
        { class: 'ds-card' },
        el('div', { class: 'ds-modes', role: 'group', 'aria-label': T.modeLabel }, modeButton('add', T.modeAdd), modeButton('use', T.modeUse)),
        button(mode === 'use' ? T.scanUse : T.scanAdd, () => void scan(), { kind: 'primary big', icon: 'scan-barcode', disabled: busy || !can('update') }),
        el(
          'div',
          { class: 'ds-line' },
          el('label', { class: 'ds-field', style: 'flex:3' }, el('span', {}, T.code), code),
          el('label', { class: 'ds-field', style: 'flex:1;min-width:5rem' }, el('span', {}, T.quantity), quantity),
          mode === 'add' ? el('label', { class: 'ds-field' }, el('span', {}, T.place), where) : null,
        ),
        el('p', { class: 'ds-hint' }, mode === 'use' ? T.useHint : T.addHint),
      ),
      el('h3', {}, T.recent),
      recent.length ? el('div', { class: 'ds-list' }, recent.map((product) => itemView(product, product.data.busqueda === T.notFound))) : el('p', { class: 'ds-empty' }, T.noRecent),
      unnamed.length ? el('h3', {}, T.unnamedTitle) : null,
      unnamed.length ? el('div', { class: 'ds-list' }, unnamed.map((product) => itemView(product, true))) : null,
    ),
  );
  if (active) document.querySelector('#ds-code').focus();
}

trebello.on('change', (change) => {
  if (!change || change.collection !== 'productos' || change.deleted || !change.record) return;
  const record = change.record;
  if (recent.some((item) => item.id === record.id)) {
    recent = recent.map((item) => (item.id === record.id ? record : item));
    render();
  }
});

await loadUnnamed();
render();
