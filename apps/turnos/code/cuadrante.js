const ctx = trebello.context;
const fill = (template, values) => template.replace(/\{(\w+)\}/g, (_match, key) => String(values[key] ?? ''));
const weekdays = T.weekdays.split(',');
const months = T.months.split(',');
const canEdit = ctx.collections.turnos.can.create && ctx.collections.turnos.can.delete;

const style = document.createElement('style');
style.textContent = `
.tq{display:flex;flex-direction:column;gap:1rem}
.tq-top{display:flex;align-items:center;gap:.5rem;flex-wrap:wrap}
.tq-top h2{flex:1;margin:0;font-size:1.05rem;min-width:9rem}
.tq-btn{display:inline-flex;align-items:center;justify-content:center;gap:.35rem;min-height:2.5rem;padding:0 .85rem;border-radius:999px;border:1px solid var(--t-border);background:var(--t-surface-strong);color:var(--t-fg);font:inherit;cursor:pointer}
.tq-btn[aria-pressed="true"]{background:var(--t-accent-soft);border-color:var(--t-accent)}
.tq-btn.primary{background:var(--t-accent);border-color:var(--t-accent);color:#fff}
.tq-scroll{overflow-x:auto;border:1px solid var(--t-border);border-radius:var(--t-radius);background:var(--t-surface-strong)}
.tq table{border-collapse:collapse;width:100%;font-size:.85rem}
.tq th,.tq td{border-bottom:1px solid var(--t-border);padding:.35rem;text-align:center;white-space:nowrap}
.tq th.name,.tq td.name{text-align:start;position:sticky;left:0;background:var(--t-surface-strong);min-width:7rem}
.tq th.today{color:var(--t-accent)}
.tq td.cell button{width:100%;min-width:2.4rem;min-height:2.4rem;border-radius:.5rem;border:1px dashed var(--t-border);background:transparent;color:var(--t-muted);font:inherit;cursor:pointer}
.tq td.cell button.filled{border-style:solid;color:#fff;font-weight:600}
.tq td.cell button.clash{outline:2px solid var(--t-color-rose)}
.tq td.total{font-weight:600}
.tq td.total.over{color:var(--t-color-rose)}
.tq td.total.under{color:var(--t-color-amber)}
.tq-panel{border:1px solid var(--t-border);border-radius:var(--t-radius);background:var(--t-surface-strong);padding:1rem;display:flex;flex-direction:column;gap:.6rem}
.tq-panel h3{margin:0;font-size:.95rem}
.tq-types{display:flex;gap:.4rem;flex-wrap:wrap}
.tq-line{display:flex;gap:.5rem;flex-wrap:wrap;align-items:center}
.tq select{min-height:2.5rem;padding:0 .6rem;border-radius:.6rem;border:1px solid var(--t-border);background:var(--t-surface-sunken);color:var(--t-fg);font:inherit}
.tq-muted{color:var(--t-muted);font-size:.85rem;margin:0}
`;
document.head.append(style);

function el(tag, attrs, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs || {})) {
    if (value === undefined || value === null || value === false) continue;
    if (key === 'class') node.className = value;
    else if (key === 'style') node.setAttribute('style', value);
    else if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else if (key in node) node[key] = value;
    else node.setAttribute(key, value === true ? '' : value);
  }
  for (const child of children.flat()) if (child !== null && child !== undefined && child !== false) node.append(child instanceof Node ? child : String(child));
  return node;
}

function button(label, onclick, extra = {}) {
  return el('button', { type: 'button', class: `tq-btn ${extra.kind || ''}`.trim(), onclick, 'aria-pressed': extra.pressed, 'aria-label': extra.aria, disabled: extra.disabled }, label);
}

let mode = ctx.nav && ctx.nav.query && ctx.nav.query.v === 'month' ? 'month' : 'week';
let anchor = utcToday(Date.now());
let picking = null;
let data = { people: [], types: new Map(), shifts: [] };

const colorOf = (name) => (name ? `var(--t-color-${name})` : 'var(--t-accent)');
const shortOf = (type) => String(type.data.abreviatura || type.data.nombre || '?').slice(0, 3);

function title(period) {
  const from = new Date(period.from);
  if (mode === 'month') return `${months[from.getUTCMonth()]} ${from.getUTCFullYear()}`;
  const last = new Date(period.to - DAY);
  return fill(T.weekOf, { from: `${from.getUTCDate()} ${months[from.getUTCMonth()].slice(0, 3)}`, to: `${last.getUTCDate()} ${months[last.getUTCMonth()].slice(0, 3)}` });
}

async function load(period) {
  const [people, types, shifts] = await Promise.all([
    trebello.records.listAll('personas', { order: 'nombre' }),
    trebello.records.listAll('tipos', { order: 'inicio' }),
    trebello.records.listAll('turnos', { where: { fecha: { $gte: period.from - 7 * DAY, $lt: period.to + 60 * DAY } } }),
  ]);
  data = { people: people.filter((person) => person.data.activa !== false), types: new Map(types.map((type) => [type.id, type])), shifts };
}

async function assign(person, day, type) {
  const existing = data.shifts.filter((shift) => shift.data.persona === person.id && shift.data.fecha === day);
  try {
    for (const shift of existing) await trebello.records.delete('turnos', shift.id);
    if (type) await trebello.records.create('turnos', { persona: person.id, tipo: type.id, fecha: day });
  } catch {
    trebello.ui.toast(T.failed, 'danger');
  }
  picking = null;
  await render();
}

