import { expect, test } from '@playwright/test';
import { createContext, runInContext } from 'node:vm';
import { readFileSync } from 'node:fs';
import { code, prepared, randomFrom, resume, seated, typed } from './ronda.mjs';

const source = (name) => readFileSync(new URL(`../code/reglas-${name}.js`, import.meta.url), 'utf8');
const sandbox = createContext({ defineGame: () => {}, illegal: (reason) => new Error(reason) });
runInContext(`${source('ronda')}\n${source('holdem')}\nthis.Holdem = Holdem;`, sandbox);
const { Holdem } = sandbox;
const hand = (text) => Holdem.bestHand(text.split(' '));
const versus = (one, other, board) => Math.sign(hand(`${one} ${board}`).value - hand(`${other} ${board}`).value);
const FULL = ['p', 'h', 'd', 't'].flatMap((suit) => Array.from({ length: 13 }, (_, rank) => suit + (rank + 1)));

const rankOf = (card) => (Number(card.slice(1)) === 1 ? 14 : Number(card.slice(1)));
function slowFive(cards) {
  const ranks = cards.map(rankOf).sort((a, b) => b - a);
  const counts = [...new Set(ranks)].map((rank) => [ranks.filter((other) => other === rank).length, rank]).sort((a, b) => b[0] - a[0] || b[1] - a[1]);
  const flush = cards.every((card) => card[0] === cards[0][0]);
  const wheel = ranks.join() === '14,5,4,3,2';
  const straight = counts.length === 5 && (ranks[0] - ranks[4] === 4 || wheel);
  const shape = counts.map(([count]) => count).join('');
  const kind = straight && flush ? 8 : shape === '41' ? 7 : shape === '32' ? 6 : flush ? 5 : straight ? 4 : shape === '311' ? 3 : shape === '221' ? 2 : shape === '2111' ? 1 : 0;
  return [kind, ...(straight ? [wheel ? 5 : ranks[0]] : counts.map(([, rank]) => rank))];
}
const compare = (a, b) => a.reduce((sign, value, index) => sign || Math.sign(value - (b[index] ?? 0)), 0);
function slowSeven(cards) {
  let best = [-1];
  for (let a = 0; a < 7; a += 1) for (let b = a + 1; b < 7; b += 1) {
    const value = slowFive(cards.filter((_, index) => index !== a && index !== b));
    if (compare(value, best) > 0) best = value;
  }
  return best;
}

test('names every kind of hand from seven cards', () => {
  const kinds = {
    high: 'p1 h13 d9 t7 p5 h3 d2', pair: 'p1 h1 d9 t7 p5 h3 d2', two_pair: 'p1 h1 d9 t9 p5 h5 d2', trips: 'p1 h1 d1 t9 p5 h7 d3', straight: 'p1 h2 d3 t4 p5 h9 d9',
    flush: 'p1 p3 p6 p9 p11 h11 d11', full: 'p1 h1 d1 t9 p9 h5 d5', quads: 'p7 h7 d7 t7 p9 h9 d9', straight_flush: 'h1 h2 h3 h4 h5 p6 p7',
  };
  for (const [kind, cards] of Object.entries(kinds)) expect(hand(cards).kind).toBe(kind);
});

test('the wheel is the lowest straight and the ace never links king and two', () => {
  expect(versus('p1 h2', 'd6 t2', 'd3 t4 p5 h12 h13')).toBe(-1);
  expect(hand('p12 h13 d1 t2 p3 h7 d9').kind).toBe('high');
  expect(hand('h1 h2 h3 h4 h5 h9 d6').kind).toBe('straight_flush');
  expect(versus('h1 p9', 'h6 p9', 'h2 h3 h4 h5 d13')).toBe(-1);
});

test('kickers decide, and only five cards count', () => {
  expect(versus('p1 h13', 'd1 t12', 't1 p9 h7 d4 p2')).toBe(1);
  expect(versus('p1 h3', 'd1 t2', 't1 p13 h12 d11 p9')).toBe(0);
  expect(versus('p2 h3', 'd4 t5', 'p10 h11 d12 t13 p1')).toBe(0);
  expect(versus('p2 h2', 'd4 t3', 'p10 h10 d9 t9 p1')).toBe(0);
  expect(versus('p13 h13', 'd12 t12', 'p7 h7 d7 t7 p1')).toBe(0);
  expect(versus('p1 h2', 'd13 t12', 'p7 h7 d7 t7 p3')).toBe(1);
});

