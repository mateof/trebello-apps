import { expect, test } from '@playwright/test';
import { code, expectNothingHidden, playMany, plays, prepared, seated, typed } from './mesa52.mjs';

const ready = (changes) => (state) => ({ discard: ['h5'], suit: 'h', turn: 0, direction: 1, pending: 0, drawn: null, stock: state.stock.filter((card) => !JSON.stringify(changes).includes(`"${card}"`)), ...changes });

test('every game ends, whatever people play, no card is lost and nobody sees a hidden one', () => {
  playMany('ocholoco', [2, 4, 7], [{}, { draw: 'until', target: 100 }, { two: false, jack: false, ace: false, call: false }], {
    games: 4,
    watch: (table) => {
      expectNothingHidden(table);
      const { hands, stock, discard, decks } = table.state;
      const all = [...hands.flat(), ...stock, ...discard];
      if (all.length !== 52 * decks || new Set(all).size !== all.length) expect(all.sort()).toEqual([]);
    },
  });
});

test('up to four people share one deck and five or more use two', () => {
  expect(seated('ocholoco', 4).view(0)).toMatchObject({ decks: 1, stock: 23 });
  expect(seated('ocholoco', 7).view(0)).toMatchObject({ decks: 2, stock: 54 });
});

test('a card goes on the same suit, the same number or an eight, which chooses the suit', () => {
  const table = prepared('ocholoco', 2, {}, ready({ hands: [['h9', 'p5', 'd8', 't4', 't6'], ['d3', 'p3', 't9']] }));
  expect(plays(table, 0)).toEqual(['d8', 'h9', 'p5']);
  expect(code(() => table.act(0, { type: 'play', card: 't4' }))).toBe('no_match');
  expect(code(() => table.act(0, { type: 'play', card: 'd8' }))).toBe('choose_suit');
  table.act(0, { type: 'play', card: 'd8', suit: 'p' });
  expect(table.view(1)).toMatchObject({ top: 'd8', suit: 'p' });
  expect(plays(table, 1)).toEqual(['p3']);
});

test('twos add up until somebody cannot answer and draws them all', () => {
  const table = prepared('ocholoco', 3, {}, ready({ hands: [['h2', 't4', 't6'], ['d2', 'd3', 'h7'], ['h9', 'p3', 'd8']] }));
  table.act(0, { type: 'play', card: 'h2' });
  expect(plays(table, 1)).toEqual(['d2']);
  table.act(1, { type: 'play', card: 'd2' });
  expect(table.view(2)).toMatchObject({ pending: 4, legal: [{ type: 'draw', count: 4 }] });
  expect(code(() => table.act(2, { type: 'play', card: 'd8', suit: 'h' }))).toBe('must_answer_two');
  table.act(2, { type: 'draw' });
  expect(table.state.hands[2]).toHaveLength(7);
  expect(table.view(0)).toMatchObject({ pending: 0, turn: [0] });
});

test('the jack skips one person and the ace turns the round', () => {
  const table = prepared('ocholoco', 4, {}, ready({ hands: [['h11', 't4', 't6'], ['h3', 't5', 't7'], ['h1', 'p3', 'p4'], ['d3', 'd4', 'd5']] }));
  table.act(0, { type: 'play', card: 'h11' });
  expect(table.turn()).toEqual([2]);
  table.act(2, { type: 'play', card: 'h1' });
  expect(table.turn()).toEqual([1]);
  const duel = prepared('ocholoco', 2, {}, ready({ hands: [['h1', 't4', 't6'], ['h3', 't5', 't7']] }));
  duel.act(0, { type: 'play', card: 'h1' });
  expect(duel.turn()).toEqual([0]);
});

test('with the special cards off they are plain cards', () => {
  const table = prepared('ocholoco', 3, { two: false, jack: false, ace: false }, ready({ hands: [['h2', 't4', 't6'], ['h11', 'd3', 'd7'], ['h1', 'p3', 'p8']] }));
  for (const [seat, card] of [[0, 'h2'], [1, 'h11'], [2, 'h1']]) table.act(seat, { type: 'play', card });
  expect(table.view(0)).toMatchObject({ pending: 0, direction: 1, turn: [0] });
});

