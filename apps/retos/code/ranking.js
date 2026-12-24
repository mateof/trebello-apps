const DAY = 86400000;
const ctx = trebello.context;
const fill = (template, values) => template.replace(/\{(\w+)\}/g, (_match, key) => String(values[key] ?? ''));
const style = document.createElement('style');
style.textContent = `
.rt{display:flex;flex-direction:column;gap:1rem}
.rt-top{display:flex;align-items:center;gap:.5rem;flex-wrap:wrap}
.rt-top h2{flex:1;margin:0;font-size:1.1rem;min-width:9rem}
.rt-btn{min-height:2.5rem;padding:0 .9rem;border-radius:999px;border:1px solid var(--t-border);background:var(--t-surface-strong);color:var(--t-fg);font:inherit;cursor:pointer}
.rt-btn.primary{background:var(--t-accent);border-color:var(--t-accent);color:#fff}
.rt-list{display:flex;flex-direction:column;gap:.5rem;margin:0;padding:0;list-style:none}
.rt-row{border:1px solid var(--t-border);border-radius:var(--t-radius);background:var(--t-surface-strong);padding:.65rem .8rem;display:grid;grid-template-columns:2rem 1fr auto;gap:.25rem .6rem;align-items:center}
.rt-pos{font-weight:700;font-size:1.1rem;text-align:center}
.rt-row small{grid-column:2 / 4;color:var(--t-muted)}
.rt-bar{grid-column:2 / 4;height:.45rem;border-radius:999px;background:var(--t-surface-sunken);overflow:hidden}
.rt-bar span{display:block;height:100%;background:var(--t-app)}
.rt-card{border:1px solid var(--t-border);border-radius:var(--t-radius);background:var(--t-surface-strong);padding:.8rem;display:flex;flex-direction:column;gap:.4rem}
.rt-empty{color:var(--t-muted);text-align:center;padding:1.5rem .5rem}
`;
document.head.append(style);

function el(tag, attrs, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs || {})) {
    if (value === undefined || value === null || value === false) continue;
    if (key === 'class') node.className = value;
    else if (key === 'style') node.setAttribute('style', value);
    else if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else node.setAttribute(key, value);
  }
  for (const child of children.flat()) if (child !== null && child !== undefined && child !== false) node.append(child instanceof Node ? child : String(child));
  return node;
}

function weekStart(offset) {
  const now = new Date();
  const local = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const monday = local - ((new Date(local).getUTCDay() + 6) % 7) * DAY;
  return monday + now.getTimezoneOffset() * 60000 + offset * 7 * DAY;
}

let offset = 0;

async function render() {
  const start = weekStart(offset);
  const end = start + 7 * DAY;
  const [activities, challenges] = await Promise.all([trebello.records.listAll('actividades', { order: '-fecha' }, { max: 5000 }), trebello.records.list('retos', { limit: 20 })]);
  const rows = weekRanking(activities, start, end);
  const best = rows[0] ? rows[0].km : 0;
  const label = offset === 0 ? T.thisWeek : offset === -1 ? T.lastWeek : fill(T.weekOf, { date: trebello.format.date(start, { dateOnly: true }) });
  const now = Date.now();
  const active = challenges.items.filter((item) => typeof item.data.hasta !== 'number' || item.data.hasta + DAY > now);
  trebello.root.replaceChildren(
    el(
      'div',
      { class: 'rt' },
      el(
        'div',
        { class: 'rt-top' },
        el('button', { type: 'button', class: 'rt-btn', 'aria-label': T.previous, onclick: () => { offset -= 1; void render(); } }, '‹'),
        el('h2', {}, label),
        offset < 0 ? el('button', { type: 'button', class: 'rt-btn', 'aria-label': T.next, onclick: () => { offset += 1; void render(); } }, '›') : null,
        ctx.collections.actividades.can.create ? el('button', { type: 'button', class: 'rt-btn primary', onclick: () => void trebello.ui.openRecord({ collection: 'actividades', mode: 'create', initial: { fecha: Date.now(), origen: T.manual } }) }, T.add) : null,
      ),
      rows.length
        ? el(
            'ol',
            { class: 'rt-list' },
            rows.map((row, index) =>
              el(
                'li',
                { class: 'rt-row' },
                el('span', { class: 'rt-pos' }, index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : String(index + 1)),
                el('strong', {}, row.persona),
                el('strong', {}, fill(T.km, { n: trebello.format.number(row.km) })),
                el('span', { class: 'rt-bar', 'aria-hidden': 'true' }, el('span', { style: `width:${best ? Math.round((row.km / best) * 100) : 0}%` })),
                el('small', {}, fill(row.actividades === 1 ? T.summaryOne : T.summary, { n: row.actividades, minutes: row.minutos })),
              ),
            ),
          )
        : el('p', { class: 'rt-empty' }, T.empty),
      active.map((challenge) => {
        const progress = challengeProgress(challenge, activities);
        return el(
          'div',
          { class: 'rt-card' },
          el('strong', {}, challenge.data.nombre),
          el('span', {}, fill(T.progress, { km: trebello.format.number(progress.km), goal: trebello.format.number(progress.goal) })),
          el('span', { class: 'rt-bar', 'aria-hidden': 'true' }, el('span', { style: `width:${Math.round(progress.ratio * 100)}%` })),
        );
      }),
    ),
  );
}

await render();
trebello.on('change', () => void render());
