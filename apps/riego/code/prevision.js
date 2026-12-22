const DAY = 86400000;
const say = (text, values) => String(text).replace(/\{(\w+)\}/g, (_, key) => (values[key] ?? ''));

const settings = (await records.list('ajustes', { limit: 1 })).items[0];
if (!settings) throw new Error('no_settings');
const config = settings.data;
const weather = connection('tiempo');

const first = await weather.call('forecast.daily', { municipio: String(config.municipio) });
if (!first.ok || !first.data || !first.data.datos) throw new Error(`aemet_${(first.data && first.data.estado) || first.status}`);
const second = await weather.call('data', { url: first.data.datos });
if (!second.ok) throw new Error(`aemet_${second.status}`);
const place = Array.isArray(second.data) ? second.data[0] : second.data;
const days = (place && place.prediccion && place.prediccion.dia) || [];

const values = (list) => [].concat(list || []).map((item) => Number(item && item.value)).filter((value) => Number.isFinite(value));
const rainOf = (day) => {
  const whole = [].concat(day.probPrecipitacion || []).find((item) => item && item.periodo === '00-24' && item.value !== '');
  const all = values(day.probPrecipitacion);
  return whole && Number.isFinite(Number(whole.value)) ? Number(whole.value) : all.length ? Math.max(...all) : 0;
};
const skyOf = (day) => {
  const list = [].concat(day.estadoCielo || []).filter((item) => item && item.descripcion);
  const whole = list.find((item) => item.periodo === '00-24') || list.find((item) => item.periodo === '12-24') || list[0];
  return whole ? whole.descripcion : '';
};

const forecast = days.slice(0, 7).map((day) => {
  const key = String(day.fecha).slice(0, 10);
  const [y, m, d] = key.split('-').map(Number);
  return { key, at: Date.UTC(y, m - 1, d), rain: rainOf(day), max: Number(day.temperatura && day.temperatura.maxima), min: Number(day.temperatura && day.temperatura.minima), sky: skyOf(day) };
});
if (!forecast.length) throw new Error('aemet_empty');

const limit = Number(config.lluvia ?? 40);
const heat = Number(config.calor ?? 20);
const decide = (today, tomorrow) => {
  if (today.rain >= limit) return { water: false, why: say(T.rainToday, { rain: today.rain }) };
  if (tomorrow && tomorrow.rain >= limit) return { water: false, why: say(T.rainTomorrow, { rain: tomorrow.rain }) };
  if (Number.isFinite(today.max) && today.max < heat) return { water: false, why: say(T.cool, { max: today.max }) };
  return { water: true, why: say(T.dry, { rain: today.rain, max: today.max }) };
};

for (let index = 0; index < forecast.length; index++) {
  const day = forecast[index];
  const verdict = decide(day, forecast[index + 1]);
  await records.upsert('dias', 'clave', {
    clave: day.key,
    fecha: day.at,
    cielo: day.sky.slice(0, 120),
    lluvia: day.rain,
    ...(Number.isFinite(day.max) ? { maxima: day.max } : {}),
    ...(Number.isFinite(day.min) ? { minima: day.min } : {}),
    regar: verdict.water,
    motivo: verdict.why.slice(0, 300),
  });
}

const old = await records.list('dias', { where: { fecha: { $lt: Date.now() - 14 * DAY } }, limit: 50 });
for (const item of old.items) await records.delete('dias', item.id);

const today = decide(forecast[0], forecast[1]);
const minutes = Number(config.minutos ?? 15);
let result = null;
if (today.water && config.automatico) {
  try {
    const answer = await connection('valvula').call('switch.set', { id: Number(config.salida ?? 0), on: true, toggle_after: minutes * 60 });
    result = answer.ok ? say(T.opened, { minutes }) : say(T.failed, { code: answer.status });
  } catch (error) {
    result = error && error.name === 'connection_missing' ? T.noValve : say(T.failed, { code: (error && error.name) || 'error' });
  }
  await records.create('riegos', { fecha: Date.now(), minutos: result === say(T.opened, { minutes }) ? minutes : 0, modo: T.auto, resultado: result.slice(0, 300) });
}

await notify({
  title: today.water ? say(T.waterTitle, { place: config.nombre }) : say(T.skipTitle, { place: config.nombre }),
  text: result ? `${today.why} ${result}` : today.why,
});

return { days: forecast.length, water: today.water, result };
