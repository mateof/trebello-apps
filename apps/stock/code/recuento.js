const ctx = trebello.context;
const can = (collection, grant) => Boolean(ctx.collections[collection] && ctx.collections[collection].can[grant]);
const reasons = ctx.collections.lineas.fields.motivo.values;
const FORMATS = ['ean13', 'ean8', 'upca', 'upce', 'code128', 'code39', 'code93', 'itf', 'qr', 'datamatrix'];
const BATCH = 25;

const money = (cents) => (trebello.format ? trebello.format.money(cents, 'EUR') : `${(cents / 100).toFixed(2)} €`);

const style = document.createElement('style');
style.textContent = `
.sk{display:flex;flex-direction:column;gap:1rem}
.sk h2{margin:0;font-size:1.1rem;font-weight:600}
.sk h3{margin:0;font-size:.95rem;font-weight:600}
.sk-top{display:flex;align-items:center;gap:.5rem;flex-wrap:wrap}
.sk-top h2{flex:1;min-width:10rem}
.sk-btn{display:inline-flex;align-items:center;justify-content:center;gap:.4rem;min-height:2.75rem;padding:0 .9rem;border-radius:999px;border:1px solid var(--t-border);background:var(--t-surface-strong);color:var(--t-fg);font:inherit;cursor:pointer}
.sk-btn:hover{border-color:var(--t-accent)}
.sk-btn:disabled{opacity:.5;cursor:default}
.sk-btn.primary{background:var(--t-accent);border-color:var(--t-accent);color:#fff}
.sk-btn.big{min-height:3.5rem;font-size:1.05rem;font-weight:600;width:100%}
.sk-btn.danger{color:var(--t-color-rose)}
.sk-card{border:1px solid var(--t-border);border-radius:var(--t-radius);background:var(--t-surface-strong);padding:1rem;display:flex;flex-direction:column;gap:.75rem}
.sk-field{display:flex;flex-direction:column;gap:.3rem;flex:1;min-width:8rem}
.sk-field span{font-size:.8rem;color:var(--t-muted)}
.sk input,.sk select{min-height:2.75rem;padding:0 .75rem;border-radius:calc(var(--t-radius) * .7);border:1px solid var(--t-border);background:var(--t-surface-sunken);color:var(--t-fg);font:inherit;width:100%;box-sizing:border-box}
.sk-line{display:flex;gap:.5rem;align-items:flex-end;flex-wrap:wrap}
.sk-hint{margin:0;color:var(--t-muted);font-size:.8rem}
.sk-stats{display:grid;gap:.5rem;grid-template-columns:repeat(auto-fit,minmax(7.5rem,1fr))}
.sk-stat{border:1px solid var(--t-border);border-radius:var(--t-radius);background:var(--t-surface-strong);padding:.6rem .75rem}
.sk-stat small{display:block;color:var(--t-muted);font-size:.75rem}
.sk-stat strong{font-size:1.15rem}
.sk-list{display:flex;flex-direction:column;gap:.5rem}
.sk-item{display:flex;align-items:center;gap:.75rem;flex-wrap:wrap;border:1px solid var(--t-border);border-radius:var(--t-radius);background:var(--t-surface-strong);padding:.65rem .75rem}
.sk-item.off{border-color:var(--t-color-amber)}
.sk-item.open{cursor:pointer;text-align:start;font:inherit;color:var(--t-fg);width:100%}
.sk-main{flex:1;min-width:11rem;display:flex;flex-direction:column;gap:.15rem}
.sk-main small{color:var(--t-muted);font-size:.8rem;overflow-wrap:anywhere}
.sk-main em{color:var(--t-muted)}
.sk-qty{display:inline-flex;align-items:center;gap:.25rem}
.sk-qty input{width:4.5rem;text-align:center;padding:0 .25rem}
.sk-qty .sk-btn{min-width:2.75rem;padding:0}
.sk-diff{min-width:6.5rem;font-size:.85rem;text-align:end}
.sk-diff b{display:block;font-size:1rem}
.sk-diff .plus{color:var(--t-color-green)}
.sk-diff .minus{color:var(--t-color-rose)}
.sk-reason{flex-basis:100%;display:flex;gap:.5rem;flex-wrap:wrap}
.sk-reason select{flex:1;min-width:10rem}
.sk-chips{display:flex;gap:.4rem;flex-wrap:wrap}
.sk-chip{min-height:2.25rem;padding:0 .8rem;border-radius:999px;border:1px solid var(--t-border);background:transparent;color:var(--t-fg);font:inherit;cursor:pointer}
.sk-chip[aria-pressed="true"]{background:var(--t-accent-soft);border-color:var(--t-accent)}
.sk-actions{display:flex;gap:.5rem;flex-wrap:wrap}
.sk-empty{color:var(--t-muted);text-align:center;padding:1.5rem .5rem}
`;
document.head.append(style);

