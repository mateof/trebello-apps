import { expect, test } from '@playwright/test';
import { abrirDuelo, MOVIL, partidaEntera } from './banco-duelos.mjs';

const tablero = (raiz) => Array.from({ length: 24 }, (_nada, i) => raiz.querySelector(`[data-casilla="${i}"] .mo-ficha`)?.dataset.de ?? '.').join('');

test.describe('nine men’s morris on a 360 px phone', () => {
  test.use({ viewport: MOVIL });
  let duelo;
  test.afterEach(() => duelo?.banco.cerrar());

  test('a whole game played with the finger goes through its phases', async ({ page }) => {
    test.setTimeout(300000);
    duelo = await abrirDuelo(page, 'molino');
    await partidaEntera(page, duelo, {
      semilla: 6,
      tope: 120,
      pintar: tablero,
      async jugar({ place, remove, moves }, elegir) {
        if (!moves) {
          await duelo.dosToques(elegir(place ?? remove));
          return;
        }
        const { from, to } = elegir(moves);
        await duelo.tocar(from);
        await duelo.tocar(to);
      },
    });
  });

  test('a mill lights up and lets you choose only the pieces outside a mill', async ({ page }) => {
    duelo = await abrirDuelo(page, 'molino');
    duelo.poner({ ...duelo.sala.mesa.state, board: '00......111....1........', hand: [7, 5] });
    await duelo.pintada(tablero);
    await duelo.dosToques(2);
    await expect(duelo.marco.locator('.mo-diana')).toHaveCount(1);
    await expect(duelo.marco.locator('.mo-candado')).toHaveCount(3);
    await expect(duelo.marco.locator('.mo-molino')).toHaveCount(2);
    await duelo.tocar(8);
    await expect(duelo.marco.locator('.du-aviso')).toContainText('está en un molino');
    await duelo.tocar(15);
    expect(duelo.vista().phase).toBe('remove');
    await page.waitForTimeout(290);
    await duelo.tocar(15);
    await duelo.pintada(tablero);
    await expect(duelo.marco.locator('.du-mia .mo-presas i')).toHaveCount(1);
  });

  test('with three pieces the player flies anywhere', async ({ page }) => {
    duelo = await abrirDuelo(page, 'molino');
    duelo.poner({ ...duelo.sala.mesa.state, board: '0..0....1.11......0..1..', hand: [0, 0], phase: 'move' });
    await duelo.pintada(tablero);
    await expect(duelo.marco.locator('.mz-estado')).toContainText('vuela');
    await duelo.tocar(0);
    await expect(duelo.marco.locator('.fx-destino')).toHaveCount(17);
    await duelo.tocar(20);
    await duelo.pintada(tablero);
  });

  test('turning the phone keeps the whole board on screen', async ({ page }) => {
    duelo = await abrirDuelo(page, 'molino');
    for (const viewport of [{ width: 640, height: 360 }, { width: 844, height: 390 }, { width: 390, height: 844 }, { width: 1280, height: 800 }]) {
      await page.setViewportSize(viewport);
      await page.waitForTimeout(250);
      for (const pieza of ['.du-centro', '.du-mia', '.du-suya', '.du-mando']) await expect(duelo.marco.locator(pieza)).toBeInViewport({ ratio: 0.98 });
    }
    expect(duelo.errores).toEqual([]);
  });
});
