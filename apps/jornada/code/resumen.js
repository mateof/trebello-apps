const ctx = trebello.context;
const kinds = { in: T.kindIn, out: T.kindOut, pauseStart: T.kindPauseStart, pauseEnd: T.kindPauseEnd, fix: T.originFix };
const fill = (template, values) => template.replace(/\{(\w+)\}/g, (_match, key) => String(values[key] ?? ''));
const months = T.months.split(',');

const style = document.createElement('style');
style.textContent = `
.jr{display:flex;flex-direction:column;gap:1rem}
.jr-top{display:flex;align-items:center;gap:.5rem;flex-wrap:wrap}
.jr-top h2{flex:1;margin:0;font-size:1.1rem;min-width:8rem;text-transform:capitalize}
.jr-btn{display:inline-flex;align-items:center;justify-content:center;gap:.4rem;min-height:2.75rem;padding:0 1rem;border-radius:999px;border:1px solid var(--t-border);background:var(--t-surface-strong);color:var(--t-fg);font:inherit;cursor:pointer}
.jr-btn:disabled{opacity:.5;cursor:default}
.jr-people{display:grid;gap:.75rem;grid-template-columns:repeat(auto-fill,minmax(min(100%,17rem),1fr))}
.jr-person{border:1px solid var(--t-border);border-radius:var(--t-radius);background:var(--t-surface-strong);padding:1rem;display:flex;flex-direction:column;gap:.5rem}
.jr-person h3{margin:0;font-size:1rem}
.jr-row{display:flex;justify-content:space-between;gap:.5rem;font-size:.9rem}
.jr-row span:first-child{color:var(--t-muted)}
.jr-warn{color:var(--t-color-amber);font-size:.85rem}
.jr-actions{display:flex;gap:.5rem;flex-wrap:wrap}
.jr-muted{color:var(--t-muted);text-align:center;padding:1.5rem .5rem;margin:0}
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

function button(label, onclick, icon, disabled, aria) {
  const node = el('button', { type: 'button', class: 'jr-btn', onclick, disabled, 'aria-label': aria });
  if (icon && trebello.ui.icon) node.append(trebello.ui.icon(icon, { size: 18 }));
  node.append(label);
  return node;
}

const queried = ctx.nav && ctx.nav.query && /^\d{4}-\d{2}$/.test(ctx.nav.query.m || '') ? ctx.nav.query.m : null;
let month = queried || monthKey(Date.now());
const people = trebello.people ? await trebello.people.list().catch(() => []) : [];
const names = new Map(people.map((person) => [person.id, person.name]));
const nameOf = (id) => names.get(id) || (id ? T.someone : T.noPerson);

function monthTitle(key) {
  const [year, number] = key.split('-').map(Number);
  return `${months[number - 1]} ${year}`;
}

async function load() {
  const range = monthRange(month);
  const entries = await trebello.records.listAll('fichajes', { where: { momento: { $gte: range.from, $lt: range.to } }, order: 'momento' });
  return sessionsOf(entries, kinds, Math.min(Date.now(), range.to));
}

async function go(delta) {
  month = shiftMonth(month, delta);
  await trebello.nav.set({ query: { m: month } }).catch(() => null);
  await render();
}

function labels() {
  return { person: T.colPerson, day: T.colDay, start: T.colStart, end: T.colEnd, pause: T.colPause, worked: T.colWorked, corrected: T.colCorrected };
}

async function exportCsv() {
  const sessions = await load();
  await trebello.ui.download(`${T.fileName}-${month}.csv`, trebello.files.csv(inspectionRows(sessions, nameOf, labels(), T.yes, T.no)));
}

async function print() {
  const sessions = await load();
  const lines = [`# ${fill(T.printTitle, { month: monthTitle(month) })}`, '', `${T.company}: ${ctx.app.name}`, ''];
  for (const item of summaryOf(sessions)) {
    lines.push(`## ${nameOf(item.persona)}`, '', `- ${T.days}: ${item.days}`, `- ${T.worked}: ${hoursText(item.workedMs)}`, `- ${T.pauses}: ${hoursText(item.pauseMs)}`, '');
    lines.push(`| ${T.colDay} | ${T.colStart} | ${T.colEnd} | ${T.colPause} | ${T.colWorked} |`, '|---|---|---|---|---|');
    for (const session of sessions.filter((entry) => entry.persona === item.persona)) {
      lines.push(`| ${session.day} | ${clock(session.start)} | ${session.end === null ? '' : clock(session.end)} | ${Math.round(session.pauseMs / 60000)} | ${session.end === null ? '' : hoursText(session.workedMs)} |`);
    }
    lines.push('', `${T.signature}: ______________________`, '');
  }
  await trebello.ui.print({ title: fill(T.printTitle, { month: monthTitle(month) }), markdown: lines.join('\n') });
}

async function render() {
  const sessions = await load();
  const summary = summaryOf(sessions).sort((a, b) => nameOf(a.persona).localeCompare(nameOf(b.persona)));
  trebello.root.replaceChildren(
    el(
      'div',
      { class: 'jr' },
      el(
        'div',
        { class: 'jr-top' },
        button('‹', () => void go(-1), null, false, T.previous),
        el('h2', {}, monthTitle(month)),
        button('›', () => void go(1), null, false, T.next),
      ),
      summary.length
        ? el(
            'div',
            { class: 'jr-people' },
            summary.map((item) =>
              el(
                'section',
                { class: 'jr-person', 'data-person': item.persona },
                el('h3', {}, nameOf(item.persona)),
                el('div', { class: 'jr-row' }, el('span', {}, T.days), el('strong', {}, String(item.days))),
                el('div', { class: 'jr-row' }, el('span', {}, T.worked), el('strong', { class: 'jr-worked' }, hoursText(item.workedMs))),
                el('div', { class: 'jr-row' }, el('span', {}, T.pauses), el('strong', {}, hoursText(item.pauseMs))),
                item.corrected ? el('div', { class: 'jr-row' }, el('span', {}, T.correctedDays), el('strong', {}, String(item.corrected))) : null,
                item.open ? el('div', { class: 'jr-warn' }, fill(T.openWarn, { n: item.open })) : null,
              ),
            ),
          )
        : el('p', { class: 'jr-muted' }, T.emptyMonth),
      el('div', { class: 'jr-actions' }, button(T.exportCsv, () => void exportCsv(), 'file-spreadsheet', !sessions.length), button(T.print, () => void print(), 'printer', !sessions.length)),
    ),
  );
}

trebello.on('change', (change) => {
  if (change && change.collection === 'fichajes') void render();
});

await render();
