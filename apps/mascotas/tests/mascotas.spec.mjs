import { expect, test } from '../../../tests/harness/fixtures.mjs';
import { loadModules } from '../../../tests/harness/modules.mjs';

const ID = 'mascotas';
const DAY = 86400000;

test.describe(ID, () => {
  test('age counts whole months, care is overdue before today and soon within two weeks, and weights are read with a comma', async () => {
    const calc = loadModules(ID, ['code/calculos.js']);
    expect(calc.ageOf(Date.UTC(2023, 5, 30), Date.UTC(2026, 11, 24))).toEqual({ years: 3, months: 5 });
    expect(calc.ageOf(Date.UTC(2026, 10, 25), Date.UTC(2026, 11, 24))).toEqual({ years: 0, months: 0 });
    const today = Date.UTC(2026, 11, 24);
    expect([calc.dueStatus(today - DAY, today), calc.dueStatus(today, today), calc.dueStatus(today + 14 * DAY, today), calc.dueStatus(today + 15 * DAY, today), calc.dueStatus(null, today)]).toEqual(['overdue', 'soon', 'soon', 'ok', null]);
    expect([calc.parseKilos('4,25'), calc.parseKilos(' 12.6 '), calc.parseKilos('cuatro'), calc.parseKilos('0'), calc.parseKilos('250')]).toEqual([4.25, 12.6, null, null, null]);
  });

  test('the weight series of a pet is ordered by date and gives the change since the previous weight', async () => {
    const calc = loadModules(ID, ['code/calculos.js']);
    const weights = [
      { data: { mascota: 'n', fecha: 3, kilos: 12.6 } },
      { data: { mascota: 'n', fecha: 1, kilos: 12.1 } },
      { data: { mascota: 'm', fecha: 2, kilos: 4 } },
      { data: { mascota: 'n', fecha: 2, kilos: 12.4 } },
    ];
    const series = calc.weightSeries(weights, 'n');
    expect(series.points.map((point) => point.kilos)).toEqual([12.1, 12.4, 12.6]);
    expect(series.delta).toBe(0.2);
  });

  test('Done on an overdue flea treatment sets today and moves the next date by its months, and the profile logs a new weight', async ({ trebello }) => {
    const slug = await trebello.install(ID);
    await trebello.seed(ID, slug);
    const overdue = (await trebello.records(slug, 'cuidados')).find((item) => item.data.proxima < trebello.today);
    const result = await trebello.action(slug, 'hecho', overdue.id);
    expect(result.record.data.fecha).toBe(trebello.today);
    const next = new Date(trebello.today);
    next.setUTCMonth(next.getUTCMonth() + overdue.data.cada);
    expect(Math.abs(result.record.data.proxima - next.getTime())).toBeLessThan(4 * DAY);
    const { ui } = trebello.texts(ID);
    const pet = (await trebello.records(slug, 'mascotas')).find((item) => item.data.nombre === 'Misha');
    const { page, frame } = await trebello.open(slug, 'ficha');
    await trebello.tap(frame.locator(`[data-pet="${pet.id}"]`).getByRole('button', { name: ui('addWeight') }));
    const dialog = page.getByRole('dialog');
    await dialog.getByRole('textbox').fill('4,35');
    await dialog.getByTestId('sandbox-dialog-ok').click();
    await expect(frame.locator(`[data-pet="${pet.id}"] [data-weight="4.35"]`)).toBeVisible();
    trebello.expectNoErrors();
  });
});
