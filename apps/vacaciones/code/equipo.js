shell();
await trebello.components.load();

const style = el('style');
style.textContent = `
.vt-bar{display:flex;flex-direction:column;gap:.55rem;padding:.45rem 0;background:color-mix(in oklab,var(--t-canvas,var(--t-surface)) 88%,transparent);backdrop-filter:blur(10px)}
.vt-nav{display:flex;align-items:center;gap:.5rem}
.vt-nav h2{flex:1;text-align:center}
.vt-arrow{width:2.75rem;height:2.75rem;border-radius:999px;border:1px solid var(--t-border);background:var(--t-surface-strong);color:var(--t-fg);display:grid;place-items:center;cursor:pointer}
.vt-today{display:flex;align-items:center;gap:.8rem;padding:.85rem 1rem;border-radius:calc(var(--t-radius) * 1.2);background:linear-gradient(120deg,color-mix(in oklab,var(--t-app) 16%,var(--t-surface-strong)),var(--t-surface-strong));border:1px solid var(--t-border)}
.vt-today b{font-size:1.6rem;font-variant-numeric:tabular-nums;letter-spacing:-.02em}
.vt-stack{display:flex}
.vt-stack t-avatar{margin-inline-start:-.45rem;border-radius:999px;box-shadow:0 0 0 2px var(--t-surface-strong)}
.vt-stack t-avatar:first-child{margin-inline-start:0}
.vt-scroll{overflow-x:auto;border-radius:var(--t-radius);border:1px solid var(--t-border);background:var(--t-surface-strong);overscroll-behavior-x:contain;scroll-snap-type:x proximity}
.vt-table{display:grid;position:relative;min-width:max-content}
.vt-cell{height:2.9rem;display:flex;align-items:center;justify-content:center;flex-direction:column;font-size:.68rem;border-inline-end:1px solid color-mix(in oklab,var(--t-border) 55%,transparent);box-sizing:border-box;font-variant-numeric:tabular-nums;scroll-snap-align:start}
.vt-cell small{color:var(--t-muted);font-size:.6rem;text-transform:uppercase}
.vt-head{position:sticky;top:0;background:linear-gradient(var(--t-surface-strong),var(--t-surface-strong)),var(--t-canvas,var(--t-surface));font-weight:650;z-index:1;border-bottom:1px solid var(--t-border)}
.vt-we{background:color-mix(in oklab,var(--t-surface-sunken) 75%,transparent)}
.vt-sh{background:color-mix(in oklab,var(--vt-s) 16%,transparent)}
.vt-now{background:color-mix(in oklab,var(--t-accent) 12%,transparent)}
.vt-head.vt-now{box-shadow:inset 0 -3px 0 var(--t-accent);color:var(--t-accent)}
.vt-name{position:sticky;left:0;z-index:2;background:linear-gradient(var(--t-surface-strong),var(--t-surface-strong)),var(--t-canvas,var(--t-surface));display:flex;align-items:center;gap:.45rem;padding:0 .55rem;height:2.9rem;border-inline-end:1px solid var(--t-border);box-sizing:border-box;min-width:0;box-shadow:6px 0 12px -10px rgba(0,0,0,.35)}
.vt-name span{display:flex;flex-direction:column;min-width:0;font-size:.82rem;font-weight:600}
.vt-name span small{font-weight:500;color:var(--t-muted);font-size:.7rem;font-variant-numeric:tabular-nums}
.vt-name span em{font-style:normal;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.vt-lane{position:relative;display:grid;border-bottom:1px solid color-mix(in oklab,var(--t-border) 55%,transparent)}
.vt-lane .vt-cell{height:2.9rem}
.vt-pill{position:absolute;top:.45rem;height:2rem;border-radius:.7rem;border:0;padding:0 .5rem;display:flex;align-items:center;gap:.3rem;color:#fff;font:inherit;font-size:.72rem;font-weight:650;cursor:pointer;overflow:hidden;white-space:nowrap;background:linear-gradient(135deg,var(--vc-c),color-mix(in oklab,var(--vc-c) 70%,#000));box-shadow:0 6px 14px -8px var(--vc-c);transition:transform .15s}
.vt-pill:hover{transform:translateY(-1px)}
.vt-pill.vc-plan{background:repeating-linear-gradient(135deg,var(--vc-c) 0 6px,color-mix(in oklab,var(--vc-c) 55%,transparent) 6px 12px)}
.vt-pill:focus-visible{outline:2px solid var(--t-fg);outline-offset:1px}
.vt-foot .vt-cell{height:2.2rem;font-weight:700}
.vt-local{position:absolute;top:.45rem;height:2rem;border-radius:.7rem;border:1.5px dashed var(--vc-c);color:var(--vc-c);display:grid;place-items:center;box-sizing:border-box;background:color-mix(in oklab,var(--vc-c) 10%,transparent)}
.vt-heat{width:1.5rem;height:1.5rem;border-radius:.45rem;display:grid;place-items:center;color:var(--t-fg)}
.vt-heat.vt-hot{background:color-mix(in oklab,var(--t-warning) 30%,transparent);color:var(--t-warning)}
.vt-heat.vt-warm{background:var(--t-accent-soft)}
.vt-people{display:flex;flex-direction:column;gap:.55rem}
.vt-person{display:grid;grid-template-columns:auto 1fr auto;gap:.65rem;align-items:center;padding:.7rem .85rem;border-radius:var(--t-radius);background:var(--t-surface-strong);border:1px solid var(--t-border)}
.vt-person .vc-meter{margin-top:.35rem;display:flex}
.vt-person .vc-meter i{background:var(--vc-c)}
.vt-person .vc-meter i+i{opacity:.45}
.vt-kinds{display:flex;flex-wrap:wrap;gap:.3rem;margin-top:.4rem}
.vt-legend{display:flex;flex-wrap:wrap;gap:.4rem}
.vc-d.vt-h1{background:color-mix(in oklab,var(--t-app) 28%,transparent)}
.vc-d.vt-h2{background:color-mix(in oklab,var(--t-app) 55%,transparent);color:#fff}
.vc-d.vt-h3{background:var(--t-app);color:#fff;font-weight:700}
.vt-group{display:flex;flex-direction:column;gap:.5rem}

`;
document.head.append(style);

