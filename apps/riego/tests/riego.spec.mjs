import { expect, test } from '../../../tests/harness/fixtures.mjs';
import { failed, fakeTask, ok } from '../../../tests/harness/task-runtime.mjs';

const DAY = 86400000;
const say = (text, values) => String(text).replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? ''));

function isoDay(offset) {
  return new Date(Date.now() + offset * DAY).toISOString().slice(0, 10);
}

function aemet(days) {
  return {
    'forecast.daily': async () => ok({ datos: 'https://example.org/aemet/datos' }),
    data: async () =>
      ok([
        {
          prediccion: {
            dia: days.map((day, index) => ({
              fecha: `${isoDay(index)}T00:00:00`,
              probPrecipitacion: [{ periodo: '00-24', value: day.rain }],
              temperatura: { maxima: day.max, minima: day.max - 10 },
              estadoCielo: [{ periodo: '00-24', descripcion: day.sky ?? 'Despejado' }],
            })),
          },
        },
      ]),
  };
}

function forecastTask(days, { automatic = false, valve } = {}) {
  const task = fakeTask('riego', 'prevision', { connections: { tiempo: aemet(days), ...(valve ? { valvula: valve } : {}) } });
  task.records.seed('ajustes', { nombre: 'Huerto', municipio: '15030', lluvia: 40, calor: 20, minutos: 12, automatico: automatic, salida: 1 });
  return task;
}

test.describe('riego', () => {
  test('the forecast skips watering when rain today or tomorrow reaches the threshold and on cool days, and says why', async () => {
    const task = forecastTask([
      { rain: 60, max: 30 },
      { rain: 10, max: 30 },
      { rain: 0, max: 25 },
      { rain: 0, max: 15 },
      { rain: 0, max: 26 },
      { rain: 45, max: 26 },
    ]);
    const result = await task.run();
    expect(result).toEqual({ days: 6, water: false, result: null });
    const days = [...task.records.data('dias')].sort((a, b) => a.fecha - b.fecha);
    expect(days.map((day) => day.regar)).toEqual([false, true, true, false, false, false]);
    expect(days[0].motivo).toBe(say(task.T.rainToday, { rain: 60 }));
    expect(days[3].motivo).toBe(say(task.T.cool, { max: 15 }));
    expect(days[4].motivo).toBe(say(task.T.rainTomorrow, { rain: 45 }));
    expect(task.notices).toEqual([{ title: say(task.T.skipTitle, { place: 'Huerto' }), text: say(task.T.rainToday, { rain: 60 }) }]);
  });

  test('the forecast opens the valve for the configured minutes on a dry hot day when automatic watering is on', async () => {
    const task = forecastTask([{ rain: 5, max: 28 }, { rain: 0, max: 29 }], {
      automatic: true,
      valve: { 'switch.set': async (input) => ok({ input }) },
    });
    const result = await task.run();
    expect(result.water).toBe(true);
    expect(task.calls.find((call) => call.connection === 'valvula').input).toEqual({ id: 1, on: true, toggle_after: 12 * 60 });
    expect(task.records.data('riegos')).toEqual([expect.objectContaining({ minutos: 12, modo: task.T.auto, resultado: say(task.T.opened, { minutes: 12 }) })]);
  });

  test('a valve that does not answer is logged as a watering of zero minutes with the error code', async () => {
    const task = forecastTask([{ rain: 0, max: 28 }], { automatic: true, valve: { 'switch.set': async () => failed(504) } });
    await task.run();
    expect(task.records.data('riegos')).toEqual([expect.objectContaining({ minutos: 0, resultado: say(task.T.failed, { code: 504 }) })]);
  });

  for (const locale of ['es', 'gl', 'en']) {
    test(`watering by hand uses the minutes given when the task is run and logs it as by hand in ${locale}`, async () => {
      const task = fakeTask('riego', 'regar', { locale, connections: { valvula: { 'switch.set': async () => ok({}) } }, input: { minutos: 7 } });
      task.records.seed('ajustes', { nombre: 'Huerto', municipio: '15030', minutos: 20, salida: 2 });
      expect(await task.run()).toEqual({ ok: true, minutes: 7 });
      expect(task.calls[0].input).toEqual({ id: 2, on: true, toggle_after: 7 * 60 });
      expect(task.records.data('riegos')).toEqual([expect.objectContaining({ minutos: 7, modo: task.T.manual })]);
    });
  }

  test('the forecast view lists today and the coming days but not the past ones, and its tasks only run by hand or on schedule', async ({ trebello, page }) => {
    const slug = await trebello.install('riego');
    const { t } = trebello.texts('riego');
    await trebello.create(slug, 'dias', { fecha: trebello.today - 3 * DAY, cielo: 'Granizo de ayer', regar: false, motivo: 'pasado' });
    await trebello.create(slug, 'dias', { fecha: trebello.today + DAY, cielo: 'Sol de mañana', regar: true, motivo: 'seco' });
    await trebello.open(slug, 'prevision');
    await expect(page.getByText('Sol de mañana').first()).toBeVisible();
    await expect(page.getByText('Granizo de ayer')).toHaveCount(0);
    await trebello.tap(page.getByText('Sol de mañana').first());
    await expect(page.getByRole('dialog').getByText(t('f.water')).first()).toBeVisible();
    const { items } = await trebello.api('GET', `/api/a/${slug}/tasks`);
    expect(items.find((item) => item.id === 'regar').triggers).toEqual({ manual: true });
    expect(items.find((item) => item.id === 'prevision').triggers.manual).toBe(true);
  });
});
