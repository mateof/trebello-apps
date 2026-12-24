import { expect, test } from '../../../tests/harness/fixtures.mjs';
import { fakeTask, ok } from '../../../tests/harness/task-runtime.mjs';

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
  test('the lookup task names a scanned product from Open Food Facts with its size, brand, photo and allergens in the app language, and marks unknown or non-barcode codes as without data', async () => {
    const asked = [];
    const task = fakeTask('despensa', 'buscar', {
      connections: {
        alimentos: {
          product: async (input) => {
            asked.push(input.code);
            if (input.code === '8410297112041') return ok({ status: 1, product: { product_name: 'Whole milk', product_name_es: 'Leche entera', quantity: '1 l', brands: 'Asturiana, Capsa', allergens_tags: ['en:milk', 'en:something-else'], image_front_small_url: 'https://images.openfoodfacts.org/images/products/841/front.200.jpg' } });
            return ok({ status: 0 });
          },
        },
      },
    });
    const { T } = task;
    task.records.seed('productos', { codigo: '8410297112041', nombre: 'Producto 8410297112041', busqueda: T.searching });
    task.records.seed('productos', { codigo: '0000000000017', nombre: 'Producto 0000000000017', busqueda: T.searching });
    task.records.seed('productos', { codigo: 'casero', nombre: 'Producto casero', busqueda: T.searching });
    task.records.seed('productos', { codigo: '5000000000012', nombre: 'Arroz', busqueda: T.manual });
    expect(await task.run()).toEqual({ checked: 2, found: 1, notFound: 2, waiting: 0 });
    expect(asked).toEqual(['8410297112041', '0000000000017']);
    const byCode = new Map(task.records.data('productos').map((item) => [item.codigo, item]));
    expect(byCode.get('8410297112041')).toEqual(expect.objectContaining({ nombre: 'Leche entera 1 l', marca: 'Asturiana', alergenos: 'Leche, something else', fotoUrl: 'https://images.openfoodfacts.org/images/products/841/front.200.jpg', busqueda: T.found }));
    expect(byCode.get('0000000000017').busqueda).toBe(T.notFound);
    expect(byCode.get('casero').busqueda).toBe(T.notFound);
    expect(byCode.get('5000000000012').busqueda).toBe(T.manual);
  });

  test('without an Open Food Facts connection the scanned products wait for a later run instead of being marked as unknown', async () => {
    const task = fakeTask('despensa', 'buscar');
    task.records.seed('productos', { codigo: '8410297112041', nombre: 'Producto 8410297112041', busqueda: task.T.searching });
    expect(await task.run()).toEqual(expect.objectContaining({ found: 0, notFound: 0, error: 'connection_missing' }));
    expect(task.records.data('productos')[0].busqueda).toBe(task.T.searching);
  });

  test('scanning in Use up takes one off the product with that code, and putting away an unknown home code asks its name and stores one unit', async ({ trebello }) => {
    const slug = await trebello.install('despensa');
    await trebello.seed('despensa', slug);
    const texts = trebello.texts('despensa');
    const { page, frame } = await trebello.open(slug, 'escanear');
    await trebello.tap(frame.getByRole('button', { name: texts.ui('modeUse'), exact: true }));
    await frame.locator('#ds-code').fill('8480000101752');
    await frame.locator('#ds-code').press('Enter');
    await expect(frame.locator('.ds-item[data-code="8480000101752"] .ds-qty')).toContainText('2');
    const chickpeas = (await trebello.records(slug, 'productos')).find((item) => item.data.codigo === '8480000101752');
    expect(chickpeas.data.cantidad).toBe(2);
    await trebello.tap(frame.getByRole('button', { name: texts.ui('modeAdd'), exact: true }));
    await frame.locator('#ds-code').fill('casero-1');
    await frame.locator('#ds-code').press('Enter');
    const dialog = page.getByRole('dialog');
    await dialog.getByRole('textbox').fill('Mermelada de la abuela');
    await dialog.getByTestId('sandbox-dialog-ok').click();
    await expect(frame.locator('.ds-item[data-code="casero-1"]')).toContainText('Mermelada de la abuela');
    const jam = (await trebello.records(slug, 'productos')).find((item) => item.data.codigo === 'casero-1');
    expect(jam.data).toEqual(expect.objectContaining({ nombre: 'Mermelada de la abuela', cantidad: 1, busqueda: texts.ui('manual') }));
    trebello.expectNoErrors();
  });
});