const today = todayUtc();
let mode = 'mes';
let cursorYear = yearOf(today);
let cursorMonth = new Date(today).getUTCMonth();
let kinds = new Set(KIND_ORDER);
let data = null;

const pull = el('t-pull');
const content = el('div', { class: 'vc' });
pull.append(content);
trebello.root.append(pull);
pull.addEventListener('refresh', (event) => event.detail.wait(render()));
refresher(render);

const modePicker = el('t-segmented', { label: T.show, value: mode, block: true });
modePicker.options = [
  { value: 'mes', label: T.month, icon: 'calendar-days' },
  { value: 'anio', label: T.year, icon: 'layout-grid' },
  { value: 'lista', label: T.list, icon: 'list' },
];
modePicker.addEventListener('change', (event) => {
  mode = event.detail.value;
  void render();
});

const filter = el('t-chips', { label: T.filterKinds, multiple: true, scroll: true });
filter.options = KIND_ORDER.map((key) => ({ value: key, label: V.tipo[key], icon: KINDS[key].icon, color: KINDS[key].color }));
filter.value = [...kinds];
filter.addEventListener('change', (event) => {
  const value = Array.isArray(event.detail.value) ? event.detail.value : [];
  kinds = new Set(value.length ? value : KIND_ORDER);
  void render();
});

const title = el('h2');
const back = el('button', { type: 'button', class: 'vt-arrow', 'aria-label': T.previous, onclick: () => move(-1) }, icon('chevron-left'));
const next = el('button', { type: 'button', class: 'vt-arrow', 'aria-label': T.next, onclick: () => move(1) }, icon('chevron-right'));
const navRow = el('div', { class: 'vt-nav' }, back, title, next);
const toolbar = el('t-sticky', {}, el('div', { class: 'vt-bar' }, modePicker, navRow, filter));

function move(step) {
  if (mode === 'mes') {
    cursorMonth += step;
    if (cursorMonth < 0) {
      cursorMonth = 11;
      cursorYear -= 1;
    }
    if (cursorMonth > 11) {
      cursorMonth = 0;
      cursorYear += 1;
    }
  } else cursorYear += step;
  void render();
}

function visible(info) {
  return kinds.has(info.kind);
}

