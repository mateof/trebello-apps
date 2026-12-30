import { expect, test } from '@playwright/test';
import { MOVIL, Partida } from './juego-mesa.mjs';

test.use(MOVIL);
test.setTimeout(240000);

const MANOS = [['o12', 'c12', 'e11', 'b10'], ['o4', 'c5', 'e6', 'b7'], ['o1', 'c1', 'e4', 'b5'], ['o10', 'c11', 'e7', 'b6']];
const tipos = (vista) => new Set(vista?.legal.map(({ type }) => type));

test('mus: a whole game played with the finger ends with a winner', async ({ page }) => {
  const mesa = await Partida.abrir(page, 'mus', { ritmo: 60, opciones: { stones: 30 }, calma: true });
  await mesa.hasta(async (_vista, hay) => {
    if (hay.has('mus')) await mesa.boton('No hay mus').tap();
    else if (hay.has('continue')) await mesa.seguir();
    else if (hay.has('accept')) await mesa.boton('Quiero').tap();
    else await mesa.boton(/^Envidar/).tap();
  });
  await expect(mesa.marco.locator('.mz-marcador li')).toHaveCount(2, { timeout: 15000 });
  await mesa.cerrar();
});

test('mus: several cards are swapped at once', async ({ page }) => {
  const mesa = await Partida.abrir(page, 'mus', { asientos: 4, ritmo: 80, guion: (vista) => (tipos(vista).has('mus') ? { type: 'mus' } : null) });
  await expect.poll(() => tipos(mesa.vista()).has('mus'), { timeout: 15000 }).toBe(true);
  await mesa.boton('Mus').tap();
  await expect.poll(() => tipos(mesa.vista()).has('discard'), { timeout: 15000 }).toBe(true);
  const cambiar = mesa.marco.locator('.bz-fila .mz-boton');
  await expect(cambiar).toBeDisabled();
  const { hand } = mesa.vista();
  await mesa.tocar(mesa.carta(hand[0]));
  await mesa.tocar(mesa.carta(hand[2]));
  await expect(cambiar).toHaveText('Cambiar 2 cartas');
  await cambiar.tap();
  await expect(mesa.carta(hand[0])).toHaveCount(0);
  await expect(mesa.marco.locator('.naipes-mano .naipe')).toHaveCount(4, { timeout: 15000 });
  expect(mesa.vista().hand).toEqual(expect.arrayContaining([hand[1], hand[3]]));
  await mesa.cerrar();
});

test('mus: an all in asks first and settles the game', async ({ page }) => {
  const mesa = await Partida.abrir(page, 'mus', { asientos: 4, ritmo: 80, guion: (vista) => (tipos(vista).has('accept') ? { type: 'accept' } : tipos(vista).has('pass') ? { type: 'pass' } : null) });
  mesa.poner({ hands: MANOS });
  await expect.poll(() => tipos(mesa.vista()).has('mus'), { timeout: 15000 }).toBe(true);
  await mesa.boton('No hay mus').tap();
  await expect.poll(() => tipos(mesa.vista()).has('ordago'), { timeout: 15000 }).toBe(true);
  await mesa.boton('Órdago').tap();
  expect(mesa.vista().bet.ordago).toBeFalsy();
  await expect(mesa.marco.locator('.bz-cartel')).toHaveCount(0);
  await mesa.marco.locator('dialog[open] button', { hasText: 'Órdago' }).last().tap();
  await expect(mesa.marco.locator('.bz-cartel[data-tono="rojo"]')).toContainText('¡Órdago!');
  await expect.poll(() => mesa.sala.status, { timeout: 15000 }).toBe('finished');
  await expect(mesa.marco.locator('.mu-filas')).toContainText('Órdago', { timeout: 15000 });
  await mesa.cerrar();
});

test('mus: the hand is explained bet by bet, fits the screen and survives a reload', async ({ page }) => {
  const mesa = await Partida.abrir(page, 'mus', { asientos: 4, ritmo: 80, guion: (vista) => (tipos(vista).has('mus') ? { type: 'cut' } : tipos(vista).has('accept') ? { type: 'accept' } : tipos(vista).has('pass') ? { type: 'pass' } : false) });
  await mesa.hasta(async (_vista, hay) => {
    if (hay.has('mus')) await mesa.boton('No hay mus').tap();
    else if (hay.has('accept')) await mesa.boton('Quiero').tap();
    else await mesa.boton(/^Envidar/).tap();
  }, () => mesa.estado.phase === 'between');
  await expect(mesa.marco.locator('.mu-filas li')).toHaveCount(4, { timeout: 15000 });
  await expect(mesa.marco.locator('.mu-mano')).toHaveCount(4);
  await page.waitForTimeout(1500);
  expect(await mesa.marco.locator('.bz-cuenta').evaluate((nodo) => nodo.scrollHeight - nodo.clientHeight)).toBeLessThanOrEqual(1);
  const antes = await mesa.huella();
  await mesa.recargar();
  expect(await mesa.huella()).toEqual(antes);
  await mesa.cerrar();
});
