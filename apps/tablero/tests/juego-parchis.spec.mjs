import { expect, MEDIDAS, test, tocar } from './dedo.mjs';

const turno = (estado, piezas) => {
  Object.assign(estado, { current: 0, phase: 'roll', dice: [], moves: [], streak: 0, pieces: piezas, arrivals: piezas.map((fila) => fila.map(() => 1)) });
};

test('a parchis game is played to the end with the finger', async ({ abrir }) => {
  const mesa = await abrir('parchis', { ritmo: 60 });
  mesa.poner((estado) => turno(estado, [[71, 71, 71, 56], [71, 1, 2, 3]]));
  mesa.trucar([5]);
  await mesa.jugar(async () => {
    if (await tocar(mesa.marco.locator('.pc-destino'))) return;
    if (await tocar(mesa.marco.locator('.pc-dados:enabled'))) return;
    await tocar(mesa.marco.locator('.pc-chip'));
  });
});

test('capturing sends the rival piece home and needs two taps', async ({ abrir }) => {
  const mesa = await abrir('parchis', { asientos: 4 });
  mesa.poner((estado) => turno(estado, [[1, 6, 20, 30], [-1, -1, 71, 65], [-1, -1, 54, 10], [21, 60, 71, 71]]));
  mesa.trucar([3]);
  await mesa.boton('Tirar').tap();
  const come = mesa.marco.locator('.pc-chip:has([data-tipo=come])');
  await come.tap();
  const antes = JSON.stringify(mesa.sala.mesa.state.pieces);
  await mesa.page.waitForTimeout(200);
  expect(JSON.stringify(mesa.sala.mesa.state.pieces)).toBe(antes);
  await mesa.marco.locator('.mz-acciones button').first().tap();
  await expect.poll(() => mesa.sala.mesa.state.pieces.slice(1).flat().filter((casilla) => casilla === -1).length).toBeGreaterThan(4 - 1);
});

for (const tam of MEDIDAS) {
  test(`four parchis players fit at ${tam.join('x')}`, async ({ abrir }) => {
    const mesa = await abrir('parchis', { tam, asientos: 4 });
    await expect(mesa.marco.locator('.pc-ficha')).toHaveCount(16);
    await mesa.cabe();
  });
}

const anuncios = async (mesa) => {
  await mesa.marco.locator('body').evaluate((body) => {
    window.dichos = [];
    new MutationObserver(() => window.dichos.push(body.textContent)).observe(body, { childList: true, characterData: true, subtree: true });
  });
  return (frase) => expect.poll(() => mesa.marco.locator('body').evaluate((_, buscada) => window.dichos.some((texto) => texto.includes(buscada)), frase)).toBe(true);
};

test('passing speaks to you instead of naming you in third person', async ({ abrir }) => {
  const mesa = await abrir('parchis');
  mesa.poner((estado) => turno(estado, [[-1, -1, -1, -1], [71, 1, 2, 3]]));
  mesa.trucar([3]);
  const dicho = await anuncios(mesa);
  await mesa.boton('Tirar').tap();
  await dicho('No puedes mover y pasas.');
});

test('capturing speaks to you instead of naming you in third person', async ({ abrir }) => {
  const mesa = await abrir('parchis', { asientos: 4 });
  mesa.poner((estado) => turno(estado, [[1, 6, 20, 30], [-1, -1, 71, 65], [-1, -1, 54, 10], [21, 60, 71, 71]]));
  mesa.trucar([3]);
  const dicho = await anuncios(mesa);
  await mesa.boton('Tirar').tap();
  await mesa.marco.locator('.pc-chip:has([data-tipo=come])').tap();
  await mesa.marco.locator('.mz-acciones button').first().tap();
  await dicho('Te comes una ficha de');
});