async function exportIcs(personId) {
  const person = data.people.find((item) => item.id === personId);
  if (!person) return;
  const events = icsEventsOf(data.shifts, data.types, personId, ctx.app.name);
  if (!events.length) {
    trebello.ui.toast(T.nothingToExport, 'info');
    return;
  }
  const saved = await trebello.ui.download(`${T.fileName}-${String(person.data.nombre).replace(/[^\p{L}\p{N}]+/gu, '-')}.ics`, trebello.files.ics(events, { name: `${ctx.app.name} · ${person.data.nombre}` }));
  if (saved) trebello.ui.toast(fill(T.exported, { n: events.length }), 'success');
}

async function render() {
  const period = periodOf(mode, anchor);
  await load(period);
  const today = utcToday(Date.now());
  const days = Array.from({ length: period.days }, (_, index) => period.from + index * DAY);
  const inPeriod = data.shifts.filter((shift) => shift.data.fecha >= period.from && shift.data.fecha < period.to);
  const totals = totalsOf(inPeriod, data.types, period.from, period.to);
  const clashes = clashesOf(inPeriod, data.types);
  const head = el(
    'tr',
    {},
    el('th', { class: 'name' }, T.person),
    days.map((day) => {
      const date = new Date(day);
      return el('th', { class: day === today ? 'today' : '' }, `${weekdays[(date.getUTCDay() + 6) % 7].slice(0, 2)} ${date.getUTCDate()}`);
    }),
    el('th', {}, T.hours),
  );
  const rows = data.people.map((person) => {
    const worked = totals.get(person.id) || 0;
    const expected = expectedMinutes(person, period.days);
    const cells = days.map((day) => {
      const shift = inPeriod.find((item) => item.data.persona === person.id && item.data.fecha === day);
      const type = shift ? data.types.get(shift.data.tipo) : null;
      const label = type ? shortOf(type) : '·';
      const aria = fill(type ? T.cellFilled : T.cellEmpty, { person: person.data.nombre, day: new Date(day).getUTCDate(), shift: type ? type.data.nombre : '' });
      return el(
        'td',
        { class: 'cell' },
        el(
          'button',
          {
            type: 'button',
            class: `${type ? 'filled' : ''}${shift && clashes.has(shift.id) ? ' clash' : ''}`,
            style: type ? `background:${colorOf(type.data.color)}` : '',
            'aria-label': aria,
            disabled: !canEdit,
            onclick: () => {
              picking = { person, day };
              void render();
            },
          },
          label,
        ),
      );
    });
    const state = expected && worked > expected ? 'over' : expected && worked < expected ? 'under' : '';
    return el('tr', { 'data-person': person.id }, el('td', { class: 'name' }, person.data.nombre), cells, el('td', { class: `total ${state}`.trim() }, expected ? `${hoursLabel(worked)}/${hoursLabel(expected)}` : hoursLabel(worked)));
  });
  const select = el('select', { 'aria-label': T.exportFor }, data.people.map((person) => el('option', { value: person.id }, person.data.nombre)));
  trebello.root.replaceChildren(
    el(
      'div',
      { class: 'tq' },
      el(
        'div',
        { class: 'tq-top' },
        button('‹', () => {
          anchor = shiftPeriod(mode, anchor, -1);
          void render();
        }, { aria: T.previous }),
        el('h2', {}, title(period)),
        button('›', () => {
          anchor = shiftPeriod(mode, anchor, 1);
          void render();
        }, { aria: T.next }),
        button(T.today, () => {
          anchor = today;
          void render();
        }),
        button(T.week, () => {
          mode = 'week';
          void render();
        }, { pressed: String(mode === 'week') }),
        button(T.month, () => {
          mode = 'month';
          void render();
        }, { pressed: String(mode === 'month') }),
      ),
      data.people.length && data.types.size
        ? el('div', { class: 'tq-scroll' }, el('table', {}, el('thead', {}, head), el('tbody', {}, rows)))
        : el('p', { class: 'tq-muted' }, T.setupHint),
      clashes.size ? el('p', { class: 'tq-muted' }, T.clashHint) : null,
      picking
        ? el(
            'div',
            { class: 'tq-panel' },
            el('h3', {}, fill(T.pickTitle, { person: picking.person.data.nombre, day: new Date(picking.day).getUTCDate() })),
            el(
              'div',
              { class: 'tq-types' },
              [...data.types.values()].map((type) => el('button', { type: 'button', class: 'tq-btn', style: `border-color:${colorOf(type.data.color)}`, onclick: () => void assign(picking.person, picking.day, type) }, `${type.data.nombre} · ${type.data.inicio || ''}-${type.data.fin || ''}`)),
              button(T.free, () => void assign(picking.person, picking.day, null)),
              button(T.cancel, () => {
                picking = null;
                void render();
              }),
            ),
          )
        : null,
      data.people.length ? el('div', { class: 'tq-line' }, select, button(T.exportIcs, () => void exportIcs(select.value), { kind: 'primary' })) : null,
      el('p', { class: 'tq-muted' }, T.icsHint),
    ),
  );
}

trebello.on('change', (change) => {
  if (change && ['turnos', 'personas', 'tipos'].includes(change.collection) && !picking) void render();
});

await render();
