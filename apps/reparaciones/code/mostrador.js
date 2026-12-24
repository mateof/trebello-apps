const ctx = trebello.context;
const fill = (template, values) => template.replace(/\{(\w+)\}/g, (_match, key) => String(values[key] ?? ''));
const statuses = ctx.collections.reparaciones.fields.estado.values;
const colors = ctx.collections.reparaciones.fields.estado.valueColors || {};
const FLOW = {
  [T.received]: [T.diagnosing],
  [T.diagnosing]: [T.waitingApproval, T.waitingParts, T.repaired, T.notRepairable],
  [T.waitingApproval]: [T.waitingParts, T.repaired, T.notRepairable],
  [T.waitingParts]: [T.repaired, T.notRepairable],
  [T.repaired]: [T.delivered],
  [T.notRepairable]: [T.delivered],
  [T.delivered]: [],
};
const DONE = new Set([T.delivered]);

const style = document.createElement('style');
style.textContent = `
.rp{display:flex;flex-direction:column;gap:1rem}
.rp-bar{display:flex;gap:.5rem;flex-wrap:wrap}
.rp-bar input{flex:1;min-width:10rem;min-height:2.75rem;padding:0 .75rem;border-radius:.7rem;border:1px solid var(--t-border);background:var(--t-surface-sunken);color:var(--t-fg);font:inherit}
.rp-btn{display:inline-flex;align-items:center;justify-content:center;gap:.4rem;min-height:2.75rem;padding:0 .9rem;border-radius:999px;border:1px solid var(--t-border);background:var(--t-surface-strong);color:var(--t-fg);font:inherit;cursor:pointer}
.rp-btn.primary{background:var(--t-accent);border-color:var(--t-accent);color:#fff}
.rp-list{display:flex;flex-direction:column;gap:.5rem}
.rp-item{display:flex;align-items:center;gap:.75rem;width:100%;text-align:start;border:1px solid var(--t-border);border-radius:var(--t-radius);background:var(--t-surface-strong);padding:.7rem .8rem;color:var(--t-fg);font:inherit;cursor:pointer}
.rp-item[aria-pressed="true"]{border-color:var(--t-accent);box-shadow:0 0 0 2px var(--t-accent-soft)}
.rp-main{flex:1;min-width:0;display:flex;flex-direction:column;gap:.15rem}
.rp-main small{color:var(--t-muted);overflow-wrap:anywhere}
.rp-badge{font-size:.75rem;padding:.15rem .55rem;border-radius:999px;color:#fff;white-space:nowrap}
.rp-card{border:1px solid var(--t-border);border-radius:var(--t-radius);background:var(--t-surface-strong);padding:1rem;display:flex;flex-direction:column;gap:.75rem}
.rp-card h2{margin:0;font-size:1.1rem}
.rp-grid{display:grid;gap:.75rem;grid-template-columns:minmax(0,1fr) auto;align-items:start}
@media (max-width:640px){.rp-grid{grid-template-columns:minmax(0,1fr)}}
.rp-dl{display:grid;grid-template-columns:minmax(5.5rem,max-content) minmax(8rem,1fr);gap:.3rem .8rem;margin:0;font-size:.9rem}
.rp-dl dt{color:var(--t-muted)}
.rp-dl dd{margin:0;overflow-wrap:anywhere}
.rp-qr{display:flex;flex-direction:column;align-items:center;gap:.3rem;font-family:monospace;font-size:1.05rem;letter-spacing:.1em}
.rp-muted{color:var(--t-muted);font-size:.85rem;margin:0}
.rp-empty{color:var(--t-muted);text-align:center;padding:1.5rem .5rem}
`;
document.head.append(style);

function el(tag, attrs, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs || {})) {
    if (value === undefined || value === null || value === false) continue;
    if (key === 'class') node.className = value;
    else if (key === 'style') node.setAttribute('style', value);
    else if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else if (key in node && key !== 'value') node[key] = value;
    else node.setAttribute(key, value === true ? '' : value);
  }
  for (const child of children.flat()) if (child !== null && child !== undefined && child !== false) node.append(child instanceof Node ? child : String(child));
  return node;
}

