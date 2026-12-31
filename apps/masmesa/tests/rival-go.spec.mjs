import { expect, test } from '@playwright/test';
import { BotLab } from '../../../tests/harness/bots.mjs';

const lab = new BotLab('masmesa', 'go');
const at = (column, row, size = 9) => row * size + column;
const ROWS = (rows) => '.........'.repeat(rows);

function gameWith(drawing, state = {}) {
  lab.reseed(3);
  const game = lab.start({ starts: 'seat0' });
  Object.assign(game.state, { board: [...drawing.replaceAll(/\s/g, '')].map((sign) => ({ X: 'b', O: 'w', '.': '.' })[sign]).join(''), current: 0, moves: 40, ...state });
  return game;
}

const SETTLED = `
  . O . . O X . X .
  O O O O O X X X X
  . . O . O X . . .
  O O O O O X X X X
  O O O O O X X X X
  . . . . O X . . .
  . . O . O X . X .
  . . . . O X . . .
  . . . . O X . . .`;

test('every level finishes whole games with legal turns on both boards', () => {
  test.setTimeout(240000);
  for (const [seed, options, levels] of [[1, {}, ['easy', 'normal']], [2, { handicap: 3 }, ['hard', 'easy']], [3, { size: 13 }, ['normal', 'easy']]]) {
    lab.reseed(seed);
    const game = lab.start(options);
    game.play((seat) => levels[seat], ({ answer }) => {
      expect(answer.hard).toBeGreaterThanOrEqual(0);
      expect(answer.hard).toBeLessThanOrEqual(1);
    });
    expect(['score', 'even']).toContain(game.result().reason);
  }
});

const DECISIVE = `
  . . . . O X . . .
  . O . . O X . X .
  . . O . O X . . .
  O O O O O X . . .
  O X X X . X X X X
  O O O O X . . . .
  . . . O X . X . .
  . O . O X . . . .
  . . . O X . . . .`;

test('it captures the group that decides the game, or saves it when it is its own', () => {
  for (const level of ['normal', 'hard', 'expert']) for (const seat of [0, 1]) {
    const game = gameWith(DECISIVE, { current: seat, komi: 5 });
    expect(game.ask(level, seat).action, `${level} ${seat}`).toEqual({ type: 'place', at: at(4, 4) });
  }
});

test('it never fills its own eyes and passes when everything is settled', () => {
  for (const level of ['easy', 'normal', 'hard', 'expert']) {
    const game = gameWith(SETTLED, { captures: [0, 0] });
    for (const seat of [0, 1]) {
      game.state.current = seat;
      expect(game.ask(level, seat).action, `${level} ${seat}`).toEqual({ type: 'pass' });
    }
  }
});

test('it answers a pass with a pass only when it is ahead', () => {
  const ahead = gameWith(SETTLED, { passes: 1, current: 1, last: { seat: 0, at: null } });
  expect(ahead.ask('hard', 1).action).toEqual({ type: 'pass' });
  const early = gameWith(ROWS(9), { passes: 1, moves: 1, current: 0, last: { seat: 1, at: null } });
  early.state.board = `${early.state.board.slice(0, 40)}w${early.state.board.slice(41)}`;
  expect(early.ask('hard', 0).action.type).toBe('place');
});

test('it agrees with a fair count and plays on when its living stones are marked dead', () => {
  const fair = gameWith(SETTLED, { phase: 'mark', dead: [], resumes: 2 });
  expect(fair.ask('hard', 0).action).toEqual({ type: 'agree' });
  const mine = [...fair.state.board].flatMap((sign, i) => (sign === 'b' ? [i] : []));
  const unfair = gameWith(SETTLED, { phase: 'mark', dead: mine, resumes: 2 });
  expect(unfair.ask('hard', 0).action).toEqual({ type: 'resume' });
  expect(unfair.ask('hard', 1).action).toEqual({ type: 'agree' });
});
