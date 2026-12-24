const ctx = trebello.context;
const can = (collection, grant) => Boolean(ctx.collections[collection] && ctx.collections[collection].can[grant]);
const fill = (template, values) => template.replace(/\{(\w+)\}/g, (_match, key) => String(values[key] ?? ''));
const labels = { yes: T.yes, no: T.no, maybe: T.maybe };

const style = document.createElement('style');
style.textContent = `
.cb{display:flex;flex-direction:column;gap:1rem}
.cb-top{display:flex;gap:.5rem;align-items:center;flex-wrap:wrap}
.cb-top h2{flex:1;margin:0;font-size:1.1rem;min-width:10rem}
.cb-card{border:1px solid var(--t-border);border-radius:var(--t-radius);background:var(--t-surface-strong);padding:.85rem;display:flex;flex-direction:column;gap:.5rem}
.cb-card h3{margin:0;font-size:1rem}
.cb-muted{margin:0;color:var(--t-muted);font-size:.85rem}
.cb-row{display:flex;align-items:center;gap:.5rem;flex-wrap:wrap;padding:.35rem 0;border-top:1px solid var(--t-border)}
.cb-row span{flex:1;min-width:8rem}
.cb-btn{display:inline-flex;align-items:center;gap:.35rem;min-height:2.5rem;padding:0 .8rem;border-radius:999px;border:1px solid var(--t-border);background:var(--t-surface-strong);color:var(--t-fg);font:inherit;cursor:pointer}
.cb-btn[aria-pressed="true"]{background:var(--t-accent-soft);border-color:var(--t-accent)}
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

async function answer(event, player, current, value) {
  try {
    if (current) await trebello.records.update('asistencias', current.id, { respuesta: value });
    else await trebello.records.create('asistencias', { evento: event.id, jugador: player.id, respuesta: value });
    trebello.ui.toast(T.saved, 'success');
  } catch {
    trebello.ui.toast(T.failed, 'danger');
  }
  await render();
}

async function exportIcs(events, teamNames) {
  await trebello.ui.download(`${T.icsFile}.ics`, trebello.files.ics(icsEvents(events, teamNames), { name: ctx.app.name }));
}

let generation = 0;

async function render() {
  const mine = ++generation;
  const [events, players, answers, teams] = await Promise.all([all('eventos', { where: { estado: T.planned }, order: 'inicio' }), all('jugadores', { order: 'nombre' }), all('asistencias'), all('equipos')]);
  const teamNames = new Map(teams.map((team) => [team.id, team.data.nombre]));
  const next = upcoming(events, Date.now(), 14);
  const editable = can('asistencias', 'create') && can('asistencias', 'update');
  if (mine !== generation) return;
  trebello.root.replaceChildren(
    el(
      'div',
      { class: 'cb' },
      el('div', { class: 'cb-top' }, el('h2', {}, T.title), next.length ? el('button', { type: 'button', class: 'cb-btn', onclick: () => void exportIcs(next, teamNames) }, T.exportIcs) : null),
      next.length
        ? next.map((event) => {
            const summary = attendance(event, players, answers, labels);
            return el(
              'div',
              { class: 'cb-card', 'data-event': event.id },
              el('h3', {}, event.data.titulo),
              el('p', { class: 'cb-muted' }, [trebello.format.dateTime(event.data.inicio), event.data.lugar, teamNames.get(event.data.equipo), event.data.rival ? fill(T.vs, { rival: event.data.rival }) : ''].filter(Boolean).join(' · ')),
              el('p', { class: 'cb-muted' }, fill(T.counts, summary)),
              summary.rows.length
                ? summary.rows.map((row) =>
                    el(
                      'div',
                      { class: 'cb-row', 'data-player': row.player.id },
                      el('span', {}, row.player.data.nombre),
                      [T.yes, T.no, T.maybe].map((value) =>
                        el('button', { type: 'button', class: 'cb-btn', disabled: !editable, 'aria-pressed': String(Boolean(row.answer && row.answer.data.respuesta === value)), onclick: () => void answer(event, row.player, row.answer, value) }, value),
                      ),
                    ),
                  )
                : el('p', { class: 'cb-muted' }, T.noPlayers),
            );
          })
        : el('p', { class: 'cb-muted' }, T.none),
    ),
  );
}

let timer = null;
trebello.on('change', (change) => {
  if (!change || !['eventos', 'jugadores', 'asistencias'].includes(change.collection)) return;
  clearTimeout(timer);
  timer = setTimeout(() => void render(), 300);
});

await render();
