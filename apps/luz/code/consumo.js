const HOUR = 3600000;
const DAY = 24 * HOUR;

function madridOffset(ms) {
  const year = new Date(ms).getUTCFullYear();
  const lastSunday = (month) => {
    const end = new Date(Date.UTC(year, month + 1, 0, 1));
    return end.getTime() - end.getUTCDay() * DAY;
  };
  return ms >= lastSunday(2) && ms < lastSunday(9) ? 2 : 1;
}

const pad = (value) => String(value).padStart(2, '0');
const local = new Date(Date.now() + madridOffset(Date.now()) * HOUR);
const thisMonth = { year: local.getUTCFullYear(), month: local.getUTCMonth() + 1 };
const lastMonth = thisMonth.month === 1 ? { year: thisMonth.year - 1, month: 12 } : { year: thisMonth.year, month: thisMonth.month - 1 };
const monthText = (item) => `${item.year}/${pad(item.month)}`;

async function prices(month) {
  const last = new Date(Date.UTC(month.year, month.month, 0)).getUTCDate();
  const answer = await connection('precios').call('prices', { start_date: `${month.year}-${pad(month.month)}-01T00:00`, end_date: `${month.year}-${pad(month.month)}-${pad(last)}T23:59` });
  const out = new Map();
  if (!answer.ok) return out;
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
  for (const [key, sum] of sums) out.set(key, sum.total / sum.count / 1000);
  return out;
}

const supplyAnswer = await connection('distribuidora').call('supplies', {});
if (!supplyAnswer.ok) throw new Error(`datadis_${supplyAnswer.status}`);
const supplyData = supplyAnswer.data || {};
const supplies = Array.isArray(supplyData) ? supplyData : supplyData.supplies || (supplyData.response && supplyData.response.supplies) || [];
if (!supplies.length) return { supplies: 0 };

const price = new Map([...(await prices(lastMonth)), ...(await prices(thisMonth))]);
const days = new Map();
const byHour = Array.from({ length: 24 }, () => ({ kwh: 0, days: new Set(), price: 0, priced: 0 }));
const since = Date.now() - 30 * DAY;

for (const supply of supplies) {
  const answer = await connection('distribuidora').call('consumption', {
    cups: supply.cups,
    distributorCode: String(supply.distributorCode),
    startDate: monthText(lastMonth),
    endDate: monthText(thisMonth),
    measurementType: 0,
    pointType: Number(supply.pointType),
  });
  if (!answer.ok) {
    log('consumption', supply.cups, answer.status);
    continue;
  }
  const data = answer.data || {};
  const curve = Array.isArray(data) ? data : data.timeCurve || (data.response && data.response.timeCurve) || [];
  for (const point of curve) {
    const kwh = Number(point.consumptionKWh);
    if (!point.date || !point.time || !Number.isFinite(kwh)) continue;
    const [year, month, dayOfMonth] = String(point.date).split('/').map(Number);
    const hour = Math.min(23, Math.max(0, Number(String(point.time).slice(0, 2)) - 1));
    const iso = `${year}-${pad(month)}-${pad(dayOfMonth)}`;
    const midnight = Date.UTC(year, month - 1, dayOfMonth);
    const at = midnight + hour * HOUR - madridOffset(midnight + 12 * HOUR) * HOUR;
    const euros = price.get(`${iso}T${pad(hour)}`);
    const key = `${supply.cups}|${iso}`;
    const day = days.get(key) || { cups: supply.cups, fecha: midnight, kwh: 0, euros: 0, priced: 0 };
    day.kwh += kwh;
    if (euros !== undefined) {
      day.euros += kwh * euros;
      day.priced += kwh;
    }
    days.set(key, day);
    if (at >= since) {
      const slot = byHour[hour];
      slot.kwh += kwh;
      slot.days.add(iso);
      if (euros !== undefined) {
        slot.price += euros;
        slot.priced += 1;
      }
    }
  }
}

for (const [key, day] of days) {
  await records.upsert('dias', 'clave', {
    clave: key,
    cups: day.cups,
    fecha: day.fecha,
    kwh: Math.round(day.kwh * 1000) / 1000,
    coste: Math.round(day.euros * 100),
    precioMedio: day.priced ? Math.round((day.euros / day.priced) * 10000) / 10000 : 0,
  });
}

for (let hour = 0; hour < 24; hour++) {
  const slot = byHour[hour];
  await records.upsert('horas', 'hora', {
    hora: hour,
    franja: `${pad(hour)}:00-${pad((hour + 1) % 24)}:00`,
    kwh: slot.days.size ? Math.round((slot.kwh / slot.days.size) * 1000) / 1000 : 0,
    precio: slot.priced ? Math.round((slot.price / slot.priced) * 10000) / 10000 : 0,
  });
}

return { supplies: supplies.length, days: days.size };
