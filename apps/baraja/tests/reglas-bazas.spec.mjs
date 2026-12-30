import { expect, test } from '@playwright/test';
import { code, prepared, resume, seated, typed } from './mesa.mjs';

const trump = (card, seat = null) => ({ card, suit: card[0], seat });
const won = (winner) => ({ winner, cards: [], points: 0 });
const plays = (table, seat) => table.view(seat).legal.filter((option) => option.type === 'play').map((option) => option.card).sort();

test.describe('brisca', () => {
  test('the trick goes to the highest card of the led suit unless somebody trumps', () => {
    const table = prepared('brisca', 3, {}, { hands: [['o1', 'c2'], ['b2', 'c4'], ['e12', 'c5']], stock: [], turn: 0, trump: trump('b7') });
    table.act(0, { type: 'play', card: 'o1' });
    table.act(1, { type: 'play', card: 'b2' });
    table.act(2, { type: 'play', card: 'e12' });
    expect(typed(table, 'trick')).toEqual([{ type: 'trick', winner: 1, points: 15, cards: [{ seat: 0, card: 'o1' }, { seat: 1, card: 'b2' }, { seat: 2, card: 'e12' }] }]);
    expect(table.turn()).toEqual([1]);
    expect(table.view(null).points).toEqual([0, 15, 0]);
  });

  test('a three beats a king and there is no need to follow suit', () => {
    const table = prepared('brisca', 2, {}, { hands: [['c12', 'c1'], ['c3', 'o4']], stock: [], turn: 0, trump: trump('b7') });
    table.act(0, { type: 'play', card: 'c12' });
    expect(plays(table, 1)).toEqual(['c3', 'o4']);
    table.act(1, { type: 'play', card: 'c3' });
    expect(table.state.lastTrick.winner).toBe(1);
    expect(table.state.lastTrick.points).toBe(14);
  });

  test('the winner draws first and the last card drawn is the face-up trump', () => {
    const table = prepared('brisca', 2, {}, { hands: [['o4'], ['o5']], stock: ['b12', 'e1'], turn: 0, trump: trump('b12') });
    table.act(0, { type: 'play', card: 'o4' });
    table.act(1, { type: 'play', card: 'o5' });
    expect(table.state.hands).toEqual([['b12'], ['e1']]);
    expect(typed(table, 'draw').map(({ seat, card }) => [seat, card])).toEqual([[1, undefined], [0, 'b12']]);
  });

  test('the seven of trumps swaps for a higher face-up card only after winning a trick', () => {
    const base = { hands: [['b7', 'o4', 'o5'], ['c4', 'c5', 'c6']], turn: 0, trump: trump('b3') };
    const early = prepared('brisca', 2, {}, (state) => ({ ...base, stock: ['b3', ...state.stock.slice(1)] }));
    expect(code(() => early.act(0, { type: 'swap' }))).toBe('cannot_swap');
    const table = prepared('brisca', 2, {}, (state) => ({ ...base, lastTrick: won(0), stock: ['b3', ...state.stock.slice(1)] }));
    expect(table.view(0).legal).toContainEqual({ type: 'swap', card: 'b7', takes: 'b3' });
    table.act(0, { type: 'swap' });
    expect(table.state.hands[0]).toContain('b3');
    expect(table.state.stock[0]).toBe('b7');
    expect(table.view(null).trump).toEqual({ card: 'b7', suit: 'b', seat: null });
    expect(table.turn()).toEqual([0]);
  });

  test('the two of trumps swaps for a seven or lower and never for a figure', () => {
    const swap = (card, option) => {
      const table = prepared('brisca', 2, { swap: option }, (state) => ({ hands: [['b2', 'o4', 'o5'], ['c4', 'c5', 'c6']], turn: 0, trump: trump(card), lastTrick: won(0), stock: [card, ...state.stock.slice(1)] }));
      return code(() => table.act(0, { type: 'swap' }));
    };
    expect(swap('b7', 'seven_two')).toBeNull();
    expect(swap('b4', 'seven_two')).toBeNull();
    expect(swap('b10', 'seven_two')).toBe('cannot_swap');
    expect(swap('b4', 'seven')).toBe('cannot_swap');
    expect(swap('b4', 'none')).toBe('cannot_swap');
  });

  test('with three players one two is out and with four opposite seats share points', () => {
    expect(seated('brisca', 3).view(null).removed).toEqual(['o2']);
    expect(seated('brisca', 3).view(null).stock).toBe(30);
    const table = prepared('brisca', 4, {}, { hands: [['o1'], ['o2'], ['o3'], ['o4']], stock: [], turn: 0, trump: trump('b7'), points: [50, 49] });
    for (const [seat, card] of ['o1', 'o2', 'o3', 'o4'].entries()) table.act(seat, { type: 'play', card });
    expect(table.result()).toEqual({ winners: [0, 2], draw: false, scores: [71, 49, 71, 49], reason: 'finished' });
  });

  test('sixty each is a draw in a single hand and counts for nobody in a best of three', () => {
    const last = { hands: [['o4'], ['o5']], stock: [], turn: 0, trump: trump('b7'), points: [60, 60] };
    const finish = (table) => {
      table.act(0, { type: 'play', card: 'o4' });
      table.act(1, { type: 'play', card: 'o5' });
      return table;
    };
    expect(finish(prepared('brisca', 2, {}, last)).result()).toMatchObject({ winners: [0, 1], draw: true });
    const series = finish(prepared('brisca', 2, { wins: 2 }, last));
    expect(series.result()).toBeNull();
    expect(series.view(0).last).toMatchObject({ winner: null, tie: true, wins: [0, 0] });
    expect(series.view(0).legal).toEqual([{ type: 'continue' }]);
    resume(series);
    expect(series.view(null)).toMatchObject({ round: 2, phase: 'play' });
  });

  test('when one of three leaves, the game goes on and only two are dealt next', () => {
    const table = seated('brisca', 3, { wins: 2 });
    table.leave(1);
    expect(table.result()).toBeNull();
    while (table.view(null).phase !== 'between') table.timeout();
    for (const seat of table.turn()) table.timeout(seat);
    expect(table.state.hands.map((hand) => hand.length)).toEqual([3, 0, 3]);
    table.leave(0);
    expect(table.result()).toMatchObject({ winners: [2], reason: 'abandoned' });
  });

  test('in pairs, leaving loses the match for the whole pair', () => {
    const table = seated('brisca', 4);
    table.leave(3);
    expect(table.result()).toMatchObject({ winners: [0, 2], draw: false, reason: 'abandoned' });
  });
});