function el(tag, attrs, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs || {})) {
    if (value === undefined || value === null || value === false) continue;
    if (key === 'class') node.className = value;
    else if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else if (key in node && key !== 'list') node[key] = value;
    else node.setAttribute(key, value === true ? '' : value);
  }
  for (const child of children.flat()) if (child !== null && child !== undefined && child !== false) node.append(child instanceof Node ? child : String(child));
  return node;
}

function button(label, onclick, options = {}) {
  const node = el('button', { type: 'button', class: `sk-btn ${options.kind || ''}`.trim(), onclick, disabled: options.disabled, 'aria-label': options.aria });
  if (options.icon && trebello.ui.icon) node.append(trebello.ui.icon(options.icon, { size: 18 }));
  node.append(label);
  return node;
}

function today() {
  const now = new Date();
  return `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`;
}

async function listAll(collection, query) {
  if (trebello.records.listAll) return trebello.records.listAll(collection, query, { max: 10000 });
  const out = [];
  let cursor;
  do {
    const page = await trebello.records.list(collection, { ...query, limit: 200, cursor });
    out.push(...page.items);
    cursor = page.cursor;
  } while (cursor);
  return out;
}

async function productsByCode(codes) {
  const found = new Map();
  const unique = [...new Set(codes.filter(Boolean))];
  for (let at = 0; at < unique.length; at += 100) {
    const page = await listAll('productos', { where: { codigo: { $in: unique.slice(at, at + 100) } } });
    for (const item of page) found.set(item.data.codigo, item);
  }
  return found;
}

const columnLabels = () => ({
  code: T.colCode,
  name: T.colName,
  brand: T.colBrand,
  reference: T.colReference,
  location: T.colLocation,
  expected: T.colExpected,
  counted: T.colCounted,
  difference: T.colDifference,
  reason: T.colReason,
  cost: T.colCost,
  diffValue: T.colDiffValue,
});

let counts = [];
let current = null;
let lines = [];
let products = new Map();
let filter = 'all';
let stopWatch = null;
let busy = false;
let pendingCode = '';

const queryId = (nav) => (nav && nav.query && typeof nav.query.r === 'string' && nav.query.r ? nav.query.r : null);
let wanted = queryId(ctx.nav);

function countId() {
  return wanted;
}

async function openCount(id) {
  wanted = id;
  await load();
  await trebello.nav.set({ query: id ? { r: id } : {}, push: true }).catch(() => null);
}

async function refreshProducts() {
  products = await productsByCode(lines.map((line) => line.data.codigo));
}

async function load() {
  if (stopWatch) {
    stopWatch();
    stopWatch = null;
  }
  const id = countId();
  current = id ? await trebello.records.get('recuentos', id).catch(() => null) : null;
  if (!current) {
    counts = await listAll('recuentos', { order: '-createdAt' });
    lines = [];
    renderHome();
    return;
  }
  lines = await listAll('lineas', { where: { recuento: current.id }, order: 'createdAt' });
  await refreshProducts();
  render();
  if (trebello.records.watch) {
    stopWatch = trebello.records.watch('lineas', { where: { recuento: current.id }, order: 'createdAt' }, async (items) => {
      const before = new Set(lines.map((line) => line.data.codigo));
      lines = items;
      if (items.some((line) => !before.has(line.data.codigo))) await refreshProducts();
      render();
    });
  }
}