function todayCard() {
  const out = outOn(data, today).filter((item) => visible(item.info));
  const people = [...new Map(out.map((item) => [item.persona.id, item.persona])).values()];
  const week = new Set();
  for (let day = today + DAY; day <= today + 7 * DAY; day += DAY) for (const item of outOn(data, day)) if (visible(item.info)) week.add(item.persona.id);
  return el(
    'section',
    { class: 'vt-today', 'aria-live': 'polite' },
    el('span', { class: 'vc-ic', style: 'width:2.8rem;height:2.8rem;border-radius:1rem;display:grid;place-items:center;background:var(--t-accent-soft);color:var(--t-accent)' }, icon('tree-palm', 22)),
    el('div', { class: 'vc-grow' }, el('div', { class: 'vc-row', style: 'gap:.4rem' }, el('b', {}, String(people.length)), el('span', { class: 'vc-muted' }, people.length === 1 ? T.outTodayOne : T.outTodayMany)), el('small', { class: 'vc-muted' }, people.length ? people.map((p) => p.data.nombre).join(', ') : T.everyoneIn)),
    people.length ? el('div', { class: 'vt-stack' }, people.slice(0, 5).map((p) => avatar(p))) : null,
    week.size ? el('small', { class: 'vc-muted', style: 'text-align:end;max-width:6rem' }, fill(T.nextWeekN, { n: week.size })) : null,
  );
}

function detailSheet(entry) {
  const info = entryInfo(entry);
  const persona = data.byId.get(info.person);
  const sheet = sheetFor(entryTitle(entry, info));
  const settings = settingsOf(persona);
  const total = countEntry(data, persona, entry);
  const editable = canEditEntry(data, entry);
  sheet.append(
    el(
      'div',
      { class: 'vc-sheet' },
      el('div', { class: 'vc-row' }, avatar(persona, 'md'), el('div', { class: 'vc-grow' }, el('b', {}, persona ? persona.data.nombre : ''), el('div', { class: 'vc-muted', style: 'font-size:.85rem' }, rangeText(info.start, info.end))), kindChip(info.kind)),
      el('div', { class: 'vc-preview' }, icon('calculator', 20), el('span', { class: 'vc-grow' }, el('b', {}, amount(total, unitOf(settings, info.kind))), ' ', info.half !== 'completo' ? V.medio[info.half] : '', info.planned ? ` · ${V.estado.prevista}` : '')),
      entry.data.notas ? el('p', { style: 'margin:0;white-space:pre-wrap' }, entry.data.notas) : null,
      editable
        ? el(
            'div',
            { class: 'vc-actions' },
            el('button', { type: 'button', class: 'vc-btn vc-danger', onclick: () => { sheet.close(); void deleteEntry(entry); } }, icon('trash'), T.delete),
            el('button', { type: 'button', class: 'vc-btn vc-primary', onclick: () => { sheet.close(); setTimeout(() => void entrySheet(data, { persona, entry }), 50); } }, icon('pencil'), T.edit),
          )
        : null,
    ),
  );
  void sheet.show();
}

function daySheet(day) {
  const out = outOn(data, day).filter((item) => visible(item.info));
  const shared = data.days.get(day);
  const towns = [...data.local.values()].map((days) => days.get(day)).filter(Boolean);
  const sheet = sheetFor(fmtDayLong.format(day));
  const rows = out.map((item) =>
    el(
      'button',
      { type: 'button', class: `vc-item${item.info.planned ? ' vc-plan' : ''}`, style: `--vc-c:${colorVar(KINDS[item.info.kind].color)}`, onclick: () => { sheet.close(); setTimeout(() => detailSheet(item.entry), 50); } },
      avatar(item.persona, 'md'),
      el('span', { class: 'vc-grow' }, el('div', { class: 'vc-t' }, item.persona.data.nombre), el('div', { class: 'vc-s' }, `${entryTitle(item.entry, item.info)} · ${rangeText(item.info.start, item.info.end)}`)),
      kindChip(item.info.kind),
    ),
  );
  sheet.append(
    el(
      'div',
      { class: 'vc-sheet' },
      shared ? el('div', { class: 'vc-alert', style: `--vc-c:${colorVar(DAY_KINDS[shared.kind].color)}` }, icon(DAY_KINDS[shared.kind].icon), el('span', {}, `${V.dia[shared.kind]}: ${shared.name}`)) : null,
      ...towns.map((item) => el('div', { class: 'vc-alert', style: `--vc-c:${colorVar(DAY_KINDS[item.kind].color)}` }, icon(DAY_KINDS[item.kind].icon), el('span', {}, fill(T.townDay, { town: item.townName, name: item.name })))),
      rows.length ? el('div', { class: 'vc-list' }, rows) : el('div', { class: 'vc-empty' }, T.everyoneIn),
      data.mine && ctx.collections.ausencias.can.create ? el('div', { class: 'vc-actions' }, el('button', { type: 'button', class: 'vc-btn vc-primary', onclick: () => { sheet.close(); setTimeout(() => void entrySheet(data, { date: day }), 50); } }, icon('calendar-plus'), T.addThatDay)) : null,
    ),
  );
  void sheet.show();
}

