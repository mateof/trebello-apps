import { expect, test } from '../../../tests/harness/fixtures.mjs';
import { fakeTask, ok } from '../../../tests/harness/task-runtime.mjs';

const ID = 'aparatos';

function pvpc(day) {
  const values = Array.from({ length: 24 }, (_, hour) => ({ value: hour === 20 ? 300 : hour === 4 ? 50 : 100 + hour, datetime: `${day}T${String(hour).padStart(2, '0')}:00:00.000+01:00` }));
  return { prices: async () => ok({ included: [{ id: '1001', type: 'PVPC', attributes: { values } }] }) };
}

test.describe(ID, () => {
  test('each reading prices the energy used since the last one at the hour price and adds it to the day and the month', async () => {
    const now = Date.UTC(2026, 11, 24, 19, 30);
    let total = 10000;
    const plug = { 'switch.status': async () => ok({ apower: 1850, aenergy: { total } }) };
    const task = fakeTask(ID, 'leer', { now, connections: { precios: pvpc('2026-12-24'), enchufe2: plug } });
    const { T } = task;
    const heater = task.records.seed('aparatos', { nombre: 'Calefactor', enchufe: T.plug2, canal: 0 });
    task.records.seed('aparatos', { nombre: 'Sin enchufe', enchufe: T.plug3, canal: 0 });
    expect(await task.run()).toEqual({ prices: 24, read: 1, skipped: 1 });
    expect(task.records.data('consumos')).toEqual([expect.objectContaining({ aparato: heater.id, kwh: 0, coste: 0 })]);
    total = 12000;
    await task.run();
    const day = task.records.data('consumos')[0];
    expect(day).toEqual(expect.objectContaining({ kwh: 2, coste: 60, dia: Date.UTC(2026, 11, 24) }));
    expect(task.records.data('aparatos').find((item) => item.nombre === 'Calefactor')).toEqual(expect.objectContaining({ potencia: 1850, hoyKwh: 2, hoyCoste: 60, mesKwh: 2, mesCoste: 60 }));
    const hours = task.records.data('horas');
    expect(hours.find((item) => item.etiqueta === '20:00')).toEqual(expect.objectContaining({ precio: 0.3, cara: true, barata: false }));
    expect(hours.find((item) => item.etiqueta === '04:00')).toEqual(expect.objectContaining({ precio: 0.05, cara: false, barata: true }));
    expect(hours.filter((item) => item.cara)).toHaveLength(6);
  });

  test('a plug that restarts and counts from zero does not produce negative use', async () => {
    let total = 5000;
    const task = fakeTask(ID, 'leer', { now: Date.UTC(2026, 11, 24, 9), connections: { precios: pvpc('2026-12-24'), enchufe1: { 'switch.status': async () => ok({ apower: 0, aenergy: { total } }) } } });
    task.records.seed('aparatos', { nombre: 'Lavadora', enchufe: task.T.plug1, canal: 0 });
    await task.run();
    total = 20;
    await task.run();
    total = 520;
    await task.run();
    expect(task.records.data('consumos')[0].kwh).toBe(0.5);
  });

  test('the Dear hours view shows the six most expensive hours of the day', async ({ trebello }) => {
    const slug = await trebello.install(ID);
    await trebello.seed(ID, slug);
    const { page } = await trebello.open(slug, 'caras');
    for (const hour of ['18:00', '19:00', '20:00', '21:00']) await expect(page.getByText(hour, { exact: true })).toBeVisible();
    await expect(page.getByText('04:00', { exact: true })).toHaveCount(0);
    trebello.expectNoErrors();
  });
});
