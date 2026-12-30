import { expect, MEDIDAS, test, tocar } from './dedo.mjs';

test('an oca game is played to the end with the finger', async ({ abrir }) => {
  const mesa = await abrir('oca', { ritmo: 60 });
  mesa.poner((estado) => {
    estado.current = 0;
    estado.players[0].at = 40;
    estado.players[1].at = 5;
  });
  await mesa.jugar(() => tocar(mesa.marco.locator('.oc-dados:enabled')));
});

test('the dice cannot be rolled when it is not my turn', async ({ abrir }) => {
  const mesa = await abrir('oca');
  mesa.poner((estado) => {
    estado.current = 1;
  });
  await expect(mesa.marco.locator('.oc-dados')).toBeDisabled();
});

for (const tam of MEDIDAS) {
  test(`six tokens share one oca square at ${tam.join('x')}`, async ({ abrir }) => {
    const mesa = await abrir('oca', { tam, asientos: 6 });
    mesa.poner((estado) => {
      estado.current = 0;
      for (const jugador of estado.players) jugador.at = 18;
    });
    await mesa.cabe();
  });
}
