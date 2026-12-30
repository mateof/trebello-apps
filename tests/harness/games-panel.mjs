import { readJson } from '../../tools/source.mjs';
import { expect, test } from './fixtures.mjs';
import { blockedButtons, lobbyClashes } from './games-geometry.mjs';

const winsOf = (records) => {
  const people = new Map();
  for (const { data } of records) {
    const person = people.get(data.persona) ?? { name: data.nombre, wins: 0, games: 0 };
    person.games += 1;
    person.wins += data.ganada ? 1 : 0;
    people.set(data.persona, person);
  }
  return [...people.values()].sort((a, b) => b.wins - a.wins || a.games - b.games);
};

export function gamesPanel(id, { filtered, played, crowded }) {
  test.describe(id, () => {
    test('the ranking puts first whoever won most, of every game and of one', async ({ trebello }) => {
      const slug = await trebello.install(id);
      await trebello.seed(id, slug);
      const records = await trebello.records(slug, 'resultados');
      const { frame } = await trebello.open(slug, 'jugar');
      await trebello.tap(frame.getByRole('tab').last());
      const podium = frame.locator('.mz-podio li');
      await expect(podium.first()).toContainText(winsOf(records)[0].name);
      const ofGame = winsOf(records.filter(({ data }) => data.juego === filtered));
      await trebello.tap(frame.locator('.mz-filtro', { hasText: trebello.texts(id).t(`g.${filtered}`) }));
      await expect(podium).toHaveCount(Math.min(3, ofGame.length));
      await expect(podium.first()).toContainText(ofGame[0].name);
      trebello.expectNoErrors();
    });

    test('the results show each person of the last game with its name and not its id', async ({ trebello, page }) => {
      const slug = await trebello.install(id);
      await trebello.seed(id, slug);
      const records = await trebello.records(slug, 'resultados');
      const [last] = records.sort((a, b) => b.data.fecha - a.data.fecha);
      await trebello.open(slug, 'resultados');
      const main = page.getByRole('main');
      for (const { data } of records.filter((record) => record.data.sala === last.data.sala)) await expect(main.getByText(data.nombre, { exact: true }).first()).toBeVisible();
      await expect(main.getByText(trebello.texts(id).t(`g.${last.data.juego}`), { exact: true }).filter({ visible: true }).first()).toBeVisible();
      await expect(main.getByText(/participant:/)).toHaveCount(0);
    });

    test('a new table seats the person who opens it and waits for the others', async ({ trebello }) => {
      const shared = readJson(`shared/juegos/i18n/${trebello.locale}.json`);
      const slug = await trebello.install(id);
      const { frame } = await trebello.open(slug, 'jugar');
      await trebello.tap(frame.locator(`[data-juego=${played}]`).first());
      await trebello.tap(frame.getByRole('button', { name: shared['m.rapida'], exact: true }));
      await expect(frame.locator('.mz-barra')).toContainText(trebello.texts(id).t(`g.${played}`));
      await expect(frame.getByText(shared['m.tu'], { exact: true }).first()).toBeVisible();
      expect(await trebello.records(slug, 'resultados')).toEqual([]);
      trebello.expectNoErrors();
    });

    for (const [width, height] of [[360, 640], [640, 360]]) {
      for (const [game, seats] of crowded) test(`the lobby of ${game} for ${seats} and its guide fit in the panel and in full screen at ${width}x${height}`, async ({ trebello, page }) => {
        await page.setViewportSize({ width, height });
        const shared = readJson(`shared/juegos/i18n/${trebello.locale}.json`);
        const slug = await trebello.install(id);
        const { frame } = await trebello.open(slug, 'jugar');
        await trebello.tap(frame.locator(`[data-juego=${game}]`).first());
        await trebello.tap(frame.getByRole('button', { name: shared['m.crear'], exact: true }));
        if (await frame.locator('[name=mz-asientos]').count()) await frame.locator(`[name=mz-asientos][value="${seats}"]`).check({ force: true });
        await trebello.tap(frame.locator('.mz-hoja').getByRole('button', { name: shared['m.crear.ya'], exact: true }));
        const lobby = frame.locator('.mz-espera');
        await expect(lobby.locator('.mz-silla')).toHaveCount(seats);
        const close = page.getByTestId('overlay-close');
        for (const full of [true, false]) {
          if (full) await expect(close).toBeVisible();
          else await close.getByRole('button').click();
          await expect(frame.locator('.mz-plena')).toHaveCount(full ? 1 : 0);
          await page.waitForTimeout(900);
          expect(await lobbyClashes(lobby), `${game}, ${full ? 'full screen' : 'panel'}`).toEqual([]);
          expect(await blockedButtons(lobby), `${game}, ${full ? 'full screen' : 'panel'}`).toEqual([]);
          await trebello.tap(frame.locator('.mz-ayuda button').first());
          const sheet = frame.locator('.mz-guia');
          await page.waitForTimeout(500);
          const { width: across, height: down } = await sheet.locator('.gu-cuadro').first().boundingBox();
          expect(across / down).toBeCloseTo(1.6, 1);
          await sheet.getByRole('tab').last().click();
          await page.waitForTimeout(400);
          await sheet.locator('.mz-hoja-cab > button').click({ timeout: 5000 });
          await expect(sheet).toHaveCount(0);
        }
        trebello.expectNoErrors();
      });
    }
  });
}
