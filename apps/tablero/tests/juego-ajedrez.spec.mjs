import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import { expect, test } from '@playwright/test';
import { randomFrom } from '../../../tests/harness/rules.mjs';
import { abrirDuelo, MOVIL, partidaEntera } from './banco-duelos.mjs';
import { quickTable } from './mesa.mjs';

const de = (nombre) => (8 - Number(nombre[1])) * 8 + 'abcdefgh'.indexOf(nombre[0]);
const tablero = (raiz) => Array.from({ length: 64 }, (_nada, i) => raiz.querySelector(`[data-casilla="${i}"] .ax-pieza`)?.dataset.letra ?? '.').join('');

function cargarRepaso() {
  const contexto = createContext({ T: {}, Nucleo: { estilo() {} }, Mesa: { registrar() {} }, encodeURIComponent });
  contexto.T = new Proxy({}, { get: () => 'RDTAC' });
  for (const modulo of ['duelo', 'juego-ajedrez']) runInContext(readFileSync(new URL(`../code/${modulo}.js`, import.meta.url), 'utf8'), contexto);
  return runInContext('AjedrezPartida', contexto);
}

test('looking back rebuilds every position of the game from its notation', () => {
  const repaso = cargarRepaso();
  for (let semilla = 1; semilla <= 12; semilla += 1) {
    const mesa = quickTable('ajedrez', { seed: semilla });
    const { int } = randomFrom(semilla);
    const tableros = [mesa.view(0).board];
    for (let i = 0; i < 220 && !mesa.result(); i += 1) {
      const [asiento] = mesa.turn();
      const jugadas = mesa.view(asiento).legal.moves;
      const { from, to, promotion } = jugadas[int(jugadas.length)];
      mesa.act(asiento, { type: 'move', from, to, ...(promotion ? { promotion: 'qrbn'[int(4)] } : {}) });
      tableros.push(mesa.view(0).board);
    }
    expect(repaso.posiciones(mesa.view(0).history).map((posicion) => posicion.tablero)).toEqual(tableros);
  }
});

