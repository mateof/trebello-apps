import { expect, test } from '@playwright/test';
import { cellsOf, event, randomFrom, rejection, table, types } from './reglas-mesa.mjs';

function drawn(rows, { options = {}, next = 'b' } = {}) {
  const game = table('gomoku', { options: { opening: 'free', starts: 'seat0', ...options } });
  const { size } = game.options;
  const board = Array(size * size).fill('.');
  rows.forEach((row, y) => [...row].forEach((mark, x) => (board[y * size + x] = mark)));
  Object.assign(game.state, { board: board.join(''), next, current: next === 'b' ? 0 : 1, moves: board.filter((mark) => mark !== '.').length });
  return game;
}

test.describe('gomoku rules', () => {
  test('five in a row win in every direction', () => {
    expect(drawn(['bbbb']).act(0, { type: 'place', at: 4 }).result()).toMatchObject({ winners: [0], reason: 'line' });
    expect(drawn(['b', 'b', 'b', 'b']).act(0, { type: 'place', at: 60 }).view(null).lines).toEqual([[0, 15, 30, 45, 60]]);
    expect(drawn(['b', '.b', '..b', '...b']).act(0, { type: 'place', at: 64 }).result().winners).toEqual([0]);
    expect(drawn(['....w', '...w', '..w', '.w'], { next: 'w' }).act(1, { type: 'place', at: 60 }).result().winners).toEqual([1]);
  });

  test('a line does not jump from one row to the next', () => {
    expect(drawn(['...........bbbb']).act(0, { type: 'place', at: 15 }).result()).toBeNull();
  });

  test('six in a row win unless the table wants exactly five', () => {
    expect(drawn(['bbb.bb']).act(0, { type: 'place', at: 3 }).result()).toMatchObject({ winners: [0] });
    const exact = drawn(['bbb.bb'], { options: { exact: true } }).act(0, { type: 'place', at: 3 });
    expect(exact.result()).toBeNull();
    expect(exact.turn()).toEqual([1]);
  });

  test('with the swap opening the second player chooses the colour after one stone', () => {
    const taken = table('gomoku', { options: { starts: 'seat0' } }).act(0, { type: 'place', at: 112 });
    expect(types(taken)).toEqual(['place', 'choose']);
    expect(taken.view(1)).toMatchObject({ phase: 'choose', black: null, turn: [1], legal: { place: false, choose: ['black', 'white'] } });
    expect(rejection(() => taken.act(1, { type: 'place', at: 0 }))).toBe('wrong_phase');
    expect(rejection(() => taken.act(1, { type: 'choose', take: 'more' }))).toBe('bad_action');
    taken.act(1, { type: 'choose', take: 'black' });
    expect(taken.view(0)).toMatchObject({ phase: 'play', black: 1, next: 'w', turn: [0] });
    const kept = table('gomoku', { options: { starts: 'seat0' } }).act(0, { type: 'place', at: 0 }).act(1, { type: 'choose', take: 'white' });
    expect(kept.view(0)).toMatchObject({ black: 0, next: 'w', turn: [1] });
  });

  test('with swap2 one places three stones and the other takes a colour or adds two', () => {
    const game = table('gomoku', { options: { starts: 'seat0', opening: 'swap2' } });
    for (const at of [112, 113, 128]) game.act(0, { type: 'place', at });
    expect(game.view(1)).toMatchObject({ phase: 'choose', turn: [1], legal: { choose: ['black', 'white', 'more'] } });
    expect([112, 113, 128].map((at) => game.state.board[at])).toEqual(['b', 'w', 'b']);
    game.act(1, { type: 'choose', take: 'more' });
    expect(game.view(1)).toMatchObject({ phase: 'open', left: 2, turn: [1], next: 'w' });
    game.act(1, { type: 'place', at: 5 }).act(1, { type: 'place', at: 6 });
    expect(game.view(0)).toMatchObject({ phase: 'choose', turn: [0], legal: { choose: ['black', 'white'] } });
    game.act(0, { type: 'choose', take: 'white' });
    expect(game.view(0)).toMatchObject({ phase: 'play', black: 1, next: 'w', turn: [0] });
  });

  test('a taken point or one off the board is refused', () => {
    const game = drawn(['b'], { next: 'w' });
    expect(rejection(() => game.act(1, { type: 'place', at: 0 }))).toBe('occupied');
    expect(rejection(() => game.act(1, { type: 'place', at: 225 }))).toBe('bad_action');
    expect(rejection(() => game.act(1, { type: 'choose', take: 'black' }))).toBe('wrong_phase');
  });

  test('any game ends in a line or with the board full', () => {
    for (const size of [13, 15, 19]) for (const opening of ['free', 'swap', 'swap2']) {
      const random = randomFrom(size);
      const game = table('gomoku', { options: { size, opening, exact: size === 13 }, seed: size }).playOut((now, seat) => {
        const { legal, board } = now.view(seat);
        now.act(seat, legal.choose ? { type: 'choose', take: random.pick(legal.choose) } : { type: 'place', at: random.pick(cellsOf(board)) });
      });
      expect(['line', 'full_board']).toContain(game.result().reason);
      expect(event(game, 'end')).toBeTruthy();
    }
  });

  test('leaving and running out of time lose, also while choosing the colour', () => {
    const game = table('gomoku', { options: { starts: 'seat0' } }).act(0, { type: 'place', at: 3 });
    expect(game.timeout(1).result()).toMatchObject({ winners: [0], reason: 'timeout' });
    expect(table('gomoku').leave(0).result()).toMatchObject({ winners: [1], reason: 'abandon' });
  });
});
