import { expect, MEDIDAS, test, tocar } from './dedo.mjs';

const hombres = (puntos) => Array.from({ length: 26 }, (_nada, i) => puntos[i] ?? 0);
const turno = (estado, mias, suyas) => Object.assign(estado, { current: 0, phase: 'roll', dice: [], moves: [], men: [hombres(mias), hombres(suyas)] });

test('a backgammon game is played to the end with the finger', async ({ abrir }) => {
  const mesa = await abrir('backgammon', { ritmo: 60 });
  mesa.poner((estado) => turno(estado, { 7: 1, 3: 2, 2: 2, 0: 10 }, { 24: 2, 13: 5, 8: 3, 6: 5 }));
  await mesa.jugar(async () => {
    if (await tocar(mesa.marco.locator('.bg-dados:enabled'))) return;
    if (await tocar(mesa.marco.getByRole('button', { name: /^(Con|Mover|Sacar)/ }))) return;
    await tocar(mesa.marco.locator('.bg-puede'));
  });
  expect(mesa.sala.mesa.state.over ?? mesa.sala.mesa.result).toBeTruthy();
});

test('hitting a lone piece sends it to the bar', async ({ abrir }) => {
  const mesa = await abrir('backgammon');
  mesa.poner((estado) => turno(estado, { 13: 1, 8: 3, 6: 6, 5: 5 }, { 16: 1, 13: 6, 8: 2, 5: 3, 6: 3 }));
  mesa.trucar([4, 1]);
  await mesa.boton('Tirar').tap();
  await mesa.marco.locator('.bg-puede[data-desde="13"]').tap();
  await mesa.marco.locator('.bg-punto.fx-destino[data-come]').tap();
  await expect.poll(() => mesa.sala.mesa.state.men[1][25]).toBe(1);
});

test('refusing a double ends the game and shows the recount', async ({ abrir }) => {
  const mesa = await abrir('backgammon', { opciones: { points: 5, cube: true } });
  await mesa.marco.locator('.bg-puede').first().waitFor();
  mesa.poner((estado) => Object.assign(estado, { current: 0, phase: 'double', cube: { value: 2, owner: 1 } }));
  await mesa.boton('No').tap();
  await expect(mesa.marco.locator('.bg-panel')).toContainText('2 / 5');
  await expect(mesa.boton('Seguir')).toBeVisible();
});

for (const tam of MEDIDAS) {
  test(`tall backgammon stacks fit at ${tam.join('x')}`, async ({ abrir }) => {
    const mesa = await abrir('backgammon', { tam });
    mesa.poner((estado) => turno(estado, { 6: 12, 5: 3 }, { 6: 12, 5: 3 }));
    await expect(mesa.marco.locator('.bg-ficha em').first()).toHaveText('12');
    await mesa.page.waitForTimeout(400);
    await mesa.cabe();
  });
}

test('the table menu offers to resign on your turn and keeps the seat', async ({ abrir }) => {
  const mesa = await abrir('backgammon', { opciones: {} });
  mesa.poner((estado) => Object.assign(estado, { phase: 'roll', current: 1 }));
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