function monthView() {
  const count = daysInMonth(cursorYear, cursorMonth);
  const first = monthStart(cursorYear, cursorMonth);
  const last = first + (count - 1) * DAY;
  const cell = 2.35;
  const columns = `minmax(7.5rem,9rem) repeat(${count}, ${cell}rem)`;
  const headCells = [el('div', { class: 'vt-name vt-head', style: 'z-index:3' }, el('span', {}, el('em', {}, T.people)))];
  const lanesBackground = [];
  for (let i = 0; i < count; i += 1) {
    const day = first + i * DAY;
    const shared = data.days.get(day);
    const classes = ['vt-cell'];
    if (weekday(day) >= 5) classes.push('vt-we');
    if (shared) classes.push('vt-sh');
    if (day === today) classes.push('vt-now');
    const styleText = shared ? `--vt-s:${colorVar(DAY_KINDS[shared.kind].color)}` : '';
    headCells.push(el('button', { type: 'button', class: `${classes.join(' ')} vt-head`, style: `${styleText};border-top:0;border-left:0;border-right-width:1px;background-clip:padding-box;cursor:pointer;color:inherit;font:inherit;font-size:.68rem;font-weight:650`, title: shared ? `${V.dia[shared.kind]}: ${shared.name}` : fmtDayLong.format(day), 'aria-label': fmtDayLong.format(day), onclick: () => daySheet(day) }, el('small', {}, fmtWeekdayNarrow.format(day)), String(i + 1)));
    lanesBackground.push({ classes: classes.join(' '), style: styleText });
  }
  const rows = [];
  for (const persona of data.personas) {
    const bal = balance(data, persona, cursorYear);
    const settings = bal.settings;
    const lane = el('div', { class: 'vt-lane', style: `grid-template-columns:repeat(${count}, ${cell}rem);grid-column:2 / -1` }, lanesBackground.map((bg) => el('div', { class: bg.classes, style: bg.style })));
    const items = data.ausencias.filter((entry) => entry.data.persona === persona.id).map((entry) => ({ entry, info: entryInfo(entry) })).filter(({ info }) => info.start !== null && info.end >= first && info.start <= last && visible(info));
    items.sort((a, b) => a.info.start - b.info.start);
    for (const { entry, info } of items) {
      const from = Math.max(info.start, first);
      const to = Math.min(info.end, last);
      const offset = (from - first) / DAY;
      const span = (to - from) / DAY + 1;
      const width = info.half !== 'completo' ? 0.5 : span;
      const shift = info.half === 'tarde' ? 0.5 : 0;
      const meta = KINDS[info.kind];
      lane.append(
        el(
          'button',
          {
            type: 'button',
            class: `vt-pill${info.planned ? ' vc-plan' : ''}`,
            style: `--vc-c:${colorVar(meta.color)};left:calc(${offset + shift} * ${cell}rem + 2px);width:calc(${width} * ${cell}rem - 4px)`,
            title: `${persona.data.nombre}: ${entryTitle(entry, info)} (${rangeText(info.start, info.end)})`,
            'aria-label': `${persona.data.nombre}: ${entryTitle(entry, info)}, ${rangeText(info.start, info.end)}`,
            onclick: () => detailSheet(entry),
          },
          width >= 1 ? icon(meta.icon, 13) : null,
          width >= 2.5 ? entryTitle(entry, info) : null,
        ),
      );
    }
    for (const [day, item] of daysFor(data, persona)) {
      if (day < first || day > last) continue;
      if (item.town && item.kind !== 'cierre') {
        lane.append(el('div', { class: 'vt-local', style: `--vc-c:${colorVar(DAY_KINDS[item.kind].color)};left:calc(${(day - first) / DAY} * ${cell}rem + 3px);width:calc(${cell}rem - 6px)`, title: `${item.townName}: ${item.name}` }, icon(DAY_KINDS[item.kind].icon, 12)));
        continue;
      }
      if (item.kind !== 'cierre' || !kinds.has('vacaciones')) continue;
      if (settings.mode !== 'naturales' && !worksOn(settings, day)) continue;
      lane.append(el('div', { class: 'vt-pill', style: `--vc-c:${colorVar('teal')};left:calc(${(day - first) / DAY} * ${cell}rem + 2px);width:calc(${cell}rem - 4px);opacity:.75;cursor:default`, title: `${V.dia.cierre}: ${item.name}` }, icon('building', 13)));
    }
    rows.push(el('div', { class: 'vt-name' }, avatar(persona), el('span', {}, el('em', {}, persona.data.nombre), el('small', {}, fill(T.leftShort, { n: amount(bal.remaining, bal.unit) })))), lane);
  }
  const foot = [el('div', { class: 'vt-name vt-foot', style: 'height:2.2rem' }, el('span', {}, el('small', {}, T.outCount)))];
  const busy = Math.max(2, Math.ceil(data.personas.length / 2));
  for (let i = 0; i < count; i += 1) {
    const day = first + i * DAY;
    const n = new Set(outOn(data, day).filter((item) => visible(item.info)).map((item) => item.persona.id)).size;
    foot.push(el('div', { class: `vt-cell ${lanesBackground[i].classes}`, style: `${lanesBackground[i].style};height:2.2rem` }, n ? el('span', { class: `vt-heat ${n >= busy ? 'vt-hot' : 'vt-warm'}`, title: fill(T.outOnDay, { n }) }, String(n)) : ''));
  }
  const table = el('div', { class: 'vt-table', style: `grid-template-columns:${columns}` }, headCells, rows, el('div', { class: 'vt-foot', style: 'display:contents' }, foot));
  const scroller = el('div', { class: 'vt-scroll', role: 'region', 'aria-label': fmtMonth.format(first), tabindex: '0' }, table);
  if (today >= first && today <= last) requestAnimationFrame(() => (scroller.scrollLeft = Math.max(0, ((today - first) / DAY - 2) * cell * 16)));
  const legend = el('div', { class: 'vt-legend' }, KIND_ORDER.filter((key) => kinds.has(key)).map((key) => kindChip(key)));
  return [data.personas.length ? scroller : el('div', { class: 'vc-empty' }, T.noPeople), legend];
}

