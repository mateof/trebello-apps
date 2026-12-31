import { expect, test } from '../../../tests/harness/fixtures.mjs';

const APP = 'pasatiempos';

async function preparar({ page, trebello }) {
  const { ui } = trebello.texts(APP);
  const slug = await trebello.install(APP);
  const { frame } = await trebello.open(slug, 'jugar', { custom: true });
  await trebello.tap(frame.locator('[data-juego=klondike]'));
  await frame.getByRole('button', { name: ui('p.ficha.empezar') }).click();
  await expect(frame.locator('[data-util=pista]')).toBeEnabled();
  const mazo = ui('sl.mz.cuantas').split('{')[0].trim();
  const guardada = async () => {
    const respuesta = await page.context().request.get(`${trebello.base}/api/a/${slug}/prefs/me`);
    return (await respuesta.json()).code.inicio?.['libre.klondike'];
  };
  return {
    slug,
    frame,
    guardada,
    jugadas: async () => ((await guardada())?.estado.j.length ?? 0) / 2,
    async robar(marco) {
      const monton = marco.locator(`.sl-mesa [aria-label^="${mazo}"]`).first();
      const antes = await monton.getAttribute('aria-label');
      await expect(async () => {
        await monton.click({ force: true });
        await expect(monton).not.toHaveAttribute('aria-label', antes, { timeout: 1000 });
      }).toPass();
    },
  };
}

test('the panel left open in one tab does not overwrite the game played in another, and catches up', async ({ page, trebello }) => {
  const { slug, frame, jugadas, robar } = await preparar({ page, trebello });
  await robar(frame);
  await expect.poll(jugadas).toBeGreaterThan(0);
  const otra = await page.context().newPage();
  await otra.goto(`${trebello.base}/panel/a/${slug}/jugar`);
  const suya = otra.frameLocator('iframe[title]').first();
  await trebello.tap(suya.locator('.pt-sigue').first());
  await expect(suya.locator('[data-util=deshacer]')).toBeEnabled();
  for (let vez = 0; vez < 3; vez += 1) {
    const antes = await jugadas();
    await robar(suya);
    await expect.poll(jugadas).toBeGreaterThan(antes);
  }
  await otra.waitForTimeout(1500);
  const lasDeAlli = await jugadas();
  await page.bringToFront();
  await frame.locator('[data-salir]').click();
  await page.waitForTimeout(2000);
  expect(await jugadas()).toBe(lasDeAlli);
  await trebello.tap(frame.locator('.pt-sigue').first());
  await expect(frame.locator('[data-util=deshacer]')).toBeEnabled();
  await robar(frame);
  await expect.poll(jugadas).toBeGreaterThan(lasDeAlli);
  await otra.close();
});

test('the moves made without connection reach the panel when it comes back', async ({ page, context, trebello }) => {
  const { frame, jugadas, robar } = await preparar({ page, trebello });
  await robar(frame);
  await expect.poll(jugadas).toBeGreaterThan(0);
  await page.waitForTimeout(1500);
  const antes = await jugadas();
  await context.setOffline(true);
  for (let vez = 0; vez < 6; vez += 1) {
    await robar(frame);
    await page.waitForTimeout(1000);
  }
  expect(await jugadas()).toBe(antes);
  await context.setOffline(false);
  await expect.poll(jugadas, { timeout: 20000 }).toBeGreaterThanOrEqual(antes + 6);
});
