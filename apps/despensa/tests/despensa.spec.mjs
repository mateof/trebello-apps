import { expect, test } from '../../../tests/harness/fixtures.mjs';

const DAY = 86400000;

test.describe('despensa', () => {
  test('Use takes one unit off and is refused once nothing is left', async ({ trebello }) => {
    const slug = await trebello.install('despensa');
    const milk = await trebello.create(slug, 'productos', { nombre: 'Leche', cantidad: 2 });
    expect((await trebello.action(slug, 'usar', milk.id)).record.data.cantidad).toBe(1);
    expect((await trebello.action(slug, 'usar', milk.id)).record.data.cantidad).toBe(0);
    await expect(trebello.action(slug, 'usar', milk.id)).rejects.toMatchObject({ status: 409 });
  });

  test('Open, Used up and Bought move a product from opened to empty and back in stock with the new amount and date', async ({ trebello }) => {
    const slug = await trebello.install('despensa');
    const yogurt = await trebello.create(slug, 'productos', { nombre: 'Yogur', cantidad: 4, caduca: trebello.today + 3 * DAY });
    expect(yogurt.data.abierto).toBe(false);
    expect((await trebello.action(slug, 'abrir', yogurt.id)).record.data.abierto).toBe(true);
    await expect(trebello.action(slug, 'abrir', yogurt.id)).rejects.toMatchObject({ status: 409 });
    expect((await trebello.action(slug, 'gastado', yogurt.id)).record.data).toMatchObject({ cantidad: 0, abierto: false });
    const restocked = (await trebello.action(slug, 'comprado', yogurt.id, { cantidad: 6, caduca: trebello.today + 20 * DAY })).record.data;
    expect(restocked).toMatchObject({ cantidad: 6, caduca: trebello.today + 20 * DAY, abierto: false });
  });

  test('the summary counts what expires this week, what already expired while still in stock and what is at or below its minimum', async ({ trebello }) => {
    const slug = await trebello.install('despensa');
    const add = (data) => trebello.create(slug, 'productos', data);
    await add({ nombre: 'Hoy', cantidad: 1, caduca: trebello.today });
    await add({ nombre: 'En una semana', cantidad: 1, caduca: trebello.today + 7 * DAY });
    await add({ nombre: 'En ocho días', cantidad: 1, caduca: trebello.today + 8 * DAY });
    await add({ nombre: 'Caducado', cantidad: 2, caduca: trebello.today - DAY });
    await add({ nombre: 'Caducado y gastado', cantidad: 0, caduca: trebello.today - DAY });
    await add({ nombre: 'Arroz', cantidad: 1, minimo: 1 });
    await add({ nombre: 'Aceite', cantidad: 3, minimo: 1 });
    const { values, errors } = await trebello.api('GET', `/api/a/${slug}/computed`);
    expect(errors).toEqual({});
    expect(values).toMatchObject({ semana: 2, caducados: 1, bajo: 1 });
  });

  test('tapping Use in Expiring takes one unit off the product', async ({ trebello, page }) => {
    const { t } = trebello.texts('despensa');
    const slug = await trebello.install('despensa');
    const eggs = await trebello.create(slug, 'productos', { nombre: 'Huevos', cantidad: 6, caduca: trebello.today + 5 * DAY });
    await trebello.open(slug, 'caducan');
    await expect(page.getByText('Huevos').first()).toBeVisible();
    await trebello.tap(page.getByRole('button', { name: t('actions.use'), exact: true }).first());
    const confirm = page.getByRole('dialog').getByRole('button', { name: t('actions.use'), exact: true });
    if (await confirm.count()) await confirm.last().click();
    await expect.poll(async () => (await trebello.get(slug, 'productos', eggs.id)).data.cantidad).toBe(5);
    trebello.expectNoErrors();
  });
});