function yearView() {
  const counts = new Map();
  let maxCount = 1;
  for (let day = yearStart(cursorYear); day <= yearEnd(cursorYear); day += DAY) {
    const n = new Set(outOn(data, day).filter((item) => visible(item.info)).map((item) => item.persona.id)).size;
    if (n) counts.set(day, n);
    maxCount = Math.max(maxCount, n);
  }
  const months = [];
  for (let month = 0; month < 12; month += 1) {
    let total = 0;
    const grid = monthGrid(cursorYear, month, (day) => {
      const n = counts.get(day) ?? 0;
      total += n;
      const shared = data.days.get(day);
      const level = n === 0 ? '' : n / maxCount > 0.66 ? 'vt-h3' : n / maxCount > 0.33 ? 'vt-h2' : 'vt-h1';
      const classes = ['vc-d', level];
      if (weekday(day) >= 5) classes.push('vc-off');
      if (day === today) classes.push('vc-today');
      if (shared && !n) classes.push('vc-shared');
      const label = [fmtDayLong.format(day), n ? fill(T.outOnDay, { n }) : '', shared ? `${V.dia[shared.kind]}: ${shared.name}` : ''].filter(Boolean).join(', ');
      return el('button', { type: 'button', class: classes.join(' '), style: shared ? `--vc-s:${colorVar(DAY_KINDS[shared.kind].color)}` : '', title: label, 'aria-label': label, onclick: () => daySheet(day) }, new Date(day).getUTCDate());
    });
    months.push(el('div', { class: 'vc-month' }, el('h4', {}, capital(fmtMonthName.format(monthStart(cursorYear, month))), total ? el('span', { title: T.personDays }, String(total)) : null), grid));
  }
  const people = data.personas.map((persona) => {
    const bal = balance(data, persona, cursorYear);
    const total = Math.max(bal.total, 0.0001);
    const extra = KIND_ORDER.filter((kind) => kind !== 'vacaciones' && bal.byKind[kind] > 0 && kinds.has(kind)).map((kind) => kindChip(kind, num(bal.byKind[kind])));
    return el(
      'div',
      { class: 'vt-person', style: `--vc-c:${colorVar(personColor(persona))}` },
      avatar(persona, 'md'),
      el(
        'div',
        { style: 'min-width:0' },
        el('div', { class: 'vc-row', style: 'justify-content:space-between' }, el('b', {}, persona.data.nombre), el('small', { class: 'vc-muted' }, fill(T.usedOf, { used: amount(bal.used, bal.unit), total: amount(bal.total, bal.unit) }))),
        el('div', { class: 'vc-meter' }, el('i', { style: `width:${Math.min(100, (bal.taken / total) * 100)}%` }), el('i', { style: `width:${Math.min(100, (Math.max(0, bal.used - bal.taken) / total) * 100)}%` })),
        extra.length ? el('div', { class: 'vt-kinds' }, extra) : null,
      ),
      el('b', { style: `font-size:1.3rem;font-variant-numeric:tabular-nums;color:${bal.remaining < 0 ? 'var(--t-danger)' : 'inherit'}`, title: T.left }, num(bal.remaining)),
    );
  });
  return [el('div', { class: 'vc-months' }, months), el('h3', {}, fill(T.balancesIn, { year: cursorYear })), el('div', { class: 'vt-people' }, people.length ? people : el('div', { class: 'vc-empty' }, T.noPeople))];
}

