import { expect, test } from '@playwright/test';
import { abrirDuelo, MOVIL, partidaEntera } from './banco-duelos.mjs';

const tablero = (raiz) => Array.from({ length: 42 }, (_nada, i) => raiz.querySelector(`[data-celda="${i}"]`)?.dataset.de ?? '.').join('');

test.describe('four in a row on a 360 px phone', () => {
  test.use({ viewport: MOVIL });
  let duelo;
  test.afterEach(() => duelo?.banco.cerrar());

  test('a whole game played with the finger ends with the line drawn', async ({ page }) => {
    duelo = await abrirDuelo(page, 'cuatro');
    await partidaEntera(page, duelo, { semilla: 8, pintar: tablero, jugar: ({ cols }, elegir) => duelo.dosToques(elegir(cols)) });
    await expect(duelo.marco.locator('.mz-final')).toBeVisible();
    await expect(duelo.marco.locator('.cu-gana')).toHaveCount(new Set(duelo.vista().lines.flat()).size);
  });

  test('one tap or a quick double tap only aims; sliding changes the column', async ({ page }) => {
    duelo = await abrirDuelo(page, 'cuatro');
    await duelo.tocar(2);
    await duelo.tocar(5);
    await duelo.tocar(5);
    await page.waitForTimeout(300);
    expect(duelo.vista().history).toEqual([]);
    await expect(duelo.casilla(5)).toHaveClass(/cu-mira/);
    const cdp = await page.context().newCDPSession(page);
    const dedo = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
    const caja = await duelo.casilla(5).boundingBox();
    const [x, y] = [caja.x + caja.width / 2, caja.y + 200];
    await dedo('touchStart', x, y);
    for (let i = 1; i <= 8; i += 1) await dedo('touchMove', x - (caja.width * 4 * i) / 8, y);
    await dedo('touchEnd');
    await expect(duelo.casilla(1)).toHaveClass(/cu-mira/);
    expect(duelo.vista().history).toEqual([]);
    await page.waitForTimeout(300);
    await duelo.tocar(1);
    await expect.poll(() => duelo.vista().history).toEqual([1]);
  });

  test('a full column says so and does not lose the turn', async ({ page }) => {
    duelo = await abrirDuelo(page, 'cuatro');
    for (let i = 0; i < 3; i += 1) {
      await duelo.dosToques(0);
      await duelo.pintada(tablero);
      duelo.rival({ type: 'drop', col: 0 });
      await duelo.pintada(tablero);
    }
    await page.waitForTimeout(200);
    await duelo.tocar(0);
    await expect(duelo.marco.locator('.du-aviso')).toContainText('llena');
    expect(duelo.vista().turn).toEqual([0]);
  });

  test('the keyboard drops a disc', async ({ page }) => {
    duelo = await abrirDuelo(page, 'cuatro');
    await duelo.casilla(0).focus();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter');
    await expect.poll(() => duelo.vista().history).toEqual([2]);
  });
});
