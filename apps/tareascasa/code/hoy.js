const DAY = 86400000;
const ctx = trebello.context;
const locale = ctx.locale;
const canDo = ctx.collections.hechas.can.create && ctx.collections.tareas.can.update;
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
const dayDate = dateFormat({ weekday: 'short', day: 'numeric', month: 'short' });

const style = document.createElement('style');
style.textContent = `
.ch-wrap{display:flex;flex-direction:column;gap:1.25rem}
.ch-board{display:flex;gap:.5rem;overflow-x:auto;padding-bottom:.25rem}
.ch-score{flex:0 0 auto;min-width:7rem;border-radius:var(--t-radius);padding:.6rem .8rem;background:var(--t-surface-strong);border:1px solid var(--t-border);display:flex;flex-direction:column;gap:.1rem}
.ch-score b{font-size:1.4rem;font-variant-numeric:tabular-nums}
.ch-score span{color:var(--t-muted);font-size:.8rem}
.ch-score.lead{border-color:var(--t-app);box-shadow:0 0 0 2px var(--t-accent-soft)}
.ch-group{display:flex;flex-direction:column;gap:.5rem}
.ch-group h3{margin:0;display:flex;align-items:center;gap:.5rem;font-size:1rem}
.ch-dot{width:.85rem;height:.85rem;border-radius:999px;display:inline-block}
.ch-card{display:flex;align-items:center;gap:.75rem;padding:.75rem;border-radius:var(--t-radius);background:var(--t-surface-strong);border:1px solid var(--t-border)}
.ch-card.late{border-color:var(--t-color-rose)}
.ch-card .ch-text{flex:1;min-width:0}
.ch-card .ch-text small{display:block;color:var(--t-muted)}
.ch-done{min-width:3.25rem;min-height:3.25rem;border-radius:999px;border:0;background:var(--t-accent);color:#fff;display:inline-flex;align-items:center;justify-content:center;cursor:pointer}
.ch-done[disabled]{opacity:.5;cursor:wait}
.ch-empty{padding:1.25rem;border-radius:var(--t-radius);background:var(--t-surface-sunken);text-align:center;color:var(--t-muted)}
.ch-soon{display:flex;flex-direction:column;gap:.35rem}
.ch-soon li{display:flex;justify-content:space-between;gap:.75rem;padding:.4rem 0;border-bottom:1px solid var(--t-border)}
.ch-soon ul{list-style:none;margin:0;padding:0}
.ch-title{margin:0;font-size:.85rem;text-transform:uppercase;letter-spacing:.04em;color:var(--t-muted)}
`;
document.head.append(style);

function todayUtc() {
  const now = new Date();
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
}

function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key === 'class') node.className = value;
    else if (key === 'style') node.setAttribute('style', value);
    else if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else if (value !== undefined && value !== null && value !== false) node.setAttribute(key, value === true ? '' : value);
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

function weekStart() {
  const today = todayUtc();
  return today - ((new Date(today).getUTCDay() + 6) % 7) * DAY;
}

function nextPerson(people, current) {
  if (!people.length) return null;
  const index = people.findIndex((person) => person.id === current);
  return people[(index + 1) % people.length].id;
}

let busy = false;

async function complete(chore, people) {
  if (busy) return;
  busy = true;
  try {
    const today = todayUtc();
    await trebello.records.create('hechas', { titulo: chore.data.titulo, tarea: chore.id, persona: chore.data.responsable ?? null, fecha: today, puntos: chore.data.puntos ?? 0 });
    const every = Number(chore.data.cada ?? 0);
    const patch = every > 0 ? { proxima: today + every * DAY } : { activa: false };
    if (every > 0 && chore.data.rota && people.length > 1) patch.responsable = nextPerson(people, chore.data.responsable);
    await trebello.records.update('tareas', chore.id, patch);
    const who = people.find((person) => person.id === chore.data.responsable);
    trebello.ui.toast(who ? text(T.wellDone, { name: who.data.nombre, points: chore.data.puntos ?? 0 }) : T.done, 'success');
  } catch (error) {
    trebello.ui.toast(error?.code === 'conflict' ? T.changed : T.failed, 'danger');
  } finally {
    busy = false;
    await render();
  }
}

