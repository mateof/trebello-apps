import { DAY } from '../../../tools/trebello.mjs';
import { expect, test } from '../../../tests/harness/fixtures.mjs';

const ID = 'tareascasa';

function fill(template, values) {
  return template.replace(/\{(\w+)\}/g, (_match, key) => String(values[key] ?? ''));
}

async function seeded(trebello) {
  const slug = await trebello.install(ID);
  await trebello.seed(ID, slug);
  const people = (await trebello.records(slug, 'personas')).sort((a, b) => a.data.orden - b.data.orden);
  const chores = await trebello.records(slug, 'tareas');
  return { slug, people, chores, person: (id) => people.find((item) => item.id === id) };
}

test.describe(ID, () => {
  test('ticking a rotating chore in Today logs it in the history, moves it by its interval and hands it to the next person', async ({ trebello }) => {
    const { slug, people, chores } = await seeded(trebello);
    const { ui } = trebello.texts(ID);
    const chore = chores.find((item) => item.data.rota !== false && item.data.cada === 1 && item.data.proxima === trebello.today);
    const owner = people.findIndex((item) => item.id === chore.data.responsable);
    const { frame } = await trebello.open(slug, 'hoy');
    await trebello.tap(frame.getByRole('button', { name: fill(ui('markDone'), { chore: chore.data.titulo }) }));
    await expect.poll(async () => (await trebello.get(slug, 'tareas', chore.id)).data.proxima).toBe(trebello.today + DAY);
    const after = await trebello.get(slug, 'tareas', chore.id);
    expect(after.data.responsable).toBe(people[(owner + 1) % people.length].id);
    const logged = (await trebello.records(slug, 'hechas')).filter((item) => item.data.tarea === chore.id);
    expect(logged).toHaveLength(1);
    expect(logged[0].data).toMatchObject({ titulo: chore.data.titulo, persona: chore.data.responsable, fecha: trebello.today, puntos: chore.data.puntos });
    await expect(frame.getByRole('button', { name: fill(ui('markDone'), { chore: chore.data.titulo }) })).toHaveCount(0);
    trebello.expectNoErrors();
  });

  test('a chore that does not rotate stays with the same person after it is done', async ({ trebello }) => {
    const { slug, chores } = await seeded(trebello);
    const { ui } = trebello.texts(ID);
    const chore = chores.find((item) => item.data.rota === false);
    const { frame } = await trebello.open(slug, 'hoy');
    await trebello.tap(frame.getByRole('button', { name: fill(ui('markDone'), { chore: chore.data.titulo }) }));
    await expect.poll(async () => (await trebello.get(slug, 'tareas', chore.id)).data.proxima).toBe(trebello.today + chore.data.cada * DAY);
    expect((await trebello.get(slug, 'tareas', chore.id)).data.responsable).toBe(chore.data.responsable);
  });

  test('the week board adds up the points each person scored since Monday and late chores say since when', async ({ trebello }) => {
    const { slug, people, chores } = await seeded(trebello);
    const { ui } = trebello.texts(ID);
    const monday = trebello.today - ((new Date(trebello.today).getUTCDay() + 6) % 7) * DAY;
    const done = (await trebello.records(slug, 'hechas')).filter((item) => item.data.fecha >= monday);
    const { frame } = await trebello.open(slug, 'hoy');
    const board = frame.getByRole('region', { name: ui('weekScores') });
    for (const person of people) {
      const points = done.filter((item) => item.data.persona === person.id).reduce((sum, item) => sum + item.data.puntos, 0);
      await expect(board.locator('.ch-score').filter({ hasText: person.data.nombre }).locator('b')).toHaveText(String(points));
    }
    const late = chores.find((item) => item.data.proxima < trebello.today);
    await expect(frame.locator('.ch-card.late').filter({ hasText: late.data.titulo })).toContainText(ui('lateSince').split('{')[0].trim());
  });

  test('pausing a chore hides it from Today and resuming it brings it back due today', async ({ trebello, page }) => {
    const { slug, chores } = await seeded(trebello);
    const { ui } = trebello.texts(ID);
    const chore = chores.find((item) => item.data.proxima > trebello.today);
    await trebello.action(slug, 'pausar', chore.id);
    const { frame } = await trebello.open(slug, 'hoy');
    await expect(frame.getByText(chore.data.titulo, { exact: true })).toHaveCount(0);
    const resumed = await trebello.action(slug, 'reanudar', chore.id);
    expect(resumed.record.data).toMatchObject({ activa: true, proxima: trebello.today });
    await page.reload();
    const again = page.frameLocator('iframe[title]').first();
    await expect(again.getByRole('button', { name: fill(ui('markDone'), { chore: chore.data.titulo }) })).toBeVisible();
    const error = await trebello.action(slug, 'reanudar', chore.id).catch((caught) => caught);
    expect(error.status).toBe(409);
  });
});
