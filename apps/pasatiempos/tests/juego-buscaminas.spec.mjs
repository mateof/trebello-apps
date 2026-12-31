import { expect, test } from '@playwright/test';
import { cabeEntero, conBanco, ui } from './apoyo.mjs';

const { abrir, jugar, guardada } = conBanco();
const celda = (page, i) => page.locator(`[data-celda="${i}"]`);
const TAPADA = /bm-tapada/;

async function minasDe(page) {
  await expect.poll(() => guardada('buscaminas')?.fijo).toBeTruthy();
  return guardada('buscaminas').fijo.split('|')[1].split(',').map(Number);
}

test('a whole field is cleared by tapping and the first tap is safe', async ({ page }) => {
  await abrir(page);
  await jugar(page, 'buscaminas', 'normal');
  await celda(page, 0).click();
  await expect(celda(page, 0)).toHaveClass(/bm-abierta/);
  const minas = await minasDe(page);
  for (let i = 0; i < 88; i += 1) if (!minas.includes(i) && TAPADA.test(await celda(page, i).getAttribute('class'))) await celda(page, i).click();
  await expect(page.getByRole('heading', { name: ui['p.final.bien'] })).toBeVisible();
});

test('stepping on a mine ends the game', async ({ page }) => {
  await abrir(page);
  await jugar(page, 'buscaminas', 'facil');
  await celda(page, 30).click();
  const [mina] = await minasDe(page);
  await celda(page, mina).click();
  await expect(page.getByRole('heading', { name: ui['buscaminas.pum'] })).toBeVisible();
});

test('holding a cell flags it, a flagged cell does not open and a satisfied number opens the rest', async ({ page }) => {
  await abrir(page);
  await jugar(page, 'buscaminas', 'facil');
  await celda(page, 30).click();
  const minas = await minasDe(page);
  const [mina] = minas;
  await celda(page, mina).click({ delay: 500 });
  await expect(celda(page, mina)).toHaveAttribute('data-cuerpo', 'bandera');
  await celda(page, mina).click();
  await expect(celda(page, mina)).toHaveClass(TAPADA);
  await expect(page.locator('[data-util=bandera]')).toHaveAttribute('data-cuenta', String(minas.length - 1));
  await page.locator('[data-util=bandera]').click();
  for (const otra of minas.slice(1)) await celda(page, otra).click();
  await page.locator('[data-util=cavar]').click();
  const numeros = page.locator('.bm-abierta:not([data-n=""])');
  for (let vuelta = 0; vuelta < 6; vuelta += 1) for (let i = (await numeros.count()) - 1; i >= 0 && !(await page.locator('dialog[open]').count()); i -= 1) await numeros.nth(i).click({ timeout: 800 }).catch(() => {});
  await expect(page.getByRole('heading', { name: ui['p.final.bien'] })).toBeVisible();
});

test('the daily field starts already open and the keyboard is enough', async ({ page }) => {
  await abrir(page);
  await page.locator('[data-juego=buscaminas]').click();
  await page.getByRole('button', { name: ui['p.ficha.reto'], exact: true }).click();
  await expect(page.locator('.bm-abierta').first()).toBeVisible();
  const tapada = page.locator('.bm-tapada').first();
  const lugar = await tapada.getAttribute('data-celda');
  await tapada.focus();
  await page.keyboard.press('f');
  await expect(celda(page, lugar)).toHaveAttribute('data-cuerpo', 'bandera');
});

for (const tam of [[320, 568], [360, 640], [640, 360], [844, 390]]) {
  test(`the largest field fits at ${tam.join('x')}`, async ({ page }) => {
    await abrir(page, { tam });
    await jugar(page, 'buscaminas', 'dificil');
    await cabeEntero(page, '.bm-celda');
  });
}
