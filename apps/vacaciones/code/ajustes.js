shell();
await trebello.components.load();

const style = el('style');
style.textContent = `
.va-head{display:flex;align-items:center;gap:.8rem}
.va-head b{font-size:1.15rem}
.va-presets{display:grid;grid-template-columns:repeat(auto-fill,minmax(8.5rem,1fr));gap:.5rem}
.va-preset{display:flex;flex-direction:column;align-items:flex-start;gap:.2rem;padding:.7rem .8rem;border-radius:var(--t-radius);border:1px solid var(--t-border);background:var(--t-surface);color:var(--t-fg);font:inherit;text-align:start;cursor:pointer;min-height:2.75rem}
.va-preset b{font-size:1.05rem}
.va-preset small{color:var(--t-muted);font-size:.75rem}
.va-preset[aria-pressed="true"]{border-color:var(--t-accent);box-shadow:0 0 0 2px var(--t-accent-soft);background:color-mix(in oklab,var(--t-accent) 8%,var(--t-surface))}
.va-stack{display:flex;flex-direction:column;gap:.85rem;padding:.35rem 0 .6rem}
.va-year{display:flex;flex-direction:column;gap:.75rem;padding:.9rem;border-radius:var(--t-radius);border:1px solid var(--t-border);background:var(--t-surface)}
.va-year header{display:flex;align-items:center;justify-content:space-between;gap:.5rem}
.va-year header b{font-size:1.1rem}
.va-day{display:flex;align-items:center;gap:.7rem;padding:.55rem .7rem;border-radius:var(--t-radius);background:var(--t-surface);border:1px solid var(--t-border)}
.va-day .vc-ic{flex:none;width:2.3rem;height:2.3rem;border-radius:.8rem;display:grid;place-items:center;color:var(--vc-c);background:color-mix(in oklab,var(--vc-c) 14%,transparent)}
.va-day time{font-variant-numeric:tabular-nums;font-weight:650;min-width:4.2rem}
.va-help p{margin:.2rem 0 .7rem;line-height:1.5}
.va-help dt{font-weight:650}
.va-help dd{margin:0 0 .6rem;color:var(--t-muted);line-height:1.45}
`;
document.head.append(style);

const thisYear = yearOf(todayUtc());
let data = null;
let personaId = null;
let holidayYear = thisYear;
let openSections = new Set(['count']);

const content = el('div', { class: 'vc' });
trebello.root.append(content);

let pending = false;
let timer = null;
function editing() {
  const active = document.activeElement;
  return Boolean(active && active !== document.body && content.contains(active));
}
function schedule() {
  clearTimeout(timer);
  timer = setTimeout(() => {
    if (editing()) {
      pending = true;
      return;
    }
    pending = false;
    void render();
  }, 300);
}
trebello.on('change', schedule);
content.addEventListener('focusout', () => {
  if (pending) schedule();
});

const PRESETS = [
  { id: 'n30', mode: 'naturales', days: 30, week: 'lv', title: T.preset30, hint: T.preset30Hint },
  { id: 'l22', mode: 'laborables', days: 22, week: 'lv', title: T.preset22, hint: T.preset22Hint },
  { id: 'l23', mode: 'laborables', days: 23, week: 'lv', title: T.preset23, hint: T.preset23Hint },
  { id: 'l26', mode: 'laborables', days: 26, week: 'ls', title: T.preset26, hint: T.preset26Hint },
  { id: 'h', mode: 'horas', days: 176, week: 'lv', title: T.presetHours, hint: T.presetHoursHint },
];

function currentPersona() {
  if (!data) return null;
  if (personaId && data.byId.has(personaId)) return data.byId.get(personaId);
  return data.mine ?? (canManageAll() ? data.personas[0] ?? null : null);
}

function control(tag, collection, record, field, extra = {}) {
  return el(tag, { collection, field, record: record.id, ...extra });
}

function easter(year) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return Date.UTC(year, month - 1, day);
}

