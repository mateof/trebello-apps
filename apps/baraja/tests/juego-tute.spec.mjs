import { expect, test } from '@playwright/test';
import { MOVIL, Partida } from './juego-mesa.mjs';

test.use(MOVIL);
test.setTimeout(240000);

const MANOS = [['o12', 'o11', 'c12', 'c11', 'e2'], ['b4', 'b5', 'c4', 'c5', 'c6'], ['b6', 'b7', 'e1', 'e3', 'e4'], ['e5', 'e6', 'e7', 'c7', 'c2']];

test('tute: a whole hand played with the finger ends with a winner', async ({ page }) => {
  const mesa = await Partida.abrir(page, 'tute', { ritmo: 60, opciones: { mode: 'hands' } });
  await mesa.hasta(async (vista, tipos) => {
    if (tipos.has('meld') || tipos.has('swap') || tipos.has('continue')) await mesa.seguir();
    else await mesa.jugarBaza(vista);
  });
  await expect(mesa.marco.locator('.mz-marcador li')).toHaveCount(2, { timeout: 15000 });
  await mesa.cerrar();
});

test('tute: singing forty shows the banner and scores on the plate', async ({ page }) => {
  const mesa = await Partida.abrir(page, 'tute', { asientos: 4 });
  mesa.poner({ trump: { ...mesa.estado.trump, suit: 'o' }, hands: MANOS, turn: 0, meldSide: 0 });
  await expect(mesa.boton(/Cantar 20 en copas/)).toBeVisible();
  await mesa.boton(/Cantar 40 en oros/).tap();
  await expect(mesa.marco.locator('.bz-cartel')).toContainText('¡Las cuarenta!');
  await expect(mesa.marco.locator('.bz-cartel-cartas .naipe')).toHaveCount(2);
  await expect(mesa.marco.locator('.tu-placa')).toContainText('40');
  await expect(mesa.boton(/Cantar/)).toHaveCount(0);
  await mesa.cerrar();
});

test('tute: a forbidden card stays in the hand and the table says why', async ({ page }) => {
  const mesa = await Partida.abrir(page, 'tute', { asientos: 4 });
  mesa.poner({ trump: { ...mesa.estado.trump, suit: 'o' }, hands: MANOS, turn: 3 });
  await mesa.hacer('p4', { type: 'play', card: 'c7' });
  await expect(mesa.carta('c12')).toHaveClass(/naipe-legal/);
  await expect(mesa.carta('e2')).toHaveClass(/naipe-vetado/);
  await mesa.tocar(mesa.carta('e2'));
  await expect(mesa.marco.locator('.bz-aviso')).toContainText('copas');
  await expect(mesa.carta('e2')).toHaveCount(1);
  expect(mesa.vista().hand).toContain('e2');
  await mesa.cerrar();
});
