import { expect, test } from '@playwright/test';
import { cabeEntero, conBanco, motor, ui } from './apoyo.mjs';

const { MotorDosmil: M } = motor('MotorDosmil', 'motor-dosmil');
const { estado, abrir, jugar } = conBanco();
const fichas = (page) => page.locator('.dm-ficha');
const suma = (page) => fichas(page).evaluateAll((nodos) => nodos.reduce((total, nodo) => total + Number(nodo.textContent), 0));

async function abrirCon(page, nivel, tablero, puntos = 0) {
  await abrir(page);
  await jugar(page, 'dosmil', nivel);
  await expect.poll(() => estado.banco.prefs['libre.dosmil']).toBeTruthy();
  const guardada = estado.banco.prefs['libre.dosmil'];
  await page.locator('[data-salir]').click();
  await page.waitForTimeout(1200);
  estado.banco.prefs['libre.dosmil'] = { ...guardada, estado: M.escribir({ tablero, puntos, turno: 9, deshechos: 0, lograda: false }), antes: [] };
  await abrir(page);
  await page.locator('.pt-sigue').click();
  await page.locator('.pt-partida .pt-util').first().waitFor();
}

test('swiping moves every tile and a new one appears', async ({ page }) => {
  await abrir(page, { quieto: false });
  await jugar(page, 'dosmil', 'facil');
  await expect(fichas(page)).toHaveCount(2);
  const antes = await suma(page);
  const caja = await page.locator('.dm-tablero').boundingBox();
  for (const [dx, dy] of [[90, 0], [0, 90], [-90, 0], [0, -90]]) {
    await page.mouse.move(caja.x + caja.width / 2, caja.y + caja.height / 2);
    await page.mouse.down();
    await page.mouse.move(caja.x + caja.width / 2 + dx, caja.y + caja.height / 2 + dy, { steps: 4 });
    await page.mouse.up();
    await page.waitForTimeout(250);
  }
  expect(await suma(page)).toBeGreaterThan(antes);
});

test('reaching the goal counts as solved and the game can go on', async ({ page }) => {
  await abrirCon(page, 'facil', [8, 8, ...Array(14).fill(0)], 3000);
  await page.keyboard.press('ArrowLeft');
  await expect(page.getByRole('heading', { name: ui['dosmil.lograda'].replace('{meta}', '512') })).toBeVisible();
  await page.getByRole('button', { name: ui['dosmil.sumar'] }).click();
  await page.locator('[data-util=acabar]').click();
  await expect(page.getByRole('heading', { name: ui['p.final.bien'] })).toBeVisible();
  await expect(page.locator('.pt-cifras')).toContainText((3512).toLocaleString('es'));
});

test('undo is limited and a blocked board offers one before it ends', async ({ page }) => {
  await abrirCon(page, 'experto', [1, 2, 3, 4, 5, 6, 3, 2, 2]);
  await page.keyboard.press('ArrowLeft');
  for (let vez = 0; vez < 2; vez += 1) {
    const deshacer = page.locator('[data-util=deshacer]');
    await expect(deshacer).toHaveAttribute('data-cuenta', String(2 - vez));
    if (await page.locator('dialog[open]').count()) await page.locator('dialog[open]').getByRole('button', { name: ui['p.deshacer'] }).click();
    else await deshacer.click();
    await page.waitForTimeout(250);
    await page.keyboard.press('ArrowLeft');
    await page.waitForTimeout(250);
  }
  await expect(page.locator('[data-util=deshacer]')).toBeDisabled();
});

for (const tam of [[320, 568], [360, 640], [640, 360], [844, 390]]) {
  test(`board, score and arrows fit at ${tam.join('x')}`, async ({ page }) => {
    await abrir(page, { tam });
    await jugar(page, 'dosmil', 'peques');
    await cabeEntero(page, '.dm-hueco, .dm-ficha, .dm-cifra, .dm-flecha');
  });
}
