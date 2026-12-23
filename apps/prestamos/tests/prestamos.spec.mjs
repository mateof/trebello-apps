import { holds } from '../../../tests/harness/expressions.mjs';
import { expect, test } from '../../../tests/harness/fixtures.mjs';

test.describe('prestamos', () => {
  test('the sample counts three things lent out and one loan late, leaving the returned tent out of both', async ({ trebello }) => {
    const slug = await trebello.install('prestamos');
    await trebello.seed('prestamos', slug);
    const { values, errors } = await trebello.api('GET', `/api/a/${slug}/computed`);
    expect(errors).toEqual({});
    expect(values).toMatchObject({ fuera: 3, tarde: 1 });
  });

  test('Returned marks a loan as back today and takes it out of the lent and late counts', async ({ trebello }) => {
    const { t } = trebello.texts('prestamos');
    const slug = await trebello.install('prestamos');
    const loan = await trebello.create(slug, 'prestamos', { objeto: 'Bicicleta', persona: 'Ana', direccion: t('v.lent'), tipo: t('v.other'), fecha: trebello.today - 20 * 86400000, devolver: trebello.today - 86400000 });
    expect(loan.data.estado).toBe(t('v.out'));
    expect((await trebello.api('GET', `/api/a/${slug}/computed`)).values).toMatchObject({ fuera: 1, tarde: 1 });
    const { record } = await trebello.action(slug, 'devuelto', loan.id);
    expect(record.data.estado).toBe(t('v.back'));
    expect(record.data.devuelto_el).toBe(trebello.today);
    expect((await trebello.api('GET', `/api/a/${slug}/computed`)).values).toMatchObject({ fuera: 0, tarde: 0 });
    await expect(trebello.action(slug, 'devuelto', loan.id)).rejects.toMatchObject({ status: 409 });
  });

  test('the return reminders only fire for loans still out, each for its own direction', async ({ trebello }) => {
    const { t, entry } = trebello.texts('prestamos');
    const when = (id) => entry.rules.find((rule) => rule.id === id).spec.trigger.when.replace(/%\{([^}]+)\}/g, (_match, key) => t(key));
    const lent = { estado: t('v.out'), direccion: t('v.lent') };
    const borrowed = { estado: t('v.out'), direccion: t('v.borrowed') };
    expect(holds(when('lentDue'), lent)).toBe(true);
    expect(holds(when('lentDue'), borrowed)).toBe(false);
    expect(holds(when('lentDue'), { ...lent, estado: t('v.back') })).toBe(false);
    expect(holds(when('borrowedDue'), borrowed)).toBe(true);
    expect(holds(when('borrowedDue'), lent)).toBe(false);
  });

  test('tapping Returned in Lent out removes the loan from the list and stores it as back', async ({ trebello, page }) => {
    const { t } = trebello.texts('prestamos');
    const slug = await trebello.install('prestamos');
    const loan = await trebello.create(slug, 'prestamos', { objeto: 'Tienda de campaña', persona: 'Luis', direccion: t('v.lent'), tipo: t('v.other'), fecha: trebello.today - 5 * 86400000 });
    await trebello.open(slug, 'fuera');
    await expect(page.getByText('Tienda de campaña').first()).toBeVisible();
    await trebello.tap(page.getByRole('button', { name: t('actions.returned'), exact: true }).first());
    const confirm = page.getByRole('dialog').getByRole('button', { name: t('actions.returned'), exact: true });
    if (await confirm.count()) await confirm.last().click();
    await expect.poll(async () => (await trebello.get(slug, 'prestamos', loan.id)).data.estado).toBe(t('v.back'));
    await expect(page.getByText('Tienda de campaña')).toHaveCount(0);
    trebello.expectNoErrors();
  });
});
