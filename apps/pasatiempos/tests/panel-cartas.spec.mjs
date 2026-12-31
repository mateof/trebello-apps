import { expect, test } from '../../../tests/harness/fixtures.mjs';
import { motor } from './apoyo.mjs';

const APP = 'pasatiempos';
const { MotorPalabraDia } = motor('MotorPalabraDia', 'palabras-es', 'motor-palabradia');
const hoy = () => new Date().toLocaleDateString('sv');

test('the word of the day leaves its result in the panel, measured in tries', async ({ page, trebello }) => {
  test.skip(trebello.locale !== 'es', 'the word is another one in each language');
  const { ui } = trebello.texts(APP);
  const slug = await trebello.install(APP);
  const { frame } = await trebello.open(slug, 'jugar', { custom: true });
  await trebello.tap(frame.locator('[data-juego=palabradia]'));
  await frame.getByRole('button', { name: ui('p.ficha.reto'), exact: true }).click();
  const buena = MotorPalabraDia.normalizar(MotorPalabraDia.deHoy(hoy(), 5));
  for (const [fila, palabra] of [buena === 'canal' ? 'radio' : 'canal', buena].entries()) {
    await expect(frame.locator('.pl-fila').nth(fila)).toHaveClass(/pl-actual/);
    for (const letra of palabra) await frame.locator(`[data-tecla="${letra}"]`).click();
    await frame.locator('[data-tecla=enviar]').click();
  }
  await expect(frame.locator('.pl-final [data-compartir]')).toBeVisible();
  await expect.poll(async () => (await trebello.records(slug, 'marcas')).length).toBe(1);
  const [{ data }] = await trebello.records(slug, 'marcas');
  expect(data).toMatchObject({ juego: 'palabradia', diario: true, ganada: true, puntos: 2, dia: hoy() });
  await page.waitForTimeout(300);
  trebello.expectNoErrors();
});

test('a klondike left halfway comes back with the same cards and its moves', async ({ page, trebello }) => {
  const { ui } = trebello.texts(APP);
  const slug = await trebello.install(APP);
  const { frame } = await trebello.open(slug, 'jugar', { custom: true });
  await trebello.tap(frame.locator('[data-juego=klondike]'));
  await frame.getByRole('button', { name: ui('p.ficha.empezar') }).click();
  await frame.locator('.sl-carta').first().waitFor();
  const vistas = () => frame.locator('.sl-carta:not(.sl-tapada)').evaluateAll((cartas) => cartas.map((carta) => carta.dataset.carta).sort().join());
  await expect(frame.locator('[data-util=pista]')).toBeEnabled();
  const mazo = ui('sl.mz.cuantas').split('{')[0].trim();
  await frame.locator(`.sl-mesa [aria-label^="${mazo}"]`).first().click({ force: true });
  await expect(frame.locator('[data-util=deshacer]')).toBeEnabled();
  const antes = await vistas();
  await page.waitForTimeout(1500);
  await trebello.open(slug, 'jugar', { custom: true });
  await trebello.tap(frame.getByRole('button', { name: ui('p.sigue.a').split('{')[0].trim() }).first());
  await frame.locator('.sl-carta').first().waitFor();
  await expect(frame.locator('[data-util=deshacer]')).toBeEnabled();
  await expect.poll(vistas).toBe(antes);
  trebello.expectNoErrors();
});

test('opening the app with all its games stays under the call limit of the panel and can save', async ({ page, trebello }) => {
  const slug = await trebello.install(APP);
  for (let vez = 0; vez < 3; vez += 1) {
    const { frame } = await trebello.open(slug, 'jugar', { custom: true });
    await expect(frame.locator('[data-juego]').first()).toBeVisible();
    await page.waitForTimeout(2500);
    await expect(frame.locator('.pt-aviso')).toHaveCount(0);
  }
  trebello.expectNoErrors();
});
