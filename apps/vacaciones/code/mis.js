shell();
await trebello.components.load();

const thisYear = yearOf(todayUtc());
let year = thisYear;
let data = null;
let personaId = null;

const pull = el('t-pull');
const content = el('div', { class: 'vc' });
pull.append(content);
const fab = el('t-fab', { icon: 'plus', label: T.addAbsence, extended: true });
fab.addEventListener('action', () => {
  if (data && currentPersona()) void entrySheet(data, { persona: currentPersona() });
});
trebello.root.append(pull, fab);

pull.addEventListener('refresh', (event) => event.detail.wait(render()));
refresher(render);

function currentPersona() {
  if (!data) return null;
  if (personaId && data.byId.has(personaId)) return data.byId.get(personaId);
  return data.mine;
}

function yearPicker() {
  const picker = el('t-segmented', { label: T.year, value: String(year), block: true });
  picker.options = [thisYear - 1, thisYear, thisYear + 1].map((value) => ({ value: String(value), label: String(value) }));
  picker.addEventListener('change', (event) => {
    year = Number(event.detail.value);
    void render();
  });
  return picker;
}

function personPicker() {
  if (!canManageAll() || data.personas.length < 2) return null;
  const chips = el('t-chips', { label: T.person, value: currentPersona() ? currentPersona().id : '', scroll: true });
  chips.options = data.personas.map((p) => ({ value: p.id, label: p.data.nombre, color: personColor(p) }));
  chips.addEventListener('change', (event) => {
    personaId = event.detail.value || null;
    void render();
  });
  return chips;
}

function balanceCard(persona, bal) {
  const unit = bal.unit;
  const total = Math.max(bal.total, 0.0001);
  const takenPct = Math.min(100, (Math.min(bal.taken, bal.total) / total) * 100);
  const bookedPct = Math.min(100, (Math.min(bal.used, bal.total) / total) * 100);
  const big = bal.remaining;
  const word = unit === 'h' ? T.hoursLeft : Math.abs(big) === 1 ? T.dayLeft : T.daysLeft;
  const lines = [fill(T.ofTotal, { total: amount(bal.total, unit) })];
  if (bal.settings.accrual === 'mensual' && year === thisYear) lines.push(fill(T.generatedSoFar, { n: amount(bal.generated, unit) }));
  return el(
    'section',
    { class: 'vc-balance', 'aria-label': T.balance },
    el('div', { class: 'vc-row' }, el('span', { class: 'vc-eyebrow vc-grow' }, fill(T.vacationIn, { year })), avatar(persona)),
    el('div', { class: 'vc-big' }, el('b', {}, num(big)), el('span', {}, word)),
    el('div', { class: 'vc-muted', style: 'color:inherit;opacity:.88;font-size:.9rem' }, lines.join(' · ')),
    el('div', { class: 'vc-bar', role: 'img', 'aria-label': fill(T.barLabel, { taken: amount(bal.taken, unit), booked: amount(bal.used, unit), total: amount(bal.total, unit) }) }, el('i', { class: 'vc-planned', style: `width:${bookedPct}%` }), el('i', { style: `width:${takenPct}%` })),
    el(
      'div',
      { class: 'vc-legend' },
      el('span', {}, el('i'), fill(T.takenN, { n: amount(bal.taken, unit) })),
      el('span', {}, el('i', { class: 'vc-p' }), fill(T.bookedN, { n: amount(Math.max(0, bal.used - bal.taken), unit) })),
      el('span', {}, el('i', { class: 'vc-r' }), fill(T.freeN, { n: amount(Math.max(0, bal.remaining), unit) })),
    ),
  );
}

function tile(kind, value, caption, ratio, color) {
  const meta = KINDS[kind] ?? { color, icon: 'calendar-days' };
  return el(
    'div',
    { class: 'vc-tile', style: `--vc-c:${colorVar(color ?? meta.color)}` },
    el('div', { class: 'vc-row' }, el('span', { class: 'vc-ic' }, icon(meta.icon, 17)), el('span', { class: 'vc-grow', style: 'font-size:.85rem;font-weight:600' }, V.tipo[kind] ?? caption)),
    el('b', {}, value),
    ratio === null ? null : el('div', { class: 'vc-meter' }, el('i', { style: `width:${Math.max(0, Math.min(100, ratio * 100))}%` })),
    el('small', {}, caption),
  );
}

