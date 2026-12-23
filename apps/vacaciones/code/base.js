const DAY = 86400000;
const ctx = trebello.context;
const locale = ctx.locale;

const V = {
  tipo: { vacaciones: T.vVacation, asuntos: T.vPersonal, empresa: T.vCompany, permiso: T.vPermit, baja: T.vSick, festivo: T.vHoliday, ausencia: T.vAbsence, otro: T.vOther },
  permiso: { matrimonio: T.vPermMarriage, familiar: T.vPermFamily, fallecimiento: T.vPermDeath, mudanza: T.vPermMove, fuerza: T.vPermForce, deber: T.vPermDuty, prenatal: T.vPermPrenatal, otro: T.vPermOther },
  alcance: { mias: T.vSyncMine, equipo: T.vSyncTeam },
  computo: { naturales: T.vNatural, laborables: T.vWorking, horas: T.vHours },
  semana: { lv: T.vMonFri, ls: T.vMonSat, ld: T.vEveryDay },
  devengo: { anual: T.vYearly, mensual: T.vMonthly },
  medio: { completo: T.vFullDay, manana: T.vMorning, tarde: T.vAfternoon },
  estado: { prevista: T.vPlanned, confirmada: T.vConfirmed },
  dia: { festivo: T.vDayHoliday, libre: T.vDayFree, cierre: T.vDayClosed },
  importe: { pending: T.vImportPending, done: T.vImportDone, error: T.vImportError },
  caduca: { none: T.vNoDeadline, m1: T.vJan31, m2: T.vFeb28, m3: T.vMar31, m4: T.vApr30, m6: T.vJun30, m9: T.vSep30, m12: T.vDec31 },
};
const DEADLINES = { m1: [0, 31], m2: [1, 28], m3: [2, 31], m4: [3, 30], m6: [5, 30], m9: [8, 30], m12: [11, 31] };

const KINDS = {
  vacaciones: { color: 'teal', icon: 'tree-palm' },
  asuntos: { color: 'violet', icon: 'coffee' },
  empresa: { color: 'indigo', icon: 'building' },
  permiso: { color: 'sky', icon: 'heart-handshake' },
  baja: { color: 'rose', icon: 'thermometer' },
  festivo: { color: 'amber', icon: 'party-popper' },
  ausencia: { color: 'orange', icon: 'user-round-x' },
  otro: { color: 'slate', icon: 'circle-dot' },
};
const KIND_ORDER = Object.keys(KINDS);
const PERMITS = {
  matrimonio: { days: 15, natural: true, law: T.lawMarriage, icon: 'heart' },
  familiar: { days: 5, law: T.lawFamily, icon: 'hospital' },
  fallecimiento: { days: 2, travel: 4, law: T.lawDeath, icon: 'flower-2' },
  mudanza: { days: 1, law: T.lawMove, icon: 'truck' },
  fuerza: { days: null, yearCap: 4, law: T.lawForce, icon: 'siren' },
  deber: { days: null, law: T.lawDuty, icon: 'landmark' },
  prenatal: { days: null, law: T.lawPrenatal, icon: 'baby' },
  otro: { days: null, law: null, icon: 'circle-dot' },
};
const PERMIT_ORDER = Object.keys(PERMITS);
const KIND_FIELDS = {
  vacaciones: { half: true, status: true, hours: 'mode' },
  asuntos: { half: true, status: true, hours: true },
  empresa: { half: true, status: true, hours: true },
  permiso: { half: false, status: true, hours: 'permit' },
  baja: { half: false, status: false, hours: false },
  festivo: { half: false, status: false, hours: false },
  ausencia: { half: true, status: true, hours: true },
  otro: { half: true, status: true, hours: true },
};

function fieldsFor(kind, persona, permit) {
  const rule = KIND_FIELDS[kind] ?? KIND_FIELDS.otro;
  let hours = rule.hours === true;
  if (rule.hours === 'mode') hours = Boolean(persona) && settingsOf(persona).mode === 'horas';
  if (rule.hours === 'permit') hours = !(PERMITS[permit] && PERMITS[permit].days);
  return { half: rule.half, status: rule.status, hours };
}
const DAY_KINDS = { festivo: { color: 'amber', icon: 'party-popper' }, libre: { color: 'indigo', icon: 'gift' }, cierre: { color: 'teal', icon: 'building' } };

function codeOf(group, value, fallback) {
  for (const [key, label] of Object.entries(V[group])) if (label === value || key === value) return key;
  return fallback;
}

function colorVar(name) {
  return `var(--t-color-${name}, var(--t-accent))`;
}

function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value === undefined || value === null || value === false) continue;
    if (key === 'class') node.className = value;
    else if (key === 'style') node.setAttribute('style', value);
    else if (key === 'dataset') Object.assign(node.dataset, value);
    else if (key.startsWith('on') && typeof value === 'function') node.addEventListener(key.slice(2), value);
    else if (key.startsWith('.')) node[key.slice(1)] = value;
    else node.setAttribute(key, value === true ? '' : value);
  }
  for (const child of children.flat(Infinity)) if (child !== null && child !== undefined && child !== false) node.append(child instanceof Node ? child : String(child));
  return node;
}

function icon(name, size = 18, label) {
  return trebello.ui.icon(name, { size, ...(label ? { label } : {}) });
}

function fill(template, values) {
  return template.replace(/\{(\w+)\}/g, (_match, key) => String(values[key] ?? ''));
}

function plural(count, one, many) {
  return fill(Math.abs(count) === 1 ? one : many, { n: num(count) });
}

const numberFormat = new Intl.NumberFormat(Intl.NumberFormat.supportedLocalesOf([locale]).length ? locale : locale === 'gl' ? 'es' : 'en', { maximumFractionDigits: 1 });
function num(value) {
  return numberFormat.format(Math.round(value * 10) / 10);
}

