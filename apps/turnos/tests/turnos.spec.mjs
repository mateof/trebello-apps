import { expect, test } from '../../../tests/harness/fixtures.mjs';
import { loadModules } from '../../../tests/harness/modules.mjs';
import { fakeTask } from '../../../tests/harness/task-runtime.mjs';

const ID = 'turnos';
const DAY = 86400000;
const MONDAY = Date.UTC(2026, 11, 14);
const type = (id, inicio, fin, nombre = id) => [id, { id, data: { nombre, inicio, fin } }];
const shift = (id, persona, tipo, fecha) => ({ id, data: { persona, tipo, fecha } });

test.describe(ID, () => {
  test('a night shift counts the hours past midnight, totals compare with the contract and two overlapping shifts on one day are flagged', async () => {
    const calc = loadModules(ID, ['code/cuadro.js']);
    const types = new Map([type('M', '08:00', '15:00'), type('N', '22:00', '06:00'), type('X', '14:00', '18:00')]);
    expect([calc.shiftMinutes(types.get('M')), calc.shiftMinutes(types.get('N')), calc.shiftMinutes({ data: { inicio: 'ocho', fin: '15:00' } })]).toEqual([420, 480, 0]);
    const shifts = [shift('a', 'ana', 'M', MONDAY), shift('b', 'ana', 'X', MONDAY), shift('c', 'ana', 'N', MONDAY + DAY), shift('d', 'luis', 'M', MONDAY + 7 * DAY)];
    const totals = calc.totalsOf(shifts, types, MONDAY, MONDAY + 7 * DAY);
    expect([...totals]).toEqual([['ana', 420 + 240 + 480]]);
    expect(calc.expectedMinutes({ data: { horas: 35 } }, 7)).toBe(2100);
    expect(calc.expectedMinutes({ data: { horas: 35 } }, 31)).toBe(9300);
    expect([...calc.clashesOf(shifts, types)].sort()).toEqual(['a', 'b']);
    const events = calc.icsEventsOf(shifts, types, 'ana', 'Tienda');
    expect(events.map((event) => [event.title, new Date(event.start).getHours(), (event.end - event.start) / 3600000])).toEqual([
      ['Tienda: M', 8, 7],
      ['Tienda: X', 14, 4],
      ['Tienda: N', 22, 8],
    ]);
    expect(calc.periodOf('month', Date.UTC(2026, 1, 10))).toEqual({ from: Date.UTC(2026, 1, 1), to: Date.UTC(2026, 2, 1), days: 28 });
  });

  test('an approved swap moves both shifts, a giveaway moves one, a missing shift is answered and nothing runs twice', async () => {
    const task = fakeTask(ID, 'cambiar');
    const { T } = task;
    const luis = task.records.seed('personas', { nombre: 'Luis' });
    const marta = task.records.seed('personas', { nombre: 'Marta' });
    const thursday = task.records.seed('turnos', { persona: luis.id, tipo: 't', fecha: 1 });
    const saturday = task.records.seed('turnos', { persona: marta.id, tipo: 't', fecha: 2 });
    const friday = task.records.seed('turnos', { persona: luis.id, tipo: 't', fecha: 3 });
    task.records.seed('cambios', { turno: thursday.id, solicitante: luis.id, destino: marta.id, turnoDestino: saturday.id, estado: T.approved, aplicado: false });
    task.records.seed('cambios', { turno: friday.id, solicitante: luis.id, destino: marta.id, estado: T.approved, aplicado: false });
    task.records.seed('cambios', { turno: 'gone', destino: marta.id, estado: T.approved, aplicado: false });
    task.records.seed('cambios', { turno: friday.id, destino: luis.id, estado: task.definition.collections.cambios.fields.estado.values[0], aplicado: false });
    expect(await task.run()).toEqual({ applied: 2, skipped: 1 });
    const people = new Map(task.records.items('turnos').map((item) => [item.id, item.data.persona]));
    expect([people.get(thursday.id), people.get(saturday.id), people.get(friday.id)]).toEqual([marta.id, luis.id, marta.id]);
    expect(task.records.data('cambios')[2]).toEqual(expect.objectContaining({ aplicado: true, respuesta: T.missingShift }));
    expect(await task.run()).toEqual({ applied: 0, skipped: 0 });
  });

  test('tapping a free cell and choosing a shift saves it and updates that person\'s hours against their contract', async ({ trebello }) => {
    const slug = await trebello.install(ID);
    await trebello.seed(ID, slug);
    const people = await trebello.records(slug, 'personas');
    const ana = people.find((item) => item.data.nombre === 'Ana');
    const types = await trebello.records(slug, 'tipos');
    const afternoon = types.find((item) => item.data.inicio === '15:00');
    const { frame } = await trebello.open(slug, 'cuadrante');
    const row = frame.locator(`tr[data-person="${ana.id}"]`);
    await expect(row.locator('td.total')).toHaveText('35/40');
    await trebello.tap(row.locator('td.cell button').nth(5));
    await trebello.tap(frame.getByRole('button', { name: new RegExp(`^${afternoon.data.nombre} ·`) }));
    await expect(row.locator('td.total')).toHaveText('42/40');
    await expect(row.locator('td.total')).toHaveClass(/over/);
    const saved = (await trebello.records(slug, 'turnos')).filter((item) => item.data.persona === ana.id && item.data.tipo === afternoon.id);
    expect(saved).toHaveLength(1);
    trebello.expectNoErrors();
  });
});