function tiles(bal) {
  const out = [];
  if (bal.personal.total > 0 || bal.personal.used > 0) out.push(tile('asuntos', `${num(Math.max(0, bal.personal.total - bal.personal.used))}`, fill(T.leftOf, { used: num(bal.personal.used), total: num(bal.personal.total) }), bal.personal.total ? bal.personal.used / bal.personal.total : 1));
  if (bal.company.total > 0 || bal.company.used > 0) out.push(tile('empresa', `${num(Math.max(0, bal.company.total - bal.company.used))}`, fill(T.leftOf, { used: num(bal.company.used), total: num(bal.company.total) }), bal.company.total ? bal.company.used / bal.company.total : 1));
  if (bal.carry > 0) {
    const caption = bal.carryLost > 0 ? fill(T.carryLost, { n: num(bal.carryLost) }) : bal.carryUntil ? fill(T.carryUntil, { n: num(bal.carryLeft), date: fmtDay.format(bal.carryUntil) }) : T.carryNoLimit;
    out.push(el('div', { class: 'vc-tile', style: `--vc-c:${colorVar('sky')}` }, el('div', { class: 'vc-row' }, el('span', { class: 'vc-ic' }, icon('rotate-ccw', 17)), el('span', { style: 'font-size:.85rem;font-weight:600' }, fill(T.carryFromYear, { year: year - 1 }))), el('b', {}, num(bal.carry)), el('small', {}, [bal.carrySource === 'auto' ? T.carryAutoNote : null, caption].filter(Boolean).join(' · '))));
  }
  if (bal.byKind.permiso > 0) out.push(tile('permiso', num(bal.byKind.permiso), Object.entries(bal.permits).map(([key, value]) => `${V.permiso[key] ?? key} ${num(value)}`).join(' · '), null));
  if (bal.byKind.baja > 0) out.push(tile('baja', num(bal.byKind.baja), bal.sickReturned > 0 ? fill(T.sickReturnedShort, { n: amount(bal.sickReturned, bal.unit) }) : T.sickNaturalDays, null));
  for (const kind of ['festivo', 'ausencia', 'otro']) if (bal.byKind[kind] > 0) out.push(tile(kind, num(bal.byKind[kind]), plural(bal.byKind[kind], T.dayOne, T.dayMany), null));
  if (bal.closed > 0) out.push(el('div', { class: 'vc-tile', style: `--vc-c:${colorVar('teal')}` }, el('div', { class: 'vc-row' }, el('span', { class: 'vc-ic' }, icon('building', 17)), el('span', { style: 'font-size:.85rem;font-weight:600' }, V.dia.cierre)), el('b', {}, num(bal.closed)), el('small', {}, T.closedCaption)));
  return out.length ? el('div', { class: 'vc-tiles' }, out) : null;
}

function alerts(bal) {
  const out = [];
  const today = todayUtc();
  if (bal.remaining < 0) out.push(el('div', { class: 'vc-alert', style: `--vc-c:var(--t-danger)` }, icon('triangle-alert'), el('span', {}, fill(T.overBy, { n: amount(-bal.remaining, bal.unit) }))));
  if (bal.carryLeft > 0 && bal.carryUntil && bal.carryUntil - today <= 60 * DAY) out.push(el('div', { class: 'vc-alert' }, icon('hourglass'), el('span', {}, fill(T.carrySoon, { n: amount(bal.carryLeft, bal.unit), date: fmtDayLong.format(bal.carryUntil) }))));
  if (bal.settings.accrual === 'mensual' && year === thisYear && bal.used > bal.generated + bal.carry + bal.adjust) out.push(el('div', { class: 'vc-alert' }, icon('triangle-alert'), el('span', {}, fill(T.aheadOfAccrual, { n: amount(bal.used - bal.generated - bal.carry - bal.adjust, bal.unit) }))));
  if (bal.sickReturned > 0) out.push(el('div', { class: 'vc-alert', style: `--vc-c:${colorVar('rose')}` }, icon('thermometer'), el('span', {}, fill(T.sickReturnedAlert, { n: amount(bal.sickReturned, bal.unit) }))));
  if (bal.forceUsed > PERMITS.fuerza.yearCap) out.push(el('div', { class: 'vc-alert', style: `--vc-c:var(--t-danger)` }, icon('siren'), el('span', {}, fill(T.forceOver, { used: num(bal.forceUsed), cap: PERMITS.fuerza.yearCap }))));
  if (bal.prorated) out.push(el('div', { class: 'vc-alert', style: `--vc-c:var(--t-accent)` }, icon('calculator'), el('span', {}, fill(T.proratedNote, { n: amount(bal.base, bal.unit), date: fmtDayYear.format(bal.settings.start) }))));
  return out;
}