function nationalHolidays(year) {
  return [
    [Date.UTC(year, 0, 1), T.hNewYear],
    [Date.UTC(year, 0, 6), T.hEpiphany],
    [easter(year) - 2 * DAY, T.hGoodFriday],
    [Date.UTC(year, 4, 1), T.hLabour],
    [Date.UTC(year, 7, 15), T.hAssumption],
    [Date.UTC(year, 9, 12), T.hNational],
    [Date.UTC(year, 10, 1), T.hAllSaints],
    [Date.UTC(year, 11, 6), T.hConstitution],
    [Date.UTC(year, 11, 8), T.hImmaculate],
    [Date.UTC(year, 11, 25), T.hChristmas],
  ];
}

function personPicker() {
  if (data.personas.length < 2 && data.mine) return null;
  if (!data.personas.length) return null;
  const chips = el('t-chips', { label: T.settingsOf, value: currentPersona() ? currentPersona().id : '', scroll: true });
  chips.options = data.personas.map((p) => ({ value: p.id, label: p.data.nombre, color: personColor(p) }));
  chips.addEventListener('change', (event) => {
    personaId = event.detail.value || null;
    void render();
  });
  return chips;
}

function section(id, title, iconName, ...children) {
  return el('div', { 'data-title': title, 'data-id': id, 'data-icon': iconName, ...(openSections.has(id) ? { 'data-open': '' } : {}) }, el('div', { class: 'va-stack' }, children));
}

function countSection(persona, editable) {
  const settings = settingsOf(persona);
  const active = PRESETS.find((p) => p.mode === settings.mode && p.days === settings.allowance && p.week === settings.week);
  const presets = el(
    'div',
    { class: 'va-presets', role: 'group', 'aria-label': T.presets },
    PRESETS.map((p) =>
      el(
        'button',
        {
          type: 'button',
          class: 'va-preset',
          'aria-pressed': active && active.id === p.id ? 'true' : 'false',
          disabled: !editable,
          onclick: async () => {
            try {
              await trebello.records.update('personas', persona.id, { computo: V.computo[p.mode], dias: p.days, semana: V.semana[p.week] });
              trebello.ui.toast(fill(T.presetApplied, { name: p.title }), 'success');
            } catch (error) {
              trebello.ui.toast(failMessage(error), 'danger');
            }
          },
        },
        el('b', {}, p.title),
        el('small', {}, p.hint),
      ),
    ),
  );
  const dis = editable ? {} : { disabled: true };
  return section(
    'count',
    T.sectionCount,
    'calculator',
    el('small', { class: 'vc-muted' }, T.presetsHint),
    presets,
    control('t-select', 'personas', persona, 'computo', { appearance: 'chips', ...dis }),
    el('div', { class: 'vc-two' }, control('t-number', 'personas', persona, 'dias', { step: '0.5', ...dis }), settings.mode === 'horas' ? control('t-number', 'personas', persona, 'horasDia', { step: '0.5', unit: 'h', ...dis }) : el('span')),
    control('t-select', 'personas', persona, 'semana', { appearance: 'chips', ...dis }),
    control('t-select', 'personas', persona, 'devengo', { appearance: 'chips', ...dis }),
    control('t-date', 'personas', persona, 'alta', dis),
  );
}

function otherSection(persona, editable) {
  const dis = editable ? {} : { disabled: true };
  return section(
    'other',
    T.sectionOther,
    'coffee',
    el('small', { class: 'vc-muted' }, T.otherHint),
    el('div', { class: 'vc-two' }, control('t-number', 'personas', persona, 'asuntos', { step: '0.5', ...dis }), control('t-number', 'personas', persona, 'empresa', { step: '0.5', ...dis })),
  );
}