test.describe('tute', () => {
  const four = (hands, extra = {}) => prepared('tute', 4, {}, { hands, stock: [], turn: 0, trump: trump('b7', 3), ...extra });

  test('you must follow suit and beat the best card if you can', () => {
    const table = four([['o10', 'c2'], ['o12', 'o4', 'b1'], ['o11', 'o5'], ['c4', 'c5']]);
    table.act(0, { type: 'play', card: 'o10' });
    expect(plays(table, 1)).toEqual(['o12']);
    expect(code(() => table.act(1, { type: 'play', card: 'o4' }))).toBe('must_follow');
    table.act(1, { type: 'play', card: 'o12' });
    expect(plays(table, 2)).toEqual(['o11', 'o5']);
  });

  test('without the suit you must trump, and beat an earlier trump if you can', () => {
    const table = four([['o10', 'c2'], ['b10', 'c4'], ['b2', 'b12', 'c5'], ['b4', 'c6']]);
    table.act(0, { type: 'play', card: 'o10' });
    expect(plays(table, 1)).toEqual(['b10']);
    table.act(1, { type: 'play', card: 'b10' });
    expect(plays(table, 2)).toEqual(['b12']);
    table.act(2, { type: 'play', card: 'b12' });
    expect(plays(table, 3)).toEqual(['b4', 'c6']);
  });

  test('once the trick is trumped, following suit needs no higher card', () => {
    const table = four([['o10', 'c2'], ['b10', 'c4'], ['o12', 'o2'], ['c5', 'c6']]);
    table.act(0, { type: 'play', card: 'o10' });
    table.act(1, { type: 'play', card: 'b10' });
    expect(plays(table, 2)).toEqual(['o12', 'o2']);
  });

  test('with cards left to draw anything goes, and rules tighten when the stock runs out', () => {
    const hands = [['o10', 'c2'], ['o12', 'c4']];
    const open = prepared('tute', 2, {}, { hands, stock: ['b7', 'e2'], turn: 0, trump: trump('b7') });
    open.act(0, { type: 'play', card: 'o10' });
    expect(plays(open, 1)).toEqual(['c4', 'o12']);
    const closed = prepared('tute', 2, {}, { hands, stock: [], turn: 0, trump: trump('b7') });
    closed.act(0, { type: 'play', card: 'o10' });
    expect(plays(closed, 1)).toEqual(['o12']);
  });

  test('forty in trumps and twenty elsewhere, one per trick won and each suit once', () => {
    const hand = ['b12', 'b11', 'c12', 'c11', 'o2'];
    const table = prepared('tute', 2, {}, { hands: [hand, ['e2', 'e4', 'e5', 'e6', 'e7']], stock: [], turn: 0, trump: trump('b7'), lastTrick: won(0), meldSide: 0 });
    expect(table.view(0).legal.filter((option) => option.type === 'meld')).toEqual([{ type: 'meld', meld: 'c', value: 20 }, { type: 'meld', meld: 'b', value: 40 }]);
    table.act(0, { type: 'meld', meld: 'b' });
    expect(table.view(null).totals).toEqual([40, 0]);
    expect(code(() => table.act(0, { type: 'meld', meld: 'c' }))).toBe('cannot_meld');
    table.act(0, { type: 'play', card: 'o2' });
    table.act(1, { type: 'play', card: 'e2' });
    expect(code(() => table.act(0, { type: 'meld', meld: 'b' }))).toBe('cannot_meld');
    table.act(0, { type: 'meld', meld: 'c' });
    expect(table.view(null).totals).toEqual([60, 0]);
  });

  test('nobody sings before winning a trick, and the partner of the winner may sing on their turn', () => {
    const hands = [['o2', 'o4'], ['o5', 'o6'], ['c12', 'c11'], ['e2', 'e4']];
    expect(four(hands).view(0).legal.every((option) => option.type === 'play')).toBe(true);
    const table = four(hands, { meldSide: 0, lastTrick: won(0) });
    table.act(0, { type: 'play', card: 'o2' });
    table.act(1, { type: 'play', card: 'o5' });
    table.act(2, { type: 'meld', meld: 'c' });
    expect(table.view(null).totals).toEqual([20, 0]);
    expect(table.turn()).toEqual([2]);
  });

  test('four kings win the whole match, or only one game, or nothing, as agreed', () => {
    const deal = (tute) => prepared('tute', 2, { tute, wins: 3 }, { hands: [['o12', 'c12', 'e12', 'b12'], ['o2', 'o4', 'o5', 'o6']], stock: [], turn: 0, trump: trump('b7'), lastTrick: won(0), meldSide: 0 });
    const match = deal('match');
    match.act(0, { type: 'meld', meld: 'kings' });
    expect(match.result()).toMatchObject({ winners: [0], reason: 'tute' });
    const game = deal('game');
    game.act(0, { type: 'meld', meld: 'kings' });
    expect(game.result()).toBeNull();
    expect(game.view(null)).toMatchObject({ phase: 'between', wins: [1, 0] });
    expect(code(() => deal('off').act(0, { type: 'meld', meld: 'kings' }))).toBe('cannot_meld');
  });

  test('four knights also count and three do not', () => {
    const deal = (hand) => prepared('tute', 2, {}, { hands: [hand, ['o2', 'o4', 'o5', 'o6']], stock: [], turn: 0, trump: trump('b7'), lastTrick: won(0), meldSide: 0 });
    expect(code(() => deal(['o11', 'c11', 'e11', 'b11']).act(0, { type: 'meld', meld: 'knights' }))).toBeNull();
    expect(code(() => deal(['o11', 'c11', 'e11', 'b10']).act(0, { type: 'meld', meld: 'knights' }))).toBe('cannot_meld');
  });

  test('the last trick is worth ten more and points carry over until somebody has 101', () => {
    const table = prepared('tute', 2, {}, { hands: [['o1'], ['o3']], stock: [], turn: 0, trump: trump('b7'), points: [50, 49] });
    table.act(0, { type: 'play', card: 'o1' });
    table.act(1, { type: 'play', card: 'o3' });
    expect(table.view(null)).toMatchObject({ phase: 'between', totals: [81, 49], last: { winner: null, reason: 'more', lastTrick: 0 } });
    resume(table);
    expect(table.view(null)).toMatchObject({ totals: [81, 49], points: [0, 0], round: 2 });
  });

  test('reaching 101 ends the game at once, even in the middle of a hand', () => {
    const table = prepared('tute', 2, {}, { hands: [['b12', 'b11', 'o2'], ['e2', 'e4', 'e5']], stock: [], turn: 0, trump: trump('b7'), carried: [61, 90], lastTrick: won(0), meldSide: 0 });
    table.act(0, { type: 'meld', meld: 'b' });
    expect(table.result()).toEqual({ winners: [0], draw: false, scores: [101, 90], reason: 'finished' });
  });

  test('playing by hands, a tie goes to whoever took the last trick', () => {
    const table = prepared('tute', 2, { mode: 'hands' }, { hands: [['o2'], ['o4']], stock: [], turn: 0, trump: trump('b7'), points: [65, 55] });
    table.act(0, { type: 'play', card: 'o2' });
    table.act(1, { type: 'play', card: 'o4' });
    expect(table.result()).toMatchObject({ winners: [1], scores: [65, 65] });
  });

  test('with four the dealer shows a trump that is part of their ten cards', () => {
    const table = seated('tute', 4);
    const { trump: shown, dealer } = table.state;
    expect(shown.seat).toBe(dealer);
    expect(table.state.hands[dealer]).toContain(shown.card);
    expect(table.state.hands.map((hand) => hand.length)).toEqual([10, 10, 10, 10]);
  });
});

