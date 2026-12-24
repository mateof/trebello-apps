const DAY_MS = 86400000;

function ageOf(birth, now) {
  if (typeof birth !== 'number') return null;
  const from = new Date(birth);
  const to = new Date(now);
  let months = (to.getUTCFullYear() - from.getUTCFullYear()) * 12 + to.getUTCMonth() - from.getUTCMonth();
  if (to.getUTCDate() < from.getUTCDate()) months -= 1;
  months = Math.max(0, months);
  return { years: Math.floor(months / 12), months: months % 12 };
}

function dueStatus(next, today) {
  if (typeof next !== 'number') return null;
  if (next < today) return 'overdue';
  if (next <= today + 14 * DAY_MS) return 'soon';
  return 'ok';
}

function weightSeries(weights, petId) {
  const points = weights
    .filter((item) => item.data.mascota === petId && typeof item.data.kilos === 'number' && typeof item.data.fecha === 'number')
    .map((item) => ({ date: item.data.fecha, kilos: item.data.kilos }))
    .sort((a, b) => a.date - b.date);
  const last = points[points.length - 1] || null;
  const previous = points[points.length - 2] || null;
  return { points, last, delta: last && previous ? Math.round((last.kilos - previous.kilos) * 10) / 10 : null };
}

function parseKilos(text) {
  const value = Number(String(text || '').trim().replace(',', '.'));
  return Number.isFinite(value) && value > 0 && value <= 200 ? Math.round(value * 100) / 100 : null;
}
