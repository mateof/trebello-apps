const ctx = trebello.context;
const can = (collection, grant) => Boolean(ctx.collections[collection] && ctx.collections[collection].can[grant]);
const fill = (template, values) => template.replace(/\{(\w+)\}/g, (_match, key) => String(values[key] ?? ''));
const money = (cents) => (trebello.format ? trebello.format.money(cents, 'EUR') : `${(cents / 100).toFixed(2)} €`);
const monthName = (ms) => `${T.months.split(',')[new Date(ms).getUTCMonth()]} ${new Date(ms).getUTCFullYear()}`;

const style = document.createElement('style');
style.textContent = `
.cv{display:flex;flex-direction:column;gap:1rem}
.cv h2{margin:0;font-size:1.1rem}
.cv h3{margin:0;font-size:.95rem}
.cv-stats{display:grid;gap:.5rem;grid-template-columns:repeat(auto-fit,minmax(8rem,1fr))}
.cv-stat,.cv-card{border:1px solid var(--t-border);border-radius:var(--t-radius);background:var(--t-surface-strong);padding:.75rem}
.cv-stat small{display:block;color:var(--t-muted);font-size:.75rem}
.cv-stat strong{font-size:1.2rem}
.cv-card{display:flex;flex-direction:column;gap:.6rem}
.cv-btn{display:inline-flex;align-items:center;justify-content:center;gap:.4rem;min-height:2.75rem;padding:0 .9rem;border-radius:999px;border:1px solid var(--t-border);background:var(--t-surface-strong);color:var(--t-fg);font:inherit;cursor:pointer}
.cv-btn.primary{background:var(--t-accent);border-color:var(--t-accent);color:#fff}
.cv-btn[aria-pressed="true"]{border-color:var(--t-accent);background:var(--t-accent-soft)}
.cv-row{display:flex;justify-content:space-between;gap:.5rem;align-items:center;padding:.35rem 0;border-bottom:1px solid var(--t-border)}
.cv-row:last-child{border-bottom:0}
.cv-muted{color:var(--t-muted);font-size:.85rem;margin:0}
.cv-bar{height:.5rem;border-radius:999px;background:var(--t-surface-sunken);overflow:hidden}
.cv-bar span{display:block;height:100%;background:var(--t-accent)}
.cv-opts{display:flex;flex-wrap:wrap;gap:.4rem}
.cv select{min-height:2.75rem;padding:0 .75rem;border-radius:calc(var(--t-radius) * .7);border:1px solid var(--t-border);background:var(--t-surface-sunken);color:var(--t-fg);font:inherit}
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

const chosenFlat = new Map();

async function makeFees(flats, fees) {
  const start = monthStart(Date.now());
  const pending = feesToCreate(flats, fees, start, fill(T.feeConcept, { month: monthName(start) }));
  if (!pending.length) {
    trebello.ui.toast(fill(T.feesNone, { month: monthName(start) }), 'info');
    return;
  }
  try {
    for (let at = 0; at < pending.length; at += 25) await trebello.records.batch(pending.slice(at, at + 25).map((data) => ({ op: 'create', collection: 'cuotas', data })));
    trebello.ui.toast(fill(T.feesMade, { n: pending.length }), 'success');
  } catch {
    trebello.ui.toast(T.failed, 'danger');
  }
  await render();
}

async function vote(poll, flatId, option, ballots) {
  const existing = ballots.find((ballot) => ballot.data.votacion === poll.id && ballot.data.piso === flatId);
  try {
    if (existing) await trebello.records.update('votos', existing.id, { opcion: option });
    else await trebello.records.create('votos', { votacion: poll.id, piso: flatId, opcion: option });
    trebello.ui.toast(T.voted, 'success');
  } catch {
    trebello.ui.toast(T.failed, 'danger');
  }
  await render();
}

function pollCard(poll, ballots, flats) {
  const result = tally(poll, ballots, flats);
  const flatId = chosenFlat.get(poll.id) || '';
  const picker = el(
    'select',
    { 'aria-label': T.voteAs, onchange: (event) => { chosenFlat.set(poll.id, event.target.value); void render(); } },
    el('option', { value: '' }, T.pickFlat),
    flats.map((flat) => el('option', { value: flat.id, selected: flat.id === flatId }, flat.data.piso)),
  );
  const current = ballots.find((ballot) => ballot.data.votacion === poll.id && ballot.data.piso === flatId);
  return el(
    'div',
    { class: 'cv-card', 'data-poll': poll.id },
    el('h3', {}, poll.data.pregunta),
    poll.data.cierra ? el('p', { class: 'cv-muted' }, fill(T.closes, { date: trebello.format.date(poll.data.cierra, { dateOnly: true }) })) : null,
    result.options.map((entry) =>
      el(
        'div',
        {},
        el('div', { class: 'cv-row' }, el('span', {}, entry.option), el('strong', {}, entry.count === 1 ? T.voteOne : fill(T.votes, { n: entry.count }))),
        el('div', { class: 'cv-bar' }, el('span', { style: `width:${result.total ? Math.round((entry.count / result.total) * 100) : 0}%` })),
      ),
    ),
    el('p', { class: 'cv-muted' }, result.missing.length ? fill(T.missing, { flats: result.missing.join(', ') }) : T.allVoted),
    can('votos', 'create')
      ? el(
          'div',
          { class: 'cv-opts' },
          picker,
          flatId ? result.options.map((entry) => el('button', { type: 'button', class: 'cv-btn', 'aria-pressed': String(Boolean(current && current.data.opcion === entry.option)), onclick: () => void vote(poll, flatId, entry.option, ballots) }, entry.option)) : null,
        )
      : null,
  );
}

let generation = 0;

async function render() {
  const mine = ++generation;
  const [flats, fees, issues, polls, ballots] = await Promise.all([all('pisos', { order: 'piso' }), all('cuotas'), all('incidencias'), all('votaciones', { where: { estado: T.open } }), all('votos')]);
  const debts = debtsByFlat(flats, fees);
  const unpaid = fees.filter((fee) => !fee.data.pagada);
  const open = issues.filter((issue) => issue.data.estado !== T.solved);
  const start = monthStart(Date.now());
  if (mine !== generation) return;
  trebello.root.replaceChildren(
    el(
      'div',
      { class: 'cv' },
      el('h2', {}, T.title),
      el(
        'div',
        { class: 'cv-stats' },
        el('div', { class: 'cv-stat' }, el('small', {}, T.unpaid), el('strong', {}, `${unpaid.length} · ${money(unpaid.reduce((sum, fee) => sum + (Number(fee.data.importe) || 0), 0))}`)),
        el('div', { class: 'cv-stat' }, el('small', {}, T.openIssues), el('strong', {}, String(open.length))),
        el('div', { class: 'cv-stat' }, el('small', {}, T.openPolls), el('strong', {}, String(polls.length))),
      ),
      can('cuotas', 'create') && flats.length ? el('button', { type: 'button', class: 'cv-btn primary', onclick: () => void makeFees(flats, fees) }, fill(T.makeFees, { month: monthName(start) })) : null,
      el('h3', {}, T.openPolls),
      polls.length ? polls.map((poll) => pollCard(poll, ballots, flats)) : el('p', { class: 'cv-muted' }, T.noPolls),
      el('h3', {}, T.debts),
      el('div', { class: 'cv-card' }, debts.length ? debts.map((entry) => el('div', { class: 'cv-row', 'data-flat': entry.flat }, el('span', {}, entry.name), el('strong', {}, entry.count === 1 ? fill(T.owesOne, { amount: money(entry.amount) }) : fill(T.owes, { n: entry.count, amount: money(entry.amount) })))) : el('p', { class: 'cv-muted' }, T.noDebts)),
    ),
  );
}

let timer = null;
trebello.on('change', (change) => {
  if (!change || !['pisos', 'cuotas', 'incidencias', 'votaciones', 'votos'].includes(change.collection)) return;
  clearTimeout(timer);
  timer = setTimeout(() => void render(), 300);
});

await render();
