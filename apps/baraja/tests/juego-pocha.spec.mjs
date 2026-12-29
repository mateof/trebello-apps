import { expect, test } from '@playwright/test';
import { MOVIL, Partida } from './juego-mesa.mjs';

test.use(MOVIL);
test.setTimeout(240000);

test('pocha: a whole match played with the finger ends with a winner', async ({ page }) => {
  const mesa = await Partida.abrir(page, 'pocha', { asientos: 3, ritmo: 60, calma: true });
  await mesa.hasta(async (vista, tipos) => {
    if (tipos.has('bid')) {
      await mesa.marco.locator('.po-ficha:not([aria-disabled])').first().tap();
      await mesa.boton(/^Pido/).tap();
    } else if (tipos.has('continue')) await mesa.seguir();
    else await mesa.jugarBaza(vista);
  });
  await expect(mesa.marco.locator('.mz-marcador li')).toHaveCount(3, { timeout: 15000 });
  await mesa.cerrar();
});

test('pocha: the last to call cannot close the count and learns why', async ({ page }) => {
  const mesa = await Partida.abrir(page, 'pocha', { asientos: 3, opciones: { top: 'max' } });
  const palos = [...'oceb'].flatMap((palo) => [1, 2, 3, 4, 5, 6, 7, 10, 11, 12].map((numero) => palo + numero));
  mesa.poner({ round: 13, hands: [0, 13, 26].map((desde) => palos.slice(desde, desde + 13)), trump: { card: 'b12', suit: 'b', seat: null }, stock: ['b12'], bids: [null, 4, 3], dealer: 0, turn: 0 });
  await expect(mesa.marco.locator('.po-ficha')).toHaveCount(14);
  await mesa.cabe();
  await expect(mesa.marco.locator('.po-triunfo')).toContainText('bastos');
  await mesa.tocar(mesa.marco.locator('.po-ficha').nth(6));
  await expect(mesa.marco.locator('.bz-aviso')).toContainText('13');
  await expect(mesa.marco.locator('.bz-fila .mz-boton')).toBeDisabled();
  await mesa.marco.locator('.po-ficha').nth(5).tap();
  expect(mesa.vista().players[0].bid).toBeNull();
  await mesa.boton('Pido 5 bazas').tap();
  await expect(mesa.marco.locator('.po-mio')).toContainText('0/5');
  await mesa.cerrar();
});

test('pocha: hitting the call lands the dart on the target', async ({ page }) => {
  const mesa = await Partida.abrir(page, 'pocha', { asientos: 3 });
  mesa.poner({ hands: [['o1'], ['o4'], ['b4']], trump: { ...mesa.estado.trump, suit: 'o' }, bids: [1, 0, 1], phase: 'play', turn: 0 });
  await mesa.echar('o1');
  await mesa.hacer('p2', { type: 'play', card: 'o4' });
  await mesa.hacer('p3', { type: 'play', card: 'b4' });
  await expect(mesa.marco.locator('.bz-cartel')).toContainText('¡Clavada!');
  await expect(mesa.marco.locator('.bz-papel')).toContainText('+15');
  await mesa.cabe();
  await mesa.cerrar();
});