function listView() {
  const items = data.ausencias.map((entry) => ({ entry, info: entryInfo(entry) })).filter(({ info }) => info.start !== null && info.end >= today && visible(info));
  items.sort((a, b) => a.info.start - b.info.start);
  if (!items.length) return [el('div', { class: 'vc-empty' }, T.nothingPlannedTeam)];
  const groups = new Map();
  for (const item of items) {
    const key = fmtMonth.format(Math.max(item.info.start, today));
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(item);
  }
  return [...groups].map(([month, list]) =>
    el(
      'section',
      { class: 'vt-group' },
      el('h3', {}, capital(month)),
      el(
        'div',
        { class: 'vc-list' },
        list.map(({ entry, info }) => {
          const persona = data.byId.get(info.person);
          const unit = unitOf(settingsOf(persona), info.kind);
          return el(
            'button',
            { type: 'button', class: `vc-item${info.planned ? ' vc-plan' : ''}`, style: `--vc-c:${colorVar(KINDS[info.kind].color)}`, onclick: () => detailSheet(entry) },
            avatar(persona, 'md'),
            el('span', { class: 'vc-grow' }, el('div', { class: 'vc-t' }, `${persona ? persona.data.nombre : ''} · ${entryTitle(entry, info)}`), el('div', { class: 'vc-s' }, rangeText(info.start, info.end))),
            el('span', { class: 'vc-n' }, amount(countEntry(data, persona, entry), unit), relativeText(info.start, info.end) ? el('small', {}, relativeText(info.start, info.end)) : null),
          );
        }),
      ),
    ),
  );
}

async function render() {
  data = await loadData();
  navRow.hidden = mode === 'lista';
  title.textContent = mode === 'mes' ? capital(fmtMonth.format(monthStart(cursorYear, cursorMonth))) : String(cursorYear);
  const body = mode === 'mes' ? monthView() : mode === 'anio' ? yearView() : listView();
  const tools = data.personas.length
    ? toolsRow(
        toolButton('calendar-arrow-down', T.exportTeam, () => exportIcs(data, data.personas, true, fill(T.icsTeamName, { app: ctx.app.name }))),
        toolButton('printer', fill(T.printTeamYear, { year: cursorYear }), () => printSummary(data, data.personas, cursorYear, true)),
      )
    : null;
  content.replaceChildren(...[todayCard(), toolbar, ...body, tools].filter(Boolean));
}

await render();