test.describe('pocha', () => {
  const bidding = (patch, options = {}) => prepared('pocha', 3, options, (state) => ({ round: 3, dealer: 2, turn: 0, order: [0, 1, 2], trump: trump('b7'), ...patch, stock: state.stock }));

  test('the dealer bids last and cannot make the bids add up', () => {
    const table = bidding({ hands: [['o1', 'o2', 'o4'], ['c1', 'c2', 'c4'], ['e1', 'e2', 'e4']] });
    table.act(0, { type: 'bid', tricks: 1 });
    table.act(1, { type: 'bid', tricks: 1 });
    expect(table.view(2)).toMatchObject({ forbidden: 1, legal: [{ type: 'bid', tricks: 0 }, { type: 'bid', tricks: 2 }, { type: 'bid', tricks: 3 }] });
    expect(code(() => table.act(2, { type: 'bid', tricks: 1 }))).toBe('forbidden_bid');
    table.act(2, { type: 'bid', tricks: 0 });
    expect(table.view(0)).toMatchObject({ phase: 'play', turn: [0], bids: [1, 1, 0] });
  });

  test('any bid is free when the others already bid too much or the rule is off', () => {
    const hands = [['o1', 'o2', 'o4'], ['c1', 'c2', 'c4'], ['e1', 'e2', 'e4']];
    const over = bidding({ hands, bids: [3, 1, null] });
    expect(over.view(2).forbidden).toBeNull();
    expect(over.view(2).legal).toHaveLength(4);
    expect(bidding({ hands, bids: [1, 1, null] }, { hook: false }).view(2).legal).toHaveLength(4);
  });

  test('a made bid pays ten plus five per trick and a missed one costs five per trick of error', () => {
    const table = bidding({ phase: 'play', turn: 0, hands: [['o1'], ['o2'], ['o4']], bids: [2, 3, 0], tricks: [1, 1, 0] });
    for (const [seat, card] of ['o1', 'o2', 'o4'].entries()) table.act(seat, { type: 'play', card });
    expect(table.view(null).last.rows.map((row) => row.added)).toEqual([20, -10, 10]);
    expect(table.view(null).totals).toEqual([20, -10, 10]);
  });

  test('rounds go up and down and never need more cards than there are', () => {
    expect(seated('pocha', 4).view(null).sequence).toEqual([1, 2, 3, 4, 5, 4, 3, 2, 1]);
    expect(seated('pocha', 6, { top: 'max', down: false }).view(null).sequence).toEqual([1, 2, 3, 4, 5, 6]);
    expect(seated('pocha', 3, { top: 'max' }).view(null).sequence).toHaveLength(25);
  });

  test('beating and trumping are mandatory only in strict games', () => {
    const play = (strict) => {
      const table = bidding({ phase: 'play', turn: 0, hands: [['o10', 'c2'], ['b10', 'c4'], ['o12', 'o2']], bids: [0, 0, 0] }, { strict });
      table.act(0, { type: 'play', card: 'o10' });
      return plays(table, 1);
    };
    expect(play(true)).toEqual(['b10']);
    expect(play(false)).toEqual(['b10', 'c4']);
  });
});
