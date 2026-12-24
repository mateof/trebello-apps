const kinds = ctx.collections.documentos.fields.tipo.values;

const docStyle = document.createElement('style');
docStyle.textContent = `
.sk-price{width:6.5rem}
.sk-flow{font-size:.85rem;text-align:end;min-width:7rem}
.sk-flow b{display:block;font-size:1rem}
.sk-flow .neg{color:var(--t-color-rose)}
.sk-kind{display:inline-flex;align-items:center;gap:.3rem;font-size:.8rem;color:var(--t-muted)}
`;
document.head.append(docStyle);

const docLabels = () => ({
  date: T.colDate,
  kind: T.colKind,
  number: T.colNumber,
  party: T.colParty,
  code: T.colCode,
  name: T.colName,
  quantity: T.colQuantity,
  price: T.colPrice,
  amount: T.colAmount,
});

let docs = [];
let currentDoc = null;
let docLines = [];
let docProducts = new Map();
let stopDocWatch = null;
let docBusy = false;
let docCode = '';

const docQueryId = (nav) => (nav && nav.query && typeof nav.query.d === 'string' && nav.query.d ? nav.query.d : null);
let wantedDoc = docQueryId(ctx.nav);

function dateText(ms) {
  return ms ? trebello.format.dateTime(ms) : '';
}

async function openDoc(id) {
  wantedDoc = id;
  await loadDocs();
  await trebello.nav.set({ query: id ? { d: id } : {}, push: true }).catch(() => null);
}

async function refreshDocProducts() {
  docProducts = await productsByCode(docLines.map((line) => line.data.codigo));
}

async function loadDocs() {
  if (stopDocWatch) {
    stopDocWatch();
    stopDocWatch = null;
  }
  currentDoc = wantedDoc ? await trebello.records.get('documentos', wantedDoc).catch(() => null) : null;
  if (!currentDoc) {
    docs = await listAll('documentos', { order: '-createdAt' });
    docLines = [];
    renderDocHome();
    return;
  }
  docLines = await listAll('doclineas', { where: { documento: currentDoc.id }, order: 'createdAt' });
  await refreshDocProducts();
  renderDoc();
  if (trebello.records.watch) {
    stopDocWatch = trebello.records.watch('doclineas', { where: { documento: currentDoc.id }, order: 'createdAt' }, async (items) => {
      const before = new Set(docLines.map((line) => line.data.codigo));
      docLines = items;
      if (items.some((line) => !before.has(line.data.codigo))) await refreshDocProducts();
      renderDoc();
    });
  }
}

function renderDocHome() {
  const drafts = docs.filter((item) => item.data.estado !== T.confirmed);
  const done = docs.filter((item) => item.data.estado === T.confirmed).slice(0, 15);
  const kind = el('select', {}, kinds.map((value) => el('option', { value }, value)));
  const number = el('input', { placeholder: T.docNumberPlaceholder, maxLength: 60 });
  const party = el('input', { placeholder: T.partyPlaceholder, maxLength: 120 });
  const create = async () => {
    const created = await trebello.records.create('documentos', { tipo: kind.value, numero: number.value.trim(), tercero: party.value.trim(), fecha: Date.now(), estado: T.draft });
    await openDoc(created.id);
  };
  const item = (record) =>
    el(
      'button',
      { type: 'button', class: 'sk-item open', onclick: () => void openDoc(record.id) },
      el(
        'span',
        { class: 'sk-main' },
        el('strong', {}, [record.data.tipo, record.data.numero].filter(Boolean).join(' · ')),
        el('small', {}, [record.data.tercero, dateText(record.data.confirmado || record.data.fecha)].filter(Boolean).join(' · ') || T.noParty),
      ),
      record.data.estado === T.confirmed ? el('span', { class: 'sk-diff' }, el('b', {}, fill(T.unitsShort, { n: record.data.unidades ?? 0 })), typeof record.data.importe === 'number' ? money(record.data.importe) : '') : null,
    );
  trebello.root.replaceChildren(
    el(
      'div',
      { class: 'sk' },
      el('div', { class: 'sk-top' }, el('h2', {}, T.docsTitle), button(T.exportHistory, () => void exportHistory(), { icon: 'file-spreadsheet' })),
      can('documentos', 'create')
        ? el(
            'div',
            { class: 'sk-card' },
            el('h3', {}, T.newDoc),
            el(
              'div',
              { class: 'sk-line' },
              el('label', { class: 'sk-field' }, el('span', {}, T.docKind), kind),
              el('label', { class: 'sk-field' }, el('span', {}, T.docNumber), number),
              el('label', { class: 'sk-field' }, el('span', {}, T.party), party),
            ),
            button(T.createDoc, () => void create(), { kind: 'primary', icon: 'plus' }),
          )
        : null,
      el('h3', {}, T.drafts),
      drafts.length ? el('div', { class: 'sk-list' }, drafts.map(item)) : el('p', { class: 'sk-empty' }, T.noDrafts),
      done.length ? el('h3', {}, T.confirmedDocs) : null,
      done.length ? el('div', { class: 'sk-list' }, done.map(item)) : null,
    ),
  );
}

