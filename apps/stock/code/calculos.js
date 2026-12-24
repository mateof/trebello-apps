const GTIN = /^(\d{8}|\d{12,14})$/;
const fill = (template, values) => template.replace(/\{(\w+)\}/g, (_match, key) => String(values[key] ?? ''));
const cleanCode = (value) => String(value || '').replace(/\s+/g, '').slice(0, 64);
const euros = (cents) => (typeof cents === 'number' ? Number((cents / 100).toFixed(2)) : '');
const signed = (n) => (n > 0 ? `+${n}` : String(n));

function summarize(lines, products, frozen) {
  const groups = new Map();
  for (const line of lines) {
    const key = line.data.producto;
    const group = groups.get(key) || { producto: key, codigo: line.data.codigo, nombre: line.data.nombre, contado: 0, lines: [] };
    group.contado += Number(line.data.contado) || 0;
    if (!group.nombre && line.data.nombre) group.nombre = line.data.nombre;
    group.lines.push(line);
    groups.set(key, group);
  }
  let units = 0;
  let differences = 0;
  let value = 0;
  const rows = [];
  for (const group of groups.values()) {
    const product = products.get(group.codigo);
    const expected = product && !frozen ? Number(product.data.stock) || 0 : Number(group.lines[0].data.teorico) || 0;
    const diff = group.contado - expected;
    const cost = product && typeof product.data.coste === 'number' ? product.data.coste : null;
    units += group.contado;
    if (diff !== 0) differences++;
    if (diff !== 0 && cost !== null) value += diff * cost;
    rows.push({ ...group, product, expected, diff, cost, reason: group.lines.map((line) => line.data.motivo).find(Boolean) || '' });
  }
  return { rows, units, differences, value };
}

function exportRows(summary, labels) {
  const header = [labels.code, labels.name, labels.brand, labels.reference, labels.location, labels.expected, labels.counted, labels.difference, labels.reason, labels.cost, labels.diffValue];
  const body = summary.rows.map((row) => {
    const data = (row.product && row.product.data) || {};
    return [row.codigo, row.nombre || data.nombre || '', data.marca || '', data.referencia || '', data.ubicacion || '', row.expected, row.contado, row.diff, row.reason, euros(row.cost), row.cost === null ? '' : euros(row.diff * row.cost)];
  });
  return [header, ...body];
}

function closingSteps(countIdValue, summary, at) {
  const steps = [];
  for (const row of summary.rows) {
    if (!row.product) continue;
    for (const line of row.lines) if (line.data.teorico !== row.expected) steps.push({ op: 'update', collection: 'lineas', id: line.id, data: { teorico: row.expected } });
    if (row.diff === 0) continue;
    steps.push({ op: 'update', collection: 'productos', id: row.product.id, expectedVersion: row.product.version, data: { stock: row.contado } });
    steps.push({
      op: 'create',
      collection: 'movimientos',
      data: { fecha: at, producto: row.product.id, nombre: row.nombre || row.product.data.nombre || '', codigo: row.codigo, cambio: row.diff, antes: row.expected, despues: row.contado, motivo: row.reason || T.countReason, recuento: countIdValue },
    });
  }
  return steps;
}

function documentSign(kind) {
  if (kind === T.docIn || kind === T.docCustomerReturn) return 1;
  if (kind === T.docSale || kind === T.docSupplierReturn) return -1;
  return 0;
}

function priceField(kind) {
  return kind === T.docSale || kind === T.docCustomerReturn ? 'pvp' : 'coste';
}

function parseEuros(text) {
  const clean = String(text ?? '').trim().replace(/\s|€/g, '');
  if (!clean) return null;
  const normalized = clean.includes(',') ? clean.replace(/\./g, '').replace(',', '.') : clean;
  const value = Number(normalized);
  return Number.isFinite(value) && value >= 0 ? Math.round(value * 100) : null;
}

function documentSummary(kind, lines, products) {
  const sign = documentSign(kind);
  const groups = new Map();
  for (const line of lines) {
    const key = line.data.producto;
    const group = groups.get(key) || { producto: key, codigo: line.data.codigo, nombre: line.data.nombre, cantidad: 0, importe: 0, lines: [] };
    const quantity = Number(line.data.cantidad) || 0;
    group.cantidad += quantity;
    if (typeof line.data.precio === 'number') group.importe += quantity * line.data.precio;
    if (!group.nombre && line.data.nombre) group.nombre = line.data.nombre;
    group.lines.push(line);
    groups.set(key, group);
  }
  let units = 0;
  let amount = 0;
  const rows = [];
  for (const group of groups.values()) {
    const product = products.get(group.codigo);
    const before = product ? Number(product.data.stock) || 0 : 0;
    const change = sign === 0 ? group.cantidad : sign * Math.abs(group.cantidad);
    units += Math.abs(group.cantidad);
    amount += group.importe;
    rows.push({ ...group, product, before, change, after: before + change });
  }
  return { rows, units, amount, sign };
}

function documentSteps(document, summary, at) {
  const steps = [];
  const reason = [document.data.tipo, document.data.numero].filter(Boolean).join(' ');
  for (const row of summary.rows) {
    if (!row.product || row.change === 0) continue;
    steps.push({ op: 'update', collection: 'productos', id: row.product.id, expectedVersion: row.product.version, data: { stock: row.after } });
    steps.push({
      op: 'create',
      collection: 'movimientos',
      data: { fecha: at, producto: row.product.id, nombre: row.nombre || row.product.data.nombre || '', codigo: row.codigo, cambio: row.change, antes: row.before, despues: row.after, motivo: reason, documento: document.id },
    });
  }
  return steps;
}

function documentRows(entries, labels) {
  const header = [labels.date, labels.kind, labels.number, labels.party, labels.code, labels.name, labels.quantity, labels.price, labels.amount];
  const rows = [header];
  for (const entry of entries) {
    const sign = documentSign(entry.document.data.tipo);
    for (const line of entry.lines) {
      const quantity = Number(line.data.cantidad) || 0;
      const signed = sign === 0 ? quantity : sign * Math.abs(quantity);
      const price = typeof line.data.precio === 'number' ? line.data.precio : null;
      rows.push([entry.date, entry.document.data.tipo, entry.document.data.numero || '', entry.document.data.tercero || '', line.data.codigo, line.data.nombre || '', signed, euros(price), price === null ? '' : euros(signed * price)]);
    }
  }
  return rows;
}
