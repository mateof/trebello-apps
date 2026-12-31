import { expect, test } from '@playwright/test';
import { cellsOf, event, randomFrom, rejection, table } from './reglas-mesa.mjs';

const start = (options = {}) => table('hex', { options: { starts: 'seat0', size: 7, ...options } });

function drawn(rows, seat) {
  const game = start({ swap: false });
  Object.assign(game.state, { board: rows.join(''), current: seat, moves: 9 });
  return game;
}

test.describe('hex rules', () => {
  test('red joins the top with the bottom', () => {
    const game = drawn(['..r....', '..r....', '.r.....', '.r.....', '.r.....', 'r......', '.......'], 0);
    game.act(0, { type: 'place', at: 42 });
    expect(game.result()).toMatchObject({ winners: [0], reason: 'joined' });
    expect(game.view(null).path).toHaveLength(7);
    expect(event(game, 'joined').path).toContain(42);
  });

  test('blue joins the left with the right', () => {
    const game = drawn(['.......', '.......', '...bbb.', 'bbb....', '.......', '.......', '.......'], 1);
    expect(game.act(1, { type: 'place', at: 20 }).result()).toMatchObject({ winners: [1], reason: 'joined' });
  });

  test('cells that only touch by a corner are not joined', () => {
    const game = drawn(['r......', '.r.....', '.r.....', '.r.....', '.r.....', '.r.....', '.......'], 0);
    expect(game.act(0, { type: 'place', at: 43 }).result()).toBeNull();
  });

  test('the second player may take the first stone, only then and only once', () => {
    const game = start().act(0, { type: 'place', at: 24 });
    expect(game.view(1).legal).toEqual({ place: true, swap: true });
    game.act(1, { type: 'swap' });
    expect(game.view(0)).toMatchObject({ red: 1, swapped: true, turn: [0], legal: { swap: false } });
    game.act(0, { type: 'place', at: 0 });
    expect(game.view(0).board[0]).toBe('b');
    expect(rejection(() => game.act(1, { type: 'swap' }))).toBe('no_swap');
    expect(rejection(() => start({ swap: false }).act(0, { type: 'place', at: 24 }).act(1, { type: 'swap' }))).toBe('no_swap');
    expect(rejection(() => start().act(0, { type: 'swap' }))).toBe('no_swap');
  });

  test('a taken cell or one off the board is refused', () => {
    const game = start().act(0, { type: 'place', at: 24 });
    expect(rejection(() => game.act(1, { type: 'place', at: 24 }))).toBe('occupied');
    expect(rejection(() => game.act(1, { type: 'place', at: 49 }))).toBe('bad_action');
  });

  test('every full game has exactly one winner', () => {
    for (const size of [7, 9, 11]) for (let seed = 1; seed <= 12; seed += 1) {
      const random = randomFrom(seed);
      const game = table('hex', { options: { size }, seed }).playOut((now, seat) => {
        const { legal, board } = now.view(seat);
        now.act(seat, legal.swap && random.int(2) ? { type: 'swap' } : { type: 'place', at: random.pick(cellsOf(board)) });
      });
      expect(game.result()).toMatchObject({ draw: false, reason: 'joined' });
    }
  });

  test('leaving, resigning and running out of time lose', () => {
    expect(start().leave(0).result()).toMatchObject({ winners: [1], reason: 'abandon' });
    expect(start().act(0, { type: 'resign' }).result()).toMatchObject({ winners: [1], reason: 'resign' });
    expect(start().timeout(0).result()).toMatchObject({ winners: [1], reason: 'timeout' });
  });
});
