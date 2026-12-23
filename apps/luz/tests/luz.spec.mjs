import { expect, test } from '../../../tests/harness/fixtures.mjs';
import { fakeTask, ok } from '../../../tests/harness/task-runtime.mjs';

const HOUR = 3600000;
const NOW = Date.parse('2026-12-23T12:00:00Z');
const say = (text, values) => String(text).replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? ''));
const pad = (value) => String(value).padStart(2, '0');

const TOMORROW = Array.from({ length: 24 }, (_, hour) => ({ 2: 20, 3: 25, 4: 30, 20: 300 })[hour] ?? 100 + hour * 5);

function pvpc(byDay) {
  return {
    prices: async ({ start_date: start }) => {
      const day = start.slice(0, 10);
      const values = (byDay[day] ?? []).map((value, hour) => ({ value, datetime: `${day}T${pad(hour)}:00:00.000+01:00` }));
      return ok({ included: [{ id: '1001', type: 'PVPC', attributes: { values } }] });
    },
  };
}

function pricesTask(locale = 'es') {
  return fakeTask('luz', 'precios', { locale, now: NOW, connections: { precios: pvpc({ '2026-12-23': Array(24).fill(150), '2026-12-24': TOMORROW }) } });
}

test.describe('luz', () => {
  for (const locale of ['es', 'gl', 'en']) {
    test(`prices mark the cheapest third of the hours of each day as cheap and the dearest third as expensive in ${locale}`, async () => {
      const task = pricesTask(locale);
      await task.run();
      const tomorrow = task.records.data('precios').filter((item) => item.clave.startsWith('2026-12-24'));
      expect(tomorrow).toHaveLength(24);
      const levelOf = (hour) => tomorrow.find((item) => item.hora === hour).nivel;
      for (const hour of [0, 1, 2, 3, 4, 5, 6, 7]) expect(levelOf(hour), `hour ${hour}`).toBe(task.T.cheap);
      for (const hour of [16, 17, 18, 19, 20, 21, 22, 23]) expect(levelOf(hour), `hour ${hour}`).toBe(task.T.expensive);
      for (const hour of [8, 12, 15]) expect(levelOf(hour), `hour ${hour}`).toBe(task.T.normal);
      expect(tomorrow.find((item) => item.hora === 2)).toEqual(expect.objectContaining({ franja: '02:00-03:00', precio: 0.02, fecha: Date.parse('2026-12-24T01:00:00Z') }));
    });
  }

  test('prices tell once a day which three hours of tomorrow are cheapest and which hour is dearest', async () => {
    const task = pricesTask();
    await task.run();
    expect(task.notices).toEqual([
      {
        title: say(task.T.notifyTitle, { from: '02', to: '05' }),
        text: say(task.T.notifyBody, { price: '0,025', dear: '20:00-21:00', dearPrice: '0,300' }),
      },
    ]);
    await task.run();
    expect(task.notices).toHaveLength(1);
    expect(task.records.data('precios')).toHaveLength(48);
  });

  test('prices drop slots older than three days', async () => {
    const task = pricesTask();
    task.records.seed('precios', { clave: '2026-12-10T10', fecha: Date.parse('2026-12-10T09:00:00Z'), franja: '10:00-11:00', precio: 0.1, nivel: task.T.normal, hora: 10 });
    expect(await task.run()).toEqual({ saved: 48, removed: 1, tomorrow: true });
    expect(task.records.data('precios').some((item) => item.clave === '2026-12-10T10')).toBe(false);
  });

  test('usage adds up the hourly readings of each day and prices every hour with the PVPC of that hour', async () => {
    const task = fakeTask('luz', 'consumo', {
      now: NOW,
      connections: {
        precios: { prices: async () => ok({ included: [{ id: '1001', attributes: { values: [{ value: 100, datetime: '2026-12-20T00:00:00.000+01:00' }, { value: 200, datetime: '2026-12-20T01:00:00.000+01:00' }] } }] }) },
        distribuidora: {
          supplies: async () => ok([{ cups: 'ES0001', distributorCode: 2, pointType: 5 }]),
          consumption: async () =>
            ok({
              timeCurve: [
                { date: '2026/12/20', time: '01:00', consumptionKWh: 0.5 },
                { date: '2026/12/20', time: '02:00', consumptionKWh: 1.5 },
              ],
            }),
        },
      },
    });
    expect(await task.run()).toEqual({ supplies: 1, days: 1 });
    expect(task.records.data('dias')).toEqual([expect.objectContaining({ clave: 'ES0001|2026-12-20', fecha: Date.UTC(2026, 11, 20), kwh: 2, coste: 35, precioMedio: 0.175 })]);
    const hours = task.records.data('horas');
    expect(hours).toHaveLength(24);
    expect(hours.find((item) => item.hora === 0)).toEqual(expect.objectContaining({ franja: '00:00-01:00', kwh: 0.5, precio: 0.1 }));
    expect(hours.find((item) => item.hora === 1)).toEqual(expect.objectContaining({ kwh: 1.5, precio: 0.2 }));
    expect(hours.find((item) => item.hora === 5)).toEqual(expect.objectContaining({ kwh: 0, precio: 0 }));
  });

  test('cheap hours lists only the cheap slots still to come, and next hours lists every upcoming slot', async ({ trebello, page }) => {
    const slug = await trebello.install('luz');
    const { t } = trebello.texts('luz');
    const now = Date.now();
    await trebello.create(slug, 'precios', { clave: 'a', fecha: now - 5 * HOUR, franja: 'franja pasada barata', precio: 0.05, nivel: t('v.cheap') });
    await trebello.create(slug, 'precios', { clave: 'b', fecha: now + 5 * HOUR, franja: 'franja futura barata', precio: 0.06, nivel: t('v.cheap') });
    await trebello.create(slug, 'precios', { clave: 'c', fecha: now + 6 * HOUR, franja: 'franja futura cara', precio: 0.3, nivel: t('v.expensive') });
    await trebello.open(slug, 'baratas');
    await expect(page.getByText('franja futura barata').first()).toBeVisible();
    await expect(page.getByText('franja pasada barata')).toHaveCount(0);
    await expect(page.getByText('franja futura cara')).toHaveCount(0);
    await trebello.tap(page.getByRole('link', { name: t('views.next') }).or(page.getByRole('tab', { name: t('views.next') })).first());
    await expect(page.getByText('franja futura cara').first()).toBeVisible();
    await expect(page.getByText('franja pasada barata')).toHaveCount(0);
  });
});
