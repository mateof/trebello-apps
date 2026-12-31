import { expect, test } from '@playwright/test';
import { every, fairPlay, swapHands } from './rival52.mjs';

const SHARP = ['normal', 'hard'];
const RIVALS = [['d6', 'd7', 'd8'], ['t6', 't2'], ['t7', 't8', 't9']];
const table = (hand, plays, changes = {}) => ({ turn: 0, phase: 'play', rank: 5, moves: 6, gone: [], plays, hands: [hand, ...RIVALS], ...changes });

fairPlay('mentiroso', [[4, {}], [3, { claim: 'next', doubt: 'all' }], [8, { fours: false }], [6, { doubt: 'all' }]], (state, seat) => {
  const hidden = state.plays.filter((play) => play.seat !== seat);
  const loose = swapHands(state, seat, hidden.flatMap(({ cards }) => cards));
  for (const play of hidden) play.cards = play.cards.map(() => loose.shift());
});

test('mentiroso: doubts a claim that the cards it already played make impossible', () => {
  every('mentiroso', SHARP, { changes: table(['h9', 'd11', 'p2', 'h2'], [{ seat: 0, cards: ['p5', 'h5', 'd5'], rank: 5 }, { seat: 1, cards: ['h7'], rank: 5 }, { seat: 2, cards: ['p3'], rank: 5 }, { seat: 3, cards: ['t3', 't4'], rank: 5 }]) }, (action, name) => expect(action, name).toEqual({ type: 'doubt' }));
});

test('mentiroso: always checks the last card of a rival who would win', () => {
  every('mentiroso', SHARP, { changes: { ...table(['h9', 'd11', 'h2'], [{ seat: 3, cards: ['t5'], rank: 5 }], { phase: 'doubt' }), hands: [['h9', 'd11', 'h2'], RIVALS[0], RIVALS[1], []] } }, (action, name) => expect(action, name).toEqual({ type: 'doubt' }));
});

test('mentiroso: finishes with the truth when it holds the number', () => {
  every('mentiroso', ['hard'], { changes: table(['p5'], [{ seat: 3, cards: ['h5'], rank: 5 }]) }, (action, name) => expect(action, name).toEqual({ type: 'play', cards: ['p5'], rank: 5 }));
});

test('mentiroso: leads with a number it really holds', () => {
  every('mentiroso', ['hard'], { changes: table(['p9', 'h9', 'd9', 'h2', 'd11'], []) }, (action, name) => expect(['p9', 'h9', 'd9', 'h2', 'd11'].map((card) => parseInt(card.slice(1), 10)), name).toContain(action.rank));
});
