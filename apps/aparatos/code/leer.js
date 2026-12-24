const HOUR = 3600000;
const DAY = 24 * HOUR;
const SLOTS = { [T.plug1]: 'enchufe1', [T.plug2]: 'enchufe2', [T.plug3]: 'enchufe3', [T.plug4]: 'enchufe4' };

function madridOffset(ms) {
  const year = new Date(ms).getUTCFullYear();
  const lastSunday = (month) => {
    const end = new Date(Date.UTC(year, month + 1, 0, 1));
    return end.getTime() - end.getUTCDay() * DAY;
  };
  return ms >= lastSunday(2) && ms < lastSunday(9) ? 2 : 1;
}

const pad = (value) => String(value).padStart(2, '0');
const now = Date.now();
const local = new Date(now + madridOffset(now) * HOUR);
const dayText = `${local.getUTCFullYear()}-${pad(local.getUTCMonth() + 1)}-${pad(local.getUTCDate())}`;
const hourKey = `${dayText}T${pad(local.getUTCHours())}`;
const dayMs = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate());
const monthMs = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), 1);
const result = { prices: 0, read: 0, skipped: 0 };

let prices = (await state.get('prices')) || {};
if ((await state.get('pricesDay')) !== dayText || !prices[hourKey]) {
  const answer = await connection('precios').call('prices', { start_date: `${dayText}T00:00`, end_date: `${dayText}T23:59`, time_trunc: 'hour' });
  if (answer.ok) {
    const series = (answer.data && answer.data.included) || [];
    const pvpc = series.find((item) => item.id === '1001' || /pvpc/i.test(String(item.type || (item.attributes && item.attributes.title) || '')));
    const sums = new Map();
    for (const item of (pvpc && pvpc.attributes && pvpc.attributes.values) || []) {
      if (typeof item.datetime !== 'string' || typeof item.value !== 'number') continue;
      const key = item.datetime.slice(0, 13);
      const sum = sums.get(key) || { total: 0, count: 0 };
      sum.total += item.value;
      sum.count += 1;
      sums.set(key, sum);
    }
    prices = {};
    for (const [key, sum] of sums) prices[key] = sum.total / sum.count / 1000;
    const ordered = Object.entries(prices).sort((a, b) => a[1] - b[1]);
    const cheap = new Set(ordered.slice(0, 6).map(([key]) => key));
    const dear = new Set(ordered.slice(-6).map(([key]) => key));
    for (const item of (await records.list('horas', { limit: 100 })).items) await records.delete('horas', item.id);
    for (const [key, price] of Object.entries(prices).sort()) {
      const hour = Number(key.slice(11, 13));
      await records.create('horas', { hora: dayMs + hour * HOUR - madridOffset(dayMs + hour * HOUR) * HOUR, etiqueta: `${pad(hour)}:00`, precio: Math.round(price * 10000) / 10000, cara: dear.has(key), barata: cheap.has(key) });
      result.prices++;
    }
    await state.set('prices', prices);
    await state.set('pricesDay', dayText);
  }
}
const price = typeof prices[hourKey] === 'number' ? prices[hourKey] : null;

const last = (await state.get('last')) || {};
const euros = (await state.get('euros')) || {};
for (const device of (await records.list('aparatos', { limit: 50 })).items) {
  const slot = SLOTS[device.data.enchufe];
  if (!slot) continue;
  let answer;
  try {
    answer = await connection(slot).call('switch.status', { id: Number(device.data.canal) || 0 });
  } catch (error) {
    if (error && error.name === 'connection_missing') {
      result.skipped++;
      continue;
    }
    throw error;
  }
  if (!answer.ok || !answer.data) {
    result.skipped++;
    continue;
  }
  const total = Number(answer.data.aenergy && answer.data.aenergy.total);
  const power = Number(answer.data.apower) || 0;
  const previous = last[device.id];
  const kwh = Number.isFinite(total) && typeof previous === 'number' && total >= previous ? (total - previous) / 1000 : 0;
  if (Number.isFinite(total)) last[device.id] = total;
  const today = (await records.list('consumos', { where: { aparato: device.id, dia: dayMs }, limit: 1 })).items[0];
  const costKey = `${device.id}|${dayText}`;
  euros[costKey] = (euros[costKey] || 0) + (price === null ? 0 : kwh * price);
  const dayKwh = Math.round(((today ? Number(today.data.kwh) || 0 : 0) + kwh) * 1000) / 1000;
  const dayCost = Math.round(euros[costKey] * 100);
  if (today) await records.update('consumos', today.id, { kwh: dayKwh, coste: dayCost });
  else await records.create('consumos', { aparato: device.id, nombre: device.data.nombre, dia: dayMs, kwh: dayKwh, coste: dayCost });
  const month = (await records.list('consumos', { where: { aparato: device.id, dia: { $gte: monthMs } }, limit: 40 })).items;
  await records.update('aparatos', device.id, {
    potencia: Math.round(power),
    hoyKwh: dayKwh,
    hoyCoste: dayCost,
    mesKwh: Math.round(month.reduce((sum, item) => sum + (Number(item.data.kwh) || 0), 0) * 1000) / 1000,
    mesCoste: month.reduce((sum, item) => sum + (Number(item.data.coste) || 0), 0),
    actualizado: now,
  });
  result.read++;
}
for (const key of Object.keys(euros)) if (!key.endsWith(`|${dayText}`)) delete euros[key];
await state.set('last', last);
await state.set('euros', euros);
return result;
