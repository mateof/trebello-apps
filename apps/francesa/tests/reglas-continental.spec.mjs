import { expect, test } from '@playwright/test';
import { code, prepared, seated, typed } from './ronda.mjs';

const REST = ['h2', 'd8', 't12', 'p13b', 'd4b', 't6b', 'h9b'];
const turn = (hands, options = {}, patch = {}) => prepared('continental', hands.length, options, { hands, turn: 0, step: 'play', drawn: { card: null, from: 'stock' }, laidNow: false, ...patch });
const lay = (hand, round, melds, patch = {}) => {
  const table = turn([hand, REST], {}, { round, ...patch });
  return { table, reason: code(() => table.act(0, { type: 'lay', melds })) };
};
const SETS = ['p5', 'h5', 'd5b', 't9', 't9b', 'h9'];

test('the seven hands ask for growing contracts and deal one card more than they need', () => {
  const table = seated('continental', 2);
  expect(table.view(0).contracts).toEqual([[2, 0], [1, 1], [0, 2], [3, 0], [2, 1], [1, 2], [0, 3]].map(([sets, runs]) => ({ sets, runs })));
  expect(table.view(0).hand).toHaveLength(7);
  const sizes = [2, 3, 4, 5, 6, 7].map((round) => {
    const next = prepared('continental', 2, {}, { phase: 'between', pause: { until: 0, ready: [] }, round: round - 1 });
    for (const seat of next.turn()) next.act(seat, { type: 'continue' });
    return next.view(0).hand.length;
  });
  expect(sizes).toEqual([8, 9, 10, 11, 12, 13]);
});

test('five or more people play with three decks', () => {
  const cards = (seats) => {
    const { hands, stock, discards } = seated('continental', seats).state;
    return [...hands.flat(), ...stock, ...discards];
  };
  expect(cards(4)).toHaveLength(108);
  expect(cards(5)).toHaveLength(162);
  expect(cards(5).filter((card) => card[0] === 'j')).toHaveLength(6);
});

test('going down needs exactly the contract of the hand and one card to throw', () => {
  expect(lay([...SETS, 'p2', 'd13'], 1, [SETS.slice(0, 3), SETS.slice(3)]).reason).toBeNull();
  expect(lay([...SETS, 'p2', 'd13'], 1, [SETS.slice(0, 3)]).reason).toBe('not_the_contract');
  expect(lay([...SETS, 'p2', 'd13'], 2, [SETS.slice(0, 3), SETS.slice(3)]).reason).toBe('not_the_contract');
  expect(lay(SETS, 1, [SETS.slice(0, 3), SETS.slice(3)]).reason).toBe('keep_one');
  expect(lay([...SETS, 'p2'], 1, [SETS.slice(0, 3), ['t9', 't9b', 'p2']]).reason).toBe('bad_melds');
  expect(lay([...SETS, 'p2'], 1, [SETS.slice(0, 3), ['h5', 't9', 't9b']]).reason).toBe('bad_melds');
});

test('a run has four cards or more, the ace goes at either end but never in the middle', () => {
  const run = (cards) => lay([...cards, 'p5', 'h5', 'd5', 'd13b'], 2, [['p5', 'h5', 'd5'], cards]).reason;
  expect(run(['h1', 'h2b', 'h3', 'h4'])).toBeNull();
  expect(run(['h11', 'h12', 'h13', 'h1'])).toBeNull();
  expect(run(['h12', 'h13', 'h1', 'h2'])).toBe('bad_melds');
  expect(run(['h2', 'h3', 'h4'])).toBe('bad_melds');
  expect(run(['h2', 'h3', 'h4', 'd5b'])).toBe('bad_melds');
});

test('a joker stands for any card, but two never touch in a run', () => {
  const run = (cards) => lay([...cards, 'p5', 'h5', 'd5', 'd13b'], 2, [['p5', 'h5', 'd5'], cards]);
  expect(run(['h3', 'j1', 'h5b', 'h6']).table.state.melds[1]).toMatchObject({ low: 3, cards: ['h3', 'j1', 'h5b', 'h6'] });
  expect(run(['j1', 'h4', 'h5b', 'j2']).reason).toBeNull();
  expect(run(['h3', 'j1', 'j2', 'h6']).reason).toBe('bad_melds');
  expect(run(['h12', 'h13', 'h1', 'j1']).table.state.melds[1]).toMatchObject({ low: 11, cards: ['j1', 'h12', 'h13', 'h1'] });
});

test('the plan finds the contract and says how many cards are missing', () => {
  const view = (hand, round) => turn([hand, REST], {}, { round }).view(0);
  expect(view([...SETS, 'p2', 'd13'], 1).plan).toMatchObject({ ready: true, missing: 0 });
  expect(view(['p5', 'h5', 'j1', 't9', 'd3', 'h2', 'd13', 't12b'], 1).plan).toMatchObject({ ready: false, missing: 2 });
  const long = view(['h3', 'h4', 'h5', 'h6', 'h7', 'd5', 'p5', 't5', 'd13'], 2);
  expect(long.plan.ready).toBe(true);
  expect(long.plan.melds.flat()).toHaveLength(8);
  expect(view(['h3', 'h4', 'h5', 'h6', 'h3b', 'h4b', 'h5b', 'h6b', 'd13'], 3).plan).toMatchObject({ ready: true });
  expect(view(['p1', 'p2', 'j1', 'p4', 'd10', 'd11', 'd12', 'd13', 't1', 't11', 't12', 't13', 'h7'], 7).plan).toMatchObject({ ready: true });
  expect(view([...SETS, 'p2', 'd13'], 1).legal.at(-1).type).toBe('lay');
});

