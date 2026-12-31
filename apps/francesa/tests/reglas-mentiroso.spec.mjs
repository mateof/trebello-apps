import { expect, test } from '@playwright/test';
import { code, expectNothingHidden, playMany, prepared, seated, typed } from './mesa52.mjs';

const ready = (changes) => ({ phase: 'play', turn: 0, plays: [], gone: [], answers: {}, until: null, rank: 1, moves: 0, ...changes });
const three = [['p5', 'h5', 'd9'], ['p6', 'h7', 't8'], ['p10', 'h11', 't12']];

test('every game ends, whatever people play, and nobody sees a face-down card', () => {
  playMany('mentiroso', [3, 5, 8], [{}, { claim: 'next' }, { doubt: 'all' }, { claim: 'next', doubt: 'all', fours: false }], {
    games: 2,
    watch: (table) => {
      expectNothingHidden(table);
      if (/"[phdt]\d/.test(JSON.stringify(table.view(0).plays))) expect(table.view(0).plays).toEqual([]);
      const claimed = table.events.at(-1);
      if (claimed?.type === 'claim' && claimed.cards) expect(claimed).toEqual({});
    },
  });
});

test('the whole deck is dealt', () => {
  for (const seats of [3, 5, 8]) expect(seated('mentiroso', seats, { fours: false }).state.hands.flat()).toHaveLength(52);
});

test('one to four cards go down under a number, and the next repeats it or doubts', () => {
  const table = prepared('mentiroso', 3, {}, ready({ hands: three }));
  expect(table.view(0).legal).toEqual([{ type: 'play', choose: { min: 1, max: 3 }, ranks: Array.from({ length: 13 }, (_nothing, index) => index + 1) }]);
  expect(code(() => table.act(0, { type: 'doubt' }))).toBe('nothing_to_doubt');
  expect(code(() => table.act(0, { type: 'play', cards: ['p5'], rank: 14 }))).toBe('bad_rank');
  table.act(0, { type: 'play', cards: ['p5', 'd9'], rank: 5 });
  expect(table.view(1)).toMatchObject({ pile: 2, rank: 5, plays: [{ seat: 0, count: 2, rank: 5 }], myPile: [] });
  expect(table.view(0).myPile).toEqual(['p5', 'd9']);
  expect(table.view(1).legal[0].ranks).toEqual([5]);
  expect(table.view(2).legal).toBeNull();
});

test('a caught lie takes the pile and who doubted leads', () => {
  const table = prepared('mentiroso', 3, {}, ready({ hands: three }));
  table.act(0, { type: 'play', cards: ['p5', 'd9'], rank: 5 });
  table.act(1, { type: 'doubt' });
  expect(typed(table, 'reveal')[0]).toMatchObject({ seat: 0, by: 1, cards: ['p5', 'd9'], lie: true, loser: 0, count: 2 });
  expect(table.state.hands[0].sort()).toEqual(['d9', 'h5', 'p5']);
  expect(table.turn()).toEqual([1]);
});

test('doubting a truth takes the pile, shows only the last cards and gives the lead to the honest one', () => {
  const table = prepared('mentiroso', 3, {}, ready({ hands: three }));
  table.act(0, { type: 'play', cards: ['d9'], rank: 6 });
  table.act(1, { type: 'play', cards: ['p6'], rank: 6 });
  table.act(2, { type: 'doubt' });
  const [reveal] = typed(table, 'reveal');
  expect(reveal).toMatchObject({ lie: false, loser: 2, cards: ['p6'], count: 2 });
  expect(table.events.filter((event) => JSON.stringify(event).includes('d9'))).toEqual([{ type: 'hand', seat: 2, cards: ['d9', 'p6'], to: [2] }]);
  expect(table.turn()).toEqual([1]);
});

test('with rising numbers each turn has its own', () => {
  const table = prepared('mentiroso', 3, { claim: 'next' }, ready({ hands: three, rank: 13 }));
  table.act(0, { type: 'play', cards: ['d9'] });
  expect(table.view(1).rank).toBe(1);
  table.act(1, { type: 'play', cards: ['p6'] });
  expect(table.view(2).rank).toBe(2);
});

test('the last cards can always be doubted before winning', () => {
  const hands = [['p5'], ['p6', 'h7', 't8'], ['p10', 'h11', 't12']];
  const lie = prepared('mentiroso', 3, {}, ready({ hands }));
  lie.act(0, { type: 'play', cards: ['p5'], rank: 9 });
  expect(lie.result()).toBeNull();
  expect(lie.view(1).legal).toEqual([{ type: 'trust' }, { type: 'doubt' }]);
  lie.act(1, { type: 'doubt' });
  expect(lie.result()).toBeNull();
  for (const answer of ['trust', 'doubt']) {
    const truth = prepared('mentiroso', 3, {}, ready({ hands }));
    truth.act(0, { type: 'play', cards: ['p5'], rank: 5 });
    truth.act(1, { type: answer });
    expect(truth.result()).toMatchObject({ winners: [0], reason: 'empty' });
  }
});

test('when everyone may doubt nobody wins by being faster: the nearest one goes first', () => {
  const table = prepared('mentiroso', 3, { doubt: 'all' }, ready({ hands: three }));
  table.act(0, { type: 'play', cards: ['d9'], rank: 5 });
  expect(table.turn()).toEqual([1, 2]);
  table.act(2, { type: 'doubt' });
  expect(typed(table, 'answer')).toEqual([{ type: 'answer', seat: 2 }]);
  expect(table.view(1)).toMatchObject({ answered: [2], phase: 'doubt' });
  table.act(1, { type: 'doubt' });
  expect(typed(table, 'reveal')[0].by).toBe(1);
  const believed = prepared('mentiroso', 3, { doubt: 'all' }, ready({ hands: three }));
  believed.act(0, { type: 'play', cards: ['d9'], rank: 5 });
  believed.timeout(1);
  believed.timeout(2);
  expect(believed.view(1)).toMatchObject({ phase: 'play', turn: [1], pile: 1 });
});

test('four of a number leave the game and that number can no longer be said', () => {
  const table = prepared('mentiroso', 3, {}, ready({ hands: [['p5', 'h5', 'd9', 't2'], ['p6', 'h7', 't8'], ['d5', 'h11', 't12']] }));
  table.state.plays = [{ seat: 2, cards: ['t5'], rank: 5 }];
  table.state.turn = 0;
  table.state.rank = 5;
  table.act(0, { type: 'play', cards: ['d9'], rank: 5 });
  table.state.hands[1].push('p5', 'h5', 'd5');
  table.act(1, { type: 'doubt' });
  table.state.hands[1].push('t5', 'p5', 'h5', 'd5');
  table.state.turn = 0;
  table.act(0, { type: 'play', cards: ['t2'], rank: 2 });
  table.act(1, { type: 'doubt' });
  expect(typed(table, 'fours')[0]).toMatchObject({ seat: 1, rank: 5 });
  expect(table.view(null).gone).toEqual([5]);
  expect(table.view(table.turn()[0]).legal[0].ranks).not.toContain(5);
});

test('someone who leaves during a doubt does not stop the table', () => {
  for (const goes of [0, 1]) {
    const table = prepared('mentiroso', 3, {}, ready({ hands: [['p5'], ...three.slice(1)] }));
    table.act(0, { type: 'play', cards: ['p5'], rank: 5 });
    table.leave(goes);
    expect(table.turn()).toHaveLength(1);
    expect(table.turn()).not.toContain(goes);
  }
});

test('when everyone may doubt nobody can doubt once the window has closed', () => {
  const table = prepared('mentiroso', 3, { doubt: 'all' }, ready({ hands: three }));
  table.act(0, { type: 'play', cards: ['d9'], rank: 5 });
  table.act(1, { type: 'trust' });
  table.act(2, { type: 'trust' });
  expect(table.view(1)).toMatchObject({ phase: 'play', turn: [1], pile: 1 });
  expect(code(() => table.act(1, { type: 'doubt' }))).toBe('wrong_phase');
  expect(table.view(1).pile).toBe(1);
  const inTurn = prepared('mentiroso', 3, {}, ready({ hands: three }));
  inTurn.act(0, { type: 'play', cards: ['d9'], rank: 5 });
  expect(inTurn.view(1).phase).toBe('play');
  expect(code(() => inTurn.act(1, { type: 'doubt' }))).toBeNull();
});

test('whoever leaves is counted with the cards held at that moment', () => {
  const table = prepared('mentiroso', 3, {}, ready({ hands: [['p5'], three[1], three[2]] }));
  table.leave(2);
  table.act(0, { type: 'play', cards: ['p5'], rank: 5 });
  table.act(1, { type: 'trust' });
  expect(table.result()).toMatchObject({ winners: [0], scores: [0, 3, 3], reason: 'empty' });
  const alone = prepared('mentiroso', 3, {}, ready({ hands: [['p5'], three[1], ['p10', 'h11']] }));
  alone.leave(2);
  alone.leave(1);
  expect(alone.result()).toMatchObject({ winners: [0], scores: [1, 3, 2], reason: 'abandon' });
});