async function findDocProduct(code) {
  const page = await trebello.records.list('productos', { where: { codigo: code }, limit: 1 });
  return page.items[0] || null;
}

async function askDocName(product) {
  const name = await trebello.ui.prompt(T.nameAsk, { title: fill(T.nameTitle, { code: product.data.codigo }), placeholder: T.namePlaceholder });
  if (!name || !name.trim()) return product;
  const updated = await trebello.records.update('productos', product.id, { nombre: name.trim().slice(0, 200), busqueda: T.manual });
  docProducts.set(updated.data.codigo, updated);
  for (const line of docLines.filter((item) => item.data.producto === product.id)) await trebello.records.update('doclineas', line.id, { nombre: updated.data.nombre }).catch(() => null);
  return updated;
}

async function addDocCode(raw, quantity) {
  const code = cleanCode(raw);
  if (!code || !currentDoc || docBusy) return;
  const adjust = documentSign(currentDoc.data.tipo) === 0;
  const parsed = Math.trunc(Number(quantity) || 1);
  const amount = adjust ? parsed || 1 : Math.max(1, Math.abs(parsed));
  docBusy = true;
  try {
    const existing = docLines.find((line) => line.data.codigo === code);
    if (existing) {
      const fresh = await trebello.records.get('doclineas', existing.id);
      await trebello.records.update('doclineas', existing.id, { cantidad: (Number(fresh.data.cantidad) || 0) + amount }, { expectedVersion: fresh.version });
      trebello.ui.toast(fill(T.docAdded, { n: signed(amount), name: fresh.data.nombre || code }), 'success');
      return;
    }
    let product = docProducts.get(code) || (await findDocProduct(code));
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
        product = await findDocProduct(code);
        if (!product) throw error;
      }
    }
    if (isNew && !GTIN.test(code)) product = await askDocName(product);
    docProducts.set(code, product);
    const price = product.data[priceField(currentDoc.data.tipo)];
    const line = await trebello.records.create('doclineas', { documento: currentDoc.id, producto: product.id, codigo: code, nombre: product.data.nombre || '', cantidad: amount, ...(typeof price === 'number' ? { precio: price } : {}) });
    docLines = [...docLines.filter((item) => item.id !== line.id), line];
    trebello.ui.toast(fill(isNew && GTIN.test(code) ? T.searchingToast : T.docAdded, { code, n: signed(amount), name: product.data.nombre || code }), isNew && GTIN.test(code) ? 'info' : 'success');
  } catch (error) {
    trebello.ui.toast(error && error.code === 'conflict' ? T.conflict : T.failed, 'danger');
  } finally {
    docBusy = false;
    renderDoc();
  }
}