function profileSection(persona, editable) {
  const dis = editable ? {} : { disabled: true };
  return section(
    'profile',
    T.sectionProfile,
    'user-round',
    control('t-text', 'personas', persona, 'nombre', dis),
    el('div', { class: 'vc-field' }, T.color, colorPicker(String(persona.data.color ?? 'teal'), (value) => trebello.records.update('personas', persona.id, { color: value }).catch((error) => trebello.ui.toast(failMessage(error), 'danger')), !editable)),
    canManageAll() ? control('t-person', 'personas', persona, 'usuario', dis) : null,
  );
}

async function createYear(persona, year, values = {}) {
  try {
    await trebello.records.create('anios', { persona: persona.id, anio: year, arrastre: 0, ajuste: 0, ...values });
  } catch (error) {
    trebello.ui.toast(failMessage(error), 'danger');
  }
}

function yearsSection(persona, editable) {
  const dis = editable ? {} : { disabled: true };
  const settings = settingsOf(persona);
  const rules = el(
    'div',
    { class: 'va-year' },
    el('b', {}, T.carryRules),
    control('t-toggle', 'personas', persona, 'pasaSobrante', dis),
    settings.carryOn ? el('div', { class: 'vc-two' }, control('t-number', 'personas', persona, 'topeArrastre', { step: '0.5', placeholder: T.noCap, ...dis }), control('t-select', 'personas', persona, 'caducaArrastre', { appearance: 'menu', ...dis })) : null,
  );
  const cards = [];
  const years = new Set([thisYear, thisYear + 1, ...data.anios.filter((item) => item.data.persona === persona.id).map((item) => Number(item.data.anio))]);
  for (const year of [...years].sort((a, b) => b - a)) {
    const record = yearRecord(data, persona, year);
    const bal = balance(data, persona, year);
    const unit = bal.unit;
    const out = bal.outgoing;
    const next = years.has(year + 1) || year + 1 <= thisYear + 1 ? balance(data, persona, year + 1) : null;
    const sentAmount = out ? out.amount : next && next.carrySource === 'auto' ? next.carry : 0;
    const head = el('header', {}, el('b', {}, String(year)), el('span', { class: 'vc-kind', style: `--vc-c:${colorVar(bal.remaining < 0 ? 'rose' : 'teal')}` }, fill(T.leftShort, { n: amount(bal.remaining, unit) })));
    const lines = el(
      'div',
      { class: 'vc-list', style: 'gap:.35rem' },
      el('div', { class: 'vc-row' }, icon('rotate-ccw', 16), el('span', { class: 'vc-grow' }, fill(T.incomingLine, { year: year - 1, n: amount(bal.carry, unit) })), el('small', { class: 'vc-muted' }, T[`source_${bal.carrySource}`] ?? '')),
      el('div', { class: 'vc-row' }, icon('calendar-plus', 16), el('span', { class: 'vc-grow' }, fill(T.outgoingLine, { year: year + 1, n: amount(sentAmount, unit) })), el('small', { class: 'vc-muted' }, out ? T.source_set : settings.carryOn ? T.source_auto : T.source_off)),
    );
    if (!record) {
      cards.push(el('div', { class: 'va-year' }, head, lines, editable ? el('div', { class: 'vc-actions', style: 'justify-content:flex-start' }, el('button', { type: 'button', class: 'vc-btn', onclick: () => createYear(persona, year) }, icon('sliders-horizontal'), fill(T.customizeYear, { year }))) : null));
      continue;
    }
    cards.push(
      el(
        'div',
        { class: 'va-year' },
        head,
        lines,
        el('div', { class: 'vc-two' }, control('t-number', 'anios', record, 'pasan', { step: '0.5', placeholder: T.automatic, ...dis }), control('t-date', 'anios', record, 'pasanHasta', dis)),
        el('div', { class: 'vc-two' }, control('t-number', 'anios', record, 'ajuste', { step: '0.5', ...dis }), control('t-number', 'anios', record, 'dias', { step: '0.5', placeholder: num(settings.allowance), ...dis })),
        control('t-text', 'anios', record, 'motivo', dis),
        el('t-accordion', {}, el('div', { 'data-title': T.manualIncoming, 'data-icon': 'rotate-ccw' }, el('div', { class: 'va-stack' }, el('small', { class: 'vc-muted' }, T.manualIncomingHint), el('div', { class: 'vc-two' }, control('t-number', 'anios', record, 'arrastre', { step: '0.5', ...dis }), control('t-date', 'anios', record, 'caduca', dis))))),
        bal.carryLost > 0 ? el('div', { class: 'vc-alert' }, icon('hourglass'), el('span', {}, fill(T.carryLost, { n: num(bal.carryLost) }))) : null,
        editable ? el('button', { type: 'button', class: 'vc-btn vc-danger', style: 'align-self:flex-end', onclick: async () => { if (await trebello.ui.confirm(fill(T.resetYearConfirm, { year }), { tone: 'danger', confirm: T.reset })) await trebello.records.delete('anios', record.id).catch((error) => trebello.ui.toast(failMessage(error), 'danger')); } }, icon('undo-2'), T.reset) : null,
      ),
    );
  }
  return section('years', T.sectionYears, 'calendar-range', el('small', { class: 'vc-muted' }, T.yearsHint), rules, cards);
}

