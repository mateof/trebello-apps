const DAY = 86400000;
const ctx = trebello.context;
const locale = ctx.locale;
const meals = ctx.collections.menu.fields.momento.values;
const canPlan = ctx.collections.menu.can.create;
const canShop = ctx.collections.compra.can.create;
function dateFormat(options) {
  if (Intl.DateTimeFormat.supportedLocalesOf([locale]).length) return new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' });
  const days = T.weekdays.split(',');
  const months = T.months.split(',');
  return {
    format(ms) {
      const date = new Date(ms);
      const day = days[(date.getUTCDay() + 6) % 7];
      const month = months[date.getUTCMonth()];
      if (options.weekday && options.day) return `${day.slice(0, 3)}, ${date.getUTCDate()} ${month}`;
      if (options.weekday) return day;
      return `${date.getUTCDate()} ${month}`;
    },
  };
}
const dayName = dateFormat({ weekday: 'long' });
const dayDate = dateFormat({ day: 'numeric', month: 'short' });

const style = document.createElement('style');
style.textContent = `
.mw-top{display:flex;align-items:center;gap:.5rem;flex-wrap:wrap;margin-bottom:1rem}
.mw-top h2{flex:1;margin:0;font-size:1.05rem;font-weight:600;min-width:10rem}
.mw-nav{display:inline-flex;gap:.25rem}
.mw-btn{display:inline-flex;align-items:center;gap:.35rem;min-height:2.5rem;padding:0 .8rem;border-radius:999px;border:1px solid var(--t-border);background:var(--t-surface-strong);color:var(--t-fg);font:inherit;cursor:pointer}
.mw-btn:hover{border-color:var(--t-accent)}
.mw-btn.primary{background:var(--t-accent);border-color:var(--t-accent);color:#fff}
.mw-days{display:grid;gap:.75rem;grid-template-columns:repeat(auto-fill,minmax(min(100%,15rem),1fr))}
.mw-day{border:1px solid var(--t-border);border-radius:var(--t-radius);background:var(--t-surface-strong);padding:.75rem;display:flex;flex-direction:column;gap:.5rem}
.mw-day.today{border-color:var(--t-app);box-shadow:0 0 0 2px var(--t-accent-soft)}
.mw-day header{display:flex;justify-content:space-between;align-items:baseline;gap:.5rem}
.mw-day header strong{text-transform:capitalize}
.mw-day header span{color:var(--t-muted);font-size:.85rem}
.mw-slot{display:flex;align-items:center;gap:.5rem;width:100%;min-height:2.75rem;padding:.4rem .6rem;border-radius:calc(var(--t-radius) * .7);border:1px dashed var(--t-border);background:transparent;color:var(--t-muted);font:inherit;text-align:start;cursor:pointer}
.mw-slot.filled{border-style:solid;background:var(--t-surface-sunken);color:var(--t-fg)}
.mw-slot small{display:block;color:var(--t-muted);font-size:.75rem}
.mw-slot .mw-dish{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis}
.mw-panel{margin-top:1rem;border:1px solid var(--t-border);border-radius:var(--t-radius);background:var(--t-surface-strong);padding:1rem;display:flex;flex-direction:column;gap:.6rem}
.mw-panel h3{margin:0;font-size:1rem}
.mw-panel label{display:flex;gap:.6rem;align-items:flex-start;min-height:2.25rem}
.mw-panel label small{color:var(--t-muted)}
.mw-actions{display:flex;gap:.5rem;flex-wrap:wrap}
`;
document.head.append(style);

function todayUtc() {
  const now = new Date();
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
}

function weekOffset() {
  const value = Number(trebello.context.nav?.query?.w ?? 0);
  return Number.isInteger(value) ? value : 0;
}

function weekStart(offset) {
  const today = todayUtc();
  const weekday = (new Date(today).getUTCDay() + 6) % 7;
  return today - weekday * DAY + offset * 7 * DAY;
}

function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key === 'class') node.className = value;
    else if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else if (value !== undefined && value !== null) node.setAttribute(key, value);
  }
  for (const child of children.flat()) if (child !== null && child !== undefined && child !== false) node.append(child instanceof Node ? child : String(child));
  return node;
}

function text(template, values) {
  return template.replace(/\{(\w+)\}/g, (_match, key) => String(values[key] ?? ''));
}

async function listAll(collection, where) {
  const items = [];
  let cursor = null;
  do {
    const page = await trebello.records.list(collection, { where, limit: 200, cursor });
    items.push(...page.items);
    cursor = page.cursor;
  } while (cursor && items.length < 1000);
  return items;
}

function ingredientLines(recipe) {
  return String(recipe?.data?.ingredientes ?? '')
    .split('\n')
    .map((line) => line.replace(/^[\s\-*•·]+/, '').trim())
    .filter(Boolean);
}

let offset = weekOffset();
let picking = null;

