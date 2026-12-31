import { expect, test } from '@playwright/test';
import { DECK, dealt, every, fairPlay, swapHands } from './rival52.mjs';

const SHARP = ['normal', 'hard'];
const at = (seat, cards) => cards.map((card, index) => ({ seat: (seat + index) % 4, card }));
const late = (changes) => ({ phase: 'play', turn: 0, broken: true, tricks: [3, 3, 2, 3], taken: [[], ['h13'], [], ['h12']], passes: [null, null, null, null], swapped: null, ...changes });

fairPlay('corazones', [[4, { target: 50 }], [4, { target: 50, jack: true }]], (state, seat) => swapHands(state, seat));

test('corazones: throws the queen of spades on a trick that somebody else takes', () => {
  every('corazones', ['hard'], { changes: late({ trick: at(1, ['t5', 't13', 't9']), hands: [['p12', 'd3'], ['p2'], ['p3'], ['p4']] }) }, (action, name) => expect(action, name).toEqual({ type: 'play', card: 'p12' }));
});

test('corazones: ducks under the queen of spades', () => {
  every('corazones', SHARP, { changes: late({ trick: at(1, ['p5', 'p12', 'p3']), hands: [['p4', 'p13'], ['d2'], ['d3'], ['d4']] }) }, (action, name) => expect(action.card, name).toBe('p4'));
});

test('corazones: passes a queen of spades that has no cover', () => {
  const hand = ['p12', 'p3', 'h2', 'h3', 'h4', 't2', 't3', 't4', 't5', 'd2', 'd3', 'd4', 'd5'];
  every('corazones', SHARP, { changes: { phase: 'pass', passes: [null, ['x'], ['x'], ['x']], hands: dealt(hand) } }, (action, name) => expect(action.cards, name).toContain('p12'));
});

test('corazones: takes a heart away from somebody who is about to take everything', () => {
  const left = ['d9', 'h2', 'd3', 'd2', 'd13', 'h3', 't3', 't4'];
  const taken = [[], ['h1', 'h13', 'h12', 'h11', 'h10', 'h9', 'h8', 'h7', 'h6', 'h5', 'h4', 'p12'], [], []];
  every('corazones', ['hard'], { changes: late({ tricks: [0, 11, 0, 0], taken, trick: at(1, ['d9', 'h2', 'd3']), hands: [['d2', 'd13'], ['h3'], ['t3'], ['t4']] }), gone: DECK.filter((card) => !left.includes(card)) }, (action, name) => expect(action.card, name).toBe('d13'));
});