function button(label, onclick, kind, icon) {
  const node = el('button', { type: 'button', class: `rp-btn ${kind || ''}`.trim(), onclick });
  if (icon && trebello.ui.icon) node.append(trebello.ui.icon(icon, { size: 18 }));
  node.append(label);
  return node;
}

const hasComponents = trebello.components && (await trebello.components.load().then(() => true).catch(() => false));
let repairs = [];
let clients = new Map();
let selected = ctx.nav && ctx.nav.query ? ctx.nav.query.r || null : null;
let search = '';
const money = (cents) => (typeof cents === 'number' ? trebello.format.money(cents, 'EUR') : '');
const deviceOf = (data) => [data.equipo, data.marca, data.modelo].filter(Boolean).join(' ');

async function load() {
  const [items, people] = await Promise.all([trebello.records.listAll('reparaciones', { order: '-createdAt' }), trebello.records.listAll('clientes', { order: 'nombre' })]);
  repairs = items;
  clients = new Map(people.map((client) => [client.id, client]));
}

function matches(repair) {
  if (!search) return !DONE.has(repair.data.estado);
  const text = `${repair.data.numero || ''} ${repair.data.codigo || ''} ${deviceOf(repair.data)} ${repair.data.serie || ''} ${clients.get(repair.data.cliente)?.data.nombre || ''} ${clients.get(repair.data.cliente)?.data.telefono || ''}`.toLowerCase();
  return text.includes(search.toLowerCase());
}

async function choose(id) {
  selected = id;
  await trebello.nav.set({ query: id ? { r: id } : {} }).catch(() => null);
  render();
}

async function scanReceipt() {
  const reading = await trebello.ui.scan({ formats: ['qr', 'code128'], reason: T.scanReason });
  if (!reading) return;
  const code = reading.text.trim().toUpperCase();
  const found = repairs.find((repair) => (repair.data.codigo || '').toUpperCase() === code || (repair.data.numero || '').toUpperCase() === code);
  if (found) await choose(found.id);
  else trebello.ui.toast(fill(T.notFound, { code }), 'danger');
}

async function move(repair, status) {
  const data = { estado: status };
  if (status === T.delivered) data.entregada = Date.now();
  try {
    const fresh = await trebello.records.get('reparaciones', repair.id);
    if (fresh.data.estado !== repair.data.estado) throw new Error('conflict');
    await trebello.records.update('reparaciones', repair.id, data, { expectedVersion: fresh.version });
    trebello.ui.toast(fill(T.moved, { status }), 'success');
  } catch {
    trebello.ui.toast(T.conflict, 'danger');
  }
  await load();
  render();
}

function receiptMarkdown(repair) {
  const data = repair.data;
  const client = clients.get(data.cliente);
  const lines = [
    `# ${fill(T.receiptTitle, { numero: data.numero || '' })}`,
    '',
    `**${ctx.app.name}**`,
    '',
    `- ${T.date}: ${trebello.format.dateTime(data.entrada || Date.now())}`,
    `- ${T.client}: ${client ? client.data.nombre : ''}${client && client.data.telefono ? ` (${client.data.telefono})` : ''}`,
    `- ${T.device}: ${deviceOf(data)}`,
  ];
  if (data.serie) lines.push(`- ${T.serial}: ${data.serie}`);
  if (data.accesorios) lines.push(`- ${T.accessories}: ${data.accesorios}`);
  lines.push(`- ${T.fault}: ${String(data.averia || '').replace(/\n+/g, ' ')}`);
  if (typeof data.presupuesto === 'number') lines.push(`- ${T.estimate}: ${money(data.presupuesto)}`);
  if (data.prevista) lines.push(`- ${T.expected}: ${trebello.format.date(data.prevista, { dateOnly: true })}`);
  lines.push('', `## ${T.trackingCode}: ${data.codigo || ''}`, '', T.receiptTerms, '', `${T.signature}: ______________________`);
  return lines.join('\n');
}