async function render() {
  const start = weekStart(offset);
  const end = start + 7 * DAY;
  const [entries, recipes] = await Promise.all([listAll('menu', { fecha: { $gte: start, $lt: end } }), listAll('recetas')]);
  const byId = new Map(recipes.map((recipe) => [recipe.id, recipe]));
  const today = todayUtc();

  const header = el(
    'div',
    { class: 'mw-top' },
    el('h2', {}, text(T.weekOf, { date: dayDate.format(start) })),
    el(
      'div',
      { class: 'mw-nav' },
      el('button', { class: 'mw-btn', type: 'button', 'aria-label': T.previous, onclick: () => move(offset - 1) }, trebello.ui.icon('chevron-left', { size: 18 })),
      offset !== 0 ? el('button', { class: 'mw-btn', type: 'button', onclick: () => move(0) }, T.thisWeek) : null,
      el('button', { class: 'mw-btn', type: 'button', 'aria-label': T.next, onclick: () => move(offset + 1) }, trebello.ui.icon('chevron-right', { size: 18 })),
    ),
    canShop ? el('button', { class: 'mw-btn primary', type: 'button', onclick: () => prepare(entries, byId) }, trebello.ui.icon('shopping-cart', { size: 18 }), T.makeList) : null,
  );

  const days = el('div', { class: 'mw-days' });
  for (let index = 0; index < 7; index++) {
    const date = start + index * DAY;
    const card = el('section', { class: `mw-day${date === today ? ' today' : ''}`, 'aria-label': dayName.format(date) }, el('header', {}, el('strong', {}, dayName.format(date)), el('span', {}, dayDate.format(date))));
    for (const meal of meals) {
      const entry = entries.find((item) => item.data.fecha === date && item.data.momento === meal);
      if (entry) {
        const recipe = entry.data.receta ? byId.get(entry.data.receta) : null;
        const note = recipe && recipe.data.nombre !== entry.data.plato ? el('small', {}, text(T.fromRecipe, { recipe: recipe.data.nombre })) : null;
        card.append(
          el(
            'button',
            { class: 'mw-slot filled', type: 'button', onclick: () => trebello.ui.openRecord({ collection: 'menu', mode: 'view', id: entry.id }) },
            trebello.ui.icon(meal === meals[0] ? 'sun' : 'moon', { size: 16 }),
            el('span', { class: 'mw-dish' }, entry.data.plato, note),
          ),
        );
      } else if (canPlan) {
        card.append(
          el(
            'button',
            { class: 'mw-slot', type: 'button', onclick: () => trebello.ui.openRecord({ collection: 'menu', mode: 'create', initial: { fecha: date, momento: meal } }) },
            trebello.ui.icon('plus', { size: 16 }),
            el('span', { class: 'mw-dish' }, text(T.addMeal, { meal })),
          ),
        );
      }
    }
    days.append(card);
  }

  trebello.root.replaceChildren(header, days, picking ? panel() : '');
}

async function prepare(entries, byId) {
  const pending = await listAll('compra', { comprado: false });
  const known = new Set(pending.map((item) => String(item.data.articulo).toLowerCase()));
  const lines = [];
  const seen = new Set();
  for (const entry of entries) {
    const recipe = entry.data.receta ? byId.get(entry.data.receta) : null;
    for (const line of ingredientLines(recipe)) {
      const key = line.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      lines.push({ line, recipe: recipe.data.nombre, already: known.has(key), chosen: !known.has(key) });
    }
  }
  if (!lines.length) {
    trebello.ui.toast(T.nothing, 'info');
    return;
  }
  picking = lines;
  await render();
}

function panel() {
  const box = el('section', { class: 'mw-panel', 'aria-label': T.panelTitle }, el('h3', {}, T.panelTitle));
  for (const item of picking) {
    const input = el('input', { type: 'checkbox' });
    input.checked = item.chosen;
    input.addEventListener('change', () => {
      item.chosen = input.checked;
      add.textContent = text(T.addN, { n: picking.filter((entry) => entry.chosen).length });
    });
    box.append(el('label', {}, input, el('span', {}, item.line, ' ', el('small', {}, item.already ? T.already : text(T.fromRecipe, { recipe: item.recipe })))));
  }
  const add = el('button', { class: 'mw-btn primary', type: 'button', onclick: () => void save(add) }, text(T.addN, { n: picking.filter((entry) => entry.chosen).length }));
  box.append(el('div', { class: 'mw-actions' }, add, el('button', { class: 'mw-btn', type: 'button', onclick: () => close() }, T.cancel)));
  return box;
}

async function save(button) {
  const chosen = picking.filter((item) => item.chosen);
  button.disabled = true;
  button.textContent = T.adding;
  try {
    for (let index = 0; index < chosen.length; index += 8) {
      await Promise.all(chosen.slice(index, index + 8).map((item) => trebello.records.create('compra', { articulo: item.line.slice(0, 200), para: item.recipe.slice(0, 200), comprado: false })));
    }
  } catch {
    trebello.ui.toast(T.failed, 'danger');
    button.disabled = false;
    button.textContent = text(T.addN, { n: chosen.length });
    return;
  }
  picking = null;
  trebello.ui.toast(text(T.added, { n: chosen.length }), 'success');
  await render();
}

async function close() {
  picking = null;
  await render();
}

async function move(next) {
  offset = next;
  picking = null;
  await trebello.nav.set({ query: next ? { w: String(next) } : {}, push: true });
  await render();
}

trebello.on('change', (change) => {
  if (!picking && (change?.collection === 'menu' || change?.collection === 'recetas' || !change?.collection)) void render();
});
trebello.on('nav', (nav) => {
  const next = Number(nav?.query?.w ?? 0);
  if (Number.isInteger(next) && next !== offset) {
    offset = next;
    picking = null;
    void render();
  }
});
await render();
