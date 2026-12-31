import { runInContext } from 'node:vm';
import { expect, test } from '@playwright/test';
import { loadModules } from '../../../tests/harness/modules.mjs';
import { cabeEntero, conBanco, ui } from './apoyo.mjs';

const contexto = loadModules('pasatiempos', ['code/azar.js', 'code/dibujos-parejas.js', 'code/motor-parejas.js']);
const M = runInContext('MotorParejas', contexto);
const { LISTA } = runInContext('DibujosParejas', contexto);
const { abrir, jugar, guardada } = conBanco();
const carta = (page, i) => page.locator(`[data-carta="${i}"]`);

async function repartoDe(page, nivel) {
  await expect.poll(() => guardada('parejas')?.semilla).toBeTruthy();
  return M.repartir(guardada('parejas').semilla, nivel, LISTA.length);
}

test('a perfect game is played to the end and scores its points', async ({ page }) => {
  await abrir(page);
  await jugar(page, 'parejas', 'normal');
  const reparto = await repartoDe(page, 'normal');
  for (const cual of new Set(reparto)) {
    await carta(page, reparto.indexOf(cual)).click();
    await carta(page, reparto.lastIndexOf(cual)).click();
  }
  await expect(page.getByText(ui['parejas.perfecta'])).toBeVisible();
});

test('two different cards turn back over and count as a turn', async ({ page }) => {
  await abrir(page);
  await jugar(page, 'parejas', 'facil');
  const reparto = await repartoDe(page, 'facil');
  const otra = reparto.findIndex((cual) => cual !== reparto[0]);
  await carta(page, 0).focus();
  await page.keyboard.press('Enter');
  await expect(carta(page, 0)).toHaveClass(/pj-vuelta/);
  await expect(carta(page, 0)).toHaveAccessibleName(new RegExp(ui[`parejas.d.${LISTA[reparto[0]].id}`]));
  await carta(page, otra).click();
  await expect(page.locator('.pj-vuelta')).toHaveCount(0);
  await expect(page.locator('.pj-cifra b').nth(1)).toHaveText('1');
});

test('the level for little ones shows every card at the start', async ({ page }) => {
  await abrir(page);
  await jugar(page, 'parejas', 'peques');
  await expect(page.locator('.pj-vuelta')).toHaveCount(12);
  await expect(page.locator('.pj-vuelta')).toHaveCount(0);
});

for (const tam of [[320, 568], [360, 640], [640, 360], [844, 390]]) {
  test(`every card fits and is big enough to tap at ${tam.join('x')}`, async ({ page }) => {
    await abrir(page, { tam });
    await jugar(page, 'parejas', 'experto');
    await cabeEntero(page, '.pj-carta, .pj-cifra');
    expect(await carta(page, 0).evaluate((nodo) => nodo.offsetWidth)).toBeGreaterThanOrEqual(44);
  });
}
