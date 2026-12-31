import { expect, test } from '@playwright/test';
import { Banco, cargar } from '../tools/juegos-banco.mjs';
import { LOCALES, sharedTexts } from '../tools/source.mjs';
import { blockedButtons, lobbyClashes } from './harness/games-geometry.mjs';

const SIZES = [[360, 640], [640, 360]];
const LOBBIES = [['tablero', 'ajedrez', 2], ['baraja', 'mus', 4], ['baraja', 'brisca', 4], ['tablero', 'oca', 6], ['baraja', 'sieteymedia', 8]];
const texts = Object.fromEntries(LOCALES.map((locale) => [locale, sharedTexts('shared:juegos/i18n', locale)]));

let bench;
let base;
let errors;

test.beforeEach(async ({ page }) => {
  errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  bench = new Banco();
  base = `http://127.0.0.1:${await bench.escuchar()}`;
});

test.afterEach(async () => {
  await bench.cerrar();
  expect(errors).toEqual([]);
});

async function open(page, [width, height], params) {
  await page.setViewportSize({ width, height });
  await page.goto(`${base}/?${new URLSearchParams({ solo: 1, panel: 1, tam: `${width}x${height}`, semilla: 3, ritmo: 1e9, ...params })}`);
  const frame = page.frameLocator('iframe').first();
  await frame.locator('.mz-vista').waitFor();
  return frame;
}

const fullScreen = async (page, frame) => {
  await frame.locator('.mz-barra button').last().tap();
  await expect(frame.locator('.mz-plena')).toBeVisible();
  await page.waitForTimeout(700);
};

for (const size of SIZES) {
  for (const [app, juego, asientos] of LOBBIES) {
    test(`the ${asientos} seats of ${juego} leave the code and its buttons free at ${size.join('x')}`, async ({ page }) => {
      for (const llena of ['', '1']) {
        const frame = await open(page, size, { app, juego, asientos, fase: 'espera', mirones: 2, invitado: 1, llena });
        await page.waitForTimeout(1200);
        const lobby = frame.locator('.mz-espera');
        expect(await lobbyClashes(lobby), 'in the panel').toEqual([]);
        expect(await blockedButtons(lobby), 'in the panel').toEqual([]);
        await fullScreen(page, frame);
        expect(await lobbyClashes(lobby), 'in full screen').toEqual([]);
        expect(await blockedButtons(lobby), 'in full screen').toEqual([]);
      }
    });
  }

  test(`the close button of the platform never covers the one of a sheet at ${size.join('x')}`, async ({ page }) => {
    const free = (sheet) => sheet.locator('.mz-hoja-cab > button').evaluate((button) => {
      const { left, right, top, bottom } = button.getBoundingClientRect();
      const close = parent.document.querySelector('.cerrar').getBoundingClientRect();
      return { shown: close.width > 80, clear: right <= close.left || top >= close.bottom || left >= close.right || bottom <= close.top, inside: right <= innerWidth && bottom <= innerHeight };
    });
    const clear = { shown: true, clear: true, inside: true };
    const frame = await open(page, size, { app: 'baraja', juego: 'chinchon', asientos: 4, fase: 'espera' });
    await fullScreen(page, frame);
    await frame.locator('.mz-ayuda button').first().tap();
    const sheet = frame.locator('.mz-hoja[open]');
    await page.waitForTimeout(600);
    expect(await free(sheet)).toEqual(clear);
    await sheet.getByRole('tab').last().tap();
    await page.waitForTimeout(500);
    expect(await free(sheet)).toEqual(clear);
    await sheet.locator('.mz-hoja-cab > button').tap();
    await expect(sheet).toHaveCount(0);
    await frame.locator('.mz-condiciones button').tap();
    await page.waitForTimeout(600);
    expect(await free(sheet)).toEqual(clear);
  });

  for (const app of ['baraja', 'tablero']) {
    test(`every guide of ${app} shows its drawings whole at ${size.join('x')}`, async ({ page }) => {
      test.setTimeout(240000);
      for (const { id: juego, minPlayers: asientos } of cargar(app).definicion.rooms.games) {
        const frame = await open(page, size, { app, juego, asientos, fase: 'espera' });
        await page.waitForTimeout(500);
        for (const full of [false, true]) {
          if (full) await fullScreen(page, frame);
          else await page.locator('.rollo').evaluate((panel) => (panel.scrollTop = panel.querySelector('iframe').offsetTop - 60));
          await page.waitForTimeout(150);
          await frame.locator('.mz-ayuda button').first().tap();
          await page.waitForTimeout(450);
          const cut = await frame.locator('.gu-paso').evaluateAll((steps) => steps.flatMap((step, i) => {
            const scene = step.querySelector('.gu-cuadro');
            const { width, height, top, bottom } = scene.getBoundingClientRect();
            const [across, down] = scene.style.aspectRatio.split('/').map(Number);
            const rail = step.parentElement.getBoundingClientRect();
            const words = step.querySelector('.gu-letra').lastElementChild;
            step.scrollTop = step.scrollHeight;
            const read = words.getBoundingClientRect().bottom <= rail.bottom + 1;
            step.scrollTop = 0;
            const whole = Math.abs(width / height - across / down) < 0.02 && top >= rail.top - 1 && bottom <= rail.bottom + 1 && bottom <= innerHeight;
            return whole && read && width >= 140 ? [] : [`${i + 1}: ${Math.round(width)}x${Math.round(height)}, read ${read}`];
          }));
          expect(cut, `${juego}${full ? ' in full screen' : ''}`).toEqual([]);
          await page.keyboard.press('Escape');
          await expect(frame.locator('.mz-guia')).toHaveCount(0);
        }
      }
    });
  }
}

