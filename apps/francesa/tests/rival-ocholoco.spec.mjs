import { expect, test } from '@playwright/test';
import { every, fairPlay, swapHands } from './rival52.mjs';

const SHARP = ['normal', 'hard'];
const table = (hand, changes = {}) => (state) => ({ turn: 0, discard: ['d9', 'h5'], suit: 'h', pending: 0, drawn: null, hands: [hand, ...state.hands.slice(1)], ...changes });

fairPlay('ocholoco', [[4, {}], [2, { draw: 'until', target: 100 }], [7, { two: false, jack: false, ace: false, call: false }], [3, { target: 100 }]], (state, seat) => {
  state.stock = swapHands(state, seat, state.stock);
});

test('ocholoco: always plays the card that wins', () => {
  every('ocholoco', ['easy', ...SHARP], { changes: table(['h9']) }, (action, name) => expect(action, name).toMatchObject({ type: 'play', card: 'h9' }));
});

test('ocholoco: calls its last card', () => {
  every('ocholoco', SHARP, { changes: table(['h9', 't4']) }, (action, name) => expect(action, name).toEqual({ type: 'play', card: 'h9', call: true }));
});

test('ocholoco: names the suit it holds most of when it plays an eight', () => {
  every('ocholoco', SHARP, { changes: table(['p8', 't4', 't9', 't13']) }, (action, name) => {
    if (action.type === 'play') expect(action, name).toEqual({ type: 'play', card: 'p8', suit: 't' });
  });
});

test('ocholoco: makes a rival with one card draw instead of letting them finish', () => {
  every('ocholoco', ['hard'], { seats: 2, changes: (state) => ({ ...table(['h2', 'h10', 't4', 'd6'])(state), hands: [['h2', 'h10', 't4', 'd6'], ['h7']] }) }, (action, name) => expect(action.card, name).toBe('h2'));
});