function renderHome() {
  const open = counts.filter((item) => item.data.estado === T.open);
  const closed = counts.filter((item) => item.data.estado !== T.open).slice(0, 10);
  const name = el('input', { value: fill(T.defaultName, { date: today() }), maxLength: 120 });
  const zone = el('input', { placeholder: T.zonePlaceholder, maxLength: 100 });
  const start = async () => {
    if (!name.value.trim()) return;
    const created = await trebello.records.create('recuentos', { nombre: name.value.trim(), zona: zone.value.trim(), estado: T.open });
    await openCount(created.id);
  };
  const item = (record) =>
    el(
      'button',
      { type: 'button', class: 'sk-item open', onclick: () => void openCount(record.id) },
      el('span', { class: 'sk-main' }, el('strong', {}, record.data.nombre), el('small', {}, [record.data.zona, record.data.cerrado ? trebello.format.dateTime(record.data.cerrado) : ''].filter(Boolean).join(' · ') || T.noZone)),
      record.data.estado === T.open ? null : el('span', { class: 'sk-diff' }, fill(T.closedSummary, { n: record.data.diferencias ?? 0 })),
    );
  trebello.root.replaceChildren(
    el(
      'div',
      { class: 'sk' },
      el('div', { class: 'sk-top' }, el('h2', {}, T.title), button(T.exportStock, () => void exportStock(), { icon: 'download' })),
      can('recuentos', 'create')
        ? el(
            'div',
            { class: 'sk-card' },
            el('h3', {}, T.newCount),
            el('div', { class: 'sk-line' }, el('label', { class: 'sk-field' }, el('span', {}, T.countName), name), el('label', { class: 'sk-field' }, el('span', {}, T.zone), zone)),
            button(T.start, () => void start(), { kind: 'primary', icon: 'scan-barcode' }),
          )
        : null,
      el('h3', {}, T.openCounts),
      open.length ? el('div', { class: 'sk-list' }, open.map(item)) : el('p', { class: 'sk-empty' }, T.noOpen),
      closed.length ? el('h3', {}, T.closedCounts) : null,
      closed.length ? el('div', { class: 'sk-list' }, closed.map(item)) : null,
    ),
  );
}

async function findProduct(code) {
  const page = await trebello.records.list('productos', { where: { codigo: code }, limit: 1 });
  return page.items[0] || null;
}

async function askName(product, line) {
  const name = await trebello.ui.prompt(T.nameAsk, { title: fill(T.nameTitle, { code: product.data.codigo }), placeholder: T.namePlaceholder });
  if (!name || !name.trim()) return;
  const updated = await trebello.records.update('productos', product.id, { nombre: name.trim().slice(0, 200), busqueda: T.manual });
  products.set(updated.data.codigo, updated);
  const targets = line ? [line] : lines.filter((item) => item.data.producto === product.id);
  for (const target of targets) await trebello.records.update('lineas', target.id, { nombre: updated.data.nombre }).catch(() => null);
  render();
}

async function addCode(raw, quantity) {
  const code = cleanCode(raw);
  if (!code || !current || busy) return;
  const amount = Math.max(1, Math.floor(Number(quantity) || 1));
  busy = true;
  try {
    const existing = lines.find((line) => line.data.codigo === code);
    if (existing) {
      const fresh = await trebello.records.get('lineas', existing.id);
      await trebello.records.update('lineas', existing.id, { contado: (Number(fresh.data.contado) || 0) + amount }, { expectedVersion: fresh.version });
      trebello.ui.toast(fill(T.added, { n: amount, name: fresh.data.nombre || code }), 'success');
      return;
    }
    let product = products.get(code) || (await findProduct(code));
    let isNew = false;
    if (!product) {
      if (!can('productos', 'create')) {
        trebello.ui.toast(fill(T.unknownCode, { code }), 'danger');
        return;
      }
      try {
        product = await trebello.records.create('productos', { codigo: code, busqueda: GTIN.test(code) ? T.searching : T.notFound });
        isNew = true;
      } catch (error) {
        product = await findProduct(code);
        if (!product) throw error;
      }
    }
    products.set(code, product);
    const line = await trebello.records.create('lineas', { recuento: current.id, producto: product.id, codigo: code, nombre: product.data.nombre || '', contado: amount, teorico: Number(product.data.stock) || 0 });
    lines = [...lines.filter((item) => item.id !== line.id), line];
    render();
    if (product.data.nombre) trebello.ui.toast(fill(T.added, { n: amount, name: product.data.nombre }), 'success');
    else if (isNew && GTIN.test(code)) {
      trebello.ui.toast(fill(T.searchingToast, { code }), 'info');
      void waitForName(product.id, line.id);
    } else await askName(product, line);
  } catch (error) {
    trebello.ui.toast(error && error.code === 'conflict' ? T.conflict : T.failed, 'danger');
  } finally {
    busy = false;
    render();
  }
}

