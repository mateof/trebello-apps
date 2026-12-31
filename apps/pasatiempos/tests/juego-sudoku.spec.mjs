import { expect, test } from '@playwright/test';
import { cabeEntero, conBanco, motor, ui } from './apoyo.mjs';

const { MotorSudoku: M } = motor('MotorSudoku', 'motor-sudoku');
const { abrir, jugar, guardada } = conBanco();
const celda = (page, i) => page.locator(`[data-celda="${i}"]`);
const cifra = (page, n) => page.locator(`[data-cifra="${n}"]`);

async function tableroDe(page) {
  await expect.poll(() => guardada('sudoku')?.fijo).toBeTruthy();
  const dadas = [...guardada('sudoku').fijo].map((valor) => Number(valor) || 0);
  return { dadas, solucion: M.soluciones(dadas, 1)[0], libres: dadas.flatMap((valor, i) => (valor ? [] : [i])) };
}

test('a whole sudoku is played by tapping and ends as solved', async ({ page }) => {
  await abrir(page);
  await jugar(page, 'sudoku', 'peques');
  const { solucion, libres } = await tableroDe(page);
  for (const i of libres) {
    await celda(page, i).click();
    await cifra(page, solucion[i]).click();
  }
  await expect(page.getByRole('heading', { name: ui['p.final.bien'] })).toBeVisible();
});

test('hints alone take an expert sudoku to the end', async ({ page }) => {
  await abrir(page);
  await jugar(page, 'sudoku', 'experto');
  const { libres } = await tableroDe(page);
  let puestas = 0;
  for (let vuelta = 0; vuelta < 200 && puestas < libres.length; vuelta += 1) {
    await page.locator('[data-util=pista]').click();
    const tecla = page.locator('.sd-llama');
    if (!(await tecla.count())) continue;
    await tecla.click();
    puestas += 1;
  }
  expect(puestas).toBe(libres.length);
  await expect(page.getByRole('heading', { name: ui['p.final.bien'] })).toBeVisible();
});

test('a repeated number is marked, notes are kept apart and undo goes back', async ({ page }) => {
  await abrir(page);
  await jugar(page, 'sudoku', 'facil');
  const { dadas, libres } = await tableroDe(page);
  const libre = libres[0];
  const repetida = M.forma(9).vecinas[libre].map((i) => dadas[i]).find((valor) => valor && dadas.filter((otro) => otro === valor).length < 9);
  await celda(page, libre).click();
  await cifra(page, repetida).click();
  await expect(celda(page, libre)).toHaveClass(/sd-mal/);
  await page.locator('[data-util=deshacer]').click();
  await expect(celda(page, libre)).not.toHaveClass(/sd-mal/);
  await page.locator('[data-util=notas]').click();
  await cifra(page, repetida).click();
  await expect(celda(page, libre).locator('.sd-notas')).toHaveText(String(repetida));
});

test('it is played with the keyboard alone', async ({ page }) => {
  await abrir(page);
  await jugar(page, 'sudoku', 'peques');
  const { solucion, libres } = await tableroDe(page);
  await celda(page, libres[0]).focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press(String(solucion[libres[0]]));
  await expect(celda(page, libres[0])).toHaveText(String(solucion[libres[0]]));
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('.sd-elegida')).toHaveCount(1);
  await expect(celda(page, libres[0])).not.toHaveClass(/sd-elegida/);
});

for (const tam of [[320, 568], [360, 640], [640, 360], [844, 390]]) {
  test(`the board and the keys fit at ${tam.join('x')}`, async ({ page }) => {
    await abrir(page, { tam });
    await jugar(page, 'sudoku', 'normal');
    await cabeEntero(page, '.sd-celda, .sd-tecla');
    const teclas = await page.locator('.sd-tecla').evaluateAll((nodos) => Math.min(...nodos.map((nodo) => Math.min(nodo.offsetWidth, nodo.offsetHeight))));
    expect(teclas).toBeGreaterThanOrEqual(44);
  });
}