test('a full table that has not started says it is full, not under way', async ({ page }) => {
  await open(page, [360, 640], { app: 'baraja', juego: 'mus', asientos: 4, fase: 'espera', llena: 1 });
  const [table] = bench.salas.salas.values();
  await page.goto(`${base}/jugador?${new URLSearchParams({ persona: 'p8', room: table.code })}`);
  await expect(page.getByRole('heading', { name: texts.es['m.llena'] })).toBeVisible();
  await expect(page.getByText(texts.es['m.empezada'])).toHaveCount(0);
  expect(texts.es['m.llena']).not.toMatch(/empezado/);
});

test('sheets take the focus to their main control without asking the browser for an autofocus it blocks', async ({ page }) => {
  const console = [];
  page.on('console', (message) => message.type() === 'error' && !/404/.test(message.text()) && console.push(message.text()));
  let frame = await open(page, [360, 640], { app: 'baraja', juego: 'brisca', aislado: 1 });
  await frame.locator('[data-juego=brisca]').first().tap();
  await expect(frame.getByRole('button', { name: texts.es['m.maq.jugar'], exact: true })).toBeFocused();
  await frame.getByRole('button', { name: texts.es['m.reglas'], exact: true }).tap();
  await expect(frame.locator('.gu-sigue')).toBeFocused();
  frame = await open(page, [360, 640], { app: 'baraja', juego: 'brisca', asientos: 2, fase: 'partida', aislado: 1 });
  const [table] = bench.salas.salas.values();
  table.forzado = { winners: [0], draw: false, scores: [70, 50], reason: 'finished' };
  bench.salas.trasJugada(table);
  await expect(frame.locator('.mz-final')).toBeVisible();
  expect(console).toEqual([]);
});

test('the name of a guest who comes by link is asked without a blocked focus', async ({ page }) => {
  const console = [];
  page.on('console', (message) => message.type() === 'error' && !/404/.test(message.text()) && console.push(message.text()));
  await page.goto(`${base}/?${new URLSearchParams({ app: 'baraja', juego: 'brisca', asientos: 2, paneles: 2, fase: 'espera', invitado: 1, aislado: 1, tam: '360x640' })}`);
  const name = page.frameLocator('iframe').nth(1).locator('#mz-nombre');
  await expect(name).toBeVisible();
  await page.waitForTimeout(500);
  expect(console).toEqual([]);
  await name.fill('Lola');
  await name.press('Enter');
  await expect(page.frameLocator('iframe').nth(1).locator('.mz-espera')).toBeVisible();
  expect(console).toEqual([]);
});