function utcDay(ms) {
  const date = new Date(ms);
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

function todayUtc() {
  const now = new Date();
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
}

function yearOf(ms) {
  return new Date(ms).getUTCFullYear();
}

function yearStart(year) {
  return Date.UTC(year, 0, 1);
}

function yearEnd(year) {
  return Date.UTC(year, 11, 31);
}

function monthStart(year, month) {
  return Date.UTC(year, month, 1);
}

function daysInMonth(year, month) {
  return new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
}

function weekday(ms) {
  return (new Date(ms).getUTCDay() + 6) % 7;
}

const MONTHS = T.monthNames.split(',');
const MONTHS_SHORT = T.monthShort.split(',');
const WEEKDAYS = T.weekdayNames.split(',');
const WEEKDAYS_NARROW = T.weekdayNarrow.split(',');
function parts(ms) {
  const date = new Date(ms);
  return { d: date.getUTCDate(), month: MONTHS[date.getUTCMonth()], mon: MONTHS_SHORT[date.getUTCMonth()], year: date.getUTCFullYear(), weekday: WEEKDAYS[weekday(ms)] };
}
const fmtDay = { format: (ms) => fill(T.fmtDay, parts(ms)) };
const fmtDayLong = { format: (ms) => fill(T.fmtDayLong, parts(ms)) };
const fmtDayYear = { format: (ms) => fill(T.fmtDayYear, parts(ms)) };
const fmtMonth = { format: (ms) => fill(T.fmtMonthYear, parts(ms)) };
const fmtMonthName = { format: (ms) => parts(ms).month };
const fmtWeekdayNarrow = { format: (ms) => WEEKDAYS_NARROW[weekday(ms)] };
const fmtInput = (ms) => new Date(ms).toISOString().slice(0, 10);

function parseInput(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value ?? '');
  return match ? Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])) : null;
}

function rangeText(start, end) {
  if (start === end) return fmtDayLong.format(start);
  if (yearOf(start) !== yearOf(end)) return `${fmtDayYear.format(start)} – ${fmtDayYear.format(end)}`;
  return `${fmtDay.format(start)} – ${fmtDay.format(end)}`;
}

function relativeText(start, end) {
  const today = todayUtc();
  if (start <= today && end >= today) return T.now;
  const days = Math.round((start - today) / DAY);
  if (days === 1) return T.tomorrow;
  if (days > 1) return fill(T.inDays, { n: days });
  return '';
}

function capital(text) {
  return text ? text.charAt(0).toLocaleUpperCase(locale) + text.slice(1) : text;
}

function roundHalf(value) {
  return Math.round(value * 2) / 2;
}

async function loadAll(collection) {
  try {
    return await trebello.records.listAll(collection, {}, { max: 10000 });
  } catch (error) {
    if (error && error.code === 'forbidden') return [];
    throw error;
  }
}

async function loadData() {
  const [personas, anios, ausencias, calendario, me] = await Promise.all([
    loadAll('personas'),
    loadAll('anios'),
    loadAll('ausencias'),
    loadAll('calendario'),
    trebello.people ? trebello.people.me().catch(() => null) : Promise.resolve(null),
  ]);
  personas.sort((a, b) => String(a.data.nombre ?? '').localeCompare(String(b.data.nombre ?? ''), locale));
  const days = new Map();
  const local = new Map();
  for (const item of calendario) {
    if (typeof item.data.fecha !== 'number') continue;
    const info = { id: item.id, record: item, kind: codeOf('dia', item.data.tipo, 'festivo'), name: item.data.nombre ?? '', town: item.data.municipio || null, townName: item.data.municipioNombre || '' };
    if (!info.town) days.set(utcDay(item.data.fecha), info);
    else {
      if (!local.has(info.town)) local.set(info.town, new Map());
      local.get(info.town).set(utcDay(item.data.fecha), info);
    }
  }
  const data = { personas, anios, ausencias, calendario, days, local, me, byId: new Map(personas.map((item) => [item.id, item])) };
  data.mine = findMine(data);
  return data;
}

function findMine(data) {
  if (!data.me) return null;
  return data.personas.find((item) => item.data.usuario === data.me.id) ?? data.personas.find((item) => item.createdBy === data.me.id && !item.data.usuario) ?? null;
}

function canManageAll() {
  return ctx.viewer.kind === 'owner' || ctx.viewer.role === 'responsable';
}

function canEditPerson(data, persona) {
  if (!persona) return false;
  if (canManageAll()) return true;
  return Boolean(data.me && persona.createdBy === data.me.id && ctx.collections.personas.can.update);
}

function canEditEntry(data, entry) {
  if (canManageAll()) return ctx.collections.ausencias.can.update;
  return Boolean(data.me && entry.createdBy === data.me.id && ctx.collections.ausencias.can.update);
}

function settingsOf(persona) {
  const d = persona ? persona.data : {};
  return {
    mode: codeOf('computo', d.computo, 'naturales'),
    week: codeOf('semana', d.semana, 'lv'),
    accrual: codeOf('devengo', d.devengo, 'anual'),
    allowance: Number(d.dias ?? 0) || 0,
    hoursPerDay: Number(d.horasDia ?? 8) || 8,
    start: typeof d.alta === 'number' ? utcDay(d.alta) : null,
    personal: Number(d.asuntos ?? 0) || 0,
    company: Number(d.empresa ?? 0) || 0,
    carryOn: d.pasaSobrante !== false,
    carryCap: typeof d.topeArrastre === 'number' && d.topeArrastre >= 0 ? d.topeArrastre : null,
    carryDeadline: codeOf('caduca', d.caducaArrastre, 'none'),
  };
}

function worksOn(settings, day) {
  const wd = weekday(day);
  if (settings.week === 'ld') return true;
  if (settings.week === 'ls') return wd < 6;
  return wd < 5;
}

function entryInfo(entry) {
  const d = entry.data;
  let start = typeof d.inicio === 'number' ? utcDay(d.inicio) : null;
  let end = typeof d.fin === 'number' ? utcDay(d.fin) : start;
  if (start === null) start = end;
  if (start !== null && end !== null && end < start) [start, end] = [end, start];
  return {
    start,
    end,
    kind: codeOf('tipo', d.tipo, 'otro'),
    half: start === end ? codeOf('medio', d.medio, 'completo') : 'completo',
    hours: typeof d.horas === 'number' && d.horas > 0 ? d.horas : null,
    planned: codeOf('estado', d.estado, 'confirmada') === 'prevista',
    person: d.persona,
    permit: codeOf('permiso', d.permiso, null),
  };
}

function personalHolidays(data, personId) {
  const set = new Set();
  for (const entry of data.ausencias) {
    if (entry.data.persona !== personId) continue;
    const info = entryInfo(entry);
    if (info.kind !== 'festivo' || info.start === null) continue;
    for (let day = info.start; day <= info.end && set.size < 400; day += DAY) set.add(day);
  }
  return set;
}

