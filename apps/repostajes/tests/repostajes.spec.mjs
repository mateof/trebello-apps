import { expect, test } from '../../../tests/harness/fixtures.mjs';
import { loadModules } from '../../../tests/harness/modules.mjs';
import { fakeTask, ok } from '../../../tests/harness/task-runtime.mjs';

const ID = 'repostajes';

function ministry(asked) {
  return {
    products: async () => ok([{ IDProducto: '1', NombreProducto: 'Gasolina 95 E5' }, { IDProducto: '3', NombreProducto: 'Gasolina 98 E5' }, { IDProducto: '4', NombreProducto: 'Gasóleo A habitual' }]),
    'stations.provinceProduct': async (input) => {
      asked.push(input);
      return ok({
        ResultadoConsulta: 'OK',
        ListaEESSPrecio: [
          { 'Rótulo': 'CARA', 'Dirección': 'Rúa 1', Localidad: 'Lugo', Latitud: '43,0100', 'Longitud (WGS84)': '-7,5500', PrecioProducto: '1,559', IDEESS: '1' },
          { 'Rótulo': 'BARATA', 'Dirección': 'Rúa 2', Localidad: 'Lugo', Latitud: '43,0200', 'Longitud (WGS84)': '-7,5600', PrecioProducto: '1,399', IDEESS: '2' },
          { 'Rótulo': 'SIN PRECIO', 'Dirección': 'Rúa 3', Localidad: 'Lugo', Latitud: '43,0300', 'Longitud (WGS84)': '-7,5700', PrecioProducto: '', IDEESS: '3' },
        ],
      });
    },
  };
}

test.describe(ID, () => {
  test('the price task asks the Ministry for the province and fuel of each area, keeps the stations with a price from cheapest and notifies once a day under the chosen price', async () => {
    const asked = [];
    const task = fakeTask(ID, 'precios', { connections: { carburantes: ministry(asked) } });
    const zone = task.records.seed('zonas', { nombre: 'Casa', provincia: 'Lugo', combustible: task.T.diesel, avisoPrecio: 1.4 });
    task.records.seed('gasolineras', { zona: zone.id, rotulo: 'VIEJA', precio: 2 });
    expect(await task.run()).toEqual({ zones: 1, stations: 2, alerts: 1 });
    expect(asked).toEqual([{ province: '27', product: '4' }]);
    expect(task.records.data('gasolineras').map((item) => [item.rotulo, item.precio, item.lat, item.lng])).toEqual([
      ['BARATA', 1.399, 43.02, -7.56],
      ['CARA', 1.559, 43.01, -7.55],
    ]);
    expect(task.records.data('zonas')[0].mejorPrecio).toBe(1.399);
    expect(task.notices).toHaveLength(1);
    await task.run();
    expect(task.notices).toHaveLength(1);
  });

  test('consumption is measured between full tanks, partial fills count in the leg they belong to, and nearby stations are ordered by price within the radius', async () => {
    const calc = loadModules(ID, ['code/calculo.js']);
    const stats = calc.consumption([
      { km: 1000, litros: 40, importe: 6000, lleno: true },
      { km: 1500, litros: 20, importe: 3000, lleno: false },
      { km: 1800, litros: 30, importe: 4500, lleno: true },
      { km: 2300, litros: 32, importe: 4800, lleno: true },
    ]);
    expect(stats.legs.map((leg) => [leg.km, leg.litres, leg.per100])).toEqual([
      [800, 50, 6.3],
      [500, 32, 6.4],
    ]);
    expect(stats.per100).toBe(6.3);
    expect(stats.costPer100).toBe(946);
    const origin = { lat: 43.0, lng: -7.55 };
    const list = calc.nearby([{ id: 'a', data: { precio: 1.5, lat: 43.01, lng: -7.55 } }, { id: 'b', data: { precio: 1.4, lat: 43.02, lng: -7.55 } }, { id: 'c', data: { precio: 1.3, lat: 44, lng: -7.55 } }], origin, 10);
    expect(list.map((item) => item.id)).toEqual(['b', 'a']);
    expect(list[0].distance).toBeCloseTo(2.2, 1);
  });

  test('the fuel view lists the cheapest station first and the consumption tab shows litres per 100 km', async ({ trebello }) => {
    const slug = await trebello.install(ID);
    await trebello.seed(ID, slug);
    const { ui } = trebello.texts(ID);
    const { frame } = await trebello.open(slug, 'gasolina');
    await expect(frame.locator('.gs-item').first()).toContainText('PLENOIL');
    await expect(frame.locator('.gs-item.best')).toHaveCount(1);
    await trebello.tap(frame.getByRole('button', { name: ui('usage') }));
    await expect(frame.locator('.gs-stat').first()).toContainText('l/100 km');
    trebello.expectNoErrors();
  });
});
