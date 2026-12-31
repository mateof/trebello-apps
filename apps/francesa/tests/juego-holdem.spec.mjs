import { expect, test } from '@playwright/test';
import { faltan, PartidaFrancesa, rapido, TAMANOS } from './partida-ronda.mjs';

test.use({ viewport: { width: 360, height: 640 } });

let mesa;
test.beforeEach(() => (mesa = new PartidaFrancesa('holdem')));
test.afterEach(() => mesa.cerrar());

const MESA = ['h10', 'p10', 'd4', 't6', 'p5'];
const MANOS = [['h1', 't10'], ['p13', 'd13'], ['h7', 'h8']];
const meApuestan = (calle = 'flop', cambios = {}) => (estado) => {
  const { seats } = estado;
  const cada = (valor) => Array.from({ length: seats }, (_, seat) => (typeof valor === 'function' ? valor(seat) : valor));
  const board = MESA.slice(0, calle === 'flop' ? 3 : 5);
  const libres = faltan(1, MESA, MANOS);
  Object.assign(estado, {
    street: calle, board, turn: 0, high: 180, raise: 180, aggressor: 1,
    folded: cada((seat) => seat > 2), bets: cada((seat) => (seat === 1 ? 180 : 0)), put: cada((seat) => (seat === 1 ? 280 : 100)), seen: cada((seat) => (seat === 1 ? 180 : null)),
    hands: cada((seat) => MANOS[seat] ?? libres.splice(0, 2)), chips: cada((seat) => 1900 - (seat === 1 ? 180 : 0)),
    history: [{ street: calle, seat: 1, type: 'bet', total: 180, call: 0, pot: 100 * seats + 180, allIn: false }],
    stock: [...libres, ...MESA.slice(board.length).reverse()],
    ...cambios,
  });
};
const apuesta = (marco) => marco.locator('[data-ho=subir] b').textContent().then((texto) => Number(texto.replaceAll(/\D/g, '')));

