import { expect, test } from '../../../tests/harness/fixtures.mjs';
import { loadModules } from '../../../tests/harness/modules.mjs';

const ID = 'bebe';
const HOUR = 3600000;
const KINDS = { breast: 'Pecho', bottle: 'Biberón', nappy: 'Pañal', sleep: 'Sueño' };

test.describe(ID, () => {
  test('the day summary counts feeds, millilitres and nappies of that day and only the part of a night sleep that falls in it', async () => {
    const calc = loadModules(ID, ['code/calculos.js']);
    const start = Date.UTC(2026, 11, 24);
    const entries = [
      { data: { tipo: 'Pecho', inicio: start + 2 * HOUR } },
      { data: { tipo: 'Biberón', inicio: start + 6 * HOUR, ml: 120 } },
      { data: { tipo: 'Biberón', inicio: start + 9 * HOUR, ml: 90 } },
      { data: { tipo: 'Pañal', inicio: start + 7 * HOUR } },
      { data: { tipo: 'Biberón', inicio: start - 2 * HOUR, ml: 100 } },
      { data: { tipo: 'Sueño', inicio: start - 2 * HOUR, fin: start + 3 * HOUR } },
      { data: { tipo: 'Sueño', inicio: start + 13 * HOUR, fin: start + 14 * HOUR + 30 * 60000 } },
    ];
    expect(calc.daySummary(entries, start, start + 24 * HOUR, KINDS)).toEqual({ feeds: 3, ml: 210, nappies: 1, sleepMinutes: 270 });
    expect(calc.lastFeed(entries, KINDS).data.inicio).toBe(start + 9 * HOUR);
    expect(calc.split(135)).toEqual({ h: 2, m: 15 });
    expect([calc.parseMl('120'), calc.parseMl('90,4'), calc.parseMl('mucho'), calc.parseMl('0')]).toEqual([120, 90, null, null]);
  });

  test('an open sleep is the latest one without an end', async () => {
    const calc = loadModules(ID, ['code/calculos.js']);
    const entries = [{ id: 'a', data: { tipo: 'Sueño', inicio: 1, fin: 2 } }, { id: 'b', data: { tipo: 'Sueño', inicio: 5 } }, { id: 'c', data: { tipo: 'Pecho', inicio: 6 } }];
    expect(calc.openSleep(entries, KINDS).id).toBe('b');
    expect(calc.openSleep(entries.slice(0, 1), KINDS)).toBeNull();
  });

  test('tapping a bottle and a nappy in Today logs them for the baby and the sleep button starts and ends a nap', async ({ trebello }) => {
    const slug = await trebello.install(ID);
    await trebello.seed(ID, slug);
    const { ui } = trebello.texts(ID);
    const before = (await trebello.records(slug, 'registros')).length;
    const { page, frame } = await trebello.open(slug, 'hoy');
    await frame.getByRole('button', { name: ui('bottle'), exact: true }).dispatchEvent('click');
    const dialog = page.getByRole('dialog');
    await dialog.getByRole('textbox').fill('150');
    await dialog.getByTestId('sandbox-dialog-ok').click();
    await expect.poll(async () => (await trebello.records(slug, 'registros')).length).toBe(before + 1);
    await frame.getByRole('button', { name: `${ui('nappy')}: ${ui('wet')}`, exact: true }).dispatchEvent('click');
    await expect.poll(async () => (await trebello.records(slug, 'registros')).length).toBe(before + 2);
    await frame.getByRole('button', { name: ui('sleepStart') }).dispatchEvent('click');
    await expect.poll(async () => (await trebello.records(slug, 'registros')).length).toBe(before + 3);
    await expect(frame.getByRole('button', { name: ui('sleepEnd') })).toBeVisible();
    await frame.getByRole('button', { name: ui('sleepEnd') }).dispatchEvent('click');
    await expect(frame.getByRole('button', { name: ui('sleepStart') })).toBeVisible();
    const bottleEntry = (await trebello.records(slug, 'registros')).find((entry) => entry.data.ml === 150);
    expect(bottleEntry.data.tipo).toBe(ui('bottleKind'));
    const nap = (await trebello.records(slug, 'registros')).filter((entry) => entry.data.tipo === ui('sleepKind')).sort((a, b) => b.data.inicio - a.data.inicio)[0];
    expect(typeof nap.data.fin).toBe('number');
    expect((await trebello.records(slug, 'registros')).length).toBe(before + 3);
    trebello.expectNoErrors();
  });
});