function entryRow(persona, item) {
  const { entry, info, total, returned } = item;
  const meta = KINDS[info.kind] ?? KINDS.otro;
  const unit = unitOf(settingsOf(persona), info.kind);
  const editable = canEditEntry(data, entry);
  const row = el(
    'button',
    { type: 'button', class: `vc-item${info.planned ? ' vc-plan' : ''}`, style: `--vc-c:${colorVar(meta.color)}`, onclick: () => (editable ? entrySheet(data, { persona, entry }) : trebello.ui.openRecord ? trebello.ui.openRecord('ausencias', entry.id) : null) },
    el('span', { class: 'vc-ic' }, icon(meta.icon, 20)),
    el('span', { class: 'vc-grow' }, el('div', { class: 'vc-t' }, entryTitle(entry, info)), el('div', { class: 'vc-s' }, [rangeText(info.start, info.end), info.half !== 'completo' ? V.medio[info.half] : null, info.planned ? V.estado.prevista : null, returned > 0 ? fill(T.returnedBySick, { n: amount(returned, unit) }) : null, elsewhere(persona, entry, total)].filter(Boolean).join(' · '))),
    el('span', { class: 'vc-n' }, amount(total, unit), relativeText(info.start, info.end) ? el('small', {}, relativeText(info.start, info.end)) : null),
  );
  if (!editable) return row;
  const swipe = el('t-swipe', { label: entryTitle(entry, info) });
  swipe.actions = [
    { id: 'edit', label: T.edit, icon: 'pencil', side: 'start' },
    { id: 'delete', label: T.delete, icon: 'trash', tone: 'danger', side: 'end', primary: true },
  ];
  swipe.addEventListener('action', (event) => {
    if (event.detail.id === 'edit') void entrySheet(data, { persona, entry });
    if (event.detail.id === 'delete') void deleteEntry(entry);
  });
  swipe.append(row);
  return swipe;
}

function elsewhere(persona, entry, total) {
  const info = entryInfo(entry);
  if (yearOf(info.start) === yearOf(info.end)) return null;
  const other = countEntry(data, persona, entry) - total;
  if (other <= 0) return null;
  const otherYear = yearOf(info.start) === year ? yearOf(info.end) : yearOf(info.start);
  return fill(T.moreInYear, { n: amount(other, unitOf(settingsOf(persona), info.kind)), year: otherYear });
}

function yearCalendar(persona, bal) {
  const today = todayUtc();
  const byDay = new Map();
  const own = personalHolidays(data, persona.id);
  for (const item of bal.entries) {
    for (const [day, value] of spread(data, persona, item.info, own)) if (!byDay.has(day) || item.info.kind === 'vacaciones') byDay.set(day, { kind: item.info.kind, half: value < 1 && item.info.half !== 'completo', planned: item.info.planned, entry: item.entry });
  }
  const months = [];
  for (let month = 0; month < 12; month += 1) {
    let count = 0;
    const grid = monthGrid(year, month, (day) => {
      const mark = byDay.get(day);
      const shared = dayFor(data, persona, day);
      const classes = ['vc-d'];
      let style = '';
      const label = [fmtDayLong.format(day)];
      if (!worksOn(bal.settings, day)) classes.push('vc-off');
      if (day === today) classes.push('vc-today');
      if (shared) {
        classes.push('vc-shared');
        style += `--vc-s:${colorVar(DAY_KINDS[shared.kind].color)};`;
        label.push(`${V.dia[shared.kind]}: ${shared.name}`);
        if (shared.kind === 'cierre') {
          classes.push('vc-has');
          style += `--vc-c:${colorVar('teal')};`;
        }
      }
      if (mark) {
        count += mark.kind === 'vacaciones' ? 1 : 0;
        classes.push('vc-has');
        if (mark.half) classes.push('vc-half');
        if (mark.planned) classes.push('vc-plan');
        style += `--vc-c:${colorVar(KINDS[mark.kind].color)};`;
        label.push(entryTitle(mark.entry, entryInfo(mark.entry)));
      }
      return el(
        'button',
        {
          type: 'button',
          class: classes.join(' '),
          style,
          'aria-label': label.join(', '),
          title: label.join(', '),
          onclick: () => {
            if (mark && canEditEntry(data, mark.entry)) void entrySheet(data, { persona, entry: mark.entry });
            else if (shared) void holidaySheet(data, persona, shared, day);
            else if (ctx.collections.ausencias.can.create) void entrySheet(data, { persona, date: day });
          },
        },
        new Date(day).getUTCDate(),
      );
    });
    months.push(el('div', { class: 'vc-month' }, el('h4', {}, capital(fmtMonthName.format(monthStart(year, month))), count ? el('span', {}, `${count}`) : null), grid));
  }
  return el('section', { class: 'vc', style: 'gap:.6rem;padding:0' }, el('h3', {}, fill(T.yearAtGlance, { year })), el('div', { class: 'vc-months' }, months));
}

