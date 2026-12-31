import { expect, MEDIDAS, test } from './mesa.mjs';

const PRIMEROS = { guides: 'first' };
const cartasDe = (juego, clase) => juego.ve(juego.ve(0).guides[0]).cards.flatMap((carta, i) => (carta.kind === clase && !carta.open ? [i] : []));

function descubre(juego, asiento, card) {
  juego.juega(asiento, { type: 'point', card });
  juego.juega(asiento, { type: 'touch', card });
}

function cedeTurno(juego, equipo) {
  if (juego.ve(0).team !== equipo) return;
  juego.juega(equipo, { type: 'signal', word: 'zigzag', count: 1 });
  descubre(juego, equipo + 2, cartasDe(juego, 'n')[0]);
}

for (const [ancho, alto] of MEDIDAS) {
  test(`the map, the clue box and ten seats fit at ${ancho}x${alto}`, async ({ abrir }) => {
    const juego = await abrir('claves', { tam: [ancho, alto], asientos: 10, opciones: PRIMEROS });
    cedeTurno(juego, 1);
    await expect(juego.marco.locator('.gr-linea')).toBeVisible();
    await juego.cabe('.cl-carta', '.cl-marca', '.cl-senal', '.gr-linea', '.gr-enviar');
    const textos = await juego.marco.locator('.cl-carta').evaluateAll((cartas) => cartas.map((carta) => carta.querySelector('span').scrollWidth <= carta.clientWidth + 1));
    expect(textos).toEqual(Array(25).fill(true));
  });
}

test('the lighthouse sends a signal and only the lighthouses see the colours', async ({ abrir }) => {
  const juego = await abrir('claves', { asientos: 4, opciones: PRIMEROS });
  cedeTurno(juego, 1);
  await expect(juego.marco.locator('.cl-carta[data-sabe]')).not.toHaveCount(0);
  await juego.marco.locator('.gr-linea input').fill('zapatilla');
  await juego.boton('Una más').tap();
  await juego.boton('Enviar').tap();
  await expect(juego.marco.locator('.cl-senal')).toContainText('zapatilla');
  expect(juego.ve(2).signal).toMatchObject({ word: 'zapatilla', count: 2 });
  expect(juego.ve(2).cards.filter((carta) => carta.kind && !carta.open)).toEqual([]);
});

test('a teammate points first, sees who else points and then turns the card over', async ({ abrir }) => {
  const juego = await abrir('claves', { asientos: 6, opciones: PRIMEROS });
  juego.sala.mesa.state.guides = [2, 1];
  cedeTurno(juego, 1);
  juego.juega(2, { type: 'signal', word: 'zigzag', count: 2 });
  const isla = cartasDe({ ve: () => ({ guides: [0], cards: juego.sala.mesa.view(2).cards }) }, '0')[0];
  await expect(juego.boton('Señala una carta')).toBeDisabled();
  const carta = juego.marco.locator('.cl-carta').nth(isla);
  await carta.tap();
  await expect(carta).toHaveAttribute('aria-pressed', 'true');
  juego.juega(4, { type: 'point', card: isla });
  await expect(carta.locator('.gr-cara')).toHaveCount(2);
  await juego.boton(/^Descubrir/).tap();
  await expect(carta).toHaveAttribute('data-abierta', '');
  await expect(juego.boton('Parar')).toBeVisible();
  await expect(juego.marco.locator('.cl-carta[data-sabe]')).toHaveCount(0);
});

test('a whole game ends with the winning team by name and the map revealed', async ({ abrir }) => {
  const juego = await abrir('claves', { asientos: 6, opciones: PRIMEROS });
  let vueltas = 0;
  while (juego.sala.status === 'playing' && vueltas < 30) {
    vueltas += 1;
    const equipo = juego.ve(0).team;
    juego.juega(equipo, { type: 'signal', word: `zig${'abcdefghijklmnopqrstuvwxyzabcd'[vueltas]}zag`, count: 2 });
    if (equipo === 0) descubre(juego, 2, cartasDe(juego, 'n')[0] ?? cartasDe(juego, '1')[0]);
    else for (const card of cartasDe(juego, '1').slice(0, 3)) if (juego.sala.status === 'playing') descubre(juego, 3, card);
  }
  await expect(juego.marco.getByRole('heading', { name: 'Gana Equipo B' })).toBeVisible({ timeout: 20000 });
  await juego.boton('Ver la mesa').tap();
  await expect(juego.marco.locator('.cl-carta[data-sabe], .cl-carta[data-abierta]')).toHaveCount(25);
});

test('the map is played with the keyboard', async ({ abrir }) => {
  const juego = await abrir('claves', { asientos: 6, opciones: PRIMEROS });
  juego.sala.mesa.state.guides = [2, 1];
  cedeTurno(juego, 1);
  juego.juega(2, { type: 'signal', word: 'zigzag', count: 1 });
  const primera = juego.marco.locator('.cl-carta:not([disabled])').first();
  await expect(primera).toBeEnabled();
  await primera.focus();
  await juego.page.keyboard.press('ArrowRight');
  await juego.page.keyboard.press('Enter');
  await expect.poll(() => juego.ve(0).marks[0]).not.toBeNull();
});
