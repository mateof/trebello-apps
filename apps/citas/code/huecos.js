function minutesOf(text) {
  const match = /^(\d{1,2}):(\d{2})$/.exec(String(text || '').trim());
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  return hours <= 24 && minutes < 60 ? hours * 60 + minutes : null;
}

function timeText(minutes) {
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

function openingOf(hours, weekday) {
  return hours
    .filter((row) => row.weekday === weekday)
    .map((row) => ({ from: minutesOf(row.abre), to: minutesOf(row.cierra) }))
    .filter((span) => span.from !== null && span.to !== null && span.to > span.from)
    .sort((a, b) => a.from - b.from);
}

function fitsOpening(opening, start, duration) {
  return opening.some((span) => start >= span.from && start + duration <= span.to);
}

function overlaps(busy, start, duration) {
  return busy.some((span) => start < span.to && span.from < start + duration);
}

function freeSlots(opening, busy, duration, step, after) {
  const out = [];
  for (const span of opening) {
    for (let start = span.from; start + duration <= span.to; start += step) {
      if (after !== undefined && start < after) continue;
      if (!overlaps(busy, start, duration)) out.push(start);
    }
  }
  return out;
}
