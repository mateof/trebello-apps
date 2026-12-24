const ctx = trebello.context;
const can = (collection, grant) => Boolean(ctx.collections[collection] && ctx.collections[collection].can[grant]);
const fill = (template, values) => template.replace(/\{(\w+)\}/g, (_match, key) => String(values[key] ?? ''));
const today = () => (trebello.dates ? trebello.dates.today() : Date.UTC(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()));
const kg = (value) => (trebello.format ? trebello.format.number(value) : String(value));

const style = document.createElement('style');
style.textContent = `
.mp{display:flex;flex-direction:column;gap:1rem}
.mp h2{margin:0;font-size:1.1rem}
.mp-card{border:1px solid var(--t-border);border-radius:var(--t-radius);background:var(--t-surface-strong);padding:.9rem;display:flex;flex-direction:column;gap:.6rem}
.mp-head{display:flex;align-items:center;gap:.6rem;flex-wrap:wrap}
.mp-head h3{margin:0;font-size:1.05rem;flex:1}
.mp-muted{margin:0;color:var(--t-muted);font-size:.85rem}
.mp-due{display:flex;justify-content:space-between;gap:.5rem;padding:.4rem .6rem;border-radius:calc(var(--t-radius) * .6);background:var(--t-surface-sunken)}
.mp-due.overdue{border-left:4px solid var(--t-color-rose)}
.mp-due.soon{border-left:4px solid var(--t-color-amber)}
.mp-btn{display:inline-flex;align-items:center;gap:.35rem;min-height:2.5rem;padding:0 .8rem;border-radius:999px;border:1px solid var(--t-border);background:var(--t-surface-strong);color:var(--t-fg);font:inherit;cursor:pointer}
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

let components = false;
if (trebello.components && trebello.sdk.has('t-chart')) {
  try {
    await trebello.components.load();
    components = true;
  } catch {
    components = false;
  }
}

function ageText(age) {
  const months = `${age.months} ${age.months === 1 ? T.month : T.months}`;
  if (!age.years) return months;
  const years = `${age.years} ${age.years === 1 ? T.year : T.years}`;
  return age.months ? `${years} ${T.and} ${months}` : years;
}

const shortDay = Intl.DateTimeFormat.supportedLocalesOf([ctx.locale]).length ? new Intl.DateTimeFormat(ctx.locale, { day: 'numeric', month: 'short', timeZone: 'UTC' }) : null;
const dayLabel = (ms) => (shortDay ? shortDay.format(ms) : new Date(ms).toISOString().slice(5, 10).split('-').reverse().join('/'));

async function addWeight(pet) {
  const text = await trebello.ui.prompt(T.weightAsk, { title: fill(T.weightTitle, { name: pet.data.nombre }), placeholder: '4,2' });
  if (text === null) return;
  const kilos = parseKilos(text);
  if (kilos === null) {
    trebello.ui.toast(T.badWeight, 'danger');
    return;
  }
  try {
    await trebello.records.create('pesos', { mascota: pet.id, fecha: today(), kilos });
    trebello.ui.toast(T.saved, 'success');
  } catch {
    trebello.ui.toast(T.failed, 'danger');
  }
  await render();
}

function petCard(pet, care, weights) {
  const now = Date.now();
  const age = ageOf(pet.data.nacimiento, now);
  const due = care
    .filter((item) => item.data.mascota === pet.id && dueStatus(item.data.proxima, today()) && dueStatus(item.data.proxima, today()) !== 'ok')
    .sort((a, b) => a.data.proxima - b.data.proxima);
  const series = weightSeries(weights, pet.id);
  let chart = null;
  if (components && series.points.length > 1) {
    chart = document.createElement('t-chart');
    chart.setAttribute('type', 'line');
    chart.setAttribute('label', T.weight);
    chart.data = series.points.map((point) => ({ label: dayLabel(point.date), value: point.kilos }));
  }
  return el(
    'div',
    { class: 'mp-card', 'data-pet': pet.id },
    el('div', { class: 'mp-head' }, el('h3', {}, pet.data.nombre), can('pesos', 'create') ? el('button', { type: 'button', class: 'mp-btn', onclick: () => void addWeight(pet) }, T.addWeight) : null),
    el('p', { class: 'mp-muted' }, [pet.data.especie, pet.data.raza, age ? ageText(age) : ''].filter(Boolean).join(' · ')),
    el('strong', {}, T.nextCare),
    due.length
      ? due.map((item) => el('div', { class: `mp-due ${dueStatus(item.data.proxima, today())}` }, el('span', {}, item.data.nombre), el('span', {}, `${dueStatus(item.data.proxima, today()) === 'overdue' ? T.overdue : T.soon} · ${trebello.format.date(item.data.proxima, { dateOnly: true })}`)))
      : el('p', { class: 'mp-muted' }, T.nothingDue),
    el('strong', {}, T.weight),
    series.last
      ? el(
          'p',
          { class: 'mp-muted', 'data-weight': String(series.last.kilos) },
          fill(T.lastWeight, { kilos: kg(series.last.kilos), date: trebello.format.date(series.last.date, { dateOnly: true }) }),
          series.delta !== null && series.delta !== 0 ? ` · ${fill(series.delta > 0 ? T.trendUp : T.trendDown, { delta: kg(series.delta) })}` : '',
        )
      : el('p', { class: 'mp-muted' }, T.noWeights),
    chart,
  );
}

let generation = 0;

async function render() {
  const mine = ++generation;
  const [pets, care, weights] = await Promise.all([all('mascotas', { order: 'nombre' }), all('cuidados'), all('pesos', { order: 'createdAt' })]);
  if (mine !== generation) return;
  trebello.root.replaceChildren(el('div', { class: 'mp' }, el('h2', {}, T.title), pets.length ? pets.map((pet) => petCard(pet, care, weights)) : el('p', { class: 'mp-muted' }, T.noPets)));
}

let timer = null;
trebello.on('change', (change) => {
  if (!change || !['mascotas', 'cuidados', 'pesos'].includes(change.collection)) return;
  clearTimeout(timer);
  timer = setTimeout(() => void render(), 300);
});

await render();