async function scanDoc() {
  const reading = await trebello.ui.scan({ formats: FORMATS, reason: T.scanReason });
  if (reading && reading.text) await addDocCode(reading.text, document.querySelector('#sk-doc-qty') ? document.querySelector('#sk-doc-qty').value : 1);
}

async function setDocQuantity(row, value) {
  const adjust = documentSign(currentDoc.data.tipo) === 0;
  const target = adjust ? Math.trunc(Number(value) || 0) : Math.max(0, Math.trunc(Number(value) || 0));
  const [first, ...rest] = row.lines;
  try {
    const fresh = await trebello.records.get('doclineas', first.id);
    const others = rest.reduce((sum, line) => sum + (Number(line.data.cantidad) || 0), 0);
    await trebello.records.update('doclineas', first.id, { cantidad: target - others }, { expectedVersion: fresh.version });
  } catch {
    trebello.ui.toast(T.conflict, 'danger');
  }
}

async function setDocPrice(row, text) {
  const cents = parseEuros(text);
  for (const line of row.lines) await trebello.records.update('doclineas', line.id, { precio: cents }).catch(() => null);
}

async function removeDocRow(row) {
  if (!(await trebello.ui.confirm(fill(T.removeDocAsk, { name: row.nombre || row.codigo }), { tone: 'danger', confirm: T.remove }))) return;
  for (const line of row.lines) await trebello.records.delete('doclineas', line.id).catch(() => null);
}

function docRowView(row, editable) {
  const data = (row.product && row.product.data) || {};
  const title = row.nombre || data.nombre;
  const unit = row.lines.find((line) => typeof line.data.precio === 'number');
  const price = el('input', { class: 'sk-price', inputMode: 'decimal', value: unit ? (unit.data.precio / 100).toFixed(2) : '', placeholder: T.pricePlaceholder, 'aria-label': fill(T.priceOf, { name: title || row.codigo }), disabled: !editable, onchange: (event) => void setDocPrice(row, event.target.value) });
  const qty = el('input', { type: 'number', inputMode: 'numeric', value: row.cantidad, 'aria-label': fill(T.quantityOf, { name: title || row.codigo }), disabled: !editable, onchange: (event) => void setDocQuantity(row, event.target.value) });
  return el(
    'div',
    { class: `sk-item${editable && row.after < 0 ? ' off' : ''}`, 'data-code': row.codigo },
    el('div', { class: 'sk-main' }, title ? el('strong', {}, title) : el('em', {}, data.busqueda === T.searching ? T.searchingName : T.noName), el('small', {}, [row.codigo, data.referencia, data.ubicacion].filter(Boolean).join(' · '))),
    el(
      'div',
      { class: 'sk-qty' },
      editable ? button('−', () => void setDocQuantity(row, row.cantidad - 1), { aria: fill(T.minusOf, { name: title || row.codigo }) }) : null,
      qty,
      editable ? button('+', () => void setDocQuantity(row, row.cantidad + 1), { aria: fill(T.plusOf, { name: title || row.codigo }) }) : null,
    ),
    price,
    el('div', { class: 'sk-flow' }, el('b', { class: editable && row.after < 0 ? 'neg' : '' }, signed(row.change)), editable ? fill(T.stockFlow, { before: row.before, after: row.after }) : ''),
    editable ? button('', () => void removeDocRow(row), { icon: 'trash', kind: 'danger', aria: fill(T.removeOf, { name: title || row.codigo }) }) : null,
  );
}

