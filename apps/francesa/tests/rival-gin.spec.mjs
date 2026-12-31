import { expect, test } from '@playwright/test';
import { faltan } from './partida-ronda.mjs';
import { arranged, fairPlay } from './rival-ronda.mjs';

const lab = fairPlay('gin', [[2, {}], [2, { target: 50, oklahoma: 'spades' }], [2, { target: 200, bonus: 'classic', oklahoma: 'card' }], [2, { target: 50 }]]);

const holding = (mine, step, { top = 'd13', drawn = null } = {}) => () => {
  const free = faltan(1, mine, top);
  return { turn: 0, step, refused: 0, upcard: 'x', knock: 10, doubled: false, drawn, hands: [mine.slice(), free.splice(0, 10)], discards: [free.pop(), top], stock: free };
};

for (const level of ['easy', 'normal', 'hard']) {
  test(`gin: ${level} takes the card that completes a meld`, () => {
    const game = arranged(lab, 2, {}, holding(['h8', 't8', 'p4', 'p5', 'p6', 't1', 'd3', 'h11', 't13', 'd10'], 'draw', { top: 'd8' }));
    expect(game.ask(level, 0).action).toEqual({ type: 'draw', from: 'discard' });
  });

  test(`gin: ${level} leaves a card that is no use to it`, () => {
    const game = arranged(lab, 2, {}, holding(['h8', 'd8', 't8', 'p4', 'p5', 'p6', 't1', 'd3', 'h11', 'd10'], 'draw', { top: 'p13' }));
    expect(game.ask(level, 0).action).toEqual({ type: 'draw', from: 'stock' });
  });

  test(`gin: ${level} goes gin as soon as it can`, () => {
    const game = arranged(lab, 2, {}, holding(['h8', 'd8', 't8', 'p4', 'p5', 'p6', 'p7', 'd11', 'd12', 'd13', 'h2'], 'discard', { top: 't3', drawn: { from: 'stock', card: 'd13' } }));
    expect(game.ask(level, 0).action).toEqual({ type: 'knock', card: 'h2' });
  });
}

test('gin: hard keeps its melds and does not give the rival the card it is collecting', () => {
  const mine = ['h8', 'd8', 't8', 'p4', 'p5', 'p6', 't1', 'h12', 'd9', 't12', 'd13'];
  const game = arranged(lab, 2, {}, holding(mine, 'discard', { top: 't3', drawn: { from: 'stock', card: 't1' } }));
  game.memory[0] = { round: game.state.round, pile: ['t3'], held: [[], ['d10', 'd11']] };
  const { action } = game.ask('hard', 0);
  expect(['h8', 'd8', 't8', 'p4', 'p5', 'p6', 'd9']).not.toContain(action.card);
});
