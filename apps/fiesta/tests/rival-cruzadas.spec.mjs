import { expect, test } from '@playwright/test';
import { BotLab } from '../../../tests/harness/bots.mjs';

const lab = new BotLab('fiesta', 'cruzadas');
const { SIZE, CENTER, valueOf } = lab.context.Cruzadas;

function position(rack, words = [], extra = {}) {
  lab.reseed(4);
  const game = lab.start({});
  const board = [...game.state.board];
  for (const [cell, step, word] of words) [...word].forEach((mark, i) => (board[cell + i * step] = mark));
  Object.assign(game.state, { current: 0, board: board.join(''), ...extra });
  game.state.racks[0] = [...rack];
  return game;
}

for (const seats of [2, 3, 4]) test(`plays whole games for ${seats} at every level with moves that the rules accept`, () => {
  test.setTimeout(240000);
  let words = 0;
  for (let seed = 1; seed <= 2; seed += 1) {
    lab.reseed(seed);
    const game = lab.start({ length: seed % 2 ? 'full' : 'short' }, seats);
    game.play((seat) => lab.levels[(seat + seed) % lab.levels.length], ({ answer }) => {
      expect(answer.hard, 'without it Trebello shortens the pause and the screen skips moves').toBe(0);
      if (answer.action.type === 'play') words += 1;
    });
    expect(['out', 'blocked']).toContain(game.result().reason);
  }
  expect(words).toBeGreaterThan(20);
});

test('the easy level only uses short everyday words and the hard one finds the long ones', () => {
  const lengths = (level) => {
    const game = position('retinas');
    const { tiles } = game.ask(level).action;
    return tiles.length;
  };
  expect(lengths('easy')).toBeLessThanOrEqual(5);
  expect(lengths('hard')).toBe(7);
});

test('the hard level takes the prize squares when they pay', () => {
  const game = position('zapatos', [[CENTER, 1, 'MES']]);
  const before = game.state.scores[0];
  const { action } = game.ask('hard');
  game.act(action);
  expect(game.state.scores[0] - before).toBeGreaterThan(valueOf('z') * 3);
});

test('it exchanges tiles when nothing fits and passes when the bag has too few', () => {
  const stuck = position('ñññqqqq');
  expect(stuck.ask('hard').action.type).toBe('exchange');
  expect(position('ñññqqqq', [], { bag: ['a'] }).ask('hard').action).toEqual({ type: 'pass' });
});

test('it never votes for a word that is missing, so the people at the table decide', () => {
  const game = position('sptaeio');
  game.act({ type: 'play', propose: true, tiles: [...'spteo'].map((letter, i) => ({ at: CENTER + i, letter })) }, 0);
  for (const level of lab.levels) expect(game.ask(level, 1).action).toEqual({ type: 'vote', choice: 'pass' });
});

test('it decides the same whatever the others hold, because it cannot see it', () => {
  const answers = ['aeiouaa', 'zzzzzzz'].map((other) => {
    const game = position('cantare', [[CENTER, SIZE, 'SOL']]);
    game.state.racks[1] = [...other];
    lab.reseed(9);
    return game.ask('hard').action;
  });
  expect(answers[0]).toEqual(answers[1]);
});
