const HOUR = 3600000;

function dayKey(ms) {
  const date = new Date(ms);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function startOfDay(ms) {
  const date = new Date(ms);
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

function startOfWeek(ms) {
  const date = new Date(startOfDay(ms));
  return date.getTime() - ((date.getDay() + 6) % 7) * 86400000;
}

function monthRange(key) {
  const [year, month] = key.split('-').map(Number);
  return { from: new Date(year, month - 1, 1).getTime(), to: new Date(year, month, 1).getTime() };
}

function monthKey(ms) {
  const date = new Date(ms);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

function shiftMonth(key, delta) {
  const [year, month] = key.split('-').map(Number);
  return monthKey(new Date(year, month - 1 + delta, 1).getTime());
}

function personOf(entry) {
  return entry.data.persona || entry.createdBy || '';
}

function sessionsOf(entries, kinds, now) {
  const live = entries.filter((entry) => !entry.data.sustituido && typeof entry.data.momento === 'number').sort((a, b) => a.data.momento - b.data.momento);
  const byPerson = new Map();
  for (const entry of live) {
    const key = personOf(entry);
    if (!byPerson.has(key)) byPerson.set(key, []);
    byPerson.get(key).push(entry);
  }
  const out = [];
  for (const [persona, list] of byPerson) {
    let current = null;
    const close = (end) => {
      if (current.pauseFrom !== null) {
        current.pauseMs += Math.max(0, (end ?? now) - current.pauseFrom);
        current.pauseFrom = null;
      }
      current.end = end;
      const until = end ?? now;
      current.workedMs = Math.max(0, until - current.start - current.pauseMs);
      out.push(current);
      current = null;
    };
    for (const entry of list) {
      const kind = entry.data.tipo;
      const at = entry.data.momento;
      const fixed = entry.data.origen === kinds.fix;
      if (kind === kinds.in) {
        if (current) close(null);
        current = { persona, day: dayKey(at), start: at, end: null, pauseMs: 0, pauseFrom: null, workedMs: 0, corrected: fixed };
      } else if (!current) {
        continue;
      } else if (kind === kinds.pauseStart) {
        if (current.pauseFrom === null) current.pauseFrom = at;
        current.corrected = current.corrected || fixed;
      } else if (kind === kinds.pauseEnd) {
        if (current.pauseFrom !== null) {
          current.pauseMs += Math.max(0, at - current.pauseFrom);
          current.pauseFrom = null;
        }
        current.corrected = current.corrected || fixed;
      } else if (kind === kinds.out) {
        current.corrected = current.corrected || fixed;
        close(at);
      }
    }
    if (current) close(null);
  }
  return out.map(({ pauseFrom: _pauseFrom, ...rest }) => rest);
}

function stateOf(entries, kinds) {
  const live = entries.filter((entry) => !entry.data.sustituido).sort((a, b) => a.data.momento - b.data.momento);
  const last = live[live.length - 1];
  if (!last || last.data.tipo === kinds.out) return 'out';
  if (last.data.tipo === kinds.pauseStart) return 'pause';
  return 'in';
}

function summaryOf(sessions) {
  const people = new Map();
  for (const session of sessions) {
    const item = people.get(session.persona) || { persona: session.persona, days: new Set(), workedMs: 0, pauseMs: 0, open: 0, corrected: 0 };
    item.days.add(session.day);
    if (session.end !== null) {
      item.workedMs += session.workedMs;
      item.pauseMs += session.pauseMs;
    }
    if (session.end === null) item.open++;
    if (session.corrected) item.corrected++;
    people.set(session.persona, item);
  }
  return [...people.values()].map((item) => ({ ...item, days: item.days.size }));
}

function hoursText(ms) {
  const minutes = Math.round(ms / 60000);
  return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`;
}

function clock(ms) {
  const date = new Date(ms);
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

function inspectionRows(sessions, nameOf, labels, yes, no) {
  const rows = [[labels.person, labels.day, labels.start, labels.end, labels.pause, labels.worked, labels.corrected]];
  const sorted = [...sessions].sort((a, b) => (nameOf(a.persona) || '').localeCompare(nameOf(b.persona) || '') || a.start - b.start);
  for (const session of sorted) {
    rows.push([nameOf(session.persona), session.day, clock(session.start), session.end === null ? '' : clock(session.end), Math.round(session.pauseMs / 60000), session.end === null ? '' : hoursText(session.workedMs), session.corrected ? yes : no]);
  }
  return rows;
}
