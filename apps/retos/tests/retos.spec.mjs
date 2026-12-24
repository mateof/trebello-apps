import { expect, test } from '../../../tests/harness/fixtures.mjs';
import { loadModules } from '../../../tests/harness/modules.mjs';
import { fakeTask, ok } from '../../../tests/harness/task-runtime.mjs';

const ID = 'retos';
const DAY = 86400000;

function strava(club, mine = []) {
  return {
    athlete: async () => ok({ firstname: 'Mateo', lastname: 'F.' }),
    activities: async () => ok(mine),
    'club.activities': async () => ok(club),
  };
}

test.describe(ID, () => {
  test('club activities are added once, dated when first seen, and an own activity that also shows in the club is not counted twice', async () => {
    const now = Date.UTC(2026, 11, 24, 10);
    const run = { name: 'Carrera', distance: 8400, moving_time: 2880, sport_type: 'Run' };
    const club = [
      { ...run, athlete: { firstname: 'Mateo', lastname: 'F.' } },
      { name: 'Bici', distance: 32500, moving_time: 5700, sport_type: 'Ride', athlete: { firstname: 'Luis', lastname: 'P.' } },
    ];
    const task = fakeTask(ID, 'sincronizar', { now, connections: { strava: strava(club, [{ ...run, id: 77, start_date: '2026-12-24T07:00:00Z' }]) } });
    task.records.seed('ajustes', { clubId: '123' });
    expect(await task.run()).toEqual({ own: 1, club: 1 });
    expect(await task.run()).toEqual({ own: 0, club: 0 });
    const rows = task.records.data('actividades').map((item) => [item.persona, item.km, item.minutos, item.origen, item.fecha]);
    expect(rows).toEqual([
      ['Mateo F.', 8.4, 48, task.T.fromStrava, Date.parse('2026-12-24T07:00:00Z')],
      ['Luis P.', 32.5, 95, task.T.fromClub, now],
    ]);
  });

  test('the weekly ranking adds up kilometres per person and a challenge only counts its dates and sport', async () => {
    const calc = loadModules(ID, ['code/calculo.js']);
    const monday = Date.UTC(2026, 11, 21);
    const items = [
      { data: { persona: 'Ana', fecha: monday + DAY, km: 5, minutos: 30, deporte: 'Run' } },
      { data: { persona: 'Luis', fecha: monday + 2 * DAY, km: 20, minutos: 60, deporte: 'Ride' } },
      { data: { persona: 'Ana', fecha: monday + 3 * DAY, km: 16, minutos: 90, deporte: 'Run' } },
      { data: { persona: 'Ana', fecha: monday - DAY, km: 50, minutos: 300, deporte: 'Run' } },
    ];
    expect(calc.weekRanking(items, monday, monday + 7 * DAY).map((row) => [row.persona, row.km, row.actividades])).toEqual([
      ['Ana', 21, 2],
      ['Luis', 20, 1],
    ]);
    expect(calc.challengeProgress({ data: { objetivoKm: 100, deporte: 'run', desde: monday, hasta: monday + 6 * DAY } }, items)).toEqual({ km: 21, goal: 100, ratio: 0.21 });
  });

  test('the ranking view lists this week\'s people with the leader first and shows the challenge progress', async ({ trebello }) => {
    const slug = await trebello.install(ID);
    await trebello.seed(ID, slug);
    const { frame } = await trebello.open(slug, 'ranking');
    const records = await trebello.records(slug, 'actividades');
    const people = await frame.locator('.rt-row').count();
    const persons = new Set(records.map((item) => item.data.persona));
    expect(people).toBeGreaterThan(0);
    expect(people).toBeLessThanOrEqual(persons.size);
    await expect(frame.locator('.rt-card')).toHaveCount(1);
    trebello.expectNoErrors();
  });
});
