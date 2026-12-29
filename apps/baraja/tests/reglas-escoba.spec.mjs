import { expect, test } from '@playwright/test';
import { code, prepared, seated, typed } from './mesa.mjs';

const SUITS = ['o', 'c', 'e', 'b'];
const without = (cards) => SUITS.flatMap((suit) => [1, 2, 3, 4, 5, 6, 7, 10, 11, 12].map((rank) => suit + rank)).filter((card) => !cards.includes(card));

function dealt(tableCards, options = {}) {
  const table = seated('escoba', 2, options);
  const rest = without(tableCards);
  const random = { int: () => 1, shuffle: () => [...rest.slice(0, 30), ...tableCards, ...rest.slice(30)] };
  const { state, events } = table.rules.setup({ ...table.context(null, true), random });
  return Object.assign(table, { state, events });
}

test('figures count eight, nine and ten and a capture must add up to fifteen', () => {
  const table = prepared('escoba', 2, {}, { hands: [['o10', 'c2'], ['e4']], table: ['c7', 'b4', 'b3', 'o12'], turn: 0 });
  expect(table.view(0).legal.filter((option) => option.card === 'o10' && option.capture.length).map((option) => option.capture.sort())).toEqual([['c7'], ['b3', 'b4']]);
  expect(code(() => table.act(0, { type: 'play', card: 'o10', capture: ['b4'] }))).toBe('not_fifteen');
  expect(code(() => table.act(0, { type: 'play', card: 'o10', capture: ['o7'] }))).toBe('not_on_table');
  expect(code(() => table.act(0, { type: 'play', card: 'o10', capture: ['c7', 'c7'] }))).toBe('bad_capture');
  table.act(0, { type: 'play', card: 'o10', capture: ['b4', 'b3'] });
  expect(table.view(null)).toMatchObject({ table: ['c7', 'o12'], lastTaker: 0 });
});

test('clearing the table is an escoba', () => {
  const table = prepared('escoba', 2, {}, { hands: [['o5', 'c2'], ['e4']], table: ['c7', 'b3'], turn: 0, sweeps: [0, 0] });
  table.act(0, { type: 'play', card: 'o5', capture: ['c7', 'b3'] });
  expect(typed(table, 'sweep')).toEqual([{ type: 'sweep', seat: 0, sweeps: 1 }]);
  expect(table.view(null).table).toEqual([]);
});

test('leaving a card that could capture is allowed unless captures are mandatory', () => {
  const state = { hands: [['o5', 'c2'], ['e4']], table: ['c10', 'b2'], turn: 0 };
  expect(code(() => prepared('escoba', 2, {}, state).act(0, { type: 'play', card: 'o5' }))).toBeNull();
  const forced = prepared('escoba', 2, { forced: true }, state);
  expect(code(() => forced.act(0, { type: 'play', card: 'o5' }))).toBe('must_capture');
  expect(code(() => forced.act(0, { type: 'play', card: 'c2' }))).toBeNull();
});

test('four cards adding fifteen at the start are an escoba for the dealer', () => {
  const table = dealt(['o1', 'c2', 'e5', 'b7']);
  expect(table.view(null)).toMatchObject({ table: [], lastTaker: table.state.dealer });
  expect(table.state.sweeps[table.state.dealer]).toBe(1);
  expect(table.turn()).toEqual([1 - table.state.dealer]);
  expect(dealt(['o1', 'c2', 'e5', 'b7'], { handSweep: false }).view(null).table).toHaveLength(4);
});

test('thirty at the start is two escobas only when it splits into two fifteens', () => {
  const split = dealt(['o12', 'c5', 'e10', 'b7']);
  expect(split.state.sweeps[split.state.dealer]).toBe(2);
  expect(typed(split, 'capture').map((event) => event.cards.length)).toEqual([2, 2]);
  const whole = dealt(['o12', 'c12', 'e11', 'b1']);
  expect(whole.state.sweeps).toEqual([0, 0]);
  expect(whole.view(null).table).toHaveLength(4);
});

function lastPlay(patch, options = {}) {
  const table = prepared('escoba', 2, options, { stock: [], hands: [['o4'], []], turn: 0, sweeps: [0, 0], ...patch });
  return table.act(0, { type: 'play', card: 'o4', capture: [] });
}

test('the cards left at the end go to the last who captured, without an escoba', () => {
  const pile = without(['o4', 'c12', 'e12']);
  const table = lastPlay({ table: ['c12', 'e12'], piles: [pile.slice(0, 10), pile.slice(10)], lastTaker: 1, sweeps: [2, 0] });
  expect(typed(table, 'capture')).toEqual([{ type: 'capture', seat: 1, card: null, cards: ['c12', 'e12', 'o4'], leftovers: true }]);
  expect(typed(table, 'sweep')).toEqual([]);
  expect(table.view(null).last.counts.map((count) => count.cards)).toEqual([10, 30]);
});

test('ties in cards, oros or sevens score for nobody', () => {
  const mine = ['o1', 'o2', 'o3', 'o5', 'c7', 'e7', 'c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c10', 'c11', 'c12', 'e1', 'e2', 'e3', 'e4', 'e5'];
  const table = lastPlay({ table: [], piles: [mine, without([...mine, 'o4'])], lastTaker: 1 });
  const { last } = table.view(null);
  expect(last.counts.map((count) => [count.cards, count.sevens, count.guindis])).toEqual([[20, 2, false], [20, 2, true]]);
  expect(last.rows.map((row) => [row.item, row.side, row.points])).toEqual([['cards', null, 0], ['oros', 1, 1], ['seventy', null, 0], ['guindis', 1, 1]]);
});

test('counted as primiera, seventy needs all four suits and beats the number of sevens', () => {
  const mine = ['c7', 'e7', 'b7', 'c1', 'e1'];
  const table = lastPlay({ table: [], piles: [mine, without([...mine, 'o4'])], lastTaker: 1 }, { seventy: 'primiera' });
  expect(table.view(null).last.counts.map((count) => count.primiera)).toEqual([0, 75]);
  expect(table.view(null).last.rows[2]).toEqual({ item: 'seventy', side: 1, points: 1 });
});

test('a tie at the goal needs another hand and the higher score wins otherwise', () => {
  const mine = ['o1', 'o2', 'o3', 'o5', 'o6', 'c7', 'e7', 'c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c10', 'c11', 'c12', 'e1', 'e2', 'e3', 'e4'];
  const state = { table: [], piles: [mine, without([...mine, 'o4'])], lastTaker: 1 };
  const tie = lastPlay({ ...state, score: [16, 14], sweeps: [0, 1] });
  expect(tie.view(null).score).toEqual([16, 16]);
  expect(tie.view(null).last.rows.find((row) => row.item === 'oros').side).toBeNull();
  expect(tie.result()).toBeNull();
  expect(lastPlay({ ...state, score: [16, 16] }).result()).toMatchObject({ winners: [1], scores: [16, 17] });
});

test('four play in pairs by default or each on their own', () => {
  expect(seated('escoba', 4).view(null)).toMatchObject({ teams: true, score: [0, 0] });
  expect(seated('escoba', 4, { pairs: false }).view(null)).toMatchObject({ teams: false, score: [0, 0, 0, 0] });
  expect(seated('escoba', 3).view(null)).toMatchObject({ teams: false, stock: 27 });
});