test('two sets of trips make a full house and three pairs keep the best two', () => {
  expect(versus('p9 h9', 'd5 t1', 'd9 p5 h5 t2 p3')).toBe(1);
  expect(hand('p9 h9 d9 p5 h5 d5 t2').kind).toBe('full');
  expect(versus('p3 h3', 'd1 t4', 'p9 h9 d8 t8 p12')).toBe(-1);
});

test('the fast evaluator agrees with a plain one on thousands of random deals', () => {
  const random = randomFrom(11);
  for (let deal = 0; deal < 2500; deal += 1) {
    const cards = random.shuffle(FULL).slice(0, 9);
    const [one, other] = [cards.slice(0, 7), cards.slice(2, 9)];
    const expected = compare(slowSeven(one), slowSeven(other)) || -compare(slowSeven(other), slowSeven(one));
    expect(Math.sign(Holdem.bestHand(one).value - Holdem.bestHand(other).value) + 0, `${one} against ${other}`).toBe(expected + 0);
    expect(Holdem.KINDS.indexOf(Holdem.bestHand(one).kind)).toBe(slowSeven(one)[0]);
    expect(slowFive([...Holdem.bestHand(one).cards])).toEqual(slowSeven(one));
  }
});

const play = (table, moves) => {
  for (const [seat, type, amount] of moves) table.act(seat, amount === undefined ? { type } : { type, amount });
  return table;
};
function stacked(chips, hands, board, dealer = 0, options = {}) {
  const table = seated('holdem', chips.length, options);
  const { state } = table;
  const order = chips.map((_, seat) => seat);
  const turn = (seat) => (seat + chips.length) % chips.length;
  const [small, big] = chips.length === 2 ? [dealer, turn(dealer + 1)] : [turn(dealer + 1), turn(dealer + 2)];
  const used = new Set([...hands.flat(), ...board]);
  const rest = FULL.filter((card) => !used.has(card));
  const bets = order.map((seat) => Math.min(chips[seat], seat === small ? 10 : seat === big ? 20 : 0));
  Object.assign(state, {
    dealer, smallSeat: small, bigSeat: big, hands, stock: rest.concat(board.slice(4), board.slice(3, 4), board.slice(0, 3)), board: [], began: chips, chips: chips.map((stack, seat) => stack - bets[seat]), bets, put: bets.slice(), high: 20, raise: 20,
    turn: chips.length === 2 ? small : turn(big + 1), seen: order.map(() => null), folded: order.map(() => false), history: [], street: 'preflop',
  });
  return table;
}
const JUNK = ['p2', 'h7', 'd9', 't11', 'p13'];

test('heads up the button posts the small blind, speaks first before the flop and last after it', () => {
  const table = seated('holdem', 2);
  const { dealer, small, big, turn } = table.view(null);
  expect(small).toBe(dealer);
  expect(big).toBe(1 - dealer);
  expect(turn).toEqual([dealer]);
  play(table, [[dealer, 'call'], [big, 'check']]);
  expect(table.view(null).street).toBe('flop');
  expect(table.turn()).toEqual([big]);
});

test('the blinds go one seat to the left and nobody pays the big blind twice in a row when people go out', () => {
  const table = seated('holdem', 4, {}, 3);
  const seen = [];
  for (let round = 0; round < 6; round += 1) {
    seen.push(table.state.bigSeat);
    if (round === 2) table.leave(table.state.smallSeat);
    while (table.state.phase === 'play') table.timeout();
    resume(table);
  }
  for (let index = 1; index < seen.length; index += 1) expect(seen[index]).not.toBe(seen[index - 1]);
});

test('a raise is at least as big as the last one and never leaves more than the stack', () => {
  const table = stacked([1000, 1000, 1000], [['p1', 'h1'], ['d3', 't4'], ['d5', 't6']], JUNK);
  expect(table.view(0).legal.at(-1)).toEqual({ type: 'raise', amount: { min: 40, max: 1000 } });
  expect(code(() => table.act(0, { type: 'raise', amount: 39 }))).toBe('bad_amount');
  table.act(0, { type: 'raise', amount: 100 });
  expect(table.view(1).legal.at(-1)).toEqual({ type: 'raise', amount: { min: 180, max: 1000 } });
  expect(code(() => table.act(1, { type: 'check' }))).toBe('must_call');
  expect(code(() => table.act(1, { type: 'raise', amount: 1001 }))).toBe('bad_amount');
});