function welcome() {
  const hero = el('t-hero', { heading: T.welcomeTitle, subtitle: T.welcomeText, eyebrow: ctx.app.name, size: 'lg', align: 'start' });
  const canCreate = ctx.collections.personas.can.create;
  hero.actions = canCreate ? [{ id: 'start', label: T.setUp, icon: 'sparkles', primary: true }] : [];
  hero.addEventListener('action', () => void wizard());
  const points = el(
    'div',
    { class: 'vc-tiles' },
    tile('vacaciones', '30 · 22 · 23', T.welcomeModes, null),
    tile('asuntos', '+', T.welcomeKinds, null),
    el('div', { class: 'vc-tile', style: `--vc-c:${colorVar('sky')}` }, el('div', { class: 'vc-row' }, el('span', { class: 'vc-ic' }, icon('rotate-ccw', 17)), el('span', { style: 'font-size:.85rem;font-weight:600' }, T.carryTitle)), el('small', {}, T.welcomeCarry)),
  );
  return [hero, canCreate ? null : el('div', { class: 'vc-alert' }, icon('user-round'), el('span', {}, T.askManager)), points];
}

async function wizard() {
  const sheet = sheetFor(T.setUp);
  const me = data.me;
  const name = el('input', { type: 'text', required: true, maxlength: '60', value: me ? me.name : '' });
  let chosenColor = 'teal';
  const color = colorPicker(chosenColor, (value) => (chosenColor = value));
  const presets = [
    { id: 'n30', mode: 'naturales', days: 30, label: T.preset30 },
    { id: 'l22', mode: 'laborables', days: 22, label: T.preset22 },
    { id: 'l23', mode: 'laborables', days: 23, label: T.preset23 },
    { id: 'l26', mode: 'laborables', days: 26, week: 'ls', label: T.preset26 },
    { id: 'h', mode: 'horas', days: 176, label: T.presetHours },
  ];
  const preset = el('t-chips', { label: T.howCount, value: 'n30' });
  preset.options = presets.map((p) => ({ value: p.id, label: p.label, icon: p.mode === 'naturales' ? 'calendar-days' : p.mode === 'horas' ? 'clock' : 'briefcase' }));
  const days = el('input', { type: 'number', min: '0', step: '0.5', inputmode: 'decimal', value: '30', required: true });
  const daysLabel = el('span', {}, T.daysPerYear);
  const hoursDay = el('input', { type: 'number', min: '0.5', step: '0.5', value: '8' });
  const hoursField = el('label', { class: 'vc-field', hidden: true }, T.hoursPerDay, hoursDay);
  const week = el('t-segmented', { label: T.week, value: 'lv', block: true });
  week.options = [
    { value: 'lv', label: V.semana.lv },
    { value: 'ls', label: V.semana.ls },
    { value: 'ld', label: V.semana.ld },
  ];
  const accrual = el('t-segmented', { label: T.accrual, value: 'anual', block: true });
  accrual.options = [
    { value: 'anual', label: V.devengo.anual },
    { value: 'mensual', label: V.devengo.mensual },
  ];
  const startDate = el('input', { type: 'date' });
  const personal = el('input', { type: 'number', min: '0', step: '0.5', value: '0' });
  const company = el('input', { type: 'number', min: '0', step: '0.5', value: '0' });
  const carry = el('input', { type: 'number', min: '0', step: '0.5', value: '0' });
  const carryUntil = el('input', { type: 'date', value: todayUtc() <= Date.UTC(thisYear, 2, 31) ? fmtInput(Date.UTC(thisYear, 2, 31)) : '' });
  const modeOf = () => presets.find((p) => p.id === preset.value) ?? presets[0];
  preset.addEventListener('change', () => {
    const p = modeOf();
    days.value = String(p.days);
    week.value = p.week ?? 'lv';
    hoursField.hidden = p.mode !== 'horas';
    daysLabel.textContent = p.mode === 'horas' ? T.hoursPerYear : T.daysPerYear;
  });
  const stepper = el('t-stepper', { 'finish-label': T.finish });
  stepper.append(
    el('div', { 'data-title': T.stepYou, class: 'vc-sheet' }, el('label', { class: 'vc-field' }, T.name, name), el('div', { class: 'vc-field' }, T.color, color)),
    el('div', { 'data-title': T.stepCount, class: 'vc-sheet' }, el('div', { class: 'vc-field' }, T.howCount, preset), el('label', { class: 'vc-field' }, daysLabel, days), hoursField, el('div', { class: 'vc-field' }, T.week, week), el('small', { class: 'vc-muted' }, T.weekHint)),
    el('div', { 'data-title': T.stepOther, class: 'vc-sheet' }, el('div', { class: 'vc-two' }, el('label', { class: 'vc-field' }, V.tipo.asuntos, personal), el('label', { class: 'vc-field' }, V.tipo.empresa, company)), el('div', { class: 'vc-field' }, T.accrual, accrual), el('small', { class: 'vc-muted' }, T.accrualHint), el('label', { class: 'vc-field' }, T.startDate, startDate), el('small', { class: 'vc-muted' }, T.startDateHint)),
    el('div', { 'data-title': T.stepCarry, class: 'vc-sheet' }, el('p', { class: 'vc-muted', style: 'margin:0' }, fill(T.carryQuestion, { year: thisYear - 1 })), el('div', { class: 'vc-two' }, el('label', { class: 'vc-field' }, T.carry, carry), el('label', { class: 'vc-field' }, T.carryUntilLabel, carryUntil))),
  );
  stepper.validate = (index) => (index === 0 && !name.value.trim() ? T.nameRequired : true);
  stepper.addEventListener('finish', async () => {
    const p = modeOf();
    try {
      const created = await trebello.records.create('personas', {
        nombre: name.value.trim(),
        usuario: me ? me.id : null,
        color: chosenColor,
        computo: V.computo[p.mode],
        dias: Number(days.value) || 0,
        horasDia: Number(hoursDay.value) || 8,
        semana: V.semana[week.value || 'lv'],
        devengo: V.devengo[accrual.value || 'anual'],
        alta: parseInput(startDate.value),
        asuntos: Number(personal.value) || 0,
        empresa: Number(company.value) || 0,
      });
      if (Number(carry.value) > 0) await trebello.records.create('anios', { persona: created.id, anio: thisYear, arrastre: Number(carry.value), caduca: parseInput(carryUntil.value) });
      sheet.close();
      trebello.ui.toast(T.ready, 'success');
      await render();
    } catch (error) {
      trebello.ui.toast(failMessage(error), 'danger');
    }
  });
  sheet.append(stepper);
  await sheet.show();
}