function sickSet(data, personId) {
  if (!data.sickMemo) data.sickMemo = new Map();
  if (data.sickMemo.has(personId)) return data.sickMemo.get(personId);
  const set = new Set();
  for (const entry of data.ausencias) {
    if (entry.data.persona !== personId) continue;
    const info = entryInfo(entry);
    if (info.kind !== 'baja' || info.start === null) continue;
    for (let day = info.start; day <= info.end && set.size < 2000; day += DAY) set.add(day);
  }
  data.sickMemo.set(personId, set);
  return set;
}

function countsNatural(settings, info) {
  if (info.kind === 'vacaciones') return settings.mode === 'naturales';
  if (info.kind === 'baja') return true;
  return info.kind === 'permiso' && Boolean(PERMITS[info.permit] && PERMITS[info.permit].natural);
}

function spread(data, persona, info, own, keepSick) {
  const settings = settingsOf(persona);
  const out = [];
  if (info.start === null) return out;
  const factor = info.half !== 'completo' ? 0.5 : 1;
  const holidays = own ?? personalHolidays(data, persona ? persona.id : null);
  const vacation = info.kind === 'vacaciones';
  const natural = countsNatural(settings, info);
  const sick = vacation && !keepSick ? sickSet(data, persona ? persona.id : null) : null;
  const working = [];
  for (let day = info.start, guard = 0; day <= info.end && guard < 800; day += DAY, guard += 1) {
    if (sick && sick.has(day)) continue;
    const shared = dayFor(data, persona, day);
    if (vacation && shared && shared.kind === 'cierre') continue;
    const isWorking = worksOn(settings, day) && !shared && !(info.kind !== 'festivo' && holidays.has(day));
    if (natural) out.push([day, factor]);
    else if (isWorking) working.push(day);
  }
  if (natural) return out;
  if (vacation && settings.mode === 'horas') {
    if (info.hours !== null && working.length) return working.map((day) => [day, info.hours / working.length]);
    return working.map((day) => [day, settings.hoursPerDay * factor]);
  }
  if (info.hours !== null && working.length && !vacation) return working.map((day) => [day, (info.hours / settings.hoursPerDay) / working.length]);
  return working.map((day) => [day, factor]);
}

function countEntry(data, persona, entry, year) {
  const info = entryInfo(entry);
  return spread(data, persona, info).reduce((sum, [day, value]) => (year === undefined || yearOf(day) === year ? sum + value : sum), 0);
}

function unitOf(settings, kind = 'vacaciones') {
  return kind === 'vacaciones' && settings.mode === 'horas' ? 'h' : 'd';
}

function amount(value, unit) {
  return unit === 'h' ? fill(T.hoursShort, { n: num(value) }) : plural(value, T.dayOne, T.dayMany);
}

function townOf(persona) {
  return persona && persona.data.municipio ? String(persona.data.municipio) : null;
}

function dayFor(data, persona, day) {
  const town = townOf(persona);
  return data.days.get(day) ?? (town && data.local.has(town) ? data.local.get(town).get(day) ?? null : null);
}

function daysFor(data, persona) {
  const town = townOf(persona);
  const own = town ? data.local.get(town) : null;
  if (!own) return data.days;
  const merged = new Map(own);
  for (const [day, info] of data.days) merged.set(day, info);
  return merged;
}

function closures(data, persona, year, keepSick) {
  const settings = settingsOf(persona);
  const sick = keepSick ? null : sickSet(data, persona.id);
  const out = [];
  for (const [day, info] of daysFor(data, persona)) {
    if (info.kind !== 'cierre' || yearOf(day) !== year) continue;
    if (sick && sick.has(day)) continue;
    if (settings.start !== null && day < settings.start) continue;
    if (settings.mode === 'naturales') out.push([day, 1]);
    else if (worksOn(settings, day)) out.push([day, settings.mode === 'horas' ? settings.hoursPerDay : 1]);
  }
  return out;
}

function yearRecord(data, persona, year) {
  return data.anios.find((item) => item.data.persona === persona.id && Number(item.data.anio) === year) ?? null;
}

function outgoingOf(record, year) {
  if (!record) return null;
  const r = record.data;
  if (typeof r.pasan === 'number') return { amount: Math.max(0, r.pasan), until: typeof r.pasanHasta === 'number' ? utcDay(r.pasanHasta) : null };
  if (isLegacyOutgoing(record, year)) return { amount: Number(r.arrastre) || 0, until: utcDay(r.caduca) };
  return null;
}

function isLegacyOutgoing(record, year) {
  const r = record.data;
  return Number(r.arrastre ?? 0) > 0 && typeof r.caduca === 'number' && utcDay(r.caduca) > yearEnd(year) && typeof r.pasan !== 'number';
}

function firstYear(data, persona) {
  const years = [yearOf(todayUtc())];
  const settings = settingsOf(persona);
  if (settings.start !== null) years.push(yearOf(settings.start));
  for (const item of data.anios) if (item.data.persona === persona.id) years.push(Number(item.data.anio));
  for (const entry of data.ausencias) if (entry.data.persona === persona.id && typeof entry.data.inicio === 'number') years.push(yearOf(entry.data.inicio));
  return Math.min(...years.filter((value) => Number.isFinite(value)));
}

function deadlineIn(settings, year) {
  const pick = DEADLINES[settings.carryDeadline];
  return pick ? Date.UTC(year, pick[0], pick[1]) : null;
}

function carryIn(data, persona, year, depth) {
  const own = yearRecord(data, persona, year);
  if (own && Number(own.data.arrastre ?? 0) > 0 && !isLegacyOutgoing(own, year)) return { amount: Number(own.data.arrastre), until: typeof own.data.caduca === 'number' ? utcDay(own.data.caduca) : null, source: 'manual' };
  const sent = outgoingOf(yearRecord(data, persona, year - 1), year - 1);
  if (sent) return { amount: sent.amount, until: sent.until, source: 'previous' };
  const settings = settingsOf(persona);
  if (!settings.carryOn || depth > 5 || year - 1 < firstYear(data, persona)) return { amount: 0, until: null, source: 'none' };
  const before = balance(data, persona, year - 1, depth + 1);
  let amount = Math.max(0, before.remaining);
  if (settings.carryCap !== null) amount = Math.min(amount, settings.carryCap);
  return { amount, until: deadlineIn(settings, year), source: amount > 0 ? 'auto' : 'none' };
}

