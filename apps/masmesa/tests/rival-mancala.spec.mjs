import { expect, test } from '@playwright/test';
import { lab, wholeGames } from './rivales-mesa.mjs';

function facing(board, { level = 'hard', options = {} } = {}) {
  const game = lab('mancala').start({ starts: 'seat0', ...options });
  game.state.board = board;
  game.state.moves = 12;
  return game.ask(level).action.pit;
}

test.describe('computer player of mancala', () => {
  test('plays whole games with legal moves on every table', () => {
    wholeGames('mancala', [[{}], [{ seeds: 6, rest: 'finisher' }], [{ seeds: 3, capture: false }]], { levels: ['easy', 'normal', 'hard'] });
  });

  test('captures the big pit facing its empty one', () => {
    for (const level of ['hard', 'expert']) expect(facing([1, 0, 0, 0, 3, 0, 10, 1, 1, 0, 1, 12, 0, 10], { level })).toBe(0);
  });

  test('chains the extra turns before giving the move away', () => {
    const game = lab('mancala').start({ starts: 'seat0' });
    game.state.board = [0, 0, 0, 0, 2, 1, 12, 4, 4, 4, 4, 4, 4, 5];
    const pits = [];
    while (game.turn() === 0 && !game.result()) {
      const { action } = game.ask('hard');
      pits.push(action.pit);
      game.act(action);
    }
    expect(pits.slice(0, 2)).toEqual([5, 4]);
  });

  test('ends the game when that wins it', () => {
    expect(facing([0, 0, 0, 0, 0, 1, 25, 0, 0, 0, 1, 1, 0, 20], { options: { rest: 'owner' } })).toBe(5);
  });
});
