import { expect, test } from '@playwright/test';
import { lab, stonesOn, wholeGames } from './rivales-mesa.mjs';

function position(size, stones, { level = 'expert', seat = 0, seed = 1 } = {}) {
  const game = lab('hex', seed).start({ starts: 'seat0', size, swap: false });
  const board = stonesOn(size, stones);
  const history = [...board].flatMap((mark, at) => (mark === '.' ? [] : [at]));
  Object.assign(game.state, { board, history, moves: history.length, current: seat });
  return { game, move: () => game.ask(level).action.at };
}

test.describe('computer player of hex', () => {
  test('plays whole games with legal moves on every board', () => {
    wholeGames('hex', [[{}], [{ size: 9, swap: false }], [{ size: 7 }]], { levels: ['easy', 'normal', 'hard'] });
  });

  test('joins its sides when one stone is missing', () => {
    for (const level of ['normal', 'hard', 'expert']) expect(position(7, { r: [[0, 3], [1, 3], [2, 3], [4, 3], [5, 3], [6, 3]], b: [[3, 0], [3, 1], [3, 2], [3, 4], [3, 5], [2, 6]] }, { level }).move(), level).toBe(3 * 7 + 3);
  });

  test('blocks the last gap of the rival', () => {
    for (const level of ['normal', 'hard', 'expert']) expect(position(7, { r: [[0, 3], [1, 3], [2, 3], [4, 3], [5, 3], [6, 3]], b: [[3, 0], [3, 1], [3, 2], [3, 4], [3, 5], [3, 6]] }, { level, seat: 1 }).move(), level).toBe(3 * 7 + 3);
  });

  test('hard and expert save every bridge of a winning chain when it is attacked', () => {
    const chain = [[1, 5], [3, 4], [5, 3], [7, 2]];
    for (const level of ['hard', 'expert']) for (let i = 1; i < chain.length; i += 1) {
      const [row, col] = chain[i - 1];
      const gaps = [[row + 1, col], [row + 1, col - 1]];
      for (const attacked of gaps) {
        const [saved] = gaps.filter((gap) => gap !== attacked);
        const { move } = position(9, { r: chain, b: [[4, 6], [2, 1], [6, 6], attacked] }, { level });
        expect(move(), `${level} bridge ${i}`).toBe(saved[0] * 9 + saved[1]);
      }
    }
  });

  test('takes a strong first stone with the swap and leaves a weak one', () => {
    const answer = (at) => {
      const game = lab('hex').start({ starts: 'seat0', size: 11 });
      game.act({ type: 'place', at });
      return game.ask('expert').action.type;
    };
    expect(answer(60)).toBe('swap');
    expect(answer(0)).toBe('place');
  });
});