test('an all-in below a full raise does not let those who already acted raise again', () => {
  const table = stacked([1000, 1000, 150], [['p1', 'h1'], ['d3', 't4'], ['d5', 't6']], JUNK);
  play(table, [[0, 'raise', 100], [1, 'call'], [2, 'raise', 150]]);
  expect(table.view(0).legal).toEqual([{ type: 'fold' }, { type: 'call', call: 50 }]);
  expect(code(() => table.act(0, { type: 'raise', amount: 400 }))).toBe('cannot_raise');
});

test('nobody can raise when all the others are all-in', () => {
  const table = stacked([1000, 150, 190], [['p1', 'h1'], ['d3', 't4'], ['d5', 't6']], JUNK);
  play(table, [[0, 'raise', 100], [1, 'raise', 150], [2, 'raise', 190]]);
  expect(table.view(0).legal.map((option) => option.type)).toEqual(['fold', 'call']);
});

test('two short all-ins that add up to a full raise open the betting again', () => {
  const open = stacked([1000, 1000, 150, 190], [['p1', 'h1'], ['d3', 't4'], ['d5', 't6'], ['d8', 't10']], JUNK, 3);
  play(open, [[2, 'call'], [3, 'call'], [0, 'raise', 100], [1, 'call'], [2, 'raise', 150], [3, 'raise', 190]]);
  expect(open.view(0).legal.at(-1)).toMatchObject({ type: 'raise', amount: { min: 270 } });
});

test('each all-in wins only the pot it paid for', () => {
  const table = stacked([100, 300, 1000], [['p1', 'h1'], ['d13', 't13'], ['d5', 't6']], JUNK);
  play(table, [[0, 'raise', 100], [1, 'raise', 300], [2, 'call']]);
  const { last, players } = table.view(null);
  expect(last.pots.map(({ amount, seats, wins }) => ({ amount, seats, winners: wins.map((win) => win.seat) }))).toEqual([{ amount: 300, seats: [0, 1, 2], winners: [1] }, { amount: 400, seats: [1, 2], winners: [1] }]);
  expect(players.map((player) => player.chips)).toEqual([0, 700, 700]);
  const short = stacked([100, 300, 1000], [['p2', 'h2'], ['d13', 't12'], ['d5', 't6']], ['d2', 'h7', 'd9', 't10', 'p4']);
  play(short, [[0, 'raise', 100], [1, 'raise', 300], [2, 'call']]);
  expect(short.view(null).players.map((player) => player.chips)).toEqual([300, 400, 700]);
});

test('what nobody can match goes back to its owner', () => {
  const table = stacked([1000, 200], [['p3', 'h4'], ['d1', 't1']], JUNK);
  play(table, [[0, 'raise', 1000], [1, 'call']]);
  expect(typed(table, 'return')).toEqual([{ type: 'return', seat: 0, amount: 800 }]);
  expect(table.view(null).players.map((player) => player.chips)).toEqual([800, 400]);
});

test('a big blind too short to cover it only plays for what it put in', () => {
  const forced = seated('holdem', 2, {}, 4);
  const other = 1 - forced.state.smallSeat;
  Object.assign(forced.state, { phase: 'between', pause: { until: 0, ready: [] }, chips: [0, 0].map((_, seat) => (seat === other ? 3995 : 5)) });
  resume(forced);
  expect(forced.view(null).last).toMatchObject({ round: 2, kind: 'showdown' });
  expect([0, 5, 10]).toContain(forced.view(null).players[1 - other].chips);
});

test('a tie shares the pot and the odd chip goes to the first seat after the button', () => {
  const table = stacked([1000, 1000, 1000], [['p3', 'h4'], ['d3', 't4'], ['d5', 't6']], ['p10', 'h11', 'd12', 't13', 'p1']);
  play(table, [[0, 'raise', 41], [1, 'call'], [2, 'fold'], [1, 'check'], [0, 'check'], [1, 'check'], [0, 'check'], [1, 'check'], [0, 'check']]);
  expect(table.view(null).last.pots[0].wins).toEqual([{ seat: 1, amount: 51 }, { seat: 0, amount: 51 }]);
  const odd = stacked([1000, 1000, 1000], [['p3', 'h4'], ['d3', 't4'], ['d5', 't6']], ['p10', 'h11', 'd12', 't13', 'p1']);
  odd.state.put[2] = 21;
  odd.state.chips[2] = 979;
  play(odd, [[0, 'raise', 41], [1, 'call'], [2, 'fold'], [1, 'check'], [0, 'check'], [1, 'check'], [0, 'check'], [1, 'check'], [0, 'check']]);
  expect(odd.view(null).last.pots[0].wins).toEqual([{ seat: 1, amount: 52 }, { seat: 0, amount: 51 }]);
});