test('a whole game is played with the finger until one player has every chip', async ({ page }) => {
  test.setTimeout(150000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const marco = await mesa.abrir(page, { ritmo: 40, opciones: '{"stack":1000,"pace":"fast"}' }, 1500);
  await mesa.acabar(async (vista) => {
    if (vista.phase === 'between') return marco.locator('[data-li=seguir]').tap(rapido);
    if (vista.legal.some(({ type }) => type === 'raise')) {
      await marco.locator('[data-tamano=todo]').tap(rapido);
      return marco.locator('[data-ho=subir]').tap(rapido);
    }
    return marco.locator('[data-ho=igualar], [data-ho=pasar]').tap(rapido);
  }, 130000);
  const total = mesa.estado.chips.reduce((suma, fichas) => suma + fichas, 0);
  expect(mesa.estado.chips.slice().sort((a, b) => a - b)).toEqual([0, total]);
});

test('the presets, the slider and the steps choose a legal bet and the button says how much', async ({ page }) => {
  const marco = await mesa.abrir(page, { asientos: 4 });
  await mesa.fijar(meApuestan(), 900);
  const { min, max } = mesa.vista().legal.find(({ type }) => type === 'raise').amount;
  expect(await apuesta(marco)).toBe(min);
  const elegidas = [];
  for (const cual of ['min', 'medio', 'bote', 'todo']) {
    await marco.locator(`[data-tamano=${cual}]`).tap();
    await expect(marco.locator(`[data-tamano=${cual}]`)).toHaveAttribute('aria-pressed', 'true');
    elegidas.push(await apuesta(marco));
  }
  expect(elegidas).toEqual([...elegidas].sort((a, b) => a - b));
  expect(elegidas[0]).toBe(min);
  expect(elegidas[3]).toBe(max);
  await marco.locator('[data-tamano=min]').tap();
  await marco.locator('.ho-paso').last().tap();
  expect(await apuesta(marco)).toBe(min + mesa.estado.blinds.big);
  await marco.locator('.ho-barra').focus();
  await page.keyboard.press('End');
  expect(await apuesta(marco)).toBe(max);
  await page.keyboard.press('Home');
  expect(await apuesta(marco)).toBe(min);
  for (let vez = 0; vez < 40; vez += 1) await page.keyboard.press('ArrowRight');
  const alguna = await apuesta(marco);
  expect(alguna).toBeGreaterThan(min);
  expect(alguna).toBeLessThan(max);
  await marco.locator('[data-ho=subir]').tap();
  await expect.poll(() => mesa.estado.bets[0]).toBe(alguna);
  expect(mesa.errores).toEqual([]);
});

test('a player who cannot raise is offered only to fold or to call', async ({ page }) => {
  const marco = await mesa.abrir(page, { asientos: 3 });
  await mesa.fijar((estado) => {
    meApuestan()(estado);
    estado.chips[0] = 120;
  }, 900);
  await expect(marco.locator('[data-ho=subir]')).toHaveCount(0);
  await expect(marco.locator('.ho-barra')).toHaveCount(0);
  await expect(marco.locator('[data-ho=igualar]')).toContainText('120');
  await marco.locator('[data-ho=retirarse]').tap();
  await expect.poll(() => mesa.estado.folded[0]).toBe(true);
  expect(mesa.errores).toEqual([]);
});

test('side pots are shown one by one when somebody is all in', async ({ page }) => {
  const marco = await mesa.abrir(page, { asientos: 3 });
  await mesa.fijar(meApuestan('river', { chips: [1900, 0, 1700], bets: [0, 180, 180], put: [100, 280, 280], seen: [null, 180, 180] }), 900);
  await mesa.fijar((estado) => Object.assign(estado, { bets: [400, 180, 180], put: [500, 280, 280], high: 400, raise: 220, seen: [400, 180, 180], aggressor: 0, turn: 2 }), 900);
  await expect(marco.locator('[data-bote]')).toHaveCount(2);
  await mesa.cabe('[data-bote]');
  expect(mesa.errores).toEqual([]);
});

test('reloading paints the same table and nobody watching sees a face-down card', async ({ page }) => {
  const marco = await mesa.abrir(page, { asientos: 4 });
  await mesa.fijar(meApuestan(), 900);
  const cartas = () => marco.locator('.naipe[data-carta]').evaluateAll((nodos) => nodos.map((nodo) => nodo.dataset.carta).sort());
  const antes = await cartas();
  expect(antes).toEqual([...MESA.slice(0, 3), ...MANOS[0]].sort());
  await mesa.recargar();
  await expect.poll(cartas).toEqual(antes);
  await mesa.mirar();
  await expect.poll(cartas).toEqual(MESA.slice(0, 3).sort());
  expect(mesa.errores).toEqual([]);
});

test('after a hand the winner stays on the table until everybody is ready', async ({ page }) => {
  const marco = await mesa.abrir(page, { asientos: 3 });
  await mesa.fijar(meApuestan('river', { bets: [0, 180, 180], put: [100, 280, 280], seen: [null, 180, 180], chips: [1900, 1720, 1720] }), 900);
  await marco.locator('[data-ho=igualar]').tap();
  await mesa.esperanTodos('li', '.ho-panel .ho-gran');
});

test('chips are only a number: the screen never shows a currency', async ({ page }) => {
  const marco = await mesa.abrir(page, { asientos: 4 });
  await mesa.fijar(meApuestan(), 900);
  expect(await marco.locator('body').innerText()).not.toMatch(/[€$£¥]|euro|dinero/i);
});

const BLOQUES = [{ nombre: '.ho-bote' }, { nombre: '.ho-tablero' }, { nombre: '.ho-ciegas' }, { nombre: '.ho-mias' }, { nombre: '.ho-panel' }, { nombre: '.ho-mandos > *' }];
const RIVALES = [{ nombre: '.ho-tablero', sale: 900 }, { nombre: '.ho-bote', sale: 900 }, { nombre: '.ho-panel', sale: 900 }, { nombre: '.ho-mias', sale: 900 }, { nombre: '.ho-sitio', sale: 900 }];

for (const [width, height] of TAMANOS) {
  test(`nothing overlaps or leaves the table at ${width}x${height}, from two to eight players`, async ({ page }) => {
    test.setTimeout(150000);
    await page.setViewportSize({ width, height });
    for (const asientos of [2, 5, 8]) {
      if (asientos > 2) {
        await mesa.cerrar();
        mesa = new PartidaFrancesa('holdem');
      }
      await mesa.abrir(page, { asientos });
      await mesa.plena();
      await mesa.fijar(meApuestan(), 1000);
      await mesa.limpio(BLOQUES, '.ho-sitio, .ho-mandos > *, .ho-tamano, .ho-paso, .ho-hueco');
      expect(await mesa.solapes(RIVALES)).toEqual([]);
      const pequenos = await mesa.marco.locator('.ho-mandos button, .ho-panel button, .ho-barra').evaluateAll((nodos) => nodos.map((nodo) => nodo.getBoundingClientRect()).filter((caja) => Math.min(caja.width, caja.height) < 43.5).length);
      expect(pequenos).toBe(0);
    }
  });
}