function balance(data, persona, year, depth = 0) {
  if (!data.memo) data.memo = new Map();
  const key = `${persona.id}:${year}`;
  if (data.memo.has(key)) return data.memo.get(key);
  const value = computeBalance(data, persona, year, depth);
  data.memo.set(key, value);
  return value;
}

function computeBalance(data, persona, year, depth) {
  const settings = settingsOf(persona);
  const unit = unitOf(settings);
  const record = yearRecord(data, persona, year);
  const today = todayUtc();
  const r = record ? record.data : {};
  let base = typeof r.dias === 'number' ? r.dias : settings.allowance;
  const first = yearStart(year);
  const last = yearEnd(year);
  const daysInYear = (last - first) / DAY + 1;
  let accrualFrom = first;
  let prorated = false;
  if (settings.start !== null && settings.start > first) {
    if (settings.start > last) base = 0;
    else {
      base = roundHalf((base * ((last - settings.start) / DAY + 1)) / daysInYear);
      accrualFrom = settings.start;
      prorated = true;
    }
  }
  let generated = base;
  if (settings.accrual === 'mensual') {
    if (today < accrualFrom) generated = 0;
    else if (today <= last) generated = roundHalf((base * ((today - accrualFrom) / DAY + 1)) / ((last - accrualFrom) / DAY + 1));
  }
  const incoming = carryIn(data, persona, year, depth);
  const carry = incoming.amount;
  const carryUntil = incoming.until;
  const adjust = Number(r.ajuste ?? 0) || 0;
  const own = personalHolidays(data, persona.id);
  const byKind = Object.fromEntries(KIND_ORDER.map((kind) => [kind, 0]));
  const vacationDays = [];
  const entries = [];
  let planned = 0;
  let taken = 0;
  let sickReturned = 0;
  const permits = {};
  const sick = sickSet(data, persona.id);
  for (const entry of data.ausencias) {
    if (entry.data.persona !== persona.id) continue;
    const info = entryInfo(entry);
    const parts = spread(data, persona, info, own).filter(([day]) => yearOf(day) === year);
    if (!parts.length && !(info.start !== null && yearOf(info.start) <= year && yearOf(info.end) >= year)) continue;
    const total = parts.reduce((sum, [, value]) => sum + value, 0);
    byKind[info.kind] += total;
    let returned = 0;
    if (info.kind === 'vacaciones' && sick.size) {
      returned = spread(data, persona, info, own, true).filter(([day]) => yearOf(day) === year).reduce((sum, [, value]) => sum + value, 0) - total;
      sickReturned += returned;
    }
    if (info.kind === 'permiso') permits[info.permit || 'otro'] = (permits[info.permit || 'otro'] ?? 0) + total;
    entries.push({ entry, info, total, returned });
    if (info.kind === 'vacaciones') {
      vacationDays.push(...parts);
      for (const [day, value] of parts) {
        if (info.planned) planned += value;
        else if (day <= today) taken += value;
      }
    }
  }
  const closed = closures(data, persona, year);
  const closedTotal = closed.reduce((sum, [, value]) => sum + value, 0);
  if (sick.size) sickReturned += closures(data, persona, year, true).reduce((sum, [, value]) => sum + value, 0) - closedTotal;
  for (const [day, value] of closed) if (day <= today) taken += value;
  vacationDays.push(...closed);
  vacationDays.sort((a, b) => a[0] - b[0]);
  let carryUsed = 0;
  if (carry > 0) {
    for (const [day, value] of vacationDays) {
      if (carryUntil !== null && day > carryUntil) break;
      carryUsed = Math.min(carry, carryUsed + value);
      if (carryUsed >= carry) break;
    }
  }
  const carryExpired = carryUntil !== null && today > carryUntil;
  const carryLost = carryExpired ? Math.max(0, carry - carryUsed) : 0;
  const carryLeft = carryExpired ? 0 : Math.max(0, carry - carryUsed);
  const used = byKind.vacaciones + closedTotal;
  const total = base + adjust + carry - carryLost;
  const remaining = total - used;
  return {
    unit,
    settings,
    record,
    base,
    prorated,
    generated,
    carry,
    carryUntil,
    carrySource: incoming.source,
    outgoing: outgoingOf(record, year),
    carryLeft,
    carryLost,
    adjust,
    total,
    used,
    planned,
    taken,
    closed: closedTotal,
    remaining,
    byKind,
    entries,
    sickReturned,
    permits,
    forceUsed: permits.fuerza ?? 0,
    personal: { total: settings.personal, used: byKind.asuntos },
    company: { total: settings.company, used: byKind.empresa },
  };
}

function outOn(data, day, kinds) {
  const out = [];
  for (const entry of data.ausencias) {
    const info = entryInfo(entry);
    if (info.start === null || day < info.start || day > info.end) continue;
    if (kinds && !kinds.has(info.kind)) continue;
    const persona = data.byId.get(info.person);
    if (!persona) continue;
    const settings = settingsOf(persona);
    if (info.kind !== 'vacaciones' || settings.mode !== 'naturales') {
      if (!worksOn(settings, day)) continue;
    }
    out.push({ entry, info, persona });
  }
  return out;
}

function personColor(persona) {
  return persona ? String(persona.data.color ?? 'teal') : 'slate';
}

function avatar(persona, size = 'sm') {
  return el('t-avatar', { name: persona ? persona.data.nombre ?? '?' : '?', size, ...(persona && persona.data.usuario ? { person: persona.data.usuario } : {}) });
}

function kindChip(kind, extra) {
  const meta = KINDS[kind] ?? KINDS.otro;
  return el('span', { class: 'vc-kind', style: `--vc-c:${colorVar(meta.color)}` }, icon(meta.icon, 14), V.tipo[kind] ?? kind, extra ? el('b', {}, extra) : null);
}

function entryTitle(entry, info) {
  const name = String(entry.data.nombre ?? '').trim();
  if (name) return name;
  if (info.kind === 'permiso' && info.permit && info.permit !== 'otro') return V.permiso[info.permit];
  return V.tipo[info.kind] || '';
}

