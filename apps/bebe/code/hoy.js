const ctx = trebello.context;
const can = (collection, grant) => Boolean(ctx.collections[collection] && ctx.collections[collection].can[grant]);
const fill = (template, values) => template.replace(/\{(\w+)\}/g, (_match, key) => String(values[key] ?? ''));
const kinds = { breast: T.breast, bottle: T.bottleKind, nappy: T.nappy, sleep: T.sleepKind };
const DAY_MS = 86400000;

const style = document.createElement('style');
style.textContent = `
.bb{display:flex;flex-direction:column;gap:1rem}
.bb-top{display:flex;align-items:center;gap:.5rem;flex-wrap:wrap}
.bb-top h2{flex:1;margin:0;font-size:1.1rem}
.bb select{min-height:2.75rem;padding:0 .75rem;border-radius:calc(var(--t-radius) * .7);border:1px solid var(--t-border);background:var(--t-surface-sunken);color:var(--t-fg);font:inherit}
.bb-grid{display:grid;gap:.6rem;grid-template-columns:repeat(auto-fit,minmax(9rem,1fr))}
.bb-tap{min-height:4.25rem;border-radius:var(--t-radius);border:1px solid var(--t-border);background:var(--t-surface-strong);color:var(--t-fg);font:inherit;font-size:1rem;font-weight:600;cursor:pointer}
.bb-tap.sleep{background:var(--t-accent);border-color:var(--t-accent);color:#fff}
.bb-tap:disabled{opacity:.5}
.bb-stats{display:grid;gap:.5rem;grid-template-columns:repeat(auto-fit,minmax(7rem,1fr))}
.bb-stat{border:1px solid var(--t-border);border-radius:var(--t-radius);background:var(--t-surface-strong);padding:.6rem .75rem}
.bb-stat small{display:block;color:var(--t-muted);font-size:.75rem}
.bb-stat strong{font-size:1.15rem}
.bb-muted{margin:0;color:var(--t-muted);font-size:.9rem}
.bb-row{display:flex;align-items:center;gap:.5rem;padding:.45rem 0;border-bottom:1px solid var(--t-border)}
.bb-row span{flex:1}
.bb-del{min-height:2.5rem;min-width:2.5rem;border-radius:999px;border:1px solid var(--t-border);background:transparent;color:var(--t-fg);cursor:pointer}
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

function dayStart() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
}

let babyId = null;

async function log(data) {
  if (!babyId) return;
  try {
    await trebello.records.create('registros', { bebe: babyId, inicio: Date.now(), ...data });
    trebello.ui.toast(T.saved, 'success');
  } catch {
    trebello.ui.toast(T.failed, 'danger');
  }
  await render();
}

async function bottle() {
  const text = await trebello.ui.prompt(T.bottleAsk, { title: T.bottle, placeholder: '120' });
  if (text === null) return;
  const ml = parseMl(text);
  if (ml === null) {
    trebello.ui.toast(T.badMl, 'danger');
    return;
  }
  await log({ tipo: kinds.bottle, ml });
}

async function toggleSleep(open) {
  if (!open) return log({ tipo: kinds.sleep });
  try {
    await trebello.records.update('registros', open.id, { fin: Date.now() });
    trebello.ui.toast(T.saved, 'success');
  } catch {
    trebello.ui.toast(T.failed, 'danger');
  }
  await render();
}

function describe(entry) {
  const time = trebello.format.time(entry.data.inicio);
  const extra = entry.data.lado || entry.data.panal || (entry.data.ml ? fill(T.mlValue, { n: entry.data.ml }) : '') || (typeof entry.data.fin === 'number' ? `→ ${trebello.format.time(entry.data.fin)}` : '');
  return [time, entry.data.tipo, extra].filter(Boolean).join(' · ');
}

let generation = 0;
let openNow = null;
let grid = null;
let sleepButton = null;

function buildGrid() {
  sleepButton = el('button', { type: 'button', class: 'bb-tap sleep', onclick: () => void toggleSleep(openNow) }, T.sleepStart);
  grid = el(
    'div',
    { class: 'bb-grid' },
    el('button', { type: 'button', class: 'bb-tap', onclick: () => void log({ tipo: kinds.breast, lado: T.left }) }, T.breastLeft),
    el('button', { type: 'button', class: 'bb-tap', onclick: () => void log({ tipo: kinds.breast, lado: T.right }) }, T.breastRight),
    el('button', { type: 'button', class: 'bb-tap', onclick: () => void bottle() }, T.bottle),
    el('button', { type: 'button', class: 'bb-tap', onclick: () => void log({ tipo: kinds.nappy, panal: T.wet }) }, `${T.nappy}: ${T.wet}`),
    el('button', { type: 'button', class: 'bb-tap', onclick: () => void log({ tipo: kinds.nappy, panal: T.dirty }) }, `${T.nappy}: ${T.dirty}`),
    el('button', { type: 'button', class: 'bb-tap', onclick: () => void log({ tipo: kinds.nappy, panal: T.mixed }) }, `${T.nappy}: ${T.mixed}`),
    sleepButton,
  );
  return grid;
}

const header = el('div', { class: 'bb-top' });
const status = el('div', {});
const listBox = el('div', {});
const layout = el('div', { class: 'bb' }, header, status, can('registros', 'create') ? buildGrid() : null, el('h3', {}, T.todayList), listBox);

async function render() {
  const mine = ++generation;
  const babies = await all('bebes', { order: 'nombre' });
  if (mine !== generation) return;
  if (!babies.length) {
    trebello.root.replaceChildren(el('div', { class: 'bb' }, el('h2', {}, T.title), el('p', { class: 'bb-muted' }, T.noBaby)));
    return;
  }
  if (!babyId || !babies.some((baby) => baby.id === babyId)) {
    const saved = trebello.prefs ? await trebello.prefs.get('baby').catch(() => null) : null;
    babyId = babies.some((baby) => baby.id === saved) ? saved : babies[0].id;
  }
  const start = dayStart();
  const entries = await all('registros', { where: { bebe: babyId, inicio: { $gte: start - DAY_MS } }, order: 'inicio' });
  if (mine !== generation) return;
  const summary = daySummary(entries, start, start + DAY_MS, kinds);
  const last = lastFeed(entries, kinds);
  openNow = openSleep(entries, kinds);
  const sleep = split(summary.sleepMinutes);
  const since = last ? split((Date.now() - last.data.inicio) / 60000) : null;
  const today = entries.filter((entry) => entry.data.inicio >= start).sort((a, b) => b.data.inicio - a.data.inicio);
  header.replaceChildren(
    el('h2', {}, T.title),
    babies.length > 1
      ? el(
          'select',
          {
            'aria-label': T.pickBaby,
            onchange: (event) => {
              babyId = event.target.value;
              if (trebello.prefs) void trebello.prefs.set('baby', babyId);
              void render();
            },
          },
          babies.map((baby) => el('option', { value: baby.id, selected: baby.id === babyId }, baby.data.nombre)),
        )
      : el('strong', {}, babies[0].data.nombre),
  );
  status.replaceChildren(
    el('p', { class: 'bb-muted', 'data-last': '' }, since ? fill(T.lastFeed, { time: since.h ? fill(T.ago, since) : fill(T.agoMin, since) }) : T.noFeed),
    openNow ? el('p', { class: 'bb-muted' }, fill(T.sleeping, { time: trebello.format.time(openNow.data.inicio) })) : '',
    el(
      'div',
      { class: 'bb-stats' },
      el('div', { class: 'bb-stat' }, el('small', {}, T.feeds), el('strong', { 'data-stat': 'feeds' }, String(summary.feeds))),
      el('div', { class: 'bb-stat' }, el('small', {}, T.ml), el('strong', { 'data-stat': 'ml' }, fill(T.mlValue, { n: summary.ml }))),
      el('div', { class: 'bb-stat' }, el('small', {}, T.nappies), el('strong', { 'data-stat': 'nappies' }, String(summary.nappies))),
      el('div', { class: 'bb-stat' }, el('small', {}, T.sleep), el('strong', { 'data-stat': 'sleep' }, fill(T.hours, sleep))),
    ),
  );
  if (sleepButton) sleepButton.textContent = openNow ? T.sleepEnd : T.sleepStart;
  listBox.replaceChildren(
    today.length
      ? el(
          'div',
          {},
          today.map((entry) =>
            el(
              'div',
              { class: 'bb-row' },
              el('span', {}, describe(entry)),
              can('registros', 'delete')
                ? el('button', { type: 'button', class: 'bb-del', 'aria-label': fill(T.remove, { what: describe(entry) }), onclick: async () => { await trebello.records.delete('registros', entry.id).catch(() => null); await render(); } }, '×')
                : null,
            ),
          ),
        )
      : el('p', { class: 'bb-muted' }, T.nothing),
  );
  if (trebello.root.firstChild !== layout) trebello.root.replaceChildren(layout);
}

let timer = null;
trebello.on('change', (change) => {
  if (!change || !['bebes', 'registros'].includes(change.collection)) return;
  clearTimeout(timer);
  timer = setTimeout(() => void render(), 300);
});
setInterval(() => void render(), 60000);

await render();