async function render() {
  const today = todayUtc();
  const [people, chores, done] = await Promise.all([
    listAll('personas'),
    listAll('tareas', { activa: true }),
    listAll('hechas', { fecha: { $gte: weekStart() } }),
  ]);
  people.sort((a, b) => (a.data.orden ?? 0) - (b.data.orden ?? 0) || String(a.data.nombre).localeCompare(String(b.data.nombre), locale));
  const byId = new Map(people.map((person) => [person.id, person]));
  const colour = (person) => `var(--t-color-${person?.data.color ?? 'slate'})`;

  const scores = people.map((person) => ({ person, points: done.filter((item) => item.data.persona === person.id).reduce((sum, item) => sum + (item.data.puntos ?? 0), 0) }));
  const best = Math.max(0, ...scores.map((score) => score.points));
  const board = scores.length
    ? el(
        'section',
        { 'aria-label': T.weekScores },
        el('h2', { class: 'ch-title' }, T.weekScores),
        el(
          'div',
          { class: 'ch-board' },
          scores.map(({ person, points }) =>
            el('div', { class: `ch-score${best > 0 && points === best ? ' lead' : ''}`, style: `border-top:4px solid ${colour(person)}` }, el('span', {}, `${person.data.emoji ? `${person.data.emoji} ` : ''}${person.data.nombre}`), el('b', {}, String(points)), el('span', {}, T.points)),
          ),
        ),
      )
    : el('p', { class: 'ch-empty' }, T.noPeople);

  const due = chores.filter((chore) => chore.data.proxima <= today).sort((a, b) => a.data.proxima - b.data.proxima);
  const groups = new Map();
  for (const chore of due) {
    const key = chore.data.responsable && byId.has(chore.data.responsable) ? chore.data.responsable : '';
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(chore);
  }
  const ordered = [...people.map((person) => person.id).filter((id) => groups.has(id)), ...(groups.has('') ? [''] : [])];
  const todayList = el(
    'section',
    { class: 'ch-wrap', 'aria-label': T.today },
    el('h2', { class: 'ch-title' }, T.today),
    due.length
      ? ordered.map((key) => {
          const person = byId.get(key);
          return el(
            'div',
            { class: 'ch-group' },
            el('h3', {}, el('span', { class: 'ch-dot', style: `background:${colour(person)}` }), person ? `${person.data.emoji ? `${person.data.emoji} ` : ''}${person.data.nombre}` : T.nobody),
            groups.get(key).map((chore) => {
              const late = chore.data.proxima < today;
              const button = el('button', { class: 'ch-done', type: 'button', 'aria-label': text(T.markDone, { chore: chore.data.titulo }), disabled: !canDo, onclick: () => void complete(chore, people) }, trebello.ui.icon('check', { size: 24 }));
              return el(
                'div',
                { class: `ch-card${late ? ' late' : ''}` },
                el('div', { class: 'ch-text' }, el('strong', {}, chore.data.titulo), el('small', {}, late ? text(T.lateSince, { date: dayDate.format(chore.data.proxima) }) : text(T.worth, { points: chore.data.puntos ?? 0 }))),
                button,
              );
            }),
          );
        })
      : el('p', { class: 'ch-empty' }, T.allDone),
  );

  const soon = chores.filter((chore) => chore.data.proxima > today && chore.data.proxima <= today + 7 * DAY).sort((a, b) => a.data.proxima - b.data.proxima);
  const upcoming = soon.length
    ? el(
        'section',
        { class: 'ch-soon', 'aria-label': T.soon },
        el('h2', { class: 'ch-title' }, T.soon),
        el(
          'ul',
          {},
          soon.map((chore) => el('li', {}, el('span', {}, chore.data.titulo, ' · ', byId.get(chore.data.responsable)?.data.nombre ?? T.nobody), el('span', { style: 'color:var(--t-muted)' }, dayDate.format(chore.data.proxima)))),
        ),
      )
    : '';

  trebello.root.replaceChildren(el('div', { class: 'ch-wrap' }, board, todayList, upcoming));
}

trebello.on('change', () => {
  if (!busy) void render();
});
await render();