test('once down you add to any meld on the table, at the end you choose', () => {
  const melds = [{ kind: 'run', suit: 'h', low: 4, cards: ['h4', 'h5', 'h6', 'h7'], seat: 1 }, { kind: 'set', rank: 9, cards: ['p9', 'h9', 'j1'], seat: 1 }];
  const table = turn([['h3', 'h8', 't9', 'j2', 'd13'], REST], {}, { melds, down: [true, true] });
  expect(code(() => table.act(0, { type: 'add', card: 'd13', meld: 0 }))).toBe('does_not_fit');
  table.act(0, { type: 'add', card: 'h3', meld: 0 });
  table.act(0, { type: 'add', card: 'j2', meld: 0, end: 'low' });
  table.act(0, { type: 'add', card: 't9', meld: 1 });
  expect(table.state.melds.map((meld) => meld.cards)).toEqual([['j2', 'h3', 'h4', 'h5', 'h6', 'h7'], ['p9', 'h9', 't9', 'j1']]);
  const early = turn([['h3', 'h8'], REST], {}, { melds });
  expect(code(() => early.act(0, { type: 'add', card: 'h3', meld: 0 }))).toBe('lay_first');
});

test('the card a joker stands for takes its place and the joker goes to the hand', () => {
  const melds = () => [{ kind: 'run', suit: 'h', low: 4, cards: ['h4', 'j1', 'h6', 'h7'], seat: 1 }];
  const table = turn([['h5', 'd13'], REST], {}, { melds: melds(), down: [true, true] });
  table.act(0, { type: 'swap', card: 'h5', meld: 0 });
  expect(table.view(0).hand).toEqual(['d13', 'j1']);
  const strict = turn([['h5', 'd13'], REST], { rescue: false }, { melds: melds(), down: [true, true] });
  expect(code(() => strict.act(0, { type: 'swap', card: 'h5', meld: 0 }))).toBe('not_allowed');
});

const asking = (options = {}, patch = {}) => prepared('continental', 4, options, { turn: 1, thrower: 0, step: 'draw', discards: ['p3', 'd12'], ...patch });

test('drawing from the stock first offers the discard to the others, but not to whoever threw it', () => {
  const table = asking();
  const before = table.state.stock.at(-1);
  table.act(1, { type: 'draw', from: 'stock' });
  expect(table.view(null)).toMatchObject({ step: 'offer', turn: [2, 3], active: 1, asked: [2, 3] });
  table.act(3, { type: 'buy' });
  expect(table.turn()).toEqual([2]);
  table.act(2, { type: 'pass' });
  expect(table.state.hands[3]).toEqual(expect.arrayContaining(['d12', before]));
  expect(table.state.hands[3]).toHaveLength(9);
  expect(table.view(null)).toMatchObject({ step: 'play', turn: [1] });
});

test('when two want the discard it goes to the first in turn, whoever answers first', () => {
  const table = asking();
  table.act(1, { type: 'draw', from: 'stock' });
  table.act(3, { type: 'buy' });
  table.act(2, { type: 'buy' });
  expect(typed(table, 'buy')).toEqual([{ type: 'buy', seat: 2, card: 'd12', penalty: 1 }]);
});

test('the discard can be bought without a penalty card or not at all', () => {
  const free = asking({ buy: 'free' });
  free.act(1, { type: 'draw', from: 'stock' });
  free.act(2, { type: 'buy' });
  expect(free.state.hands[2]).toHaveLength(8);
  const none = asking({ buy: 'none' });
  none.act(1, { type: 'draw', from: 'stock' });
  expect(none.view(null).step).toBe('play');
});

test('nobody who is down or asked not to be bothered is offered the card, and the wait has its own clock', () => {
  const table = asking({}, { down: [false, false, true, false] });
  table.act(1, { type: 'draw', from: 'stock' });
  expect(table.turn()).toEqual([3]);
  expect(table.rules.timer(table.state, table.context(null))).toBe(8000);
  table.act(3, { type: 'pass', rest: true });
  expect(table.view(3).quiet).toBe(true);
  expect(table.view(0).quiet).toBe(false);
});

test('going out leaves the others with their points, and ten less for doing it all in one turn', () => {
  const table = turn([[...SETS, 'p2'], ['p1', 'j1', 'd12', 't7']], {}, { round: 1 });
  table.act(0, { type: 'lay', melds: [SETS.slice(0, 3), SETS.slice(3)] });
  table.act(0, { type: 'discard', card: 'p2' });
  expect(table.view(null).last).toMatchObject({ closer: 0, kind: 'straight', totals: [-10, 87] });
  const later = turn([['p2'], ['p1', 'j1', 'd12', 't7']], {}, { round: 1, down: [true, false] });
  later.act(0, { type: 'discard', card: 'p2' });
  expect(later.view(null).last).toMatchObject({ kind: 'normal', totals: [0, 87] });
});

test('the match ends after its last hand and the lowest total wins', () => {
  const table = turn([['p2'], ['p1', 'd12']], { hands: 3 }, { round: 3, down: [true, false], totals: [40, 5] });
  table.act(0, { type: 'discard', card: 'p2' });
  expect(table.result()).toEqual({ winners: [1], draw: false, scores: [40, 35], reason: 'finished' });
});
