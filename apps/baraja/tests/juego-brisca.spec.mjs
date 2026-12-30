import { expect, test } from '@playwright/test';
import { MOVIL, Partida } from './juego-mesa.mjs';

test.use(MOVIL);
test.setTimeout(240000);

test('brisca: a whole game played with the finger ends with a winner', async ({ page }) => {
  const mesa = await Partida.abrir(page, 'brisca', { ritmo: 60 });
  await mesa.hasta(async (vista, tipos) => {
    if (tipos.has('swap')) await mesa.seguir();
    else await mesa.jugarBaza(vista);
  });
  const { scores } = mesa.sala.result;
  expect(scores[0] + scores[1]).toBe(120);
  await expect(mesa.marco.locator('.mz-marcador li')).toHaveCount(2, { timeout: 15000 });
  await mesa.cerrar();
});

test('brisca: ace and three get their banner and the last trick can be reviewed', async ({ page }) => {
  const mesa = await Partida.abrir(page, 'brisca', { asientos: 4 });
  const { trump } = mesa.estado;
  mesa.poner({ trump: { ...trump, suit: 'c' }, turn: 0, hands: [['o1', 'b4', 'b2'], ['o3', 'b5', 'b6'], ['o12', 'b7', 'b10'], ['o2', 'e4', 'e5']] });
  await expect(mesa.carta('o1')).toHaveClass(/naipe-legal/);
  await mesa.echar('o1');
  for (const [persona, card] of [['p2', 'o3'], ['p3', 'o12'], ['p4', 'o2']]) await mesa.hacer(persona, { type: 'play', card });
  await expect(mesa.marco.locator('.bz-cartel')).toContainText('¡As y tres!');
  await expect(mesa.marco.locator('.bz-cartel')).toHaveCount(0);
  await mesa.marco.locator('.bz-ultima').tap();
  await expect(mesa.marco.locator('.bz-repaso .naipe')).toHaveCount(4);
  await mesa.marco.locator('.bz-repaso').tap();
  await expect(mesa.marco.locator('.bz-repaso')).toBeHidden();
  await mesa.cerrar();
});

test('brisca: reloading paints the same table and a spectator sees no hand', async ({ page, context }) => {
  const mesa = await Partida.abrir(page, 'brisca', { asientos: 3, ritmo: 60 });
  await mesa.hasta((vista) => mesa.jugarBaza(vista), () => mesa.estado.lastTrick && mesa.vista().turn[0] === 0);
  await page.waitForTimeout(1500);
  const antes = await mesa.huella();
  await mesa.recargar();
  expect(await mesa.huella()).toEqual(antes);
  const otra = await mesa.mirar(context);
  await expect(otra.locator('.bz-triunfo')).toBeVisible();
  await expect(otra.locator('.naipes-mano .naipe')).toHaveCount(0);
  await mesa.cerrar();
});