async function waitForName(productId, lineId) {
  for (let attempt = 0; attempt < 15; attempt++) {
    await new Promise((resolve) => setTimeout(resolve, 2000));
    const product = await trebello.records.get('productos', productId).catch(() => null);
    if (!product) return;
    if (product.data.busqueda === T.searching) continue;
    products.set(product.data.codigo, product);
    if (product.data.nombre) {
      await trebello.records.update('lineas', lineId, { nombre: product.data.nombre }).catch(() => null);
      trebello.ui.toast(fill(T.foundToast, { name: product.data.nombre }), 'success');
    } else {
      trebello.ui.toast(fill(T.notFoundToast, { code: product.data.codigo }), 'info');
    }
    render();
    return;
  }
}

async function scan() {
  const reading = await trebello.ui.scan({ formats: FORMATS, reason: T.scanReason });
  if (reading && reading.text) await addCode(reading.text, document.querySelector('#sk-qty') ? document.querySelector('#sk-qty').value : 1);
}

async function setCounted(row, value) {
  const target = Math.max(0, Math.floor(Number(value) || 0));
  const [first, ...rest] = row.lines;
  try {
    const fresh = await trebello.records.get('lineas', first.id);
    const others = rest.reduce((sum, line) => sum + (Number(line.data.contado) || 0), 0);
    await trebello.records.update('lineas', first.id, { contado: Math.max(0, target - others) }, { expectedVersion: fresh.version });
  } catch {
    trebello.ui.toast(T.conflict, 'danger');
  }
}

async function setReason(row, value) {
  for (const line of row.lines) await trebello.records.update('lineas', line.id, { motivo: value || null }).catch(() => null);
}

async function removeRow(row) {
  if (!(await trebello.ui.confirm(fill(T.removeAsk, { name: row.nombre || row.codigo }), { tone: 'danger', confirm: T.remove }))) return;
  for (const line of row.lines) await trebello.records.delete('lineas', line.id).catch(() => null);
}

function rowView(row, editable) {
  const data = (row.product && row.product.data) || {};
  const searching = data.busqueda === T.searching;
  const unnamed = !row.nombre && !data.nombre;
  const title = row.nombre || data.nombre;
  const qty = el('input', { type: 'number', inputMode: 'numeric', min: 0, value: row.contado, 'aria-label': fill(T.countedOf, { name: title || row.codigo }), disabled: !editable, onchange: (event) => void setCounted(row, event.target.value) });
  const reason = el(
    'select',
    { 'aria-label': T.reason, disabled: !editable, onchange: (event) => void setReason(row, event.target.value) },
    el('option', { value: '' }, T.noReason),
    reasons.map((value) => el('option', { value, selected: value === row.reason }, value)),
  );
  return el(
    'div',
    { class: `sk-item${row.diff !== 0 ? ' off' : ''}`, 'data-code': row.codigo },
    el(
      'div',
      { class: 'sk-main' },
      title ? el('strong', {}, title) : el('em', {}, searching ? T.searchingName : T.noName),
      el('small', {}, [row.codigo, data.referencia, data.ubicacion].filter(Boolean).join(' · ')),
    ),
    el(
      'div',
      { class: 'sk-qty' },
      editable ? button('−', () => void setCounted(row, row.contado - 1), { aria: fill(T.minusOf, { name: title || row.codigo }) }) : null,
      qty,
      editable ? button('+', () => void setCounted(row, row.contado + 1), { aria: fill(T.plusOf, { name: title || row.codigo }) }) : null,
    ),
    el('div', { class: 'sk-diff' }, el('b', { class: row.diff > 0 ? 'plus' : row.diff < 0 ? 'minus' : '' }, row.diff === 0 ? T.ok : signed(row.diff)), fill(T.expectedShort, { n: row.expected })),
    row.diff !== 0 || (editable && unnamed && !searching && row.product)
      ? el(
          'div',
          { class: 'sk-reason' },
          row.diff !== 0 ? reason : null,
          editable && unnamed && !searching && row.product && can('productos', 'update') ? button(T.writeName, () => void askName(row.product, null), { icon: 'pencil' }) : null,
        )
      : null,
    editable ? button('', () => void removeRow(row), { icon: 'trash', kind: 'danger', aria: fill(T.removeOf, { name: title || row.codigo }) }) : null,
  );
}

