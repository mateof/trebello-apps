const HOUR = 3600000;
const DAY = 24 * HOUR;
const say = (text, values) => String(text).replace(/\{(\w+)\}/g, (_, key) => (values[key] ?? ''));

function madridOffset(ms) {
  const year = new Date(ms).getUTCFullYear();
  const lastSunday = (month) => {
    const end = new Date(Date.UTC(year, month + 1, 0, 1));
    return end.getTime() - end.getUTCDay() * DAY;
  };
  return ms >= lastSunday(2) && ms < lastSunday(9) ? 2 : 1;
}

function localDay(ms) {
  return new Date(ms + madridOffset(ms) * HOUR).toISOString().slice(0, 10);
}

const pad = (value) => String(value).padStart(2, '0');
const slot = (hour) => `${pad(hour)}:00-${pad((hour + 1) % 24)}:00`;
const euros = (value) => value.toFixed(3).replace('.', T.decimal);

async function pricesOf(day) {
  const answer = await connection('precios').call('prices', { start_date: `${day}T00:00`, end_date: `${day}T23:59` });
  if (!answer.ok) return [];
  const series = (answer.data && answer.data.included) || [];
  const pvpc = series.find((item) => item.id === '1001' || /pvpc/i.test(String(item.type || (item.attributes && item.attributes.title) || '')));
  const hours = new Map();
  for (const item of (pvpc && pvpc.attributes && pvpc.attributes.values) || []) {
    if (typeof item.value !== 'number' || typeof item.datetime !== 'string' || item.datetime.slice(0, 10) !== day) continue;
    const key = item.datetime.slice(0, 13);
    const hour = hours.get(key) || { key, at: Date.parse(`${key}:00:00${item.datetime.slice(23)}`), hour: Number(item.datetime.slice(11, 13)), sum: 0, count: 0 };
    hour.sum += item.value;
    hour.count += 1;
    hours.set(key, hour);
  }
  return [...hours.values()].map((item) => ({ key: item.key, at: item.at, hour: item.hour, price: Math.round(item.sum / item.count) / 1000 }));
}

function levels(hours) {
  const sorted = [...hours].sort((a, b) => a.price - b.price);
  const third = Math.max(1, Math.floor(sorted.length / 3));
  const cheap = new Set(sorted.slice(0, third).map((item) => item.key));
  const dear = new Set(sorted.slice(-third).map((item) => item.key));
  return (item) => (cheap.has(item.key) ? T.cheap : dear.has(item.key) ? T.expensive : T.normal);
}

function bestWindow(hours, size) {
  let best = null;
  for (let start = 0; start + size <= hours.length; start++) {
    const part = hours.slice(start, start + size);
    const average = part.reduce((sum, item) => sum + item.price, 0) / size;
    if (!best || average < best.average) best = { from: part[0].hour, to: (part[size - 1].hour + 1) % 24, average };
  }
  return best;
}

const now = Date.now();
const today = localDay(now);
const tomorrow = localDay(now + DAY);
let saved = 0;
const summary = {};

for (const day of [today, tomorrow]) {
  const hours = (await pricesOf(day)).sort((a, b) => a.at - b.at);
  if (!hours.length) continue;
  const level = levels(hours);
  for (const item of hours) {
    await records.upsert('precios', 'clave', { clave: item.key, fecha: item.at, franja: slot(item.hour), precio: item.price, nivel: level(item), hora: item.hour });
    saved += 1;
  }
  summary[day] = { window: bestWindow(hours, 3), dearest: [...hours].sort((a, b) => b.price - a.price)[0] };
}

const old = await records.list('precios', { where: { fecha: { $lt: now - 3 * DAY } }, limit: 200 });
for (const item of old.items) await records.delete('precios', item.id);

const plan = summary[tomorrow];
if (plan && plan.window && !(await state.get(`notified:${tomorrow}`))) {
  await notify({
    title: say(T.notifyTitle, { from: pad(plan.window.from), to: pad(plan.window.to) }),
    text: say(T.notifyBody, { price: euros(plan.window.average), dear: slot(plan.dearest.hour), dearPrice: euros(plan.dearest.price) }),
  });
  await state.set(`notified:${tomorrow}`, now);
}

return { saved, removed: old.items.length, tomorrow: Boolean(plan) };
