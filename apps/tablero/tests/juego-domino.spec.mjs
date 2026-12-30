import { expect, MEDIDAS, test, tocar } from './dedo.mjs';

const TODAS = Array.from({ length: 7 }, (_nada, a) => Array.from({ length: a + 1 }, (_otra, b) => [a, b])).flat();
const clave = ([a, b]) => `${Math.max(a, b)}-${Math.min(a, b)}`;

function cadena(largo) {
  const usadas = new Set();
  const linea = [];
  const seguir = (extremo) => {
    if (linea.length === largo) return true;
    for (let otro = 0; otro < 7; otro += 1) {
      const nombre = clave([extremo, otro]);
      if (usadas.has(nombre)) continue;
      usadas.add(nombre);
      linea.push({ tile: [extremo, otro], seat: linea.length % 2 });
      if (seguir(otro)) return true;
      linea.pop();
      usadas.delete(nombre);
    }
    return false;
  };
  seguir(6);
  return { linea, libres: TODAS.filter((ficha) => !usadas.has(clave(ficha))) };
}

test('a domino game is played to the end with the finger', async ({ abrir }) => {
  const mesa = await abrir('domino', { ritmo: 60, opciones: { points: 0 } });
  await mesa.jugar(async () => {
    if (await tocar(mesa.marco.getByRole('button', { name: /^(Seguir|Robar)$/ }))) return;
    if (await tocar(mesa.marco.locator('.dm-hueco'))) return;
    await tocar(mesa.marco.locator('.dm-mano .dm-ficha:not([data-no])'));
  });
});

for (const tam of MEDIDAS) {
  test(`a long domino chain and a full hand fit at ${tam.join('x')}`, async ({ abrir }) => {
    const mesa = await abrir('domino', { tam });
    const { linea, libres } = cadena(14);
    mesa.poner((estado) => {
      const resto = [...libres];
      Object.assign(estado, { opening: null, line: linea, origin: 7, current: 0, hands: [resto.splice(0, 12), resto], stock: [], last: { seat: 1, tile: linea.at(-1).tile, side: 'right' } });
    });
    await expect(mesa.marco.locator('.dm-mano .dm-ficha')).toHaveCount(12);
    await expect(mesa.marco.locator('.dm-linea .dm-ficha')).toHaveCount(14);
    await mesa.page.waitForTimeout(700);
    await mesa.cabe();
    const fuera = await mesa.marco.locator('.dm-mesa').evaluate((zona) => {
      const caja = zona.getBoundingClientRect();
      return [...zona.querySelectorAll('.dm-linea .dm-ficha')].filter((nodo) => {
        const { left, right, top, bottom } = nodo.getBoundingClientRect();
        return left < caja.left - 1 || right > caja.right + 1 || top < caja.top - 1 || bottom > caja.bottom + 1;
      }).length;
    });
    expect(fuera).toBe(0);
  });
}
