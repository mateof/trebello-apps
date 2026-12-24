const DAY = 86400000;

function minutesOf(text) {
  const match = /^(\d{1,2}):(\d{2})$/.exec(String(text || '').trim());
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  return hours < 24 && minutes < 60 ? hours * 60 + minutes : null;
}

function shiftMinutes(tipo) {
  const from = minutesOf(tipo && tipo.data.inicio);
  const to = minutesOf(tipo && tipo.data.fin);
  if (from === null || to === null) return 0;
  return to > from ? to - from : to + 1440 - from;
}

function utcToday(now) {
  const date = new Date(now);
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
}

function weekStart(day) {
  return day - ((new Date(day).getUTCDay() + 6) % 7) * DAY;
}

function monthStart(day) {
  const date = new Date(day);
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1);
}

function periodOf(mode, anchor) {
  if (mode === 'month') {
    const from = monthStart(anchor);
    const date = new Date(from);
    const to = Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1);
    return { from, to, days: Math.round((to - from) / DAY) };
  }
  const from = weekStart(anchor);
  return { from, to: from + 7 * DAY, days: 7 };
}

function shiftPeriod(mode, anchor, delta) {
  if (mode === 'month') {
    const date = new Date(monthStart(anchor));
    return Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + delta, 1);
  }
  return weekStart(anchor) + delta * 7 * DAY;
}

function totalsOf(shifts, types, from, to) {
  const out = new Map();
  for (const shift of shifts) {
    const day = shift.data.fecha;
    if (typeof day !== 'number' || day < from || day >= to) continue;
    const minutes = shiftMinutes(types.get(shift.data.tipo));
    out.set(shift.data.persona, (out.get(shift.data.persona) || 0) + minutes);
  }
  return out;
}

function expectedMinutes(person, days) {
  const weekly = Number(person.data.horas) || 0;
  return Math.round((weekly * 60 * days) / 7);
}

function clashesOf(shifts, types) {
  const byKey = new Map();
  for (const shift of shifts) {
    const key = `${shift.data.persona}|${shift.data.fecha}`;
    if (!byKey.has(key)) byKey.set(key, []);
    byKey.get(key).push(shift);
  }
  const clashes = new Set();
  for (const list of byKey.values()) {
    if (list.length < 2) continue;
    const spans = list.map((shift) => {
      const type = types.get(shift.data.tipo);
      const from = minutesOf(type && type.data.inicio) ?? 0;
      return { id: shift.id, from, to: from + shiftMinutes(type) };
    });
    for (let i = 0; i < spans.length; i++) for (let j = i + 1; j < spans.length; j++) if (spans[i].from < spans[j].to && spans[j].from < spans[i].to) clashes.add(spans[i].id).add(spans[j].id);
  }
  return clashes;
}

function localAt(day, minutes) {
  const date = new Date(day);
  return new Date(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), Math.floor(minutes / 60), minutes % 60).getTime();
}

function icsEventsOf(shifts, types, personId, title) {
  return shifts
    .filter((shift) => shift.data.persona === personId && typeof shift.data.fecha === 'number')
    .map((shift) => {
      const type = types.get(shift.data.tipo);
      const from = minutesOf(type && type.data.inicio);
      const name = type ? type.data.nombre : '';
      if (from === null) return { id: shift.id, title: `${title}: ${name}`, start: shift.data.fecha, allDay: true, description: shift.data.nota || undefined };
      const start = localAt(shift.data.fecha, from);
      return { id: shift.id, title: `${title}: ${name}`, start, end: start + shiftMinutes(type) * 60000, description: shift.data.nota || undefined };
    })
    .sort((a, b) => a.start - b.start);
}

function hoursLabel(minutes) {
  const value = Math.round(minutes / 6) / 10;
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}
