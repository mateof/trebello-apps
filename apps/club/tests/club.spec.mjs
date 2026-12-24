import { expect, test } from '../../../tests/harness/fixtures.mjs';
import { loadModules } from '../../../tests/harness/modules.mjs';

const ID = 'club';
const HOUR = 3600000;

test.describe(ID, () => {
  test('the call-ups list the events of the next two weeks in order and count the answers of that team only', async () => {
    const calc = loadModules(ID, ['code/calculos.js']);
    const now = Date.UTC(2026, 11, 24, 10);
    const events = [
      { id: 'late', data: { inicio: now + 20 * 24 * HOUR } },
      { id: 'b', data: { inicio: now + 48 * HOUR, equipo: 't1' } },
      { id: 'a', data: { inicio: now + 2 * HOUR, equipo: 't1' } },
      { id: 'old', data: { inicio: now - 30 * HOUR } },
    ];
    expect(calc.upcoming(events, now, 14).map((event) => event.id)).toEqual(['a', 'b']);
    const players = [{ id: 'p1', data: { equipo: 't1' } }, { id: 'p2', data: { equipo: 't1' } }, { id: 'p3', data: { equipo: 't1' } }, { id: 'p4', data: { equipo: 't2' } }];
    const answers = [
      { data: { evento: 'a', jugador: 'p1', respuesta: 'Va' } },
      { data: { evento: 'a', jugador: 'p2', respuesta: 'Duda' } },
      { data: { evento: 'b', jugador: 'p3', respuesta: 'No va' } },
      { data: { evento: 'a', jugador: 'p4', respuesta: 'Va' } },
    ];
    const summary = calc.attendance(events[2], players, answers, { yes: 'Va', no: 'No va', maybe: 'Duda' });
    expect([summary.yes, summary.no, summary.maybe, summary.none, summary.rows.length]).toEqual([1, 0, 1, 1, 3]);
  });

  test('the calendar export gives each event a title with its team, an end and its place', async () => {
    const calc = loadModules(ID, ['code/calculos.js']);
    const start = Date.UTC(2026, 11, 26, 10);
    const ics = calc.icsEvents([{ id: 'e', data: { titulo: 'Partido', equipo: 't', inicio: start, lugar: 'Campo', rival: 'Ribeira' } }], new Map([['t', 'Alevín A']]));
    expect(ics).toEqual([{ id: 'e', title: 'Partido · Alevín A', start, end: start + 90 * 60000, location: 'Campo', description: 'Ribeira' }]);
  });

  test('answering for a player saves one attendance record and changing the answer updates it', async ({ trebello }) => {
    const slug = await trebello.install(ID);
    await trebello.seed(ID, slug);
    const { ui } = trebello.texts(ID);
    const event = (await trebello.records(slug, 'eventos')).find((item) => item.data.rival && item.data.estado === ui('planned'));
    const answered = new Set((await trebello.records(slug, 'asistencias')).filter((item) => item.data.evento === event.id).map((item) => item.data.jugador));
    const player = (await trebello.records(slug, 'jugadores')).find((item) => item.data.equipo === event.data.equipo && !answered.has(item.id));
    const { frame } = await trebello.open(slug, 'convocatorias');
    const row = frame.locator(`[data-event="${event.id}"] [data-player="${player.id}"]`);
    await trebello.tap(row.getByRole('button', { name: ui('no'), exact: true }));
    await expect(row.getByRole('button', { name: ui('no'), exact: true })).toHaveAttribute('aria-pressed', 'true');
    await trebello.tap(row.getByRole('button', { name: ui('yes'), exact: true }));
    await expect(row.getByRole('button', { name: ui('yes'), exact: true })).toHaveAttribute('aria-pressed', 'true');
    const mine = (await trebello.records(slug, 'asistencias')).filter((item) => item.data.evento === event.id && item.data.jugador === player.id);
    expect(mine.map((item) => item.data.respuesta)).toEqual([ui('yes')]);
    trebello.expectNoErrors();
  });
});