test.describe('chess on a 360 px phone', () => {
  test.use({ viewport: MOVIL });
  let duelo;
  test.afterEach(() => duelo?.banco.cerrar());
  const mover = async (jugada) => {
    const antes = duelo.vista().history.length;
    await duelo.tocar(de(jugada.slice(0, 2)));
    await duelo.tocar(de(jugada.slice(2)));
    await expect.poll(() => duelo.vista().history.length).toBe(antes + 1);
    await duelo.pintada(tablero);
  };
  const rival = async (jugada) => {
    duelo.rival({ type: 'move', from: de(jugada.slice(0, 2)), to: de(jugada.slice(2)) });
    await duelo.pintada(tablero);
  };

  test('a whole random game played with the finger', async ({ page }) => {
    test.setTimeout(240000);
    duelo = await abrirDuelo(page, 'ajedrez');
    await partidaEntera(page, duelo, {
      semilla: 5,
      tope: 70,
      pintar: tablero,
      async jugar({ moves }, elegir) {
        const { from, to, promotion } = elegir(moves);
        await duelo.tocar(from);
        await duelo.tocar(to);
        if (promotion) await duelo.marco.locator('.mz-opcion').first().tap();
      },
    });
  });

  test('playing black turns the board and mate knocks the king over', async ({ page }) => {
    duelo = await abrirDuelo(page, 'ajedrez', { opciones: { starts: 'seat1' } });
    const arriba = await duelo.casilla(de('e1')).boundingBox();
    const abajo = await duelo.casilla(de('e8')).boundingBox();
    expect(abajo.y).toBeGreaterThan(arriba.y);
    await rival('f2f3');
    await mover('e7e5');
    await rival('g2g4');
    await mover('d8h4');
    await expect(duelo.marco.locator('.ax-caida')).toHaveAttribute('data-letra', 'K');
    await expect(duelo.marco.locator('.mz-final')).toContainText('Has ganado');
    await expect(duelo.marco.locator('.mz-final')).toContainText('Jaque mate');
    expect(duelo.errores).toEqual([]);
  });

  test('a pawn asks what to become and can change its mind', async ({ page }) => {
    duelo = await abrirDuelo(page, 'ajedrez');
    for (const [mia, suya] of [['a2a4', 'b7b5'], ['a4b5', 'a7a6'], ['b5a6', 'h7h6'], ['a6a7', 'h6h5']]) {
      await mover(mia);
      await rival(suya);
    }
    await duelo.tocar(de('a7'));
    await duelo.tocar(de('b8'));
    await duelo.marco.locator('.mz-hoja .mz-redondo').tap();
    await page.waitForTimeout(400);
    expect(duelo.vista().board[de('a7')]).toBe('P');
    await duelo.tocar(de('a7'));
    await duelo.tocar(de('b8'));
    await duelo.marco.locator('.mz-opcion').nth(3).tap();
    await duelo.pintada(tablero);
    expect(duelo.vista().board[de('b8')]).toBe('N');
  });

  test('castling and en passant move and remove the right pieces', async ({ page }) => {
    duelo = await abrirDuelo(page, 'ajedrez');
    for (const [mia, suya] of [['e2e4', 'a7a6'], ['e4e5', 'd7d5'], ['e5d6', 'a6a5'], ['g1f3', 'a5a4'], ['f1e2', 'a4a3']]) {
      await mover(mia);
      await rival(suya);
    }
    await mover('e1g1');
    expect(duelo.vista().board.slice(60)).toBe('.RK.');
    await expect(duelo.marco.locator('.du-mia .ax-presa')).toHaveCount(1);
  });

  test('in check only the moves that save the king are allowed and the reason is shown', async ({ page }) => {
    duelo = await abrirDuelo(page, 'ajedrez');
    await mover('e2e4');
    await rival('e7e5');
    await mover('f2f3');
    await rival('d8h4');
    await expect(duelo.casilla(de('e1'))).toHaveClass(/ax-jaque/);
    await expect(duelo.casilla(de('e1'))).toHaveAttribute('aria-label', /Jaque/);
    await duelo.tocar(de('b1'));
    await expect(duelo.marco.locator('.fx-destino')).toHaveCount(0);
    await expect(duelo.marco.locator('.du-aviso')).toContainText('no puede proteger a tu rey');
    await duelo.tocar(de('g2'));
    await expect(duelo.marco.locator('.fx-destino')).toHaveCount(1);
  });

  test('looking back does not let you play and a new move returns to the game', async ({ page }) => {
    duelo = await abrirDuelo(page, 'ajedrez');
    await mover('e2e4');
    await rival('e7e5');
    await duelo.marco.getByRole('button', { name: 'Repasar la partida' }).tap();
    await duelo.marco.getByRole('button', { name: 'Jugada anterior' }).tap();
    await expect(duelo.casilla(de('e5')).locator('.ax-pieza')).toHaveCount(0);
    await duelo.tocar(de('d2'));
    await expect(duelo.marco.locator('.fx-destino')).toHaveCount(0);
    await duelo.marco.getByRole('button', { name: 'Volver', exact: true }).tap();
    await duelo.pintada(tablero);
    await mover('d2d4');
    await duelo.marco.getByRole('button', { name: 'Repasar la partida' }).tap();
    await duelo.marco.locator('.ax-jugada').tap();
    await duelo.marco.locator('.ax-ir').first().tap();
    await expect(duelo.casilla(de('d4')).locator('.ax-pieza')).toHaveCount(0);
    await rival('e5d4');
    await expect(duelo.marco.locator('.ax-pasado')).toHaveCount(0);
  });

  test('a draw is offered, refused and accepted', async ({ page }) => {
    duelo = await abrirDuelo(page, 'ajedrez');
    await duelo.marco.getByRole('button', { name: 'Tablas o rendirse' }).tap();
    await duelo.marco.getByRole('button', { name: /Ofrecer tablas/ }).tap();
    await expect.poll(() => duelo.vista().draw.by).toBe(0);
    await expect(duelo.marco.locator('dialog')).toHaveCount(0);
    await mover('e2e4');
    duelo.rival({ type: 'decline_draw' });
    await rival('e7e5');
    await mover('d2d4');
    duelo.rival({ type: 'offer_draw' });
    await rival('d7d6');
    await expect(duelo.marco.locator('.du-oferta')).toContainText('te ofrece tablas');
    await duelo.marco.getByRole('button', { name: 'Aceptar' }).tap();
    await expect(duelo.marco.locator('.mz-final')).toContainText('mutuo acuerdo');
    expect(duelo.errores).toEqual([]);
  });

  test('the clock of the player to move runs down and the other one waits', async ({ page }) => {
    duelo = await abrirDuelo(page, 'ajedrez', { opciones: { starts: 'seat0', clock: '3+2' } });
    const [suyo, mio] = [duelo.marco.locator('.du-suya .ax-reloj'), duelo.marco.locator('.du-mia .ax-reloj')];
    await expect(suyo).toHaveText('3:00');
    await expect(mio).toHaveText(/^2:5\d$/);
    await expect(mio).toHaveAttribute('data-anda', '');
    await expect(suyo).not.toHaveAttribute('data-anda', '');
  });

  test('someone watching sees the same board and cannot touch it', async ({ page, context }) => {
    duelo = await abrirDuelo(page, 'ajedrez');
    await mover('e2e4');
    const otra = await context.newPage();
    await otra.goto(`${duelo.base}/jugador?persona=p3&room=${duelo.sala.code}`);
    await otra.getByRole('button', { name: 'Mirar', exact: true }).click({ timeout: 10000 });
    await otra.locator('.du').waitFor({ timeout: 10000 });
    await expect.poll(() => otra.locator('.du').evaluate(tablero)).toBe(duelo.vista().board);
    await otra.locator(`[data-casilla="${de('e7')}"]`).tap({ force: true });
    await expect(otra.locator('.fx-destino')).toHaveCount(0);
    await expect(otra.locator('.du-mando button:visible')).toHaveCount(1);
  });
});
