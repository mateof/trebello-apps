import { expect } from '@playwright/test';
import { Partida } from '../../baraja/tests/pantallas-b.mjs';

export { canto, rapido, TAMANOS } from '../../baraja/tests/pantallas-b.mjs';

export class PartidaFrancesa extends Partida {
  abrir(page, datos = {}, espera) {
    return super.abrir(page, { app: 'francesa', ...datos }, espera);
  }

  async plena() {
    await this.marco.locator('.mz-barra button').last().tap();
    await this.page.waitForTimeout(700);
  }

  async limpio(bloques, selector) {
    expect(await this.solapes(bloques)).toEqual([]);
    await this.cabe(selector);
    expect(this.errores).toEqual([]);
  }

  async arrastrar(desde, hasta) {
    const cdp = await this.page.context().newCDPSession(this.page);
    const centro = async (nodo) => {
      const caja = await nodo.boundingBox();
      return [caja.x + Math.min(caja.width / 2, 12), caja.y + caja.height / 2];
    };
    const [x, y] = await centro(desde);
    const [a, b] = await centro(hasta);
    const dedo = (type, ...punto) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: punto.length ? [{ x: punto[0], y: punto[1] }] : [] });
    await dedo('touchStart', x, y);
    for (let paso = 1; paso <= 12; paso += 1) await dedo('touchMove', x + ((a - x) * paso) / 12, y + ((b - y) * paso) / 12);
    await dedo('touchEnd');
    await this.page.waitForTimeout(600);
  }
}

export const baraja = (barajas = 1) => Array.from({ length: barajas }, (_, copia) => ['', 'b', 'c'][copia]).flatMap((copia) => ['p', 'h', 't', 'd'].flatMap((palo) => Array.from({ length: 13 }, (_, i) => `${palo}${i + 1}${copia}`)).concat(barajas > 1 ? [`j1${copia}`, `j2${copia}`] : []));

export const faltan = (barajas, ...usadas) => {
  const fuera = new Set(usadas.flat(2));
  return baraja(barajas).filter((carta) => !fuera.has(carta));
};
