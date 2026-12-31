import { expect, test } from '@playwright/test';
import { code, expectNothingHidden, playMany, plays, prepared, seated, typed } from './mesa52.mjs';

const ending = (bids, tricks, changes = {}) => ({ phase: 'play', bids, tricks, trick: [], broken: true, hands: [['d13'], ['d2'], ['d3'], ['d4']], turn: 0, ...changes });
const finish = (table) => {
  for (const [seat, card] of [[0, 'd13'], [1, 'd2'], [2, 'd3'], [3, 'd4']]) table.act(seat, { type: 'play', card });
  return table.view(null).summary.rows;
};

test('every game ends with a pair ahead, whatever people play, and nobody sees a hidden card', () => {
  playMany('picas', [4], [{}, { target: 500 }], {
    games: 5,
    watch: (table) => {
      expectNothingHidden(table);
      const over = table.result();
      if (over) expect([[0, 2], [1, 3]]).toContainEqual(over.winners);
    },
  });
});

test('bids go round once from the left of the dealer and everyone sees them', () => {
  const table = prepared('picas', 4, {}, { dealer: 3, turn: 0 });
  expect(table.view(0).legal).toHaveLength(14);
  expect(code(() => table.act(0, { type: 'bid', tricks: 14 }))).toBe('bad_bid');
  expect(code(() => table.act(0, { type: 'play', card: table.state.hands[0][0] }))).toBe('wrong_phase');
  [3, 4, 0, 2].forEach((tricks, seat) => table.act(seat, { type: 'bid', tricks }));
  expect(table.view(null)).toMatchObject({ phase: 'play', turn: [0], bids: [3, 4, 0, 2], contract: [3, 6] });
});

test('spades beat any other suit and cannot open until one has been thrown', () => {
  const table = prepared('picas', 4, {}, { phase: 'play', bids: [1, 1, 1, 1], hands: [['p5', 'd1'], ['p2', 'h3'], ['d2', 'h4'], ['d13', 'h5']], turn: 0 });
  expect(plays(table, 0)).toEqual(['d1']);
  expect(code(() => table.act(0, { type: 'play', card: 'p5' }))).toBe('not_broken');
  table.act(0, { type: 'play', card: 'd1' });
  table.act(1, { type: 'play', card: 'p2' });
  expect(typed(table, 'broken')).toHaveLength(1);
  expect(code(() => table.act(2, { type: 'play', card: 'h4' }))).toBe('must_follow');
  table.act(2, { type: 'play', card: 'd2' });
  table.act(3, { type: 'play', card: 'd13' });
  expect(typed(table, 'trick')[0].winner).toBe(1);
  expect(table.turn()).toEqual([1]);
});

test('a kept contract is worth ten a trick, each extra is a bag and a broken one costs the same', () => {
  const rows = finish(prepared('picas', 4, {}, ending([3, 4, 2, 3], [4, 3, 2, 3])));
  expect(rows).toMatchObject([{ bid: 5, tricks: 7, extra: 2, bags: 2, added: 52 }, { bid: 7, tricks: 6, made: false, bags: 0, added: -70 }]);
});

test('ten bags cost one hundred points and the count starts again', () => {
  const table = prepared('picas', 4, {}, ending([3, 4, 2, 3], [4, 3, 2, 3], { bags: [9, 0], score: [90, 90] }));
  expect(finish(table)[0]).toMatchObject({ fine: -100, bags: 1, added: -48 });
  expect(table.view(null)).toMatchObject({ score: [42, 20], bags: [1, 0] });
});

test('every ten bags of the same hand cost one hundred points and the rest are kept', () => {
  const table = prepared('picas', 4, {}, ending([0, 3, 0, 3], [5, 0, 7, 0], { bags: [8, 0], score: [150, 90] }));
  expect(finish(table)[0]).toMatchObject({ extra: 13, fine: -200, bags: 1, added: -387 });
  expect(table.view(null)).toMatchObject({ bags: [1, 0] });
});

test('a nil adds or takes one hundred apart from the contract of the partner', () => {
  expect(finish(prepared('picas', 4, {}, ending([4, 0, 0, 5], [4, 0, 0, 8])))).toMatchObject([{ nil: 100, contract: 41 }, { nil: 100, contract: 53 }]);
  expect(finish(prepared('picas', 4, {}, ending([0, 3, 4, 3], [2, 3, 3, 4])))[0]).toMatchObject({ nil: -100, contract: 42, nils: [{ seat: 0, made: false }] });
});

test('the pair ahead wins at the target, and falling two hundred below also ends it', () => {
  const won = prepared('picas', 4, {}, ending([3, 4, 2, 3], [4, 3, 2, 3], { score: [230, 100] }));
  finish(won);
  expect(won.result()).toEqual({ winners: [0, 2], draw: false, scores: [282, 30, 282, 30], reason: 'target' });
  const fell = prepared('picas', 4, {}, ending([3, 4, 2, 3], [4, 3, 2, 3], { score: [0, -140] }));
  finish(fell);
  expect(fell.result()).toMatchObject({ winners: [0, 2], reason: 'floor' });
});

test('if somebody leaves the other pair wins', () => {
  const table = seated('picas', 4);
  table.leave(1);
  expect(table.result()).toMatchObject({ winners: [0, 2], reason: 'abandon' });
});
