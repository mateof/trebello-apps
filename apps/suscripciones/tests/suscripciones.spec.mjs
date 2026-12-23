import { expect, test } from '../../../tests/harness/fixtures.mjs';

const DAY = 86400000;

test.describe('suscripciones', () => {
  test('Renewed moves the next charge by the period in months and keeps it inside a shorter month', async ({ trebello }) => {
    const slug = await trebello.install('suscripciones');
    const year = new Date(trebello.today).getUTCFullYear() + 1;
    const quarterly = await trebello.create(slug, 'suscripciones', { nombre: 'Nube', importe: 600, periodo: 3, proximo: Date.UTC(year, 2, 10) });
    const monthly = await trebello.create(slug, 'suscripciones', { nombre: 'Música', importe: 1099, periodo: 1, proximo: Date.UTC(year, 0, 31) });
    expect((await trebello.action(slug, 'renovada', quarterly.id)).record.data.proximo).toBe(Date.UTC(year, 5, 10));
    expect((await trebello.action(slug, 'renovada', monthly.id)).record.data.proximo).toBe(Date.UTC(year, 1, new Date(Date.UTC(year, 2, 0)).getUTCDate()));
  });

  test('the monthly spend divides each price by its period, leaves cancelled ones out and the yearly spend is twelve times it', async ({ trebello }) => {
    const { t } = trebello.texts('suscripciones');
    const slug = await trebello.install('suscripciones');
    await trebello.create(slug, 'suscripciones', { nombre: 'Series', importe: 1299, periodo: 1, proximo: trebello.today + 5 * DAY });
    await trebello.create(slug, 'suscripciones', { nombre: 'Antivirus', importe: 6000, periodo: 12, proximo: trebello.today + 90 * DAY });
    await trebello.create(slug, 'suscripciones', { nombre: 'Prensa', importe: 900, periodo: 1, estado: t('v.trial'), proximo: trebello.today + 10 * DAY });
    await trebello.create(slug, 'suscripciones', { nombre: 'Gimnasio', importe: 3500, periodo: 1, estado: t('v.cancelled'), proximo: trebello.today + 7 * DAY });
    const { values, errors } = await trebello.api('GET', `/api/a/${slug}/computed`);
    expect(errors).toEqual({});
    expect(values).toMatchObject({ mensual: 1299 + 500 + 900, anual: (1299 + 500 + 900) * 12, activas: 3 });
  });

  test('Cancel marks a subscription as cancelled, drops it from the spend and it can no longer be renewed', async ({ trebello }) => {
    const { t } = trebello.texts('suscripciones');
    const slug = await trebello.install('suscripciones');
    const item = await trebello.create(slug, 'suscripciones', { nombre: 'Juegos', importe: 1499, periodo: 1, proximo: trebello.today + 3 * DAY });
    expect((await trebello.api('GET', `/api/a/${slug}/computed`)).values.mensual).toBe(1499);
    expect((await trebello.action(slug, 'cancelar', item.id)).record.data.estado).toBe(t('v.cancelled'));
    expect((await trebello.api('GET', `/api/a/${slug}/computed`)).values).toMatchObject({ mensual: 0, activas: 0 });
    await expect(trebello.action(slug, 'renovada', item.id)).rejects.toMatchObject({ status: 409 });
  });

  test('tapping Renewed in Upcoming moves the next charge one period ahead', async ({ trebello, page }) => {
    const { t } = trebello.texts('suscripciones');
    const slug = await trebello.install('suscripciones');
    const start = trebello.today + 2 * DAY;
    const item = await trebello.create(slug, 'suscripciones', { nombre: 'Vídeo', importe: 999, periodo: 1, proximo: start });
    await trebello.open(slug, 'proximos');
    await trebello.tap(page.getByRole('button', { name: t('actions.renewed'), exact: true }).first());
    const confirm = page.getByRole('dialog').getByRole('button', { name: t('actions.renewed'), exact: true });
    if (await confirm.count()) await confirm.last().click();
    const from = new Date(start);
    await expect.poll(async () => (await trebello.get(slug, 'suscripciones', item.id)).data.proximo).toBe(Date.UTC(from.getUTCFullYear(), from.getUTCMonth() + 1, Math.min(from.getUTCDate(), new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth() + 2, 0)).getUTCDate())));
    trebello.expectNoErrors();
  });
});