test('the last to bet shows first and a beaten hand is thrown away unseen', () => {
  const table = stacked([1000, 1000, 1000], [['p1', 'h1'], ['d3', 't4'], ['d5', 't6']], JUNK);
  play(table, [[0, 'call'], [1, 'call'], [2, 'check'], [1, 'check'], [2, 'check'], [0, 'check'], [1, 'check'], [2, 'check'], [0, 'check'], [1, 'check'], [2, 'check'], [0, 'raise', 50], [1, 'call'], [2, 'fold']]);
  expect(typed(table, 'show').map((event) => event.seat)).toEqual([0]);
  expect(typed(table, 'muck').map((event) => event.seat)).toEqual([1]);
  expect(table.view(0).players[1].shown).toBeNull();
  expect(table.view(0).last.hands.map((shown) => shown.seat)).toEqual([0]);
  table.act(1, { type: 'show' });
  expect(table.view(0).players[1].shown).toEqual(['d3', 't4']);
  expect(code(() => table.act(1, { type: 'show' }))).toBe('already_shown');
});

test('with somebody all-in every hand is turned up', () => {
  const table = stacked([200, 1000], [['p1', 'h1'], ['d3', 't4']], JUNK);
  play(table, [[0, 'raise', 200], [1, 'call']]);
  expect(typed(table, 'show')).toHaveLength(2);
  expect(typed(table, 'street').map((event) => event.street)).toEqual(['flop', 'turn', 'river']);
});

test('whoever wins without a call shows nothing', () => {
  const table = stacked([1000, 1000], [['p1', 'h1'], ['d3', 't4']], JUNK);
  play(table, [[0, 'raise', 60], [1, 'fold']]);
  expect(table.view(1).players[0].shown).toBeNull();
  expect(JSON.stringify(table.view(1))).not.toContain('p1"');
  expect(table.view(1).last).toMatchObject({ kind: 'fold', hands: [], back: { seat: 0, amount: 40 } });
});

test('the ranking follows the order of elimination, and two out at once are ranked by the chips they brought', () => {
  const table = stacked([100, 300, 1000, 0], [['p3', 'h4'], ['d5', 't6'], ['d1', 't1'], []], JUNK);
  Object.assign(table.state, { order: [0, 1, 2], out: [false, false, false, true], folded: [false, false, false, true], place: [null, null, null, 4], smallSeat: 1, bigSeat: 2, bets: [0, 10, 20, 0], put: [0, 10, 20, 0], chips: [100, 290, 980, 0], turn: 0 });
  play(table, [[0, 'raise', 100], [1, 'raise', 300], [2, 'call']]);
  expect(table.result()).toEqual({ winners: [2], draw: false, scores: [3, 2, 1, 4], reason: 'finished' });
});

test('with a limit of hands whoever has most chips wins', () => {
  const table = seated('holdem', 3, { hands: 10 });
  for (let hands = 0; hands < 12 && !table.result(); hands += 1) {
    while (table.state.phase === 'play') table.timeout();
    if (!table.result()) resume(table);
  }
  const { chips } = table.state;
  expect(table.state.round).toBe(10);
  expect(table.result().reason).toBe('hand_limit');
  expect(table.result().winners).toEqual([0, 1, 2].filter((seat) => chips[seat] === Math.max(...chips)));
});

test('the blinds go up at the pace of the table', () => {
  const at = (pace, round) => {
    const table = prepared('holdem', 2, { pace, stack: 4000 }, { phase: 'between', pause: { until: 0, ready: [] }, round: round - 1 });
    resume(table);
    return table.view(null).blinds;
  };
  expect(at('fast', 5)).toMatchObject({ level: 2, small: 15, big: 30, left: 4 });
  expect(at('normal', 7)).toMatchObject({ level: 1, small: 10, big: 20, left: 1 });
  expect(at('slow', 13)).toMatchObject({ level: 2 });
});

test('leaving gives up the hand and the seat, and the one left wins', () => {
  const table = seated('holdem', 3);
  table.leave(table.turn()[0]);
  expect(table.result()).toBeNull();
  table.leave(table.turn()[0]);
  expect(table.result()).toMatchObject({ reason: 'abandoned', draw: false });
  expect(table.result().scores.slice().sort()).toEqual([1, 2, 3]);
});
