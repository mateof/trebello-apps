import { expect, test } from '../../../tests/harness/fixtures.mjs';

const DAY = 86400000;

test.describe('regalos', () => {
  test('Until next year moves a close date twelve months ahead and refuses dates more than 30 days away', async ({ trebello }) => {
    const { t } = trebello.texts('regalos');
    const slug = await trebello.install('regalos');
    const soon = await trebello.create(slug, 'personas', { nombre: 'Ana', relacion: t('v.family'), ocasion: t('v.birthday'), proximo: trebello.today + 5 * DAY });
    const far = await trebello.create(slug, 'personas', { nombre: 'Luis', relacion: t('v.friends'), ocasion: t('v.birthday'), proximo: trebello.today + 60 * DAY });
    const { record } = await trebello.action(slug, 'felicitado', soon.id);
    const before = new Date(trebello.today + 5 * DAY);
    expect(record.data.proximo).toBe(Date.UTC(before.getUTCFullYear() + 1, before.getUTCMonth(), before.getUTCDate()));
    await expect(trebello.action(slug, 'felicitado', far.id)).rejects.toMatchObject({ status: 409 });
  });

  test('only bought ideas count as money still to give, and giving one takes it out', async ({ trebello }) => {
    const { t } = trebello.texts('regalos');
    const slug = await trebello.install('regalos');
    const person = await trebello.create(slug, 'personas', { nombre: 'Marta', proximo: trebello.today + 40 * DAY });
    const book = await trebello.create(slug, 'ideas', { idea: 'Libro', persona: person.id, precio: 2000 });
    await trebello.create(slug, 'ideas', { idea: 'Bufanda', persona: person.id, precio: 3000 });
    expect(book.data.estado).toBe(t('v.idea'));
    expect((await trebello.api('GET', `/api/a/${slug}/computed`)).values.pendiente).toBe(0);
    const bought = await trebello.action(slug, 'comprado', book.id, { precio: 2500 });
    expect(bought.record.data).toMatchObject({ estado: t('v.bought'), precio: 2500 });
    expect((await trebello.api('GET', `/api/a/${slug}/computed`)).values.pendiente).toBe(2500);
    const given = await trebello.action(slug, 'regalado', book.id, { anio: 2026 });
    expect(given.record.data).toMatchObject({ estado: t('v.given'), anio: 2026 });
    expect((await trebello.api('GET', `/api/a/${slug}/computed`)).values.pendiente).toBe(0);
    await expect(trebello.action(slug, 'comprado', book.id)).rejects.toMatchObject({ status: 409 });
  });

  test('this month counts only people whose date falls in the next 30 days', async ({ trebello }) => {
    const slug = await trebello.install('regalos');
    for (const [nombre, days] of [['Hoy', 0], ['Pronto', 29], ['Tarde', 31], ['Pasado', -2]]) await trebello.create(slug, 'personas', { nombre, proximo: trebello.today + days * DAY });
    expect((await trebello.api('GET', `/api/a/${slug}/computed`)).values.mes).toBe(2);
  });

  test('tapping Until next year in Upcoming moves the person a year ahead', async ({ trebello, page }) => {
    const { t } = trebello.texts('regalos');
    const slug = await trebello.install('regalos');
    const person = await trebello.create(slug, 'personas', { nombre: 'Rosa', proximo: trebello.today + 3 * DAY });
    await trebello.open(slug, 'proximos');
    await trebello.tap(page.getByRole('button', { name: t('actions.next'), exact: true }).first());
    const confirm = page.getByRole('dialog').getByRole('button', { name: t('actions.next'), exact: true });
    if (await confirm.count()) await confirm.last().click();
    await expect.poll(async () => (await trebello.get(slug, 'personas', person.id)).data.proximo).toBeGreaterThan(trebello.today + 360 * DAY);
    trebello.expectNoErrors();
  });
});