test('drawing one that fits lets you play only that one, and one that does not fit ends the turn', () => {
  const fits = prepared('ocholoco', 2, {}, (state) => ({ ...ready({ hands: [['t4', 't6'], ['t7', 't9']] })(state), stock: ['d2', 'h13'] }));
  fits.act(0, { type: 'draw' });
  expect(fits.view(0)).toMatchObject({ drawn: 'h13', legal: [{ type: 'play', card: 'h13' }, { type: 'pass' }] });
  expect(fits.view(1).drawn).toBeNull();
  fits.act(0, { type: 'pass' });
  expect(fits.turn()).toEqual([1]);
  const misses = prepared('ocholoco', 2, {}, (state) => ({ ...ready({ hands: [['t4', 't6'], ['t7', 't9']] })(state), stock: ['h13', 'd2'] }));
  misses.act(0, { type: 'draw' });
  expect(misses.turn()).toEqual([1]);
  const keeps = prepared('ocholoco', 2, { draw: 'until' }, (state) => ({ ...ready({ hands: [['t4', 't6'], ['t7', 't9']] })(state), stock: ['h13', 'd2', 'd3'] }));
  keeps.act(0, { type: 'draw' });
  expect(keeps.view(0)).toMatchObject({ drawn: 'h13', turn: [0] });
  expect(keeps.state.hands[0]).toHaveLength(5);
});

test('reaching one card without saying so costs two cards, without any race', () => {
  const hands = [['h9', 't4'], ['t7', 't9']];
  const silent = prepared('ocholoco', 2, {}, ready({ hands }));
  silent.act(0, { type: 'play', card: 'h9' });
  expect(typed(silent, 'draw')[0]).toMatchObject({ seat: 0, count: 2, why: 'forgot' });
  const said = prepared('ocholoco', 2, {}, ready({ hands }));
  said.act(0, { type: 'play', card: 'h9', call: true });
  expect(said.state.hands[0]).toEqual(['t4']);
  expect(typed(said, 'play')[0].called).toBe(true);
});

test('going out scores what the rest hold, and a last two is still paid', () => {
  const table = prepared('ocholoco', 2, { target: 100 }, (state) => ({ ...ready({ hands: [['h2'], ['d8', 'h13', 'p5']] })(state), stock: ['p9', 'p7', 'p6'] }));
  table.act(0, { type: 'play', card: 'h2' });
  expect(table.view(null).summary).toMatchObject({ winner: 0, won: 78, points: [0, 78], blocked: false });
  expect(table.view(null).phase).toBe('between');
});

test('the discards are shuffled back when the pile runs out, and a stuck table goes to the lightest hand', () => {
  const table = prepared('ocholoco', 2, {}, { discard: ['p3', 'p4', 'h5'], suit: 'h', turn: 0, drawn: null, pending: 0, stock: [], hands: [['t4', 't6'], ['t7', 't9']] });
  table.act(0, { type: 'draw' });
  expect(typed(table, 'reshuffle')).toEqual([{ type: 'reshuffle', count: 2 }]);
  const stuck = prepared('ocholoco', 2, {}, { discard: ['h5'], suit: 'h', turn: 0, drawn: null, pending: 0, passes: 0, stock: [], hands: [['t4', 't6'], ['t7', 't9']] });
  stuck.act(0, { type: 'draw' });
  stuck.act(1, { type: 'draw' });
  expect(stuck.result()).toMatchObject({ winners: [0], reason: 'blocked' });
});

test('someone who leaves puts their cards under the discards and the rest go on', () => {
  const table = seated('ocholoco', 3);
  const [seat] = table.turn();
  table.leave(seat);
  expect(table.turn()).not.toContain(seat);
  expect(table.state.hands[seat]).toEqual([]);
  table.leave(table.turn()[0]);
  expect(table.result().reason).toBe('abandon');
});
