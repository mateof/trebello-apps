import { expect, test } from '@playwright/test';
import { Partida, rapido, TAMANOS } from './pantallas-b.mjs';

test.use({ viewport: { width: 360, height: 640 } });

let mesa;
test.beforeEach(() => (mesa = new Partida('sieteymedia')));
test.afterEach(() => mesa.cerrar());

const contra = (estado, mia = 'c4') => {
  estado.dealer = 1;
  estado.bank = 1;
  estado.status = ['betting', 'bank'];
  estado.hands[0] = [mia];
  estado.hands[1] = ['e7'];
};

test('a whole game is played with the finger until someone wins', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const marco = await mesa.abrir(page, { ritmo: 40, asientos: 3, opciones: '{"laps":1}' }, 1500);
  await mesa.acabar(async (vista) => {
    if (vista.phase === 'between') return marco.locator('[data-sm=seguir]').tap(rapido);
    if (vista.phase !== 'bets') return marco.locator(vista.mine.total < 5 ? '[data-sm=pedir]' : '[data-sm=plantarse]').tap(rapido);
    if (await marco.locator('[data-sm=apostar]').isDisabled(rapido)) await marco.locator('[data-sm=f2]').tap(rapido);
    return marco.locator('[data-sm=apostar]').tap(rapido);
  });
});

test('chips stack up to the highest bet and can be taken back', async ({ page }) => {
  const marco = await mesa.abrir(page);
  await mesa.fijar((estado) => contra(estado));
  await expect(marco.locator('[data-sm=apostar]')).toBeDisabled();
  await marco.locator('[data-sm=f5]').tap();
  await marco.locator('[data-sm=f2]').tap();
  await expect(marco.locator('[data-sm=apostar]')).toHaveText('Apostar 7');
  await marco.locator('[data-sm=f10]').tap();
  await expect(marco.locator('[data-sm=apostar]')).toHaveText('Apostar 10');
  await marco.locator('[data-sm=quitar]').tap();
  await expect(marco.locator('[data-sm=apostar]')).toBeDisabled();
  await marco.locator('[data-sm=f2]').tap();
  await marco.locator('[data-sm=apostar]').tap();
  await expect.poll(() => mesa.estado.bets[0]).toBe(2);
});

test('the face-down card is lifted while held and nobody else gets it', async ({ page }) => {
  const marco = await mesa.abrir(page);
  await mesa.fijar((estado) => contra(estado));
  const tapada = marco.locator('.sm-tapada');
  await tapada.dispatchEvent('pointerdown');
  await expect(tapada).toHaveClass(/sm-mirando/);
  await tapada.dispatchEvent('pointerup');
  await expect(tapada).not.toHaveClass(/sm-mirando/);
  expect(JSON.stringify(mesa.vista('p2'))).not.toContain('"c4"');
  await expect(marco.locator('[data-puesto="1"] .sm-total')).toHaveText('?');
  await expect(marco.locator('[data-puesto="1"] [data-carta]')).toHaveCount(0);
});

test('going over seven and a half pays the bank and shows the result', async ({ page }) => {
  const marco = await mesa.abrir(page);
  await mesa.fijar((estado) => contra(estado));
  await marco.locator('[data-sm=f5]').tap();
  await marco.locator('[data-sm=apostar]').tap();
  await mesa.fijar((estado) => estado.stock.push('o6'));
  await marco.locator('[data-sm=pedir]').tap();
  await expect(marco.locator('[data-puesto="0"]')).toHaveClass(/sm-pasado/);
  await expect(marco.locator('.sm-mandos p')).toHaveText('Te has pasado: pierdes 5');
  expect(mesa.estado.chips).toEqual([95, 105]);
  expect(mesa.errores).toEqual([]);
});

test('eight people with several cards fit without scrolling', async ({ page }) => {
  await mesa.abrir(page, { asientos: 8 });
  await mesa.fijar((estado) => {
    estado.phase = 'players';
    estado.status = estado.status.map((uno, i) => (i === estado.dealer ? 'bank' : 'playing'));
    estado.bets = estado.bets.map((_nada, i) => (i === estado.dealer ? 0 : 9));
    estado.hands = estado.hands.map((mano, i) => (i === estado.dealer ? mano : [...mano, ...['o', 'c', 'e', 'b'].map((palo) => `${palo}${[10, 11, 12][i % 3]}`)]));
  });
  await mesa.cabe('.sm-puesto, .sm-puesto .naipe, .sm-pila b, .sm-total, .sm-mandos > *');
  expect(mesa.errores).toEqual([]);
});

test('someone watching sees the table without a hand or buttons', async ({ page }) => {
  const marco = await mesa.abrir(page, { asientos: 4 });
  await mesa.mirar();
  await expect(marco.locator('.sm-puesto')).toHaveCount(4);
  await expect(marco.locator('.sm-tapada, .sm-mandos')).toHaveCount(0);
  expect(mesa.errores).toEqual([]);
});

test('after a hand the breakdown stays until everybody is ready', async ({ page }) => {
  const marco = await mesa.abrir(page, { asientos: 3 });
  mesa.esperarATodos();
  await mesa.fijar((estado) => {
    Object.assign(estado, { dealer: 0, bank: 0, phase: 'bank', status: ['playing', 'stood', 'stood'], bets: [0, 3, 4], hands: [['c6'], ['e5'], ['b7']] });
    estado.shown[0] = true;
  });
  await marco.locator('[data-sm=plantarse]').tap();
  await mesa.esperanTodos('sm', '.sm-sello[data-tono=gana]');
});

const BLOQUES = [{ nombre: '.sm-puesto' }, { nombre: '.sm-lema' }, { nombre: '.sm-regla' }, { nombre: '.sm-mandos > *' }];
const DENTRO = [{ nombre: '.sm-cartas' }, { nombre: '.sm-pila' }, { nombre: '.sm-pie > span:first-child' }, { nombre: '.sm-total' }];

for (const [width, height] of TAMANOS) {
  test(`nothing overlaps or leaves the table at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await mesa.revisar(page, [BLOQUES, DENTRO], {
      minimo: 2,
      maximo: 8,
      ajena: (estado) => Object.assign(estado, { dealer: 1, bank: 1, phase: 'bank', shown: estado.shown.map((_nada, i) => i === 1), status: estado.status.map((_nada, i) => (i === 1 ? 'playing' : 'stood')), bets: estado.bets.map((_nada, i) => (i === 1 ? 0 : 8)), hands: estado.hands.map((mano, i) => [mano[0], ...['o', 'c', 'e'].map((palo) => `${palo}${[10, 11, 12][i % 3]}`)]) }),
      mia: (estado) => Object.assign(estado, { phase: 'bets', shown: estado.shown.map(() => false), status: estado.status.map((_nada, i) => (i === 1 ? 'bank' : 'betting')), bets: estado.bets.map(() => 0), hands: estado.hands.map((mano) => mano.slice(0, 1)) }),
      tras: (marco) => marco.locator('[data-sm=f5]').tap(),
    }, process.env.CAPTURAS && ((clave) => page.screenshot({ path: `${process.env.CAPTURAS}/sieteymedia-${width}-${clave.replaceAll(/[ ,]+/g, '-')}.png` })));
  });
}