function renderDoc() {
  if (!currentDoc) return;
  const draft = currentDoc.data.estado !== T.confirmed;
  const editable = draft && can('doclineas', 'update');
  const summary = documentSummary(currentDoc.data.tipo, docLines, docProducts);
  const active = document.activeElement && document.activeElement.id === 'sk-doc-code';
  const adjust = summary.sign === 0;
  const code = el('input', {
    id: 'sk-doc-code',
    value: docCode,
    placeholder: T.codePlaceholder,
    autocomplete: 'off',
    enterKeyHint: 'go',
    oninput: (event) => {
      docCode = event.target.value;
    },
    onkeydown: (event) => {
      if (event.key !== 'Enter') return;
      event.preventDefault();
      const value = event.target.value;
      docCode = '';
      void addDocCode(value, document.querySelector('#sk-doc-qty').value);
    },
  });
  const quantity = el('input', { id: 'sk-doc-qty', type: 'number', inputMode: 'numeric', ...(adjust ? {} : { min: 1 }), value: document.querySelector('#sk-doc-qty') ? document.querySelector('#sk-doc-qty').value : 1 });
  const canConfirm = draft && can('productos', 'update') && can('movimientos', 'create') && can('documentos', 'update');
  const negative = summary.rows.filter((row) => row.after < 0).length;
  trebello.root.replaceChildren(
    el(
      'div',
      { class: 'sk' },
      el(
        'div',
        { class: 'sk-top' },
        button(T.backDocs, () => void openDoc(null), { icon: 'arrow-left' }),
        el('h2', {}, [currentDoc.data.tipo, currentDoc.data.numero].filter(Boolean).join(' · ')),
        el('span', { class: 'sk-hint' }, [currentDoc.data.tercero, draft ? T.draft : T.confirmed].filter(Boolean).join(' · ')),
      ),
      draft && can('doclineas', 'create')
        ? el(
            'div',
            { class: 'sk-card' },
            button(T.scan, () => void scanDoc(), { kind: 'primary big', icon: 'scan-barcode', disabled: docBusy }),
            el(
              'div',
              { class: 'sk-line' },
              el('label', { class: 'sk-field', style: 'flex:3' }, el('span', {}, T.code), code),
              el('label', { class: 'sk-field', style: 'flex:1;min-width:5rem' }, el('span', {}, adjust ? T.unitsSigned : T.units), quantity),
              button(T.add, () => {
                const value = code.value;
                docCode = '';
                void addDocCode(value, quantity.value);
              }),
            ),
            el('p', { class: 'sk-hint' }, adjust ? T.adjustHint : T.voiceHint),
          )
        : null,
      el(
        'div',
        { class: 'sk-stats' },
        el('div', { class: 'sk-stat' }, el('small', {}, T.statProducts), el('strong', {}, String(summary.rows.length))),
        el('div', { class: 'sk-stat' }, el('small', {}, T.statUnits), el('strong', {}, String(summary.units))),
        el('div', { class: 'sk-stat' }, el('small', {}, T.statAmount), el('strong', {}, money(summary.amount))),
      ),
      negative && draft ? el('p', { class: 'sk-hint', role: 'status' }, fill(T.negativeWarning, { n: negative })) : null,
      summary.rows.length ? el('div', { class: 'sk-list' }, summary.rows.map((row) => docRowView(row, editable))) : el('p', { class: 'sk-empty' }, T.emptyDoc),
      el(
        'div',
        { class: 'sk-actions' },
        button(T.exportCsv, () => void exportDoc('csv'), { icon: 'file-spreadsheet', disabled: !summary.rows.length }),
        button(T.exportJson, () => void exportDoc('json'), { icon: 'braces', disabled: !summary.rows.length }),
        canConfirm ? button(T.confirmDoc, () => void confirmDoc(), { kind: 'primary', icon: 'check', disabled: !summary.rows.length || docBusy }) : null,
        draft && can('documentos', 'delete') ? button(T.deleteDoc, () => void deleteDoc(), { kind: 'danger', icon: 'trash' }) : null,
      ),
      draft && !canConfirm ? el('p', { class: 'sk-hint' }, T.cannotConfirm) : null,
    ),
  );
  if (active) document.querySelector('#sk-doc-code').focus();
}

function docFile(extension) {
  const base = [currentDoc.data.tipo, currentDoc.data.numero].filter(Boolean).join('-').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'documento';
  return `${base}.${extension}`;
}

