const ctx = trebello.context;
const kinds = { in: T.kindIn, out: T.kindOut, pauseStart: T.kindPauseStart, pauseEnd: T.kindPauseEnd, fix: T.originFix };
const fill = (template, values) => template.replace(/\{(\w+)\}/g, (_match, key) => String(values[key] ?? ''));

const style = document.createElement('style');
style.textContent = `
.jr{display:flex;flex-direction:column;gap:1rem}
.jr h2{margin:0;font-size:1.1rem}
.jr-card{border:1px solid var(--t-border);border-radius:var(--t-radius);background:var(--t-surface-strong);padding:1rem;display:flex;flex-direction:column;gap:.75rem}
.jr-state{display:flex;align-items:center;gap:.6rem;font-size:1.05rem;font-weight:600}
.jr-dot{width:.8rem;height:.8rem;border-radius:999px;background:var(--t-muted)}
.jr-dot.in{background:var(--t-color-green)}
.jr-dot.pause{background:var(--t-color-amber)}
.jr-big{display:grid;gap:.6rem;grid-template-columns:repeat(auto-fit,minmax(9rem,1fr))}
.jr-btn{display:inline-flex;align-items:center;justify-content:center;gap:.4rem;min-height:2.75rem;padding:0 1rem;border-radius:999px;border:1px solid var(--t-border);background:var(--t-surface-strong);color:var(--t-fg);font:inherit;cursor:pointer}
.jr-btn.primary{background:var(--t-accent);border-color:var(--t-accent);color:#fff}
.jr-btn.huge{min-height:4rem;font-size:1.1rem;font-weight:600}
.jr-btn:disabled{opacity:.5;cursor:default}
.jr-stats{display:grid;gap:.5rem;grid-template-columns:repeat(auto-fit,minmax(8rem,1fr))}
.jr-stat{border:1px solid var(--t-border);border-radius:var(--t-radius);padding:.6rem .75rem;background:var(--t-surface-strong)}
.jr-stat small{display:block;color:var(--t-muted);font-size:.75rem}
.jr-stat strong{font-size:1.2rem}
.jr-list{display:flex;flex-direction:column;gap:.4rem;margin:0;padding:0;list-style:none}
.jr-list li{display:flex;justify-content:space-between;gap:.75rem;padding:.5rem .75rem;border-radius:calc(var(--t-radius) * .7);background:var(--t-surface-sunken)}
.jr-list small{color:var(--t-muted)}
.jr-muted{color:var(--t-muted);font-size:.85rem;margin:0}
.jr label.jr-check{display:flex;gap:.5rem;align-items:center;min-height:2.5rem}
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

function button(label, onclick, kind, icon, disabled) {
  const node = el('button', { type: 'button', class: `jr-btn ${kind || ''}`.trim(), onclick, disabled });
  if (icon && trebello.ui.icon) node.append(trebello.ui.icon(icon, { size: 18 }));
  node.append(label);
  return node;
}

const me = trebello.people ? await trebello.people.me().catch(() => null) : null;
const myId = me ? me.id : null;
let busy = false;
let locate = Boolean(await trebello.prefs.get('locate').catch(() => false));

async function mine(from) {
  const where = { momento: { $gte: from } };
  if (myId) where.persona = myId;
  const items = await trebello.records.listAll('fichajes', { where, order: 'momento' });
  return myId ? items : items.filter((item) => !item.data.persona);
}

async function punch(kind) {
  if (busy) return;
  busy = true;
  try {
    const data = { tipo: kind, momento: Date.now(), origen: T.originClock };
    if (myId) data.persona = myId;
    if (locate && trebello.ui.locate) {
      const position = await trebello.ui.locate({ reason: T.locateReason, precise: true }).catch(() => null);
      if (position) Object.assign(data, { lat: position.lat, lng: position.lng, precision: Math.round(position.accuracy || 0) });
    }
    await trebello.records.create('fichajes', data);
    trebello.ui.toast(fill(T.punched, { kind, time: clock(data.momento) }), 'success');
  } catch {
    trebello.ui.toast(T.failed, 'danger');
  } finally {
    busy = false;
    await render();
  }
}

async function askFix() {
  const initial = { momento: Date.now() };
  if (myId) initial.persona = myId;
  await trebello.ui.openRecord({ collection: 'correcciones', mode: 'create', initial });
}

async function render() {
  const now = Date.now();
  const week = await mine(startOfWeek(now));
  const today = week.filter((item) => item.data.momento >= startOfDay(now));
  const state = stateOf(today, kinds);
  const todayWorked = sessionsOf(today, kinds, now).reduce((sum, session) => sum + session.workedMs, 0);
  const todayKey = dayKey(now);
  const weekWorked = sessionsOf(week, kinds, now).filter((session) => session.end !== null || session.day === todayKey).reduce((sum, session) => sum + session.workedMs, 0);
  const canPunch = ctx.collections.fichajes.can.create;
  const actions =
    state === 'out'
      ? [button(T.clockIn, () => void punch(kinds.in), 'primary huge', 'log-in', !canPunch || busy)]
      : state === 'pause'
        ? [button(T.backFromPause, () => void punch(kinds.pauseEnd), 'primary huge', 'play', !canPunch || busy)]
        : [button(T.startPause, () => void punch(kinds.pauseStart), 'huge', 'coffee', !canPunch || busy), button(T.clockOut, () => void punch(kinds.out), 'primary huge', 'log-out', !canPunch || busy)];
  const check = el('input', {
    type: 'checkbox',
    checked: locate,
    onchange: async (event) => {
      locate = event.target.checked;
      await trebello.prefs.set('locate', locate).catch(() => null);
    },
  });
  trebello.root.replaceChildren(
    el(
      'div',
      { class: 'jr' },
      el(
        'div',
        { class: 'jr-card' },
        el('div', { class: 'jr-state' }, el('span', { class: `jr-dot ${state}` }), state === 'out' ? T.stateOut : state === 'pause' ? T.statePause : T.stateIn),
        el('div', { class: 'jr-big' }, actions),
        el('label', { class: 'jr-check' }, check, T.saveLocation),
        el('p', { class: 'jr-muted' }, T.legalHint),
      ),
      el(
        'div',
        { class: 'jr-stats' },
        el('div', { class: 'jr-stat' }, el('small', {}, T.todayWorked), el('strong', {}, hoursText(todayWorked))),
        el('div', { class: 'jr-stat' }, el('small', {}, T.weekWorked), el('strong', {}, hoursText(weekWorked))),
      ),
      el(
        'div',
        { class: 'jr-card' },
        el('h2', {}, T.todayEntries),
        today.length
          ? el(
              'ul',
              { class: 'jr-list' },
              today.map((item) => el('li', {}, el('span', {}, item.data.tipo, item.data.sustituido ? el('small', {}, ` · ${T.replaced}`) : null), el('strong', {}, clock(item.data.momento)))),
            )
          : el('p', { class: 'jr-muted' }, T.noEntries),
        ctx.collections.correcciones.can.create ? button(T.askFix, () => void askFix(), '', 'pencil') : null,
      ),
    ),
  );
}

trebello.on('change', (change) => {
  if (change && (change.collection === 'fichajes' || change.collection === 'correcciones')) void render();
});

await render();