function holidaysSection() {
  const canAdd = ctx.collections.calendario.can.create;
  const yearPick = el('t-segmented', { label: T.year, value: String(holidayYear), block: true });
  yearPick.options = [thisYear - 1, thisYear, thisYear + 1].map((value) => ({ value: String(value), label: String(value) }));
  yearPick.addEventListener('change', (event) => {
    holidayYear = Number(event.detail.value);
    openSections.add('days');
    void render();
  });
  const list = [...data.days.entries()].filter(([day]) => yearOf(day) === holidayYear).sort((a, b) => a[0] - b[0]);
  const rows = list.map(([day, item]) => {
    const meta = DAY_KINDS[item.kind];
    const row = el('div', { class: 'va-day', style: `--vc-c:${colorVar(meta.color)}` }, el('span', { class: 'vc-ic' }, icon(meta.icon, 17)), el('time', { datetime: fmtInput(day) }, fmtDay.format(day)), el('span', { class: 'vc-grow' }, el('div', { style: 'font-weight:600' }, item.name), el('small', { class: 'vc-muted' }, V.dia[item.kind])));
    if (!ctx.collections.calendario.can.delete) return row;
    const swipe = el('t-swipe', { label: item.name });
    swipe.actions = [{ id: 'delete', label: T.delete, icon: 'trash', tone: 'danger', side: 'end', primary: true }];
    swipe.addEventListener('action', async () => {
      try {
        await trebello.records.delete('calendario', item.id);
        const undo = await trebello.ui.toast(T.deleted, 'info', { action: T.undo });
        if (undo) await trebello.records.create('calendario', { ...item.record.data });
      } catch (error) {
        trebello.ui.toast(failMessage(error), 'danger');
      }
    });
    swipe.append(row);
    return swipe;
  });
  const date = el('input', { type: 'date', value: fmtInput(Date.UTC(holidayYear, new Date(todayUtc()).getUTCMonth(), new Date(todayUtc()).getUTCDate())) });
  const name = el('input', { type: 'text', maxlength: '80', placeholder: T.holidayName });
  const kind = el('t-segmented', { label: T.dayKind, value: 'festivo', block: true });
  kind.options = Object.keys(DAY_KINDS).map((key) => ({ value: key, label: V.dia[key], icon: DAY_KINDS[key].icon }));
  const add = el('button', { type: 'button', class: 'vc-btn vc-primary' }, icon('plus'), T.add);
  add.addEventListener('click', async () => {
    const day = parseInput(date.value);
    if (day === null || !name.value.trim()) {
      (day === null ? date : name).reportValidity();
      name.required = true;
      return;
    }
    add.disabled = true;
    try {
      await trebello.records.create('calendario', { fecha: day, nombre: name.value.trim(), tipo: V.dia[kind.value || 'festivo'] });
      name.value = '';
      openSections.add('days');
    } catch (error) {
      trebello.ui.toast(failMessage(error), 'danger');
    } finally {
      add.disabled = false;
    }
  });
  const national = el('button', { type: 'button', class: 'vc-btn' }, icon('party-popper'), fill(T.addNational, { year: holidayYear }));
  national.addEventListener('click', async () => {
    const missing = nationalHolidays(holidayYear).filter(([day]) => !data.days.has(day));
    if (!missing.length) {
      trebello.ui.toast(T.nationalDone, 'info');
      return;
    }
    if (!(await trebello.ui.confirm(fill(T.addNationalConfirm, { n: missing.length, year: holidayYear }), { confirm: T.add }))) return;
    national.disabled = true;
    try {
      for (const [day, label] of missing) await trebello.records.create('calendario', { fecha: day, nombre: label, tipo: V.dia.festivo });
      openSections.add('days');
      trebello.ui.toast(fill(T.nationalAdded, { n: missing.length }), 'success');
    } catch (error) {
      trebello.ui.toast(failMessage(error), 'danger');
    } finally {
      national.disabled = false;
    }
  });
  return section(
    'days',
    T.sectionDays,
    'party-popper',
    el('small', { class: 'vc-muted' }, T.daysHint),
    yearPick,
    rows.length ? el('div', { class: 'vc-list' }, rows) : el('div', { class: 'vc-empty' }, T.noDays),
    canAdd ? el('div', { class: 'va-year' }, el('div', { class: 'vc-two' }, el('label', { class: 'vc-field' }, T.date, date), el('label', { class: 'vc-field' }, T.name, name)), el('div', { class: 'vc-field' }, T.dayKind, kind), el('div', { class: 'vc-actions' }, national, add)) : null,
  );
}