async function exportDoc(kind) {
  const date = dateText(currentDoc.data.confirmado || currentDoc.data.fecha);
  if (kind === 'csv') {
    await trebello.ui.download(docFile('csv'), trebello.files.csv(documentRows([{ document: currentDoc, lines: docLines, date }], docLabels())));
    return;
  }
  await refreshDocProducts();
  const summary = documentSummary(currentDoc.data.tipo, docLines, docProducts);
  await trebello.ui.download(docFile('json'), {
    documento: { id: currentDoc.id, tipo: currentDoc.data.tipo, numero: currentDoc.data.numero || null, tercero: currentDoc.data.tercero || null, estado: currentDoc.data.estado, fecha: currentDoc.data.fecha || null, confirmado: currentDoc.data.confirmado || null },
    totales: { productos: summary.rows.length, unidades: summary.units, importeCentimos: summary.amount },
    lineas: summary.rows.map((row) => ({ codigo: row.codigo, nombre: row.nombre || (row.product && row.product.data.nombre) || null, cantidad: row.cantidad, cambio: row.change, precioCentimos: (row.lines.find((line) => typeof line.data.precio === 'number') || { data: {} }).data.precio ?? null })),
  });
}

async function exportHistory() {
  const confirmed = (await listAll('documentos', { where: { estado: T.confirmed }, order: '-confirmado' })).slice(0, 500);
  const entries = [];
  for (const item of confirmed) entries.push({ document: item, lines: await listAll('doclineas', { where: { documento: item.id }, order: 'createdAt' }), date: dateText(item.data.confirmado || item.data.fecha) });
  await trebello.ui.download(`${T.historyFile}.csv`, trebello.files.csv(documentRows(entries, docLabels())));
}

async function deleteDoc() {
  if (!(await trebello.ui.confirm(T.deleteDocAsk, { tone: 'danger', confirm: T.deleteDoc }))) return;
  for (const line of docLines) await trebello.records.delete('doclineas', line.id).catch(() => null);
  await trebello.records.delete('documentos', currentDoc.id).catch(() => null);
  await openDoc(null);
}

async function confirmDoc() {
  if (docBusy) return;
  docBusy = true;
  try {
    docLines = await listAll('doclineas', { where: { documento: currentDoc.id }, order: 'createdAt' });
    await refreshDocProducts();
    const summary = documentSummary(currentDoc.data.tipo, docLines, docProducts);
    const ok = await trebello.ui.confirm(fill(T.confirmAsk, { n: summary.rows.length, units: summary.units, kind: currentDoc.data.tipo }), { title: T.confirmDoc, confirm: T.confirmDoc });
    if (!ok) return;
    const at = Date.now();
    const steps = documentSteps(currentDoc, summary, at);
    for (let index = 0; index < steps.length; index += BATCH) await trebello.records.batch(steps.slice(index, index + BATCH));
    currentDoc = await trebello.records.update('documentos', currentDoc.id, { estado: T.confirmed, confirmado: at, unidades: summary.units, importe: summary.amount });
    trebello.ui.toast(fill(T.confirmedToast, { n: summary.rows.length }), 'success');
  } catch (error) {
    trebello.ui.toast(error && error.code === 'conflict' ? T.confirmConflict : T.failed, 'danger');
  } finally {
    docBusy = false;
    await loadDocs();
  }
}

trebello.on('change', (change) => {
  if (!change || change.collection !== 'productos' || !currentDoc || change.deleted) return;
  const record = change.record;
  if (record && record.data && record.data.codigo && docProducts.has(record.data.codigo)) {
    docProducts.set(record.data.codigo, record);
    renderDoc();
  }
});

trebello.on('nav', (nav) => {
  const next = docQueryId(nav);
  if (next === wantedDoc) return;
  wantedDoc = next;
  void loadDocs();
});

await loadDocs();