async function render() {
  data = await loadData();
  await loadHistory(data);
  const persona = currentPersona();
  fab.hidden = !persona || !ctx.collections.ausencias.can.create;
  if (!persona) {
    content.replaceChildren(...welcome().filter(Boolean));
    return;
  }
  const bal = balance(data, persona, year);
  const today = todayUtc();
  const upcoming = bal.entries.filter((item) => item.info.end >= today).sort((a, b) => a.info.start - b.info.start);
  const past = bal.entries.filter((item) => item.info.end < today).sort((a, b) => b.info.start - a.info.start);
  const sticky = el('t-sticky', {}, el('div', { style: 'padding:.4rem 0;background:color-mix(in oklab,var(--t-canvas,var(--t-surface)) 88%,transparent);backdrop-filter:blur(10px)' }, yearPicker()));
  const list = upcoming.length ? el('div', { class: 'vc-list' }, upcoming.map((item) => entryRow(persona, item))) : el('div', { class: 'vc-empty' }, year < thisYear ? T.nothingLeft : T.nothingPlanned);
  const pastList = past.length ? el('t-accordion', {}, el('div', { 'data-title': fill(T.pastN, { n: past.length }), 'data-icon': 'calendar-check' }, el('div', { class: 'vc-list' }, past.map((item) => entryRow(persona, item))))) : null;
  content.replaceChildren(
    ...[
      el(
        'section',
        { class: 'vc', style: 'gap:.75rem;padding:0' },
        personPicker(),
        historyOf(data, todayUtc()) ? saintButton(historyOf(data, todayUtc()), todayUtc()) : null,
        sticky,
        balanceCard(persona, bal),
        toolsRow(
          toolButton('calendar-arrow-down', T.exportMine, () => exportIcs(data, [persona], false, fill(T.icsMineName, { name: persona.data.nombre }))),
          toolButton('printer', fill(T.printYear, { year }), () => printSummary(data, [persona], year, false)),
        ),
      ),
      ...alerts(bal),
      tiles(bal),
      el('section', { class: 'vc', style: 'gap:.6rem;padding:0' }, el('h3', {}, year >= thisYear ? T.upcoming : T.thisYear), list),
      pastList,
      yearCalendar(persona, bal),
    ].filter(Boolean),
  );
}

await render();