function permitEnd(data, persona, start, permit, travel) {
  const rule = PERMITS[permit];
  const days = rule && rule.days ? (travel && rule.travel ? rule.travel : rule.days) : null;
  if (!days || start === null || !persona) return null;
  if (rule.natural) return start + (days - 1) * DAY;
  const settings = settingsOf(persona);
  const own = personalHolidays(data, persona.id);
  let count = 0;
  for (let day = start, guard = 0; guard < 60; day += DAY, guard += 1) {
    if (worksOn(settings, day) && !dayFor(data, persona, day) && !own.has(day)) count += 1;
    if (count >= days) return day;
  }
  return null;
}

function sickOverlap(data, persona, start, end, skipEntry) {
  let total = 0;
  for (const entry of data.ausencias) {
    if (entry.data.persona !== persona.id || (skipEntry && entry.id === skipEntry.id)) continue;
    const info = entryInfo(entry);
    if (info.kind !== 'vacaciones' || info.start === null || info.end < start || info.start > end) continue;
    for (const [day, value] of spread(data, persona, info, undefined, true)) if (day >= start && day <= end) total += value;
  }
  return total;
}

function shell() {
  if (document.getElementById('vc-style')) return;
  const style = el('style', { id: 'vc-style' });
  style.textContent = `
:root{color-scheme:light dark}
html{contain:none!important}
[hidden]{display:none!important}
body{margin:0}
.vc{display:flex;flex-direction:column;gap:1.1rem;padding-bottom:5.5rem;font-family:var(--t-font)}
.vc h2{margin:0;font-size:1.05rem;letter-spacing:-.01em}
.vc h3{margin:0;font-size:.78rem;text-transform:uppercase;letter-spacing:.06em;color:var(--t-muted);font-weight:600}
.vc-row{display:flex;align-items:center;gap:.6rem}
.vc-grow{flex:1;min-width:0}
.vc-muted{color:var(--t-muted)}
.vc-card{border-radius:var(--t-radius);background:var(--t-surface-strong);border:1px solid var(--t-border);padding:1rem}
.vc-kind{display:inline-flex;align-items:center;gap:.3rem;padding:.2rem .55rem;border-radius:999px;font-size:.78rem;font-weight:600;color:var(--vc-c);background:color-mix(in oklab,var(--vc-c) 14%,transparent)}
.vc-kind b{font-variant-numeric:tabular-nums}
.vc-balance{position:relative;overflow:hidden;border-radius:calc(var(--t-radius) * 1.4);padding:1.25rem 1.25rem 1.1rem;color:#fff;background:radial-gradient(120% 140% at 100% 0%,color-mix(in oklab,var(--t-app) 55%,#fff) 0%,transparent 55%),linear-gradient(140deg,color-mix(in oklab,var(--t-app) 92%,#000) 0%,color-mix(in oklab,var(--t-app) 70%,#4f46e5) 100%);box-shadow:0 18px 40px -20px color-mix(in oklab,var(--t-app) 70%,transparent)}
.vc-balance::after{content:"";position:absolute;inset:auto -30% -60% auto;width:70%;aspect-ratio:1;border-radius:50%;background:rgba(255,255,255,.08)}
.vc-balance .vc-eyebrow{font-size:.78rem;opacity:.85;letter-spacing:.06em;text-transform:uppercase;font-weight:600}
.vc-big{display:flex;align-items:baseline;gap:.45rem;margin:.35rem 0 .15rem}
.vc-big b{font-size:3.4rem;line-height:1;font-weight:750;letter-spacing:-.04em;font-variant-numeric:tabular-nums}
.vc-big span{font-size:1rem;opacity:.9}
.vc-bar{position:relative;height:.6rem;border-radius:999px;background:rgba(255,255,255,.22);overflow:hidden;margin:.9rem 0 .55rem}
.vc-bar i{position:absolute;inset:0 auto 0 0;border-radius:inherit;background:#fff;transition:width .6s cubic-bezier(.2,.8,.2,1)}
.vc-bar i.vc-planned{background:repeating-linear-gradient(135deg,rgba(255,255,255,.8) 0 6px,rgba(255,255,255,.45) 6px 12px)}
.vc-legend{display:flex;flex-wrap:wrap;gap:.35rem .9rem;font-size:.82rem;opacity:.92}
.vc-legend span{display:inline-flex;align-items:center;gap:.35rem}
.vc-legend i{width:.55rem;height:.55rem;border-radius:50%;background:#fff;display:inline-block}
.vc-legend i.vc-p{background:rgba(255,255,255,.55)}
.vc-legend i.vc-r{background:transparent;border:1.5px solid #fff}
.vc-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(9.5rem,1fr));gap:.65rem}
.vc-tile{position:relative;border-radius:var(--t-radius);padding:.8rem .9rem;background:var(--t-surface-strong);border:1px solid var(--t-border);display:flex;flex-direction:column;gap:.3rem;overflow:hidden}
.vc-tile::before{content:"";position:absolute;inset:0 auto 0 0;width:4px;background:var(--vc-c)}
.vc-tile .vc-ic{width:2rem;height:2rem;border-radius:.7rem;display:grid;place-items:center;color:var(--vc-c);background:color-mix(in oklab,var(--vc-c) 15%,transparent)}
.vc-tile b{font-size:1.45rem;font-variant-numeric:tabular-nums;letter-spacing:-.02em}
.vc-tile small{color:var(--t-muted);font-size:.78rem;line-height:1.3}
.vc-meter{height:.35rem;border-radius:999px;background:var(--t-surface-sunken);overflow:hidden}
.vc-meter i{display:block;height:100%;border-radius:inherit;background:var(--vc-c)}
.vc-alert{display:flex;gap:.6rem;align-items:flex-start;padding:.75rem .9rem;border-radius:var(--t-radius);background:color-mix(in oklab,var(--vc-c,var(--t-warning)) 12%,var(--t-surface-strong));border:1px solid color-mix(in oklab,var(--vc-c,var(--t-warning)) 35%,transparent);font-size:.9rem}
.vc-alert svg{flex:none;color:var(--vc-c,var(--t-warning));margin-top:.1rem}
.vc-list{display:flex;flex-direction:column;gap:.55rem}
.vc-item{min-height:0;display:flex;align-items:center;gap:.75rem;padding:.7rem .8rem;border-radius:var(--t-radius);background:var(--t-surface-strong);border:1px solid var(--t-border);cursor:pointer;width:100%;text-align:start;font:inherit;color:inherit}
.vc-item.vc-plan{border-style:dashed}
.vc-item .vc-ic{flex:none;width:2.6rem;height:2.6rem;border-radius:.9rem;display:grid;place-items:center;color:#fff;background:linear-gradient(140deg,var(--vc-c),color-mix(in oklab,var(--vc-c) 65%,#000))}
.vc-item .vc-t{font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.vc-item .vc-s{font-size:.82rem;color:var(--t-muted)}
.vc-item .vc-n{flex:none;text-align:end;font-variant-numeric:tabular-nums;font-weight:650}
.vc-item .vc-n small{display:block;font-weight:500;font-size:.72rem;color:var(--t-accent)}
.vc-empty{padding:1.2rem;border-radius:var(--t-radius);border:1px dashed var(--t-border);text-align:center;color:var(--t-muted);font-size:.92rem}
.vc-months{display:grid;grid-template-columns:repeat(auto-fill,minmax(9.2rem,1fr));gap:.7rem}
.vc-month{padding:.6rem;border-radius:var(--t-radius);background:var(--t-surface-strong);border:1px solid var(--t-border)}
.vc-month h4{margin:0 0 .35rem;font-size:.8rem;display:flex;justify-content:space-between;color:var(--t-fg)}
.vc-month h4 span{color:var(--t-muted);font-weight:500;font-variant-numeric:tabular-nums}
.vc-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:2px}
.vc-d{aspect-ratio:1;min-height:0;min-width:0;width:100%;box-shadow:none;border-radius:.35rem;border:0;padding:0;font:inherit;font-size:.62rem;display:grid;place-items:center;background:transparent;color:var(--t-fg);cursor:pointer;position:relative;font-variant-numeric:tabular-nums}
.vc-d.vc-off{color:var(--t-muted);opacity:.55}
.vc-d.vc-today{box-shadow:inset 0 0 0 1.5px var(--t-accent);font-weight:700}
.vc-d.vc-has{color:#fff;font-weight:650;background:var(--vc-c)}
.vc-d.vc-has.vc-half{background:linear-gradient(135deg,var(--vc-c) 50%,color-mix(in oklab,var(--vc-c) 30%,transparent) 50%)}
.vc-d.vc-has.vc-plan{background:repeating-linear-gradient(135deg,var(--vc-c) 0 3px,color-mix(in oklab,var(--vc-c) 45%,transparent) 3px 6px)}
.vc-d.vc-shared{box-shadow:inset 0 0 0 1.5px var(--vc-s);color:var(--vc-s);font-weight:700}
.vc-d:focus-visible{outline:2px solid var(--t-accent);outline-offset:1px}
.vc-sheet{display:flex;flex-direction:column;gap:.95rem;padding:.25rem .1rem 1rem}
.vc-field{display:flex;flex-direction:column;gap:.35rem;font-size:.85rem;font-weight:600}
.vc-field input,.vc-field textarea{font:inherit;font-weight:400;font-size:1rem;padding:.7rem .8rem;border-radius:calc(var(--t-radius) * .8);border:1px solid var(--t-border);background:var(--t-surface);color:var(--t-fg);min-height:2.75rem;box-sizing:border-box;width:100%}
.vc-field input:focus,.vc-field textarea:focus{outline:2px solid var(--t-accent);outline-offset:0;border-color:transparent}
.vc-two{display:grid;grid-template-columns:1fr 1fr;gap:.7rem}
.vc-preview{padding:.8rem .9rem;border-radius:var(--t-radius);background:var(--t-accent-soft);display:flex;gap:.6rem;align-items:center;font-size:.92rem}
.vc-preview b{font-size:1.15rem;font-variant-numeric:tabular-nums}
.vc-btn{display:inline-flex;align-items:center;justify-content:center;gap:.45rem;min-height:2.85rem;padding:0 1.1rem;border-radius:999px;border:1px solid var(--t-border);background:var(--t-surface-strong);color:var(--t-fg);font:inherit;font-weight:600;cursor:pointer}
.vc-btn.vc-primary{background:var(--t-accent);color:var(--t-accent-fg);border-color:transparent;box-shadow:0 10px 24px -12px var(--t-accent)}
.vc-btn.vc-danger{color:var(--t-danger)}
.vc-btn[disabled]{opacity:.55;cursor:wait}
.vc-actions{display:flex;gap:.6rem;justify-content:flex-end;flex-wrap:wrap}
.vc-swatches{display:flex;flex-wrap:wrap;gap:.55rem}
.vc-swatch{width:2.75rem;height:2.75rem;border-radius:999px;border:3px solid var(--t-surface-strong);background:var(--vc-c);box-shadow:0 0 0 1px var(--t-border);cursor:pointer;padding:0;transition:transform .15s}
.vc-swatch[aria-checked="true"]{box-shadow:0 0 0 3px var(--vc-c);transform:scale(1.06)}
.vc-swatch:focus-visible{outline:2px solid var(--t-fg);outline-offset:3px}
t-sheet{--t-surface-strong:var(--t-canvas,Canvas)}
input[type=checkbox]{width:1.3rem;height:1.3rem;min-width:0;min-height:0;flex:none;margin:0;padding:0;accent-color:var(--t-accent)}
.vc-who{display:flex;flex-wrap:wrap;gap:.4rem}
.vc-who span{display:inline-flex;align-items:center;gap:.35rem;padding:.2rem .55rem .2rem .2rem;border-radius:999px;background:var(--t-surface-sunken);font-size:.82rem}
@media (prefers-reduced-motion:reduce){.vc-bar i{transition:none}}
`;
  document.head.append(style);
}

