import { expect, MEDIDAS, test, tocar } from './dedo.mjs';

const barco = (cell, size) => ({ size, cell, dir: 'h', cells: Array.from({ length: size }, (_nada, i) => cell + i) });
const flota = () => [barco(0, 5), barco(20, 4), barco(42, 3), barco(60, 3), barco(97, 2)];
const combate = (estado) => Object.assign(estado, { fleets: [flota(), flota()], ready: [true, true], phase: 'fire', current: 0 });
const casillas = (mesa) => mesa.marco.locator('.fl-mar[data-suyo] .fl-casilla');

test('a fleet battle is played to the end with the finger', async ({ abrir }) => {
  const mesa = await abrir('flota', { ritmo: 60, opciones: { starts: 'seat0' } });
  await mesa.boton('Listo').tap();
  await expect.poll(() => mesa.sala.mesa.state.phase).toBe('fire');
  const blancos = mesa.sala.mesa.state.fleets[1].flatMap(({ cells }) => cells);
  await mesa.jugar(async () => {
    if (await tocar(mesa.marco.getByRole('button', { name: /^Disparar a/ }))) return;
    const siguiente = blancos.find((casilla) => mesa.sala.mesa.state.shots[1][casilla] === '.');
    if (siguiente !== undefined) await tocar(casillas(mesa).nth(siguiente));
  });
});

test('one tap only aims and holding opens the magnifier', async ({ abrir }) => {
  const mesa = await abrir('flota', { opciones: { starts: 'seat0' } });
  mesa.poner(combate);
  await casillas(mesa).nth(55).tap();
  await expect(mesa.boton('Disparar a F6')).toBeVisible();
  expect(mesa.sala.mesa.state.shots[1]).not.toMatch(/[ox#]/);
  const { x, y } = await casillas(mesa).nth(33).boundingBox();
  const cdp = await mesa.page.context().newCDPSession(mesa.page);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x + 12, y: y + 12 }] });
  await expect(mesa.marco.locator('.fx-lupa-rotulo')).toHaveText('D4');
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await expect(mesa.boton('Disparar a D4')).toBeVisible();
  expect(mesa.sala.mesa.state.shots[1]).not.toMatch(/[ox#]/);
});

test('ships are dragged and turned, and touching ships block the start', async ({ abrir }) => {
  const mesa = await abrir('flota');
  const barcos = mesa.marco.locator('.fl-barco');
  const forma = await barcos.nth(4).getAttribute('data-dir');
  await barcos.nth(4).tap();
  await expect(barcos.nth(4)).not.toHaveAttribute('data-dir', forma);
  const [uno, otro] = [await barcos.nth(0).boundingBox(), await barcos.nth(1).boundingBox()];
  const cdp = await mesa.page.context().newCDPSession(mesa.page);
  const dedo = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  await dedo('touchStart', otro.x + 14, otro.y + 14);
  for (let i = 1; i <= 8; i += 1) await dedo('touchMove', otro.x + 14 + ((uno.x - otro.x) * i) / 8, otro.y + 14 + ((uno.y - otro.y) * i) / 8);
  await dedo('touchEnd');
  await expect(mesa.boton('Listo')).toBeDisabled();
  await mesa.boton('Al azar').tap();
  await expect(mesa.boton('Listo')).toBeEnabled();
});

test('a salvo fires only when every shot is marked', async ({ abrir }) => {
  const mesa = await abrir('flota', { opciones: { salvo: true, starts: 'seat0' } });
  mesa.poner(combate);
  for (const casilla of [11, 33, 55, 77]) await casillas(mesa).nth(casilla).tap();
  await expect(mesa.boton('Fuego 4/5')).toBeDisabled();
  await casillas(mesa).nth(99).tap();
  await mesa.boton('Fuego 5/5').tap();
  await expect.poll(() => [...mesa.sala.mesa.state.shots[1]].filter((marca) => marca !== '.').length).toBe(5);
});

for (const tam of MEDIDAS) {
  test(`the sea fits at ${tam.join('x')}`, async ({ abrir }) => {
    const mesa = await abrir('flota', { tam, opciones: { fleet: 'espanola' } });
    mesa.poner(combate);
    await mesa.page.waitForTimeout(500);
    await mesa.cabe();
  });
}

test('the table menu offers to resign on your turn and keeps the seat', async ({ abrir }) => {
  const mesa = await abrir('flota', { opciones: { starts: 'seat0' } });
  mesa.poner(combate);
  mesa.poner((estado) => Object.assign(estado, { current: 1 }));
  const resign = async () => {
    await mesa.boton('Menú').tap();
    await mesa.boton('Rendirse').tap();
  };
  await resign();
  await expect(mesa.marco.getByText('¿Te rindes?')).toHaveCount(0);
  mesa.poner((estado) => Object.assign(estado, { current: 0 }));
  await resign();
  await expect(mesa.marco.getByText('¿Te rindes?')).toBeVisible();
  await mesa.boton('Rendirse').tap();
  await expect.poll(() => mesa.sala.mesa.state.over?.reason).toBe('resign');
  expect(mesa.sala.mesa.state.over.winners).toEqual([1]);
  await expect(mesa.boton('Revancha')).toBeVisible();
});
