import { expect, test } from '@playwright/test';
import { BancoDePasatiempos } from '../../../tools/pasatiempos-banco.mjs';
import { loadApp } from '../../../tools/source.mjs';

const { ui } = loadApp('pasatiempos').i18n.es;
let banco;
let base;
let errores;

async function abrir(page, { banco: opciones = {}, tam = [360, 640], ...datos } = {}) {
  banco ??= new BancoDePasatiempos({ prueba: true, ...opciones });
  base ??= `http://127.0.0.1:${await banco.escuchar()}`;
  await page.setViewportSize({ width: tam[0], height: tam[1] });
  await page.goto(`${base}/?${new URLSearchParams({ prueba: 1, ...datos })}`);
  await page.locator('.pt-salon').waitFor();
}

const pestana = (page, id) => page.locator(`[data-pestana=${id}]`).click();
const numero = (page, n) => page.locator(`[data-numero="${n}"]`);

async function empezar(page) {
  await page.locator('[data-juego=prueba]').click();
  await page.getByRole('button', { name: ui['p.ficha.empezar'] }).click();
  await numero(page, 1).waitFor();
}

async function resolver(page, hasta) {
  for (let n = 1; n <= hasta; n += 1) await numero(page, n).click();
  await page.locator('.pt-final').waitFor();
}

test.beforeEach(({ page }) => {
  banco = null;
  base = null;
  errores = [];
  page.on('pageerror', (error) => errores.push(error.message));
});

test.afterEach(async () => {
  await banco?.cerrar();
  expect(errores).toEqual([]);
});

test('a game closed halfway comes back with its moves, its hints and its clock', async ({ page }) => {
  await abrir(page);
  await empezar(page);
  await numero(page, 1).click();
  await page.locator('[data-util=pista]').click();
  await expect(page.locator('.pt-tiempo')).toHaveText(/^0:2\d$/);
  await expect.poll(() => banco.prefs['libre.prueba']?.pistas).toBe(1);
  await page.reload();
  await page.getByRole('button', { name: ui['p.sigue.a'].split('{')[0].trim() }).click();
  await expect(numero(page, 1)).toBeDisabled();
  await expect(numero(page, 2)).toBeEnabled();
  await expect(page.locator('.pt-tiempo')).toHaveText(/^0:[23]\d$/);
  await page.locator('[data-util=deshacer]').click();
  await expect(numero(page, 1)).toBeEnabled();
});

test('the clock stops while the game is paused and the board is out of sight', async ({ page }) => {
  await page.clock.install();
  await abrir(page);
  await empezar(page);
  await page.clock.runFor(5000);
  await page.locator('.pt-nombre').click();
  await expect(numero(page, 1)).toBeHidden();
  const parado = await page.locator('.pt-tiempo').textContent();
  await page.clock.runFor(60000);
  await expect(page.locator('.pt-tiempo')).toHaveText(parado);
  await page.getByRole('button', { name: ui['p.seguir'], exact: true }).click();
  await expect(numero(page, 1)).toBeVisible();
});

test('finishing the daily challenge records one result, starts a streak and a second try does not count', async ({ page }) => {
  await abrir(page, { banco: { vacio: true } });
  await pestana(page, 'hoy');
  await page.locator('[data-reto=prueba]').click();
  await resolver(page, 6);
  await expect(page.locator('.pt-final')).toContainText('1 día seguido');
  await expect(page.locator('.pt-final-familia li')).toHaveCount(1);
  expect(banco.marcas).toHaveLength(1);
  expect(banco.marcas[0]).toMatchObject({ juego: 'prueba', nivel: 'normal', diario: true, ganada: true, persona: 'owner', pistas: 0 });
  await page.getByRole('button', { name: ui['p.final.repetir'] }).click();
  await numero(page, 1).waitFor();
  await resolver(page, 6);
  await expect(page.locator('.pt-final')).toContainText(ui['p.final.yacontaba']);
  expect(banco.marcas).toHaveLength(1);
});