const SWATCHES = ['teal', 'sky', 'blue', 'indigo', 'violet', 'pink', 'rose', 'orange', 'amber', 'lime', 'green', 'slate'];

function colorPicker(value, onChange, disabled = false) {
  const names = T.colorNames.split(',');
  const group = el('div', { class: 'vc-swatches', role: 'radiogroup', 'aria-label': T.color });
  const paint = (current) => {
    for (const button of group.children) button.setAttribute('aria-checked', button.dataset.value === current ? 'true' : 'false');
  };
  SWATCHES.forEach((color, index) => {
    group.append(
      el('button', {
        type: 'button',
        role: 'radio',
        class: 'vc-swatch',
        dataset: { value: color },
        style: `--vc-c:${colorVar(color)}`,
        'aria-label': names[index] ?? color,
        title: names[index] ?? color,
        disabled,
        onclick: () => {
          group.dataset.value = color;
          paint(color);
          onChange(color);
        },
      }),
    );
  });
  group.dataset.value = value;
  paint(value);
  return group;
}

function sheetFor(label) {
  const sheet = el('t-sheet', { label, snaps: '60,94' });
  document.body.append(sheet);
  sheet.addEventListener('close', () => setTimeout(() => sheet.remove(), 400));
  return sheet;
}

function refresher(render) {
  let timer = null;
  trebello.on('change', () => {
    clearTimeout(timer);
    timer = setTimeout(() => void render(), 250);
  });
}

