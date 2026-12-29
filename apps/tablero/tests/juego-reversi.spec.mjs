import { expect, test } from '@playwright/test';
import { abrirDuelo, MOVIL, partidaEntera } from './banco-duelos.mjs';

const tablero = (raiz) => Array.from({ length: 64 }, (_nada, i) => {
  const ficha = raiz.querySelector(`[data-casilla="${i}"] .re-disco`);
  return ficha ? (ficha.classList.contains('re-negra') ? '0' : '1') : '.';
}).join('');

test.describe('reversi on a 360 px phone', () => {
  test.use({ viewport: MOVIL });
  let duelo;
  test.afterEach(() => duelo?.banco.cerrar());

  test('a whole game played with the finger keeps the score', async ({ page }) => {
    test.setTimeout(240000);
    duelo = await abrirDuelo(page, 'reversi');
    await partidaEntera(page, duelo, { semilla: 9, pintar: tablero, jugar: ({ moves }, elegir) => duelo.dosToques(elegir(moves).at) });
    const { discs } = duelo.vista();
    await expect(duelo.marco.locator('.mz-final')).toBeVisible({ timeout: 10000 });
    await expect(duelo.marco.locator('.du-mia b')).toHaveText(String(discs[0]));
    await expect(duelo.marco.locator('.du-suya b')).toHaveText(String(discs[1]));
  });

  test('the first tap shows which discs turn and an impossible square is explained', async ({ page }) => {
    duelo = await abrirDuelo(page, 'reversi');
    const [{ at, flips }] = duelo.vista().legal.moves;
    await duelo.tocar(at);
    await expect(duelo.marco.locator('.re-vuelca')).toHaveCount(flips.length);
    expect(duelo.vista().history).toEqual([]);
    await duelo.tocar(0);
    await expect(duelo.marco.locator('.du-aviso')).toContainText('no encierras');
    await expect(duelo.marco.locator('.re-vuelca')).toHaveCount(0);
  });

  test('a player with no move is told that the turn passes', async ({ page }) => {
    duelo = await abrirDuelo(page, 'reversi');
    const estado = duelo.sala.mesa.state;
    const vacia = '.'.repeat(64).split('');
    Object.assign(vacia, { 1: '1', 2: '0', 57: '1', 58: '1', 59: '1', 60: '1', 61: '1', 62: '1', 63: '0' });
    duelo.poner({ ...estado, board: vacia.join(''), moves: [{ at: 0, flips: [1] }, { at: 56, flips: [57, 58, 59, 60, 61, 62] }] });
    await duelo.pintada(tablero);
    await duelo.dosToques(0);
    await expect(duelo.marco.locator('.mz-globo', { hasText: 'Paso' })).toBeVisible();
    expect(duelo.vista().turn).toEqual([0]);
  });

  test('hints can be hidden', async ({ page }) => {
    duelo = await abrirDuelo(page, 'reversi');
    await duelo.marco.getByRole('button', { name: /cuántas fichas/ }).tap();
    await expect(duelo.marco.locator('.re-pistas')).toHaveCount(0);
  });
});
