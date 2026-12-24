import { expect, test } from '../../../tests/harness/fixtures.mjs';
import { loadModules } from '../../../tests/harness/modules.mjs';

const ID = 'inventario';

test.describe(ID, () => {
  test('each room adds up the current value of its items, falling back to the purchase price, and items without a room get their own group', async () => {
    const calc = loadModules(ID, ['code/calculos.js']);
    const rooms = [{ id: 'r1', data: { nombre: 'Salón' } }, { id: 'r2', data: { nombre: 'Cocina' } }, { id: 'r3', data: { nombre: 'Trastero' } }];
    const items = [
      { id: 'a', data: { nombre: 'Tele', estancia: 'r1', precio: 120000, valor: 90000 } },
      { id: 'b', data: { nombre: 'Sofá', estancia: 'r1', precio: 80000 } },
      { id: 'c', data: { nombre: 'Nevera', estancia: 'r2', precio: 70000, valor: 50000 } },
      { id: 'd', data: { nombre: 'Reloj', valor: 40000 } },
      { id: 'e', data: { nombre: 'Lámpara', estancia: 'r2' } },
    ];
    const totals = calc.roomTotals(rooms, items, 'Sin estancia');
    expect(totals.rooms.map((room) => [room.name, room.value, room.items.map((item) => item.id)])).toEqual([
      ['Salón', 170000, ['a', 'b']],
      ['Cocina', 50000, ['c', 'e']],
      ['Sin estancia', 40000, ['d']],
    ]);
    expect([totals.total, totals.count]).toEqual([260000, 5]);
  });

  test('the insurance report and the CSV list every item with its value and say whether it has a photo and a receipt', async () => {
    const calc = loadModules(ID, ['code/calculos.js']);
    const totals = calc.roomTotals([{ id: 'r', data: { nombre: 'Salón' } }], [{ id: 'a', data: { nombre: 'Tele | 55"', estancia: 'r', marca: 'LG', serie: 'X1', precio: 100000, foto: { id: 'f' } } }], '-');
    const labels = { reportTitle: 'Inventario', reportDate: 'Fecha: {date}', reportTotal: 'Total: {value} en {n}', reportRoom: '{room}: {value}', colName: 'Objeto', colRoom: 'Estancia', colCategory: 'Categoría', colBrand: 'Marca', colModel: 'Modelo', colSerial: 'Serie', colBought: 'Compra', colPrice: 'Precio', colValue: 'Valor', colPhoto: 'Foto', colReceipt: 'Ticket', yes: 'Sí', no: 'No' };
    const markdown = calc.reportMarkdown(totals, labels, { money: (cents) => `${cents / 100} €`, date: () => '24/12/2026' });
    expect(markdown).toContain('**Total: 1000 € en 1**');
    expect(markdown).toContain('| Tele \\| 55" | LG |  | X1 |  | 1000 € | Sí | No |');
    expect(calc.csvRows(totals, labels)[1]).toEqual(['Tele | 55"', 'Salón', '', 'LG', '', 'X1', '', 1000, 1000, 'Sí', 'No']);
  });

  test('the inventory view shows the total and the value of each room from the sample data', async ({ trebello }) => {
    const slug = await trebello.install(ID);
    await trebello.seed(ID, slug);
    const items = await trebello.records(slug, 'objetos');
    const worth = (item) => (item.data.valor > 0 ? item.data.valor : item.data.precio > 0 ? item.data.precio : 0);
    const total = items.reduce((sum, item) => sum + worth(item), 0);
    const { frame } = await trebello.open(slug, 'inventario');
    await expect(frame.locator(`[data-total="${total}"]`)).toBeVisible();
    const rooms = await trebello.records(slug, 'estancias');
    for (const room of rooms) {
      const value = items.filter((item) => item.data.estancia === room.id).reduce((sum, item) => sum + worth(item), 0);
      await expect(frame.locator(`[data-room="${room.id}"] [data-value="${value}"]`)).toBeVisible();
    }
    trebello.expectNoErrors();
  });
});