function render() {
  if (!current) return;
  const isOpen = current.data.estado === T.open;
  const editable = isOpen && can('lineas', 'update');
  const summary = summarize(lines, products, !isOpen);
  const shown = summary.rows.filter((row) => (filter === 'diff' ? row.diff !== 0 : filter === 'unnamed' ? !row.nombre && !(row.product && row.product.data.nombre) : true));
  const active = document.activeElement && document.activeElement.id === 'sk-code';
  const code = el('input', {
    id: 'sk-code',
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
      void addCode(value, document.querySelector('#sk-qty').value);
    },
  });
  const quantity = el('input', { id: 'sk-qty', type: 'number', inputMode: 'numeric', min: 1, value: document.querySelector('#sk-qty') ? document.querySelector('#sk-qty').value : 1 });
  const chip = (id, label) =>
    el(
      'button',
      {
        type: 'button',
        class: 'sk-chip',
        'aria-pressed': String(filter === id),
        onclick: () => {
          filter = id;
          render();
        },
      },
      label,
    );
  const canClose = isOpen && can('productos', 'update') && can('movimientos', 'create') && can('recuentos', 'update');
  trebello.root.replaceChildren(
    el(
      'div',
      { class: 'sk' },
      el(
        'div',
        { class: 'sk-top' },
        button(T.back, () => void openCount(null), { icon: 'arrow-left' }),
        el('h2', {}, current.data.nombre),
        el('span', { class: 'sk-hint' }, [current.data.zona, isOpen ? T.open : T.closed].filter(Boolean).join(' · ')),
      ),
      isOpen && can('lineas', 'create')
        ? el(
            'div',
            { class: 'sk-card' },
            button(T.scan, () => void scan(), { kind: 'primary big', icon: 'scan-barcode', disabled: busy }),
            el(
              'div',
              { class: 'sk-line' },
              el('label', { class: 'sk-field', style: 'flex:3' }, el('span', {}, T.code), code),
              el('label', { class: 'sk-field', style: 'flex:1;min-width:5rem' }, el('span', {}, T.units), quantity),
              button(T.add, () => {
                const value = code.value;
                pendingCode = '';
                void addCode(value, quantity.value);
              }),
            ),
            el('p', { class: 'sk-hint' }, T.voiceHint),
          )
        : null,
      el(
        'div',
        { class: 'sk-stats' },
        el('div', { class: 'sk-stat' }, el('small', {}, T.statProducts), el('strong', {}, String(summary.rows.length))),
        el('div', { class: 'sk-stat' }, el('small', {}, T.statUnits), el('strong', {}, String(summary.units))),
        el('div', { class: 'sk-stat' }, el('small', {}, T.statDiffs), el('strong', {}, String(summary.differences))),
        el('div', { class: 'sk-stat' }, el('small', {}, T.statValue), el('strong', {}, money(summary.value))),
      ),
      el('div', { class: 'sk-chips', role: 'group', 'aria-label': T.filter }, chip('all', T.filterAll), chip('diff', T.filterDiff), chip('unnamed', T.filterUnnamed)),
      shown.length ? el('div', { class: 'sk-list' }, shown.map((row) => rowView(row, editable))) : el('p', { class: 'sk-empty' }, summary.rows.length ? T.nothingHere : T.emptyCount),
      el(
        'div',
        { class: 'sk-actions' },
        button(T.exportCsv, () => void exportCount('csv'), { icon: 'file-spreadsheet', disabled: !summary.rows.length }),
        button(T.exportJson, () => void exportCount('json'), { icon: 'braces', disabled: !summary.rows.length }),
        canClose ? button(T.close, () => void closeCount(), { kind: 'primary', icon: 'lock', disabled: !summary.rows.length || busy }) : null,
      ),
      isOpen && !canClose ? el('p', { class: 'sk-hint' }, T.cannotClose) : null,
    ),
  );
  if (active) document.querySelector('#sk-code').focus();
}

