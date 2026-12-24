import { expect, test } from '../../../tests/harness/fixtures.mjs';
import { loadModules } from '../../../tests/harness/modules.mjs';
import { fakeTask } from '../../../tests/harness/task-runtime.mjs';

const ID = 'stock';
const OPF = 'https://world.openproductsfacts.org/';
const UPC = 'https://api.upcitemdb.com/';

test.describe(ID, () => {
  test('the lookup task names new products from Open Products Facts first, then UPCitemdb, and never asks about codes that are not barcodes or already have a name', async () => {
    const task = fakeTask(ID, 'buscar', {
      web: {
        [`${OPF}api/v2/product/4044951029006`]: async () => ({ status: 1, product: { product_name: 'Cable HDMI 2.1 2 m', brands: 'Hama, Hama GmbH' } }),
        [`${OPF}api/v2/product/`]: async () => null,
        [`${UPC}prod/trial/lookup?upc=5099206027275`]: async () => ({ code: 'OK', items: [{ title: 'Logitech M185 Wireless Mouse', brand: 'Logitech', model: '910-002238' }] }),
        [UPC]: async () => ({ code: 'OK', total: 0, items: [] }),
      },
    });
    const { T } = task;
    task.records.seed('productos', { codigo: '4044951029006', busqueda: T.searching });
    task.records.seed('productos', { codigo: '5099206027275', busqueda: T.searching, referencia: 'MINE' });
    task.records.seed('productos', { codigo: '8436545120034', busqueda: T.searching });
    task.records.seed('productos', { codigo: 'SHOP-0042', busqueda: T.searching });
    task.records.seed('productos', { codigo: '1234567890128', nombre: 'Funda propia', busqueda: T.searching });
    expect(await task.run()).toEqual({ checked: 3, found: 2, notFound: 2, named: 1, waiting: 0 });
    const byCode = new Map(task.records.data('productos').map((item) => [item.codigo, item]));
    expect(byCode.get('4044951029006')).toEqual(expect.objectContaining({ nombre: 'Cable HDMI 2.1 2 m', marca: 'Hama', fuente: 'Open Products Facts', busqueda: T.found }));
    expect(byCode.get('5099206027275')).toEqual(expect.objectContaining({ nombre: 'Logitech M185 Wireless Mouse', marca: 'Logitech', referencia: 'MINE', fuente: 'UPCitemdb', busqueda: T.found }));
    expect(byCode.get('8436545120034').busqueda).toBe(T.notFound);
    expect(byCode.get('SHOP-0042').busqueda).toBe(T.notFound);
    expect(byCode.get('1234567890128')).toEqual(expect.objectContaining({ nombre: 'Funda propia', busqueda: T.manual }));
    expect(task.calls.map((call) => call.url).filter((url) => url.includes('SHOP') || url.includes('1234567890128'))).toEqual([]);
  });

  test('when UPCitemdb says the daily limit is reached the products stay pending for a later run and it is not asked again that run', async () => {
    const task = fakeTask(ID, 'buscar', {
      web: {
        [OPF]: async () => null,
        [UPC]: async () => ({ code: 'EXCEED_LIMIT', message: 'limit' }),
      },
    });
    const { T } = task;
    for (const code of ['0000000000017', '0000000000024', '0000000000031']) task.records.seed('productos', { codigo: code, busqueda: T.searching });
    expect(await task.run()).toEqual({ checked: 3, found: 0, notFound: 0, named: 0, waiting: 3 });
    expect(task.records.data('productos').every((item) => item.busqueda === T.searching)).toBe(true);
    expect(task.calls.filter((call) => call.url.startsWith(UPC))).toHaveLength(1);
  });

  test('a count adds up lines of the same product, values each difference at cost and closing only adjusts the products that differ', async () => {
    const calc = loadModules(ID, ['code/calculos.js']);
    const products = new Map([
      ['A', { id: 'pa', version: 3, data: { codigo: 'A', nombre: 'Ratón', stock: 10, coste: 900 } }],
      ['B', { id: 'pb', version: 1, data: { codigo: 'B', nombre: 'SSD', stock: 2, coste: 8900 } }],
      ['C', { id: 'pc', version: 7, data: { codigo: 'C', nombre: 'Cable', stock: 5 } }],
    ]);
    const lines = [
      { id: 'l1', data: { producto: 'pa', codigo: 'A', nombre: 'Ratón', contado: 6, teorico: 10 } },
      { id: 'l2', data: { producto: 'pa', codigo: 'A', nombre: 'Ratón', contado: 3, teorico: 10, motivo: 'Robo' } },
      { id: 'l3', data: { producto: 'pb', codigo: 'B', nombre: 'SSD', contado: 2, teorico: 2 } },
      { id: 'l4', data: { producto: 'pc', codigo: 'C', nombre: 'Cable', contado: 8, teorico: 4 } },
    ];
    const summary = calc.summarize(lines, products);
    expect(summary.rows.map((row) => [row.codigo, row.contado, row.expected, row.diff, row.reason])).toEqual([
      ['A', 9, 10, -1, 'Robo'],
      ['B', 2, 2, 0, ''],
      ['C', 8, 5, 3, ''],
    ]);
    expect({ units: summary.units, differences: summary.differences, value: summary.value }).toEqual({ units: 19, differences: 2, value: -900 });
    const steps = calc.closingSteps('r1', summary, 1000);
    expect(steps.filter((step) => step.collection === 'productos')).toEqual([
      { op: 'update', collection: 'productos', id: 'pa', expectedVersion: 3, data: { stock: 9 } },
      { op: 'update', collection: 'productos', id: 'pc', expectedVersion: 7, data: { stock: 8 } },
    ]);
    expect(steps.filter((step) => step.collection === 'movimientos').map((step) => [step.data.codigo, step.data.cambio, step.data.antes, step.data.despues, step.data.motivo])).toEqual([
      ['A', -1, 10, 9, 'Robo'],
      ['C', 3, 5, 8, calc.T.countReason],
    ]);
    expect(calc.summarize(lines, new Map([...products].map(([code, item]) => [code, { ...item, data: { ...item.data, stock: 99 } }])), true).rows.map((row) => row.diff)).toEqual([-1, 0, 4]);
    expect(steps.filter((step) => step.collection === 'lineas').map((step) => [step.id, step.data.teorico])).toEqual([['l4', 5]]);
    const rows = calc.exportRows(summary, { code: 'c', name: 'n', brand: 'b', reference: 'r', location: 'l', expected: 'e', counted: 'k', difference: 'd', reason: 'm', cost: 'co', diffValue: 'v' });
    expect(rows[1]).toEqual(['A', 'Ratón', '', '', '', 10, 9, -1, 'Robo', 9, -9]);
  });

  test('typing a known code in the count adds a unit to its line, and closing the count sets the stock, writes the movements and keeps showing the differences it had', async ({ trebello }) => {
    const slug = await trebello.install(ID);
    await trebello.seed(ID, slug);
    const { t, ui } = trebello.texts(ID);
    const { page, frame } = await trebello.open(slug, 'recuento');
    const open = (await trebello.records(slug, 'recuentos')).find((item) => item.data.estado === t('v.open'));
    await trebello.tap(frame.locator('button.sk-item.open', { hasText: open.data.nombre }));
    const ssd = frame.locator('.sk-item[data-code="8806092968420"]');
    await expect(ssd).toContainText(ui('ok'));
    await frame.locator('#sk-code').fill('8806092968420');
    await frame.locator('#sk-code').press('Enter');
    await expect(ssd.locator('.sk-diff b')).toHaveText('+1');
    const mouse = frame.locator('.sk-item[data-code="5099206027275"]');
    await expect(mouse.locator('.sk-diff b')).toHaveText('-1');
    await trebello.tap(frame.getByRole('button', { name: ui('close') }));
    await page.getByRole('dialog').getByRole('button', { name: ui('closeConfirm'), exact: true }).click();
    await expect(frame.locator('.sk-top .sk-hint')).toContainText(t('v.closed'));
    await expect(ssd.locator('.sk-diff b')).toHaveText('+1');
    await expect(frame.locator('#sk-code')).toHaveCount(0);
    const stock = new Map((await trebello.records(slug, 'productos')).map((item) => [item.data.codigo, item.data.stock]));
    expect([stock.get('8806092968420'), stock.get('5099206027275'), stock.get('4044951029006'), stock.get('5099206092808')]).toEqual([7, 13, 31, 4]);
    const moves = (await trebello.records(slug, 'movimientos')).filter((item) => item.data.recuento === open.id);
    expect(moves.map((item) => [item.data.codigo, item.data.cambio, item.data.motivo]).sort()).toEqual([
      ['4044951029006', 1, t('v.reason.entry')],
      ['5099206027275', -1, t('v.reason.loss')],
      ['8806092968420', 1, ui('countReason')],
    ]);
    const closed = await trebello.get(slug, 'recuentos', open.id);
    expect(closed.data).toEqual(expect.objectContaining({ estado: t('v.closed'), diferencias: 3, valor: 8900 - 899 + 450 }));
    trebello.expectNoErrors();
  });
  test('a shop code that is not a barcode creates the product, asks for its name right away and counts one unit', async ({ trebello }) => {
    const slug = await trebello.install(ID);
    await trebello.seed(ID, slug);
    const { t, ui } = trebello.texts(ID);
    const { page, frame } = await trebello.open(slug, 'recuento');
    const open = (await trebello.records(slug, 'recuentos')).find((item) => item.data.estado === t('v.open'));
    await trebello.tap(frame.locator('button.sk-item.open', { hasText: open.data.nombre }));
    await frame.locator('#sk-code').fill('shop 0042');
    await frame.locator('#sk-code').press('Enter');
    const dialog = page.getByRole('dialog');
    await dialog.getByRole('textbox').fill('Funda portátil 15" negra');
    await dialog.getByTestId('sandbox-dialog-ok').click();
    await expect(frame.locator('.sk-item[data-code="shop0042"]')).toContainText('Funda portátil 15" negra');
    const product = (await trebello.records(slug, 'productos')).find((item) => item.data.codigo === 'shop0042');
    expect(product.data).toEqual(expect.objectContaining({ nombre: 'Funda portátil 15" negra', busqueda: ui('manual') }));
    const line = (await trebello.records(slug, 'lineas')).find((item) => item.data.codigo === 'shop0042');
    expect(line.data).toEqual(expect.objectContaining({ recuento: open.id, producto: product.id, contado: 1, teorico: 0, nombre: 'Funda portátil 15" negra' }));
    trebello.expectNoErrors();
  });
  test('a document moves stock up or down by its type, a manual adjustment keeps the sign it was given and confirming writes one movement per product', async () => {
    const calc = loadModules(ID, ['code/calculos.js']);
    const T = calc.T;
    const products = new Map([
      ['A', { id: 'pa', version: 2, data: { codigo: 'A', nombre: 'Ratón', stock: 5 } }],
      ['B', { id: 'pb', version: 4, data: { codigo: 'B', nombre: 'SSD', stock: 1 } }],
    ]);
    const lines = [
      { id: 'd1', data: { producto: 'pa', codigo: 'A', nombre: 'Ratón', cantidad: 2, precio: 1599 } },
      { id: 'd2', data: { producto: 'pa', codigo: 'A', nombre: 'Ratón', cantidad: 1, precio: 1599 } },
      { id: 'd3', data: { producto: 'pb', codigo: 'B', nombre: 'SSD', cantidad: 3 } },
    ];
    const sale = calc.documentSummary(T.docSale, lines, products);
    expect(sale.rows.map((row) => [row.codigo, row.change, row.before, row.after])).toEqual([
      ['A', -3, 5, 2],
      ['B', -3, 1, -2],
    ]);
    expect({ units: sale.units, amount: sale.amount }).toEqual({ units: 6, amount: 3 * 1599 });
    expect(calc.documentSummary(T.docIn, lines, products).rows.map((row) => row.after)).toEqual([8, 4]);
    expect(calc.documentSummary(T.docCustomerReturn, lines, products).rows.map((row) => row.change)).toEqual([3, 3]);
    expect(calc.documentSummary(T.docSupplierReturn, lines, products).rows.map((row) => row.change)).toEqual([-3, -3]);
    const adjust = calc.documentSummary(T.docAdjust, [{ id: 'd4', data: { producto: 'pb', codigo: 'B', cantidad: -1 } }], products);
    expect(adjust.rows.map((row) => [row.change, row.after])).toEqual([[-1, 0]]);
    const steps = calc.documentSteps({ id: 'doc1', data: { tipo: T.docSale, numero: 'T-1' } }, sale, 1000);
    expect(steps.filter((step) => step.collection === 'productos')).toEqual([
      { op: 'update', collection: 'productos', id: 'pa', expectedVersion: 2, data: { stock: 2 } },
      { op: 'update', collection: 'productos', id: 'pb', expectedVersion: 4, data: { stock: -2 } },
    ]);
    expect(steps.filter((step) => step.collection === 'movimientos').map((step) => [step.data.codigo, step.data.cambio, step.data.motivo, step.data.documento])).toEqual([
      ['A', -3, `${T.docSale} T-1`, 'doc1'],
      ['B', -3, `${T.docSale} T-1`, 'doc1'],
    ]);
    expect(calc.parseEuros('12,50')).toBe(1250);
    expect(calc.parseEuros('1.234,56 €')).toBe(123456);
    expect(calc.parseEuros('7.5')).toBe(750);
    expect(calc.parseEuros('')).toBe(null);
  });

  test('scanning a product into a draft sale and confirming it takes the units off the stock and records the sale as the reason', async ({ trebello }) => {
    const slug = await trebello.install(ID);
    await trebello.seed(ID, slug);
    const { t, ui } = trebello.texts(ID);
    const { page, frame } = await trebello.open(slug, 'documentos');
    const sale = (await trebello.records(slug, 'documentos')).find((item) => item.data.estado === t('v.draft'));
    await trebello.tap(frame.locator('button.sk-item.open', { hasText: sale.data.numero }));
    const mouse = frame.locator('.sk-item[data-code="5099206027275"]');
    await expect(mouse.locator('.sk-flow b')).toHaveText('-2');
    await frame.locator('#sk-doc-code').fill('8806092968420');
    await frame.locator('#sk-doc-code').press('Enter');
    await expect(frame.locator('.sk-item[data-code="8806092968420"] .sk-flow b')).toHaveText('-1');
    await trebello.tap(frame.getByRole('button', { name: ui('confirmDoc') }));
    await page.getByRole('dialog').getByRole('button', { name: ui('confirmDoc'), exact: true }).click();
    await expect(frame.locator('.sk-top .sk-hint')).toContainText(t('v.confirmed'));
    const stock = new Map((await trebello.records(slug, 'productos')).map((item) => [item.data.codigo, item.data.stock]));
    expect([stock.get('5099206027275'), stock.get('8806092968420')]).toEqual([12, 5]);
    const moves = (await trebello.records(slug, 'movimientos')).filter((item) => item.data.documento === sale.id);
    expect(moves.map((item) => [item.data.codigo, item.data.cambio, item.data.motivo]).sort()).toEqual([
      ['5099206027275', -2, `${t('v.doc.sale')} ${sale.data.numero}`],
      ['8806092968420', -1, `${t('v.doc.sale')} ${sale.data.numero}`],
    ]);
    const confirmed = await trebello.get(slug, 'documentos', sale.id);
    expect(confirmed.data).toEqual(expect.objectContaining({ estado: t('v.confirmed'), unidades: 3, importe: 2 * 1599 + 12999 }));
    trebello.expectNoErrors();
  });
});
