import { expect, test } from '@playwright/test';
import { MOVIL, Partida } from './juego-mesa.mjs';

test.use(MOVIL);
test.setTimeout(240000);

const FINAL = { hands: [['o1'], ['o3'], ['o4'], ['o5']], stock: [], trick: [], turn: 0 };

async function enPausa(page, extra = {}) {
  const mesa = await Partida.abrir(page, 'brisca', { asientos: 4, opciones: { wins: 3 }, guion: () => false, ...extra });
  mesa.poner({ ...FINAL, trump: { card: 'b7', suit: 'b', seat: null } });
  await mesa.echar('o1');
  for (const [persona, card] of [['p2', 'o3'], ['p3', 'o4'], ['p4', 'o5']]) await mesa.hacer(persona, { type: 'play', card });
  await expect.poll(() => mesa.estado.phase).toBe('between');
  await expect(mesa.marco.locator('.bz-cuenta')).toBeVisible();
  return mesa;
}

test('pause: going on shows who is missing and the summary stays until the hand starts', async ({ page, context }) => {
  const mesa = await enPausa(page);
  const nombres = mesa.banco.salas.foto(mesa.sala, 'p1').seats.map(({ name }) => name.split(' ')[0]);
  const espera = mesa.marco.locator('.mz-acciones [data-accion="esperando"]');
  const listos = mesa.marco.locator('.mz-marcas .bz-listo');
  await expect(listos).toHaveCount(0);
  const { deadline } = mesa.sala;
  await mesa.boton('Seguir').tap();
  await expect(espera).toHaveText(`Esperando a ${nombres[1]}, ${nombres[2]} y ${nombres[3]}`);
  await expect(mesa.boton('Seguir')).toHaveCount(0);
  await expect(listos).toHaveCount(1);
  expect(Math.abs(mesa.sala.deadline - deadline)).toBeLessThan(50);
  const otra = await mesa.mirar(context);
  await expect(otra.locator('.mz-marcas .bz-listo')).toHaveCount(1);
  await expect(otra.locator('.mz-barra-texto')).toContainText(`Esperando a ${nombres[1]}, ${nombres[2]} y ${nombres[3]}`);
  await mesa.hacer('p3', { type: 'continue' });
  await expect(espera).toHaveText(new RegExp(`^Esperando a ${nombres[1]} [ey] ${nombres[3]}$`));
  await expect(listos).toHaveCount(2);
  const tapa = await espera.evaluate((nodo) => {
    const uno = nodo.getBoundingClientRect();
    const otro = document.querySelector('.bz-papel').getBoundingClientRect();
    return uno.left < otro.right && uno.right > otro.left && uno.top < otro.bottom && uno.bottom > otro.top;
  });
  expect(tapa).toBe(false);
  await mesa.hacer('p2', { type: 'continue' });
  await expect(espera).toHaveText(`Esperando a ${nombres[3]}`);
  await expect(mesa.marco.locator('.bz-cuenta')).toBeVisible();
  await mesa.hacer('p4', { type: 'continue' });
  await expect(mesa.marco.locator('.bz-cuenta')).toBeHidden();
  await expect(espera).toHaveCount(0);
  await expect(listos).toHaveCount(0);
  expect(mesa.estado.round).toBe(2);
  await mesa.cerrar();
});

test('pause: with other languages the wait reads naturally', async ({ page }) => {
  const mesa = await enPausa(page, { idioma: 'gl' });
  await mesa.boton('Seguir').tap();
  await expect(mesa.marco.locator('[data-accion="esperando"]')).toHaveText(/^Agardando por .+, .+ e .+$/);
  await mesa.cerrar();
});

test.describe('lying down', () => {
  test.use({ viewport: { width: 640, height: 360 } });

  test('mus: the game of the first player fits in its box', async ({ page }) => {
    const mesa = await Partida.abrir(page, 'mus', { tam: '640x360', asientos: 4, guion: () => false });
    mesa.poner({ mano: 0, dealer: 3, hands: [['o12', 'c12', 'e10', 'b1'], ['o10', 'c10', 'e11', 'b2'], ['o4', 'c5', 'e6', 'b7'], ['o7', 'c7', 'e4', 'b5']], phase: 'mus', said: [null, null, null, null] });
    await mesa.hacer('p1', { type: 'cut' });
    while (mesa.estado.phase !== 'between') await mesa.hacer(`p${mesa.sala.mesa.turn()[0] + 1}`, { type: 'pass' });
    await expect(mesa.marco.locator('.mu-mano')).toHaveCount(4);
    await expect(mesa.marco.locator('.mu-mano').first()).toContainText('Juego: 31');
    await page.waitForTimeout(1500);
    const fuera = await mesa.marco.locator('.mu-mano').evaluateAll((fichas) => fichas.filter((ficha) => ficha.querySelector('small').getBoundingClientRect().right > ficha.getBoundingClientRect().right - 2).length);
    expect(fuera).toBe(0);
    await mesa.cerrar();
  });
});