function failMessage(error) {
  if (error && error.code === 'conflict') return T.conflict;
  if (error && error.code === 'forbidden') return T.forbidden;
  return T.failed;
}

async function entrySheet(data, options = {}) {
  const persona = options.persona ?? data.mine;
  const entry = options.entry ?? null;
  const editing = Boolean(entry);
  const base = entry ? entryInfo(entry) : null;
  const sheet = sheetFor(editing ? T.editAbsence : T.newAbsence);
  let kind = base ? base.kind : options.kind ?? 'vacaciones';
  const today = todayUtc();
  const startInput = el('input', { type: 'date', required: true, value: fmtInput(base ? base.start : options.date ?? today) });
  const endInput = el('input', { type: 'date', required: true, value: fmtInput(base ? base.end : options.date ?? today) });
  const nameInput = el('input', { type: 'text', maxlength: '80', value: entry ? entry.data.nombre ?? '' : '', placeholder: T.namePlaceholder });
  const hoursInput = el('input', { type: 'number', min: '0', step: '0.5', inputmode: 'decimal', value: base && base.hours !== null ? String(base.hours) : '', placeholder: T.hoursPlaceholder });
  const notes = el('textarea', { rows: '2', maxlength: '1000' }, entry ? entry.data.notas ?? '' : '');
  const kinds = el('t-chips', { label: T.kind, value: kind });
  kinds.options = KIND_ORDER.map((key) => ({ value: key, label: V.tipo[key], icon: KINDS[key].icon, color: KINDS[key].color }));
  const half = el('t-segmented', { label: T.halfDay, value: base ? base.half : 'completo', block: true });
  half.options = [
    { value: 'completo', label: V.medio.completo },
    { value: 'manana', label: V.medio.manana, icon: 'sunrise' },
    { value: 'tarde', label: V.medio.tarde, icon: 'sunset' },
  ];
  const status = el('t-segmented', { label: T.status, value: base && base.planned ? 'prevista' : 'confirmada', block: true });
  status.options = [
    { value: 'confirmada', label: V.estado.confirmada, icon: 'calendar-check' },
    { value: 'prevista', label: V.estado.prevista, icon: 'hourglass' },
  ];
  let permit = base && base.permit ? base.permit : 'matrimonio';
  let endTouched = editing;
  const permits = el('t-chips', { label: T.permitReason, value: permit, scroll: true });
  permits.options = PERMIT_ORDER.map((key) => ({ value: key, label: V.permiso[key], icon: PERMITS[key].icon }));
  const travel = el('input', { type: 'checkbox' });
  const travelField = el('label', { class: 'vc-row', style: 'gap:.5rem;font-size:.9rem' }, travel, T.permitTravel);
  const law = el('small', { class: 'vc-muted' });
  const permitField = el('div', { class: 'vc-field' }, T.permitReason, permits, travelField, law);
  const kindNote = el('div', { class: 'vc-alert', style: '--vc-c:var(--t-accent)' });
  const halfField = el('div', { class: 'vc-field' }, T.halfDay, half);
  const hoursField = el('label', { class: 'vc-field' }, T.hoursOptional, hoursInput);
  const statusField = el('div', { class: 'vc-field' }, T.status, status);
  const preview = el('div', { class: 'vc-preview', 'aria-live': 'polite' });
  const overlap = el('div', { class: 'vc-who' });
  const save = el('button', { type: 'button', class: 'vc-btn vc-primary' }, icon('calendar-check'), editing ? T.save : T.add);
  const remove = editing ? el('button', { type: 'button', class: 'vc-btn vc-danger' }, icon('trash'), T.delete) : null;

  function current() {
    const start = parseInput(startInput.value);
    let end = parseInput(endInput.value);
    if (start !== null && (end === null || end < start)) end = start;
    const shown = fieldsFor(kind, persona, permit);
    return { start, end, kind, half: shown.half && start === end ? half.value || 'completo' : 'completo', hours: shown.hours && hoursInput.value ? Number(hoursInput.value) : null, planned: shown.status && status.value === 'prevista', person: persona ? persona.id : null, permit: kind === 'permiso' ? permit : null };
  }

  function propose() {
    if (kind !== 'permiso') return;
    const end = permitEnd(data, persona, parseInput(startInput.value), permit, travel.checked);
    if (end !== null) endInput.value = fmtInput(end);
  }

  function update() {
    const info = current();
    const shown = fieldsFor(kind, persona, permit);
    halfField.hidden = !shown.half || info.start === null || info.start !== info.end;
    statusField.hidden = !shown.status;
    hoursField.hidden = !shown.hours;
    nameInput.placeholder = kind === 'permiso' && permit !== 'otro' ? V.permiso[permit] : T[`namePh_${kind}`] || T.namePlaceholder;
    permitField.hidden = kind !== 'permiso';
    travelField.hidden = !PERMITS[permit].travel;
    law.replaceChildren(...(PERMITS[permit].law ? [PERMITS[permit].law, ' ', T.lawNote] : []));
    preview.replaceChildren();
    overlap.replaceChildren();
    kindNote.replaceChildren();
    kindNote.hidden = true;
    if (!persona || info.start === null) return;
    if (kind === 'baja') {
      const back = sickOverlap(data, persona, info.start, info.end, null);
      kindNote.hidden = false;
      kindNote.append(icon('thermometer'), el('span', {}, back > 0 ? fill(T.sickGivesBack, { n: amount(back, unitOf(settingsOf(persona))) }) : T.sickNote));
    }
    if (kind === 'permiso' && PERMITS[permit].yearCap) {
      const used = balance(data, persona, yearOf(info.start)).forceUsed - (entry && base && base.kind === 'permiso' && base.permit === permit ? countEntry(data, persona, entry, yearOf(info.start)) : 0);
      const after = used + spread(data, persona, info).reduce((sum, [, value]) => sum + value, 0);
      kindNote.hidden = false;
      kindNote.style.setProperty('--vc-c', after > PERMITS[permit].yearCap ? 'var(--t-danger)' : 'var(--t-accent)');
      kindNote.append(icon('siren'), el('span', {}, fill(T.forceUsage, { used: num(after), cap: PERMITS[permit].yearCap })));
    }
    const settings = settingsOf(persona);
    const unit = unitOf(settings, kind);
    const count = spread(data, persona, info).reduce((sum, [, value]) => sum + value, 0);
    const one = count === 1;
    const what = countsNatural(settings, info) ? (one ? T.naturalDayOne : T.naturalDays) : kind === 'vacaciones' && settings.mode === 'horas' ? (one ? T.workingHourOne : T.workingHours) : one ? T.workingDayOne : T.workingDays;
    preview.append(icon('calculator', 20), el('span', { class: 'vc-grow' }, el('b', {}, num(count)), ' ', what));
    if (kind === 'vacaciones') {
      const bal = balance(data, persona, yearOf(info.start));
      const own = entry ? countEntry(data, persona, entry, yearOf(info.start)) : 0;
      const after = bal.remaining + own - count;
      preview.append(el('small', { class: after < 0 ? '' : 'vc-muted', style: after < 0 ? 'color:var(--t-danger);font-weight:600' : '' }, fill(T.leftAfter, { left: amount(after, unit) })));
    }
    const names = new Map();
    for (let day = info.start; day <= info.end && day - info.start < 120 * DAY; day += DAY) {
      for (const item of outOn(data, day)) if (item.persona.id !== persona.id && (!entry || item.entry.id !== entry.id)) names.set(item.persona.id, item.persona);
    }
    if (names.size) overlap.append(el('small', { class: 'vc-muted', style: 'width:100%' }, T.alsoOut), ...[...names.values()].map((p) => el('span', {}, avatar(p), p.data.nombre)));
  }

  kinds.addEventListener('change', (event) => {
    kind = event.detail.value || kind;
    if (!endTouched) propose();
    update();
  });
  permits.addEventListener('change', (event) => {
    permit = event.detail.value || permit;
    propose();
    update();
  });
  travel.addEventListener('change', () => {
    propose();
    update();
  });
  endInput.addEventListener('input', () => (endTouched = true));
  for (const input of [startInput, endInput, hoursInput]) input.addEventListener('input', () => {
    if (input === startInput && !endTouched) propose();
    if (input === startInput && parseInput(endInput.value) !== null && parseInput(endInput.value) < parseInput(startInput.value)) endInput.value = startInput.value;
    update();
  });
  half.addEventListener('change', update);
  status.addEventListener('change', update);

  save.addEventListener('click', async () => {
    const info = current();
    if (!persona || info.start === null) {
      startInput.reportValidity();
      return;
    }
    const payload = {
      persona: persona.id,
      tipo: V.tipo[info.kind],
      nombre: nameInput.value.trim() || null,
      inicio: info.start,
      fin: info.end,
      medio: V.medio[info.half],
      horas: info.hours,
      estado: info.planned ? V.estado.prevista : V.estado.confirmada,
      permiso: info.kind === 'permiso' ? V.permiso[info.permit] : null,
      notas: notes.value.trim() || null,
    };
    save.disabled = true;
    try {
      if (editing) await trebello.records.update('ausencias', entry.id, payload, { expectedVersion: entry.version });
      else await trebello.records.create('ausencias', payload);
      trebello.ui.toast(editing ? T.saved : fill(T.added, { what: entryTitle({ data: payload }, info) }), 'success');
      sheet.close ? sheet.close() : sheet.removeAttribute('open');
      if (options.onDone) options.onDone();
    } catch (error) {
      trebello.ui.toast(failMessage(error), 'danger');
    } finally {
      save.disabled = false;
    }
  });
  if (remove) remove.addEventListener('click', async () => {
    sheet.close ? sheet.close() : null;
    await deleteEntry(entry);
    if (options.onDone) options.onDone();
  });

  sheet.append(
    el(
      'div',
      { class: 'vc-sheet' },
      persona && options.persona && options.persona !== data.mine ? el('div', { class: 'vc-row' }, avatar(persona), el('b', {}, persona.data.nombre)) : null,
      kinds,
      permitField,
      el('div', { class: 'vc-two' }, el('label', { class: 'vc-field' }, T.fromDate, startInput), el('label', { class: 'vc-field' }, T.to, endInput)),
      kindNote,
      halfField,
      el('label', { class: 'vc-field' }, T.name, nameInput),
      preview,
      overlap,
      el('t-accordion', {}, el('div', { 'data-title': T.more, 'data-icon': 'sliders-horizontal' }, el('div', { class: 'vc-sheet' }, statusField, hoursField, el('label', { class: 'vc-field' }, T.notes, notes)))),
      el('div', { class: 'vc-actions' }, remove, save),
    ),
  );
  update();
  await sheet.show();
}

async function deleteEntry(entry) {
  const snapshot = { ...entry.data };
  try {
    await trebello.records.delete('ausencias', entry.id, { expectedVersion: entry.version });
    const undo = await trebello.ui.toast(T.deleted, 'info', { action: T.undo });
    if (undo) await trebello.records.create('ausencias', snapshot);
  } catch (error) {
    trebello.ui.toast(failMessage(error), 'danger');
  }
}

function monthGrid(year, month, cellFor) {
  const first = monthStart(year, month);
  const lead = weekday(first);
  const cells = [];
  for (let i = 0; i < 7; i += 1) cells.push(el('span', { class: 'vc-d vc-off', 'aria-hidden': 'true', style: 'cursor:default;font-weight:600' }, fmtWeekdayNarrow.format(Date.UTC(2024, 0, 1 + i))));
  for (let i = 0; i < lead; i += 1) cells.push(el('span', { 'aria-hidden': 'true' }));
  const count = daysInMonth(year, month);
  for (let d = 0; d < count; d += 1) cells.push(cellFor(first + d * DAY));
  return el('div', { class: 'vc-grid' }, cells);
}
