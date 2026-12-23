import { expect, test } from '../../../tests/harness/fixtures.mjs';
import { loadModules } from '../../../tests/harness/modules.mjs';

const ID = 'vacaciones';

test.describe(ID, () => {
  test('My holidays shows as days left the yearly total minus every booked day, and the days already taken count among the booked ones', async ({ trebello }) => {
    const slug = await trebello.install(ID);
    await trebello.seed(ID, slug);
    const { ui } = trebello.texts(ID);
    const { frame } = await trebello.open(slug, 'mis');
    const card = frame.getByRole('region', { name: ui('balance') });
    const label = await card.getByRole('img').first().getAttribute('aria-label');
    const order = [...ui('barLabel').matchAll(/\{(\w+)\}/g)].map((match) => match[1]);
    const numbers = [...label.matchAll(/\d+(?:[.,]\d+)?/g)].map((match) => Number(match[0].replace(',', '.')));
    const value = Object.fromEntries(order.map((key, index) => [key, numbers[index]]));
    const left = Number((await card.locator('.vc-big b').innerText()).replace(',', '.'));
    expect(value.total).toBeGreaterThan(0);
    expect(value.booked).toBeGreaterThanOrEqual(value.taken);
    expect(left).toBeCloseTo(value.total - value.booked, 5);
    trebello.expectNoErrors();
  });

  test('a Monday to Friday week skips weekends while a Monday to Saturday week only skips Sundays', () => {
    const base = loadModules(ID, ['code/base.js'], { globals: { trebello: { context: { locale: 'es' }, ui: {} }, document: {} } });
    const friday = Date.UTC(2026, 0, 2);
    const saturday = Date.UTC(2026, 0, 3);
    const sunday = Date.UTC(2026, 0, 4);
    const weekdays = base.settingsOf({ data: {} });
    const sixDays = base.settingsOf({ data: { semana: 'ls' } });
    expect([friday, saturday, sunday].map((day) => base.worksOn(weekdays, day))).toEqual([true, false, false]);
    expect([friday, saturday, sunday].map((day) => base.worksOn(sixDays, day))).toEqual([true, true, false]);
  });
});