function detail(repair) {
  const data = repair.data;
  const client = clients.get(data.cliente);
  const qr = hasComponents && data.codigo ? el('t-qr', { value: data.codigo, size: '160', label: fill(T.qrLabel, { code: data.codigo }) }) : null;
  const next = FLOW[data.estado] || statuses;
  const canUpdate = ctx.collections.reparaciones.can.update;
  return el(
    'div',
    { class: 'rp-card', 'data-repair': repair.id },
    el('h2', {}, `${data.numero || T.noNumber} · ${deviceOf(data)}`),
    el(
      'div',
      { class: 'rp-grid' },
      el(
        'dl',
        { class: 'rp-dl' },
        el('dt', {}, T.status),
        el('dd', { class: 'rp-status' }, data.estado),
        el('dt', {}, T.client),
        el('dd', {}, client ? `${client.data.nombre}${client.data.telefono ? ` · ${client.data.telefono}` : ''}` : ''),
        data.serie ? [el('dt', {}, T.serial), el('dd', {}, data.serie)] : null,
        el('dt', {}, T.fault),
        el('dd', {}, data.averia || ''),
        typeof data.presupuesto === 'number' ? [el('dt', {}, T.estimate), el('dd', {}, `${money(data.presupuesto)} · ${data.aprobacion || ''}`)] : null,
        data.garantia ? [el('dt', {}, T.rma), el('dd', {}, [data.rmaEstado, data.rma].filter(Boolean).join(' · '))] : null,
      ),
      el('div', { class: 'rp-qr' }, qr, data.codigo || ''),
    ),
    canUpdate && next.length ? el('div', { class: 'rp-bar' }, next.map((status) => button(status, () => void move(repair, status), status === T.delivered ? 'primary' : ''))) : null,
    el(
      'div',
      { class: 'rp-bar' },
      button(T.printReceipt, () => void trebello.ui.print({ title: fill(T.receiptTitle, { numero: data.numero || '' }), markdown: receiptMarkdown(repair) }), '', 'printer'),
      button(T.openSheet, () => void trebello.ui.openRecord({ collection: 'reparaciones', mode: canUpdate ? 'edit' : 'view', id: repair.id }), '', 'square-pen'),
    ),
    el('p', { class: 'rp-muted' }, T.qrHint),
  );
}

function render() {
  const current = repairs.find((repair) => repair.id === selected) || null;
  const input = el('input', {
    type: 'search',
    placeholder: T.searchPlaceholder,
    'aria-label': T.search,
    oninput: (event) => {
      search = event.target.value;
      renderList();
    },
  });
  input.value = search;
  const list = el('div', { class: 'rp-list' });
  function renderList() {
    const items = repairs.filter(matches);
    list.replaceChildren(
      ...(items.length
        ? items.map((repair) =>
            el(
              'button',
              { type: 'button', class: 'rp-item', 'aria-pressed': String(repair.id === selected), onclick: () => void choose(repair.id) },
              el('span', { class: 'rp-main' }, el('strong', {}, `${repair.data.numero || T.noNumber} · ${deviceOf(repair.data)}`), el('small', {}, clients.get(repair.data.cliente)?.data.nombre || '')),
              el('span', { class: 'rp-badge', style: `background:var(--t-color-${colors[repair.data.estado] || 'slate'})` }, repair.data.estado),
            ),
          )
        : [el('p', { class: 'rp-empty' }, search ? T.noMatch : T.noActive)]),
    );
  }
  renderList();
  trebello.root.replaceChildren(
    el(
      'div',
      { class: 'rp' },
      el(
        'div',
        { class: 'rp-bar' },
        ctx.collections.reparaciones.can.create ? button(T.newRepair, () => void trebello.ui.openRecord({ collection: 'reparaciones', mode: 'create', initial: { estado: T.received, entrada: Date.now() } }), 'primary', 'plus') : null,
        button(T.scan, () => void scanReceipt(), '', 'scan-qr-code'),
      ),
      el('div', { class: 'rp-bar' }, input),
      current ? detail(current) : null,
      list,
    ),
  );
}

trebello.on('change', async (change) => {
  if (change && (change.collection === 'reparaciones' || change.collection === 'clientes')) {
    await load();
    render();
  }
});

await load();
render();
