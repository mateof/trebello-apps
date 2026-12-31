import { expect, test } from '@playwright/test';
import { lab, stonesOn, wholeGames } from './rivales-mesa.mjs';

const SIZE = 15;
const at = (row, col) => row * SIZE + col;

function position(stones, { level = 'expert', next = 'b', exact = false, seed = 1 } = {}) {
  const game = lab('gomoku', seed).start({ starts: 'seat0', opening: 'free', exact });
  const board = stonesOn(SIZE, stones);
  const history = [...board].flatMap((mark, cell) => (mark === '.' ? [] : [cell]));
  Object.assign(game.state, { board, history, moves: history.length, next, current: next === 'b' ? 0 : 1 });
  return { game, move: () => game.ask(level).action.at };
}

const WAYS = [[0, 1], [1, 0], [1, 1], [1, -1]];

test.describe('computer player of gomoku', () => {
  test('plays whole games with legal moves on every table', () => {
    wholeGames('gomoku', [[{}], [{ size: 13, opening: 'swap2' }], [{ size: 19, exact: true, opening: 'free' }]], { levels: ['easy', 'normal', 'hard'] });
  });

  test('completes five before anything else', () => {
    for (const level of ['easy', 'normal', 'hard', 'expert']) expect([at(7, 2), at(7, 7)]).toContain(position({ b: [[7, 3], [7, 4], [7, 5], [7, 6]], w: [[3, 3], [3, 4], [3, 5], [3, 6]] }, { level }).move());
  });

  test('hard and expert never let a four through, whole or broken, in any direction', () => {
    for (const level of ['hard', 'expert']) for (const [down, right] of WAYS) for (const gap of [0, 1, 2, 3, 4]) {
      const line = [0, 1, 2, 3, 4].map((i) => [5 + down * i, 7 + right * i]);
      const before = [5 - down, 7 - right];
      const after = [5 + down * 5, 7 + right * 5];
      const stones = { w: line.filter((_spot, i) => i !== gap), b: [before, after, [12, 1], [13, 12]] };
      expect(position(stones, { level }).move(), `${level} ${down},${right} gap ${gap}`).toBe(at(...line[gap]));
    }
  });

  test('hard and expert answer an open three with a stone that stops it', () => {
    for (const level of ['hard', 'expert']) for (const [down, right] of WAYS) {
      const line = [-2, -1, 0, 1, 2, 3, 4].map((i) => [6 + down * i, 7 + right * i]);
      const stones = { w: line.slice(2, 5), b: [[1, 1], [13, 2]] };
      const answers = [line[0], line[1], line[5], line[6]].map((spot) => at(...spot));
      expect(answers, `${level} ${down},${right}`).toContain(position(stones, { level }).move());
    }
  });

  test('wins by a double threat that ends in five', () => {
    const { game } = position({ b: [[7, 5], [7, 6], [8, 8], [9, 9]], w: [[2, 2], [2, 10], [12, 3], [12, 12]] });
    while (!game.result()) game.act(game.ask(game.turn() === 0 ? 'expert' : 'hard').action);
    expect(game.result()).toMatchObject({ winners: [0], reason: 'line' });
    expect(game.steps).toBeLessThan(16);
  });

  test('with exact fives it does not waste its winning move on six in a row', () => {
    const { move } = position({ b: [[7, 2], [7, 3], [7, 4], [7, 6], [7, 7], [3, 8], [4, 8], [5, 8], [6, 8]], w: [[1, 1], [1, 5], [2, 12], [10, 10], [12, 1], [2, 8], [9, 2], [11, 13], [13, 6]] }, { exact: true });
    expect(move()).toBe(at(7, 8));
  });

  test('opens away from the centre when the rival may take the colour, and takes a strong stone', () => {
    const swap = lab('gomoku').start({ starts: 'seat0', opening: 'swap' });
    const { action } = swap.ask('expert');
    const middle = Math.max(Math.abs(Math.floor(action.at / SIZE) - 7), Math.abs((action.at % SIZE) - 7));
    expect(middle).toBeGreaterThan(3);
    const other = lab('gomoku').start({ starts: 'seat0', opening: 'swap' });
    other.act({ type: 'place', at: at(7, 7) });
    expect(other.ask('expert').action).toEqual({ type: 'choose', take: 'black' });
  });

  test('after three stones of swap2 the expert takes the side that is ahead', () => {
    for (const [stones, take] of [[[[7, 0], [12, 5], [2, 0]], 'white'], [[[11, 2], [10, 6], [1, 4]], 'white'], [[[8, 5], [5, 10], [8, 4]], 'black']]) {
      const game = lab('gomoku').start({ starts: 'seat0', opening: 'swap2' });
      for (const spot of stones) game.act({ type: 'place', at: at(...spot) });
      expect(game.ask('expert').action, JSON.stringify(stones)).toEqual({ type: 'choose', take });
    }
  });
});