function helpSection() {
  return section(
    'help',
    T.sectionHelp,
    'calculator',
    el(
      'dl',
      { class: 'va-help' },
      el('dt', {}, V.computo.naturales),
      el('dd', {}, T.helpNatural),
      el('dt', {}, V.computo.laborables),
      el('dd', {}, T.helpWorking),
      el('dt', {}, V.computo.horas),
      el('dd', {}, T.helpHours),
      el('dt', {}, V.devengo.mensual),
      el('dd', {}, T.helpMonthly),
      el('dt', {}, T.carryTitle),
      el('dd', {}, T.helpCarry),
      el('dt', {}, T.sectionDays),
      el('dd', {}, T.helpDays),
    ),
  );
}

async function render() {
  data = await loadData();
  const persona = currentPersona();
  const accordion = el('t-accordion', { multiple: true });
  accordion.addEventListener('toggle', (event) => {
    if (event.detail.open) openSections.add(event.detail.id);
    else openSections.delete(event.detail.id);
  });
  if (persona) {
    const editable = canEditPerson(data, persona);
    accordion.append(countSection(persona, editable), otherSection(persona, editable), yearsSection(persona, editable), profileSection(persona, editable));
  }
  accordion.append(holidaysSection(), helpSection());
  const header = persona
    ? el('div', { class: 'va-head' }, avatar(persona, 'lg'), el('div', { class: 'vc-grow' }, el('b', {}, persona.data.nombre), el('div', { class: 'vc-muted', style: 'font-size:.85rem' }, `${V.computo[settingsOf(persona).mode]} · ${amount(settingsOf(persona).allowance, unitOf(settingsOf(persona)))}`)))
    : el('div', { class: 'vc-alert', style: '--vc-c:var(--t-accent)' }, icon('user-round'), el('span', {}, T.noProfileYet));
  const notice = persona && !canEditPerson(data, persona) ? el('div', { class: 'vc-alert' }, icon('user-round'), el('span', {}, T.readOnlyProfile)) : null;
  content.replaceChildren(...[personPicker(), header, notice, accordion].filter(Boolean));
}

await render();
