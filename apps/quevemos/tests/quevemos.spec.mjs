import { expect, test } from '../../../tests/harness/fixtures.mjs';

const ID = 'quevemos';

async function seeded(trebello) {
  const slug = await trebello.install(ID);
  await trebello.seed(ID, slug);
  const titles = await trebello.records(slug, 'titulos');
  return { slug, titles, byName: (name) => titles.find((record) => record.data.titulo === name) };
}

test.describe(ID, () => {
  test('tapping I fancy it in Tonight adds one vote and moves the title above the ones with fewer votes', async ({ trebello, page }) => {
    const { slug, titles } = await seeded(trebello);
    const { t } = trebello.texts(ID);
    const last = [...titles].filter((record) => !record.data.visto && record.data.votos > 0).sort((a, b) => a.data.votos - b.data.votos)[0];
    const second = [...titles].filter((record) => !record.data.visto).sort((a, b) => b.data.votos - a.data.votos)[1];
    for (let n = last.data.votos; n <= second.data.votos; n++) await trebello.action(slug, 'apetece', last.id);
    await trebello.open(slug, 'estanoche');
    const item = page.getByRole('listitem').filter({ hasText: last.data.titulo });
    await trebello.tap(item.getByRole('button', { name: t('actions.want'), exact: true }));
    await expect.poll(async () => (await trebello.get(slug, 'titulos', last.id)).data.votos).toBe(second.data.votos + 2);
    await page.reload();
    await expect(page.getByRole('list', { name: t('views.tonight') }).getByRole('listitem').first()).toContainText(last.data.titulo);
    trebello.expectNoErrors();
  });

  test('marking a title as seen in New takes it out of New and Tonight and lists it in Seen', async ({ trebello, page }) => {
    const { slug, titles } = await seeded(trebello);
    const { t } = trebello.texts(ID);
    const target = titles.find((record) => !record.data.visto && record.data.votos > 0);
    await trebello.open(slug, 'novedades');
    await trebello.tap(page.getByRole('listitem').filter({ hasText: target.data.titulo }).getByRole('button', { name: t('actions.seen'), exact: true }));
    await expect.poll(async () => (await trebello.get(slug, 'titulos', target.id)).data.visto).toBe(true);
    await page.reload();
    await expect(page.getByRole('list', { name: t('views.new') }).getByText(target.data.titulo, { exact: true })).toHaveCount(0);
    await trebello.open(slug, 'estanoche');
    await expect(page.getByRole('list', { name: t('views.tonight') }).getByText(target.data.titulo, { exact: true })).toHaveCount(0);
    await trebello.open(slug, 'vistas');
    await expect(page.getByRole('list', { name: t('views.seen') }).getByText(target.data.titulo, { exact: true })).toBeVisible();
  });

  test('a new title without votes shows in New but not in Tonight', async ({ trebello, page }) => {
    const slug = await trebello.install(ID);
    const { t } = trebello.texts(ID);
    await trebello.create(slug, 'titulos', { titulo: 'Película de ejemplo sin votos', tipo: t('v.movie'), anadido: Date.now() });
    await trebello.open(slug, 'novedades');
    await expect(page.getByText('Película de ejemplo sin votos', { exact: true })).toBeVisible();
    await trebello.open(slug, 'estanoche');
    await expect(page.getByText('Película de ejemplo sin votos', { exact: true })).toHaveCount(0);
  });

  test('I fancy it and Seen are refused on a title that was already seen', async ({ trebello }) => {
    const { slug, titles } = await seeded(trebello);
    const seen = titles.find((record) => record.data.visto) ?? (await trebello.action(slug, 'vista', titles[0].id)).record;
    for (const action of ['apetece', 'vista']) {
      const error = await trebello.action(slug, action, seen.id).catch((caught) => caught);
      expect(error.status).toBe(409);
    }
    expect((await trebello.get(slug, 'titulos', seen.id)).data.votos).toBe(seen.data.votos);
  });
});