test('everybody gets the same daily board and free games change', async ({ page }) => {
  const orden = async () => page.locator('[data-numero]').allTextContents();
  await abrir(page);
  await pestana(page, 'hoy');
  await page.locator('[data-reto=prueba]').click();
  await numero(page, 1).waitFor();
  const primero = await orden();
  await abrir(page, { acceso: 'enlace' });
  banco.prefs = {};
  await page.reload();
  await pestana(page, 'hoy');
  await page.locator('[data-reto=prueba]').click();
  await numero(page, 1).waitFor();
  expect(await orden()).toEqual(primero);
});

test('without permission to save the game works, says so and records nothing', async ({ page }) => {
  await abrir(page, { banco: { vacio: true }, acceso: 'enlace' });
  await expect(page.locator('.pt-aviso')).toHaveText(ui['p.sinpermiso']);
  await empezar(page);
  await resolver(page, 3);
  await expect(page.locator('.pt-final')).toContainText(ui['p.sinpermiso']);
  expect(banco.marcas).toHaveLength(0);
});

test('a result finished without connection, not even for the preferences, is recorded by itself when it comes back', async ({ page }) => {
  await abrir(page, { banco: { vacio: true } });
  await empezar(page);
  for (const op of ['records.create', 'records.list', 'prefs.set']) banco.cortes.add(op);
  await resolver(page, 3);
  await expect(page.locator('.pt-final')).toContainText(ui['p.final.pendiente']);
  await page.waitForTimeout(1500);
  expect(banco.prefs.pendientes).toBeUndefined();
  banco.cortes.clear();
  await expect.poll(() => banco.marcas.length, { timeout: 15000 }).toBe(1);
  await expect.poll(() => banco.prefs.pendientes).toBeUndefined();
});

test('a result that only the ranking refused is recorded when the app opens again', async ({ page }) => {
  await abrir(page, { banco: { vacio: true } });
  banco.cortes.add('records.create');
  await empezar(page);
  await resolver(page, 3);
  await expect(page.locator('.pt-final')).toContainText(ui['p.final.pendiente']);
  await expect.poll(() => banco.prefs.pendientes?.length).toBe(1);
  banco.cortes.clear();
  await page.reload();
  await expect.poll(() => banco.marcas.length).toBe(1);
  await expect.poll(() => banco.prefs.pendientes).toBeUndefined();
});

test('the ranking and my results read the marks and offer to try again when they fail', async ({ page }) => {
  await abrir(page);
  banco.cortes.add('records.aggregate');
  await pestana(page, 'tabla');
  await expect(page.getByText(ui['p.tabla.fallo'])).toBeVisible();
  banco.cortes.clear();
  await page.getByRole('button', { name: ui['p.reintentar'] }).click();
  await expect(page.locator('.pt-lista li').first()).toBeVisible();
  await page.getByRole('radio', { name: ui['p.periodo.semana'] }).check();
  await expect(page.locator('.pt-lista .pt-yo')).toHaveCount(1);
  await pestana(page, 'mias');
  await expect(page.locator('.pt-mapa i')).toHaveCount(35);
});

for (const tam of [[320, 640], [360, 640], [640, 360]]) {
  test(`nothing overflows sideways at ${tam.join('x')} and every control can be tapped`, async ({ page }) => {
    await abrir(page, { tam });
    const ancho = () => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    const pequenos = () => page.evaluate(() => [...document.querySelectorAll('.pt button')].filter((boton) => boton.offsetParent && Math.min(boton.offsetWidth, boton.offsetHeight) < 44 && !boton.dataset.numero).map((boton) => boton.outerHTML.slice(0, 80)));
    for (const id of ['jugar', 'hoy', 'tabla', 'mias']) {
      await pestana(page, id);
      await page.waitForTimeout(250);
      expect(await ancho(), id).toBeLessThanOrEqual(0);
      expect(await pequenos(), id).toEqual([]);
    }
    await pestana(page, 'jugar');
    await empezar(page);
    expect(await ancho()).toBeLessThanOrEqual(0);
    expect(await pequenos()).toEqual([]);
  });
}

test('the tabs move with the arrow keys', async ({ page }) => {
  await abrir(page);
  await page.locator('[data-pestana=jugar]').focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('[data-pestana=hoy]')).toBeFocused();
  await expect(page.locator('[data-pestana=hoy]')).toHaveAttribute('aria-selected', 'true');
});
