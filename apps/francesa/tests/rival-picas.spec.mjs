import { expect, test } from '@playwright/test';
import { dealt, every, fairPlay, swapHands } from './rival52.mjs';

const SHARP = ['normal', 'hard'];
const at = (seat, cards) => cards.map((card, index) => ({ seat: (seat + index) % 4, card }));
const late = (changes) => ({ phase: 'play', turn: 0, broken: true, tricks: [2, 3, 0, 5], bids: [4, 3, 0, 4], ...changes });
const bidding = (hand) => ({ phase: 'bid', dealer: 3, turn: 0, bids: [null, null, null, null], hands: dealt(hand) });

fairPlay('picas', [[4, {}], [4, { target: 500 }]], (state, seat) => swapHands(state, seat));

test('picas: bids high with a strong hand and low with a poor one', () => {
  every('picas', SHARP, { changes: bidding(['p1', 'p13', 'p12', 'p11', 'p5', 'h1', 'h13', 'd1', 'd4', 't1', 't3', 't6', 't7']) }, (action, name) => expect(action.tricks, name).toBeGreaterThanOrEqual(6));
  every('picas', SHARP, { changes: bidding(['p2', 'h2', 'h3', 'h5', 'h7', 'd2', 'd3', 'd4', 'd6', 't2', 't4', 't5', 't8']) }, (action, name) => expect(action.tricks, name).toBeLessThanOrEqual(1));
});

test('picas: takes the trick that would break the nil of its partner', () => {
  every('picas', SHARP, { changes: late({ trick: at(1, ['h5', 'h9', 'h3']), hands: [['h1', 'h2', 'd4'], ['t2', 't3'], ['t4', 't5'], ['t6', 't7']] }) }, (action, name) => expect(action.card, name).toBe('h1'));
});

test('picas: does not waste an ace on a trick its partner already has', () => {
  every('picas', ['hard'], { changes: late({ bids: [3, 3, 3, 4], tricks: [2, 3, 1, 4], trick: at(1, ['h5', 'h13', 'h3']), hands: [['h1', 'h2', 'd4'], ['t2', 't3'], ['t4', 't5'], ['t6', 't7']] }) }, (action, name) => expect(action.card, name).toBe('h2'));
});
