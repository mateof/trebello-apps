import { expect, test } from '@playwright/test';
import { event, randomFrom, rejection, table, types } from './reglas-mesa.mjs';

function sown(board, options = {}) {
  const game = table('mancala', { options: { starts: 'seat0', ...options } });
  game.state.board = board;
  return game;
}

test.describe('mancala rules', () => {
  test('sows one by one to the right and skips the store of the other', () => {
    const game = sown([1, 0, 0, 0, 0, 9, 0, 4, 4, 4, 4, 4, 4, 0]);
    game.act(0, { type: 'sow', pit: 5 });
    expect(event(game, 'sow').path).toEqual([6, 7, 8, 9, 10, 11, 12, 0, 1]);
    expect(game.view(0).board).toEqual([2, 0, 0, 0, 0, 0, 7, 5, 5, 5, 5, 0, 5, 0]);
  });

  test('ending in your own store gives another turn', () => {
    const game = table('mancala', { options: { starts: 'seat0' } }).act(0, { type: 'sow', pit: 2 });
    expect(types(game)).toEqual(['sow', 'again']);
    expect(game.turn()).toEqual([0]);
    expect(game.act(0, { type: 'sow', pit: 0 }).turn()).toEqual([1]);
  });

  test('ending in an empty pit of your own takes the seeds in front, unless the table says no', () => {
    const board = [1, 0, 3, 0, 0, 0, 0, 2, 2, 2, 2, 6, 2, 0];
    expect(sown([...board]).act(0, { type: 'sow', pit: 0 }).view(0).board).toEqual([0, 0, 3, 0, 0, 0, 7, 2, 2, 2, 2, 0, 2, 0]);
    expect(sown([...board], { capture: false }).act(0, { type: 'sow', pit: 0 }).view(0).board[11]).toBe(6);
    const nothing = [1, 0, 3, 0, 0, 0, 0, 2, 2, 2, 2, 0, 2, 0];
    expect(sown(nothing).act(0, { type: 'sow', pit: 0 }).view(0).board[1]).toBe(1);
  });

  test('when a side runs out, the seeds left go to their owner or to who ran out', () => {
    const board = [0, 0, 0, 0, 0, 1, 20, 3, 0, 0, 0, 0, 2, 22];
    expect(sown([...board]).act(0, { type: 'sow', pit: 5 }).result()).toMatchObject({ winners: [1], scores: [21, 27] });
    expect(sown([...board], { rest: 'finisher' }).act(0, { type: 'sow', pit: 5 }).result()).toMatchObject({ winners: [0], scores: [26, 22] });
  });

  test('only your own pits with seeds can be sown', () => {
    const game = sown([0, 4, 4, 4, 4, 4, 0, 4, 4, 4, 4, 4, 4, 0]);
    expect(game.view(0).legal.pits).toEqual([1, 2, 3, 4, 5]);
    expect(rejection(() => game.act(0, { type: 'sow', pit: 0 }))).toBe('empty_pit');
    expect(rejection(() => game.act(0, { type: 'sow', pit: 8 }))).toBe('not_your_pit');
    expect(rejection(() => game.act(0, { type: 'sow', pit: 20 }))).toBe('bad_action');
  });

  test('no seed is ever lost and every game ends', () => {
    for (const seeds of [3, 4, 5, 6]) for (const capture of [true, false]) {
      const random = randomFrom(seeds);
      const game = table('mancala', { options: { seeds, capture }, seed: seeds }).playOut((now, seat) => {
        now.act(seat, { type: 'sow', pit: random.pick(now.view(seat).legal.pits) });
        expect(now.state.board.reduce((total, pit) => total + pit, 0)).toBe(seeds * 12);
      });
      expect(game.result().scores.reduce((total, score) => total + score, 0)).toBe(seeds * 12);
    }
  });

  test('leaving, resigning and running out of time lose', () => {
    const start = () => table('mancala', { options: { starts: 'seat0' } });
    expect(start().leave(1).result()).toMatchObject({ winners: [0], reason: 'abandon' });
    expect(start().act(0, { type: 'resign' }).result()).toMatchObject({ winners: [1], reason: 'resign' });
    expect(start().timeout(0).result()).toMatchObject({ winners: [1], reason: 'timeout' });
  });
});
