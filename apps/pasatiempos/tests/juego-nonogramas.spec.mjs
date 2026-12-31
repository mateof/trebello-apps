import { expect, test } from '@playwright/test';
import { cabeEntero, conBanco, ui } from './apoyo.mjs';

const { abrir, jugar } = conBanco();
const celda = (page, i) => page.locator(`[data-celda="${i}"]`);
const valor = (page, i) => celda(page, i).getAttribute('data-v');
const centro = async (page, i) => {
  const caja = await celda(page, i).boundingBox();
  return [caja.x + caja.width / 2, caja.y + caja.height / 2];
};

async function arrastrar(page, desde, hasta, boton = 'left') {
  await page.mouse.move(...(await centro(page, desde)));
  await page.mouse.down({ button: boton });
  await page.mouse.move(...(await centro(page, hasta)), { steps: 6 });
  await page.mouse.up({ button: boton });
}

test('dragging paints a straight line, crossing out has its own mode and undo reverts the whole stroke', async ({ page }) => {
  await abrir(page);
  await jugar(page, 'nonogramas', 'dificil');
  await arrastrar(page, 30, 34);
  for (const i of [30, 31, 32, 33, 34]) expect(await valor(page, i)).toBe('1');
  await page.locator('[data-modo="2"]').click();
  await arrastrar(page, 45, 47);
  expect(await valor(page, 46)).toBe('2');
  await page.locator('[data-util=deshacer]').click();
  expect(await valor(page, 46)).toBe('0');
  expect(await valor(page, 32)).toBe('1');
  await page.locator('[data-util=deshacer]').click();
  expect(await valor(page, 32)).toBe('0');
  await arrastrar(page, 60, 62, 'right');
  expect(await valor(page, 61)).toBe('2');
});

test('hints finish a drawing, which goes into the album in colour', async ({ page }) => {
  await abrir(page);
  await jugar(page, 'nonogramas', 'facil');
  const final = page.getByText(ui['nonogramas.nuevo']);
  for (let i = 0; i < 80 && !(await page.locator('.ng-fin').count()); i += 1) await page.locator('[data-util=pista]').click();
  await expect(final).toBeVisible();
  const nombre = await page.locator('dialog h2').textContent();
  await page.getByRole('button', { name: ui['p.final.otra'], exact: true }).click();
  await page.locator('[data-util=album]').click();
  await expect(page.locator('.ng-album svg')).toHaveCount(1);
  await expect(page.locator('.ng-album')).toContainText([/./, nombre, /./]);
});

test('the grid is played with the keyboard and with the precision buttons', async ({ page }) => {
  await abrir(page);
  await jugar(page, 'nonogramas', 'experto');
  await celda(page, 0).focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  expect(await valor(page, 1)).toBe('1');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('x');
  expect(await valor(page, 16)).toBe('2');
  await page.locator('[data-paso=derecha]').click();
  await page.locator('.ng-marcar').click();
  expect(await valor(page, 17)).toBe('1');
});

test('a half painted grid is still there after closing the app', async ({ page }) => {
  await abrir(page);
  await jugar(page, 'nonogramas', 'normal');
  await celda(page, 12).click();
  await page.waitForTimeout(1100);
  await abrir(page);
  await page.locator('.pt-sigue').click();
  await expect(celda(page, 12)).toHaveAttribute('data-v', '1');
});

for (const tam of [[320, 568], [360, 640], [640, 360], [844, 390]]) {
  test(`grid, numbers and buttons fit at ${tam.join('x')}`, async ({ page }) => {
    await abrir(page, { tam });
    await jugar(page, 'nonogramas', 'experto');
    await cabeEntero(page, '.ng-celda, .ng-pista b, .ng-modo, .ng-paso');
  });
}
