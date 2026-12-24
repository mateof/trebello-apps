const MINUTE_MS = 60000;

function daySummary(entries, start, end, kinds) {
  const today = entries.filter((entry) => typeof entry.data.inicio === 'number' && entry.data.inicio >= start && entry.data.inicio < end);
  const feeds = today.filter((entry) => entry.data.tipo === kinds.breast || entry.data.tipo === kinds.bottle).length;
  const ml = today.filter((entry) => entry.data.tipo === kinds.bottle).reduce((sum, entry) => sum + (Number(entry.data.ml) || 0), 0);
  const nappies = today.filter((entry) => entry.data.tipo === kinds.nappy).length;
  let sleep = 0;
  for (const entry of entries) {
    if (entry.data.tipo !== kinds.sleep || typeof entry.data.inicio !== 'number') continue;
    const from = Math.max(entry.data.inicio, start);
    const to = Math.min(typeof entry.data.fin === 'number' ? entry.data.fin : Math.min(Date.now(), end), end);
    if (to > from) sleep += to - from;
  }
  return { feeds, ml, nappies, sleepMinutes: Math.round(sleep / MINUTE_MS) };
}

function lastFeed(entries, kinds) {
  return entries.filter((entry) => entry.data.tipo === kinds.breast || entry.data.tipo === kinds.bottle).sort((a, b) => b.data.inicio - a.data.inicio)[0] || null;
}

function openSleep(entries, kinds) {
  return entries.filter((entry) => entry.data.tipo === kinds.sleep && typeof entry.data.fin !== 'number').sort((a, b) => b.data.inicio - a.data.inicio)[0] || null;
}

function split(minutes) {
  const total = Math.max(0, Math.round(minutes));
  return { h: Math.floor(total / 60), m: total % 60 };
}

function parseMl(text) {
  const value = Number(String(text || '').trim().replace(',', '.'));
  return Number.isFinite(value) && value > 0 && value <= 1000 ? Math.round(value) : null;
}
