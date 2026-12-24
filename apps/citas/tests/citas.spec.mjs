import { expect, test } from '../../../tests/harness/fixtures.mjs';
import { loadModules } from '../../../tests/harness/modules.mjs';
import { fakeTask } from '../../../tests/harness/task-runtime.mjs';

const ID = 'citas';
const HOUR = 3600000;
const MONDAY = Date.UTC(2026, 11, 14);
const madrid = (day, hour, minute = 0) => day + (hour - 1) * HOUR + minute * 60000;

test.describe(ID, () => {
  test('free times follow split opening hours, skip what is booked and leave room for the whole service', async () => {
    const calc = loadModules(ID, ['code/huecos.js']);
    const opening = calc.openingOf(
      [
        { weekday: 0, abre: '16:00', cierra: '18:00' },
        { weekday: 0, abre: '09:00', cierra: '10:30' },
        { weekday: 1, abre: '09:00', cierra: '14:00' },
        { weekday: 0, abre: 'mal', cierra: '12:00' },
      ],
      0,
    );
    expect(opening).toEqual([
      { from: 540, to: 630 },
      { from: 960, to: 1080 },
    ]);
    const busy = [{ from: 570, to: 600 }];
    expect(calc.freeSlots(opening, busy, 30, 15).map(calc.timeText)).toEqual(['09:00', '10:00', '16:00', '16:15', '16:30', '16:45', '17:00', '17:15', '17:30']);
    expect(calc.freeSlots(opening, busy, 60, 15, 1000).map(calc.timeText)).toEqual(['16:45', '17:00']);
    expect(calc.fitsOpening(opening, 600, 45)).toBe(false);
  });

  test('requests from the public form are booked when they fit, refused with the reason when they clash, fall outside hours, on a closed day or in the past, and a cancellation finds the booking by phone and day', async () => {
    const task = fakeTask(ID, 'reservas', { now: MONDAY + 7 * HOUR });
    const { T } = task;
    const days = T.weekdays.split(',');
    const cut = task.records.seed('servicios', { nombre: 'Corte', minutos: 30, activo: true });
    const old = task.records.seed('servicios', { nombre: 'Permanente', minutos: 60, activo: false });
    task.records.seed('horario', { dia: days[0], abre: '09:00', cierra: '14:00' });
    task.records.seed('horario', { dia: days[1], abre: '09:00', cierra: '14:00' });
    task.records.seed('cierres', { fecha: MONDAY + 86400000, motivo: 'Fiesta' });
    const ask = (data) => task.records.seed('solicitudes', { tipo: task.definition.collections.solicitudes.fields.tipo.values[0], estado: T.newRequest, telefono: '600100200', ...data });
    const first = ask({ nombre: 'Laura', servicio: cut.id, inicio: madrid(MONDAY, 10) });
    const clash = ask({ nombre: 'Ana', telefono: '611', servicio: cut.id, inicio: madrid(MONDAY, 10, 15) });
    const late = ask({ nombre: 'Luis', telefono: '622', servicio: cut.id, inicio: madrid(MONDAY, 13, 45) });
    const holiday = ask({ nombre: 'Iria', telefono: '633', servicio: cut.id, inicio: madrid(MONDAY + 86400000, 10) });
    const past = ask({ nombre: 'Pablo', telefono: '644', servicio: cut.id, inicio: madrid(MONDAY, 7) });
    const retired = ask({ nombre: 'Eva', telefono: '655', servicio: old.id, inicio: madrid(MONDAY, 12) });
    const cancel = ask({ tipo: T.cancelKind, telefono: '+34 600 100 200', inicio: madrid(MONDAY, 0, 30) });
    const missing = ask({ tipo: T.cancelKind, telefono: '699', inicio: madrid(MONDAY, 9) });
    expect(await task.run()).toEqual({ booked: 1, refused: 5, cancelled: 1, notFound: 1 });
    const answer = new Map(task.records.items('solicitudes').map((item) => [item.id, [item.data.estado, item.data.respuesta]]));
    expect(answer.get(first.id)).toEqual([T.accepted, T.bookedAnswer]);
    expect(answer.get(clash.id)).toEqual([T.refused, T.taken]);
    expect(answer.get(late.id)).toEqual([T.refused, T.outsideHours]);
    expect(answer.get(holiday.id)).toEqual([T.refused, T.closedDay]);
    expect(answer.get(past.id)).toEqual([T.refused, T.past]);
    expect(answer.get(retired.id)).toEqual([T.refused, T.badService]);
    expect(answer.get(cancel.id)).toEqual([T.accepted, T.cancelledAnswer]);
    expect(answer.get(missing.id)).toEqual([T.refused, T.noBooking]);
    expect(task.records.data('citas')).toEqual([expect.objectContaining({ cliente: 'Laura', inicio: madrid(MONDAY, 10), fin: madrid(MONDAY, 10, 30), estado: T.cancelled, origen: T.web })]);
  });

  test('the agenda lists the day\'s appointments and marks one as attended', async ({ trebello }) => {
    const slug = await trebello.install(ID);
    await trebello.seed(ID, slug);
    const { t, ui } = trebello.texts(ID);
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const today = (await trebello.records(slug, 'citas')).filter((item) => item.data.inicio >= start && item.data.inicio < start + 86400000 && item.data.estado === t('v.confirmed'));
    const { frame } = await trebello.open(slug, 'agenda');
    await expect(frame.locator('.ag-item')).toHaveCount(today.length);
    const first = today.sort((a, b) => a.data.inicio - b.data.inicio)[0];
    const row = frame.locator(`.ag-item[data-booking="${first.id}"]`);
    await expect(row).toContainText(first.data.cliente);
    await trebello.tap(row.getByRole('button', { name: ui('attended'), exact: true }));
    await expect(row).not.toContainText(ui('noShow'));
    expect((await trebello.get(slug, 'citas', first.id)).data.estado).toBe(t('v.attended'));
    trebello.expectNoErrors();
  });
});