function fileName(extension) {
  const base = String(current ? current.data.nombre : T.stockFile).replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'stock';
  return `${base}.${extension}`;
}

async function exportCount(kind) {
  await refreshProducts();
  const summary = summarize(lines, products, current.data.estado !== T.open);
  if (kind === 'csv') {
    await trebello.ui.download(fileName('csv'), trebello.files.csv(exportRows(summary, columnLabels())));
    return;
  }
  await trebello.ui.download(fileName('json'), {
    recuento: { id: current.id, nombre: current.data.nombre, zona: current.data.zona || null, estado: current.data.estado, cerrado: current.data.cerrado || null },
    totales: { productos: summary.rows.length, unidades: summary.units, diferencias: summary.differences, valorCentimos: summary.value },
    lineas: summary.rows.map((row) => ({
      codigo: row.codigo,
      nombre: row.nombre || (row.product && row.product.data.nombre) || null,
      referencia: (row.product && row.product.data.referencia) || null,
      teorico: row.expected,
      contado: row.contado,
      diferencia: row.diff,
      motivo: row.reason || null,
      costeCentimos: row.cost,
    })),
  });
}

async function exportStock() {
  const all = await listAll('productos', { order: 'nombre' });
  const rows = [[T.colCode, T.colName, T.colBrand, T.colReference, T.colCategory, T.colLocation, T.colStock, T.colMinimum, T.colCost, T.colPrice]];
  for (const item of all) {
    const data = item.data;
    rows.push([data.codigo, data.nombre || '', data.marca || '', data.referencia || '', data.categoria || '', data.ubicacion || '', Number(data.stock) || 0, Number(data.minimo) || 0, euros(data.coste), euros(data.pvp)]);
  }
  await trebello.ui.download(`${T.stockFile}.csv`, trebello.files.csv(rows));
}

async function closeCount() {
  if (busy) return;
  busy = true;
  try {
    lines = await listAll('lineas', { where: { recuento: current.id }, order: 'createdAt' });
    await refreshProducts();
    const summary = summarize(lines, products);
    const ok = await trebello.ui.confirm(fill(T.closeAsk, { n: summary.differences, value: money(summary.value) }), { title: T.close, confirm: T.closeConfirm });
    if (!ok) return;
    const steps = closingSteps(current.id, summary, Date.now());
    for (let at = 0; at < steps.length; at += BATCH) await trebello.records.batch(steps.slice(at, at + BATCH));
    current = await trebello.records.update('recuentos', current.id, { estado: T.closed, cerrado: Date.now(), unidades: summary.units, diferencias: summary.differences, valor: summary.value });
    trebello.ui.toast(fill(T.closedToast, { n: summary.differences }), 'success');
  } catch (error) {
    trebello.ui.toast(error && error.code === 'conflict' ? T.closeConflict : T.failed, 'danger');
  } finally {
    busy = false;
    await load();
  }
}

trebello.on('change', (change) => {
  if (!change || change.collection !== 'productos' || !current) return;
  if (change.deleted) return;
  const record = change.record;
  if (record && record.data && record.data.codigo && products.has(record.data.codigo)) {
    products.set(record.data.codigo, record);
    render();
  }
});

trebello.on('nav', (nav) => {
  const next = queryId(nav);
  if (next === wanted) return;
  wanted = next;
  void load();
});

await load();
