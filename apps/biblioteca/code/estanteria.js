const DAY = 86400000;
const ctx = trebello.context;
const can = (collection, grant) => Boolean(ctx.collections[collection] && ctx.collections[collection].can[grant]);
const ISBN = /^(97[89]\d{10}|\d{9}[\dX])$/;
const FORMATS = ['ean13', 'ean8', 'upca', 'upce', 'code128', 'qr'];
const fill = (template, values) => template.replace(/\{(\w+)\}/g, (_match, key) => String(values[key] ?? ''));
const clean = (value) => String(value || '').replace(/[\s-]/g, '').toUpperCase().slice(0, 40);

const style = document.createElement('style');
style.textContent = `
.bl{display:flex;flex-direction:column;gap:1rem}
.bl h2{margin:0;font-size:1.1rem}
.bl-btn{display:inline-flex;align-items:center;justify-content:center;gap:.4rem;min-height:2.75rem;padding:0 .9rem;border-radius:999px;border:1px solid var(--t-border);background:var(--t-surface-strong);color:var(--t-fg);font:inherit;cursor:pointer}
.bl-btn.primary{background:var(--t-accent);border-color:var(--t-accent);color:#fff;font-weight:600}
.bl-card{border:1px solid var(--t-border);border-radius:var(--t-radius);background:var(--t-surface-strong);padding:1rem;display:flex;flex-direction:column;gap:.6rem}
.bl-line{display:flex;gap:.5rem;flex-wrap:wrap;align-items:flex-end}
.bl input{flex:1;min-width:9rem;min-height:2.75rem;padding:0 .75rem;border-radius:calc(var(--t-radius) * .7);border:1px solid var(--t-border);background:var(--t-surface-sunken);color:var(--t-fg);font:inherit}
.bl-hint{margin:0;color:var(--t-muted);font-size:.8rem}
.bl-chips{display:flex;gap:.4rem;flex-wrap:wrap}
.bl-chip{min-height:2.25rem;padding:0 .8rem;border-radius:999px;border:1px solid var(--t-border);background:transparent;color:var(--t-fg);font:inherit;cursor:pointer}
.bl-chip[aria-pressed="true"]{background:var(--t-accent-soft);border-color:var(--t-accent)}
.bl-list{display:flex;flex-direction:column;gap:.5rem}
.bl-item{border:1px solid var(--t-border);border-radius:var(--t-radius);background:var(--t-surface-strong);padding:.65rem .8rem;display:flex;gap:.6rem;align-items:center;flex-wrap:wrap}
.bl-item.hit{border-color:var(--t-accent);box-shadow:0 0 0 2px var(--t-accent-soft)}
.bl-item.late{border-color:var(--t-color-rose)}
.bl-main{flex:1;min-width:11rem;display:flex;flex-direction:column;gap:.15rem}
.bl-main small{color:var(--t-muted);overflow-wrap:anywhere}
.bl-main em{color:var(--t-muted)}
.bl-loan{font-size:.85rem}
.bl-empty{color:var(--t-muted);text-align:center;padding:1.5rem .5rem}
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

let items = [];
let loans = [];
let filter = 'all';
let search = '';
let hit = null;
let busy = false;

async function load() {
  [items, loans] = await Promise.all([trebello.records.listAll('items', { order: 'titulo' }, { max: 5000 }), trebello.records.listAll('prestamos', { where: { abierto: true } }, { max: 2000 })]);
  render();
}

function loanOf(item) {
  return loans.find((loan) => loan.data.item === item.id) || null;
}

async function addCode(raw) {
  const code = clean(raw);
  if (!code || busy) return;
  busy = true;
  try {
    const existing = items.find((item) => clean(item.data.codigo) === code);
    if (existing) {
      hit = existing.id;
      trebello.ui.toast(fill(T.already, { title: existing.data.titulo || code }), 'info');
      return;
    }
    if (!can('items', 'create')) return;
    if (ISBN.test(code)) {
      const created = await trebello.records.create('items', { codigo: code, tipo: T.book, busqueda: T.searching });
      hit = created.id;
      trebello.ui.toast(T.lookingUp, 'info');
      return;
    }
    const name = await trebello.ui.prompt(T.gameAsk, { title: fill(T.gameTitle, { code }), placeholder: T.gamePlaceholder });
    const created = await trebello.records.create('items', name && name.trim() ? { codigo: code, titulo: name.trim().slice(0, 200), tipo: T.game, busqueda: T.searching } : { codigo: code, tipo: T.other, busqueda: T.notFound });
    hit = created.id;
  } catch {
    trebello.ui.toast(T.failed, 'danger');
  } finally {
    busy = false;
    await load();
  }
}

async function scan() {
  const reading = await trebello.ui.scan({ formats: FORMATS, reason: T.scanReason });
  if (reading && reading.text) await addCode(reading.text);
}

async function lend(item) {
  const person = await trebello.ui.prompt(T.lendAsk, { title: fill(T.lendTitle, { title: item.data.titulo || item.data.codigo }), placeholder: T.lendPlaceholder });
  if (!person || !person.trim()) return;
  const daysText = await trebello.ui.prompt(T.daysAsk, { title: T.daysTitle, value: '14' });
  if (daysText === null) return;
  const days = Math.min(365, Math.max(1, Math.round(Number(daysText) || 14)));
  const today = trebello.dates ? trebello.dates.today() : Date.UTC(new Date().getFullYear(), new Date().getMonth(), new Date().getDate());
  await trebello.records.create('prestamos', { item: item.id, titulo: item.data.titulo || item.data.codigo || '', persona: person.trim().slice(0, 80), desde: Date.now(), vence: today + days * DAY, abierto: true });
  await trebello.records.update('items', item.id, { prestado: true, prestadoA: person.trim().slice(0, 80) });
  trebello.ui.toast(fill(T.lent, { person: person.trim() }), 'success');
  await load();
}

async function giveBack(item) {
  const loan = loanOf(item);
  if (loan) await trebello.records.update('prestamos', loan.id, { abierto: false, devuelto: Date.now() });
  await trebello.records.update('items', item.id, { prestado: false, prestadoA: '' });
  trebello.ui.toast(T.returned, 'success');
  await load();
}

function row(item) {
  const data = item.data;
  const loan = loanOf(item);
  const late = loan && typeof loan.data.vence === 'number' && loan.data.vence < (trebello.dates ? trebello.dates.today() : Date.now());
  const meta = data.tipo === T.game ? [data.jugadores && fill(T.players, { n: data.jugadores }), data.duracion && fill(T.minutes, { n: data.duracion }), data.edad && fill(T.age, { n: data.edad })] : [data.autores, data.editorial, data.anio];
  return el(
    'div',
    { class: `bl-item${hit === item.id ? ' hit' : ''}${late ? ' late' : ''}`, 'data-id': item.id },
    el(
      'div',
      { class: 'bl-main' },
      data.titulo ? el('strong', {}, data.titulo) : el('em', {}, data.busqueda === T.searching ? T.searchingName : T.noName),
      el('small', {}, [data.tipo, ...meta, data.ubicacion].filter(Boolean).join(' · ')),
      loan ? el('span', { class: 'bl-loan' }, fill(late ? T.lateLoan : T.loan, { person: loan.data.persona, date: trebello.format.date(loan.data.vence, { dateOnly: true }) })) : null,
    ),
    can('prestamos', 'create') && can('items', 'update') ? (data.prestado ? el('button', { type: 'button', class: 'bl-btn', onclick: () => void giveBack(item) }, T.giveBack) : el('button', { type: 'button', class: 'bl-btn', onclick: () => void lend(item) }, T.lend)) : null,
  );
}

function render() {
  const query = search.trim().toLowerCase();
  const shown = items.filter((item) => {
    const data = item.data;
    if (filter === 'books' && data.tipo !== T.book) return false;
    if (filter === 'games' && data.tipo !== T.game) return false;
    if (filter === 'lent' && !data.prestado) return false;
    return !query || [data.titulo, data.autores, data.codigo].some((value) => String(value || '').toLowerCase().includes(query));
  });
  if (hit) shown.sort((a, b) => Number(b.id === hit) - Number(a.id === hit));
  const code = el('input', {
    id: 'bl-code',
    placeholder: T.codePlaceholder,
    autocomplete: 'off',
    enterKeyHint: 'go',
    onkeydown: (event) => {
      if (event.key !== 'Enter') return;
      event.preventDefault();
      void addCode(event.target.value);
    },
  });
  const finder = el('input', {
    type: 'search',
    value: search,
    placeholder: T.search,
    'aria-label': T.search,
    oninput: (event) => {
      search = event.target.value;
      render();
      const again = document.querySelector('input[type="search"]');
      if (again) {
        again.focus();
        again.setSelectionRange(again.value.length, again.value.length);
      }
    },
  });
  const chip = (id, label) => el('button', { type: 'button', class: 'bl-chip', 'aria-pressed': String(filter === id), onclick: () => { filter = id; render(); } }, label);
  trebello.root.replaceChildren(
    el(
      'div',
      { class: 'bl' },
      el('h2', {}, T.title),
      can('items', 'create')
        ? el(
            'div',
            { class: 'bl-card' },
            el('button', { type: 'button', class: 'bl-btn primary', onclick: () => void scan() }, T.scan),
            el('div', { class: 'bl-line' }, code, el('button', { type: 'button', class: 'bl-btn', onclick: () => void addCode(code.value) }, T.add)),
            el('p', { class: 'bl-hint' }, T.hint),
          )
        : null,
      el('div', { class: 'bl-line' }, finder),
      el('div', { class: 'bl-chips', role: 'group', 'aria-label': T.filter }, chip('all', T.all), chip('books', T.books), chip('games', T.games), chip('lent', T.lentFilter)),
      shown.length ? el('div', { class: 'bl-list' }, shown.map(row)) : el('p', { class: 'bl-empty' }, items.length ? T.nothing : T.empty),
    ),
  );
}

await load();
trebello.on('change', (change) => {
  if (change && (change.collection === 'items' || change.collection === 'prestamos')) void load();
});
