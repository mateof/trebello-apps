import { expect, test } from '@playwright/test';
import { abrirDuelo, MOVIL, partidaEntera } from './banco-duelos.mjs';
import { engine } from './mesa.mjs';

const damas = engine('damas', 'Damas');
const tablero = (raiz) => {
  const lado = Number(raiz.querySelector('.da-tablero').style.getPropertyValue('--n'));
  return Array.from({ length: lado * lado }, (_nada, i) => raiz.querySelector(`[data-casilla="${i}"] .da-ficha`)?.dataset.letra ?? '.').join('');
};

test.describe('draughts on a 360 px phone', () => {
  test.use({ viewport: MOVIL });
  let duelo;
  test.afterEach(() => duelo?.banco.cerrar());
  const colocar = async (piezas, lado = 8) => {
    const celdas = Array(lado * lado).fill('.');
    for (const [i, pieza] of Object.entries(piezas)) celdas[i] = pieza;
    duelo.poner(damas.start(duelo.sala.mesa.context(null, true), () => {}, celdas.join(''), 'w', 0));
    await duelo.pintada(tablero);
  };

  for (const variant of ['espanola', 'internacional']) {
    test(`a whole ${variant} game played with the finger`, async ({ page }) => {
      test.setTimeout(300000);
      duelo = await abrirDuelo(page, 'damas', { opciones: { variant, starts: 'seat0' } });
      await partidaEntera(page, duelo, {
        semilla: 4,
        tope: 90,
        pintar: tablero,
        async jugar({ moves }, elegir) {
          const { path } = elegir(moves);
          const total = duelo.vista().history.length;
          await duelo.tocar(path[0]);
          await duelo.tocar(path.at(-1));
          for (let i = 0; i < 6 && duelo.sala.status === 'playing' && duelo.vista().history.length === total; i += 1) {
            await page.waitForTimeout(150);
            if (duelo.vista().history.length !== total) break;
            const camino = duelo.marco.locator('.fx-destino').first();
            if (await camino.count()) await camino.tap({ force: true });
          }
        },
      });
    });
  }

  test('with two routes to the same square the player chooses the way', async ({ page }) => {
    duelo = await abrirDuelo(page, 'damas');
    await colocar({ 52: 'w', 43: 'b', 45: 'b', 27: 'b', 29: 'b', 9: 'b' });
    await duelo.tocar(52);
    await expect(duelo.marco.locator('.da-presa')).toHaveCount(4);
    await duelo.tocar(20);
    await expect(duelo.marco.locator('.du-aviso')).toContainText('más de un camino');
    expect(duelo.vista().history).toHaveLength(0);
    await expect(duelo.marco.locator('.fx-destino')).toHaveCount(2);
    await duelo.tocar(38);
    await duelo.pintada(tablero);
    expect(duelo.vista().last.path).toEqual([52, 38, 20]);
    await expect(duelo.casilla(27).locator('.da-ficha')).toHaveCount(1);
  });

  test('a piece that cannot capture explains that capturing is compulsory', async ({ page }) => {
    duelo = await abrirDuelo(page, 'damas');
    await colocar({ 52: 'w', 43: 'b', 63: 'w', 9: 'b' });
    await expect(duelo.marco.locator('.da-come')).toHaveCount(1);
    await expect(duelo.marco.locator('.mz-estado')).toContainText('tienes que comer');
    await duelo.tocar(63);
    await expect(duelo.marco.locator('.du-aviso')).toContainText('Tienes que comer');
    await expect(duelo.marco.locator('.fx-destino')).toHaveCount(0);
  });

  for (const [width, height] of [[360, 640], [640, 360]]) {
    test(`notices and draw offers never cover the board at ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      duelo = await abrirDuelo(page, 'damas');
      const pisa = (nota) => duelo.marco.locator('.du').evaluate((du, clase) => {
        const [tabla, caja] = ['.da-tablero', clase].map((uno) => du.querySelector(uno).getBoundingClientRect());
        return Math.min(tabla.right, caja.right) - Math.max(tabla.left, caja.left) > 4 && Math.min(tabla.bottom, caja.bottom) - Math.max(tabla.top, caja.top) > 4;
      }, nota);
      await duelo.tocar(63);
      await duelo.marco.locator('.du-aviso').waitFor();
      await page.waitForTimeout(500);
      expect(await pisa('.du-aviso')).toBe(false);
      const [{ path }] = duelo.vista().legal.moves;
      await duelo.tocar(path[0]);
      await duelo.tocar(path.at(-1));
      await expect.poll(() => duelo.vista(1).legal).not.toBeNull();
      duelo.rival({ type: 'offer_draw' });
      duelo.rival({ type: 'move', path: duelo.vista(1).legal.moves[0].path });
      await duelo.marco.locator('.du-oferta').waitFor();
      await page.waitForTimeout(700);
      expect(await pisa('.du-oferta')).toBe(false);
    });
  }

  test('a man that reaches the end becomes a king', async ({ page }) => {
    duelo = await abrirDuelo(page, 'damas');
    await colocar({ 9: 'w', 54: 'b' });
    await duelo.tocar(9);
    await duelo.tocar(0);
    await duelo.pintada(tablero);
    await expect(duelo.casilla(0).locator('.da-ficha')).toHaveAttribute('data-letra', 'W');
    await expect(duelo.casilla(0)).toHaveAttribute('aria-label', /dama blanca/);
  });

  test('on the 10 by 10 board the lens picks a square and a drag moves a piece', async ({ page }) => {
    duelo = await abrirDuelo(page, 'damas', { opciones: { variant: 'internacional', starts: 'seat0' } });
    const cdp = await page.context().newCDPSession(page);
    const dedo = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
    const centro = async (i) => {
      const { x, y, width, height } = await duelo.casilla(i).boundingBox();
      return [x + width / 2, y + height / 2];
    };
    const { path: [from, to] } = duelo.vista().legal.moves[0];
    await duelo.tocar(from);
    const [x, y] = await centro(to);
    await dedo('touchStart', x, y);
    await page.waitForTimeout(320);
    await expect(duelo.marco.locator('.fx-lupa')).toHaveCount(1);
    await dedo('touchEnd');
    await expect.poll(() => duelo.vista().last?.path).toEqual([from, to]);
    duelo.rival({ type: 'move', path: duelo.vista(1).legal.moves[0].path });
    await duelo.pintada(tablero);
    const segunda = duelo.vista().legal.moves[0].path;
    const [x1, y1] = await centro(segunda[0]);
    const [x2, y2] = await centro(segunda.at(-1));
    await dedo('touchStart', x1, y1);
    for (let i = 1; i <= 8; i += 1) await dedo('touchMove', x1 + ((x2 - x1) * i) / 8, y1 + ((y2 + 46 - y1) * i) / 8);
    await expect(duelo.marco.locator('.fx-lupa')).toHaveCount(0);
    await dedo('touchEnd');
    await expect.poll(() => duelo.vista().history.length).toBe(3);
    await duelo.pintada(tablero);
    expect(duelo.errores).toEqual([]);
  });
});
