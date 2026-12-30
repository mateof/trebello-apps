import { expect, test } from '@playwright/test';
import { code, GAMES, prepared, seated, typed } from './mesa.mjs';

const auction = (seats, options = {}, patch = {}) => prepared('subastado', seats, options, (state) => ({ dealer: seats - 1, first: 0, turn: 0, ...(state.resting === null ? {} : { resting: seats - 1, order: [0, 1, 2] }), ...patch }));
const move = (table, ...moves) => {
  for (const [seat, type, value] of moves) table.act(seat, { type, ...(type === 'bid' ? { amount: value } : type === 'trump' ? { suit: value } : type === 'meld' ? { meld: value } : { card: value }) });
  return table;
};
const playing = (seats, hands, patch = {}, options = {}) => prepared('subastado', seats, options, {
  hands, dealer: seats - 1, first: 0, turn: 0, phase: 'play', trump: { card: null, suit: 'b', seat: 0 }, contract: { seat: 0, side: 0, bid: 80 }, ...patch,
});
const plays = (table, seat) => table.view(seat).legal.filter((option) => option.type === 'play').map((option) => option.card).sort();
const finalTrick = (seats, points, patch = {}, options = {}) => {
  const cards = ['o1', 'o3', 'o4', 'o5'].slice(0, seats);
  const table = playing(seats, cards.map((card) => [card]), { points, ...patch }, options);
  for (const [seat, card] of cards.entries()) table.act(seat, { type: 'play', card });
  return table;
};

test('four play in pairs with ten cards, three alone with twelve and no twos', () => {
  expect(seated('subastado', 4).view(null)).toMatchObject({ teams: true, sides: [[0, 2], [1, 3]], removed: [], score: [0, 0], phase: 'auction', trump: null });
  expect(seated('subastado', 4).view(null).players.map((player) => player.cards)).toEqual([10, 10, 10, 10]);
  expect(seated('subastado', 3).view(null)).toMatchObject({ teams: false, sides: [[0], [1], [2]], removed: ['o2', 'c2', 'e2', 'b2'] });
  expect(seated('subastado', 3).view(null).players.map((player) => player.cards)).toEqual([12, 12, 12]);
});

test('four on their own: the dealer rests and gets no cards', () => {
  const table = seated('subastado', 4, { pairs: false });
  const { dealer, resting, order, players } = table.view(null);
  expect(resting).toBe(dealer);
  expect(order).not.toContain(dealer);
  expect(players[dealer]).toMatchObject({ cards: 0, resting: true });
});

test('bids go up by the agreed step, passing is final and the last one standing chooses trumps', () => {
  const table = auction(4);
  expect(table.view(0).legal).toEqual([{ type: 'pass' }, { type: 'bid', amount: { min: 60, max: 230, step: 10 } }]);
  expect(code(() => table.act(0, { type: 'bid', amount: 50 }))).toBe('bad_amount');
  expect(code(() => table.act(0, { type: 'bid', amount: 65 }))).toBe('bad_amount');
  expect(code(() => table.act(0, { type: 'bid', amount: 240 }))).toBe('bad_amount');
  move(table, [0, 'bid', 60]);
  expect(code(() => table.act(1, { type: 'bid', amount: 60 }))).toBe('bad_amount');
  move(table, [1, 'pass'], [2, 'bid', 80], [3, 'pass'], [0, 'pass']);
  expect(table.view(null)).toMatchObject({ phase: 'trump', turn: [2], contract: { seat: 2, side: 0, bid: 80, needs: 80 } });
  expect(table.view(null).auction.history).toEqual([{ seat: 0, amount: 60 }, { seat: 1, amount: null }, { seat: 2, amount: 80 }, { seat: 3, amount: null }, { seat: 0, amount: null }]);
  expect(code(() => table.act(2, { type: 'trump', suit: 'x' }))).toBe('bad_suit');
  move(table, [2, 'trump', 'e']);
  expect(table.view(null)).toMatchObject({ phase: 'play', turn: [0], trump: { suit: 'e', card: null, seat: 2 } });
  expect(table.view(null).players.map((player) => player.bidder)).toEqual([true, false, true, false]);
});

test('the bidder leads instead of the mano when agreed', () => {
  const table = move(auction(4, { lead: 'bidder' }), [0, 'pass'], [1, 'pass'], [2, 'bid', 60], [3, 'pass'], [2, 'trump', 'o']);
  expect(table.turn()).toEqual([2]);
});

test('the highest possible bid closes the auction at once', () => {
  expect(move(auction(4), [0, 'bid', 230]).view(null)).toMatchObject({ phase: 'trump', turn: [0] });
});

test('when all pass it is dealt again, and the third time the last one must bid', () => {
  const table = auction(4);
  const pass = (count) => {
    for (let index = 0; index < count; index += 1) table.act(table.turn()[0], { type: 'pass' });
  };
  pass(4);
  expect(typed(table, 'redeal')).toHaveLength(1);
  expect(table.view(null)).toMatchObject({ phase: 'auction', dealer: 0, turn: [1] });
  pass(7);
  const [last] = table.turn();
  expect(table.view(last)).toMatchObject({ auction: { forced: true }, legal: [{ type: 'bid' }] });
  expect(code(() => table.act(last, { type: 'pass' }))).toBe('must_bid');
  const forced = move(auction(3, { allPass: 'last' }), [0, 'pass'], [1, 'pass']);
  expect(code(() => forced.act(2, { type: 'pass' }))).toBe('must_bid');
});

test('following, beating, trumping and overtrumping work as in tute', () => {
  const table = playing(4, [['o10', 'c1'], ['b10', 'c4'], ['b2', 'b12', 'c5'], ['o12', 'o2']]);
  move(table, [0, 'play', 'o10']);
  expect(plays(table, 1)).toEqual(['b10']);
  move(table, [1, 'play', 'b10']);
  expect(plays(table, 2)).toEqual(['b12']);
  expect(code(() => table.act(2, { type: 'play', card: 'c5' }))).toBe('must_follow');
  move(table, [2, 'play', 'b12']);
  expect(plays(table, 3)).toEqual(['o12', 'o2']);
});

test('melds count for the pair and nobody knows about them until they are sung', () => {
  const hands = [['o4', 'e4'], ['o5', 'e5'], ['b12', 'b11'], ['o6', 'e6']];
  const table = playing(4, hands, { meldSide: 0 });
  move(table, [0, 'play', 'o4'], [1, 'play', 'o5']);
  expect(table.view(1).melds).toEqual([]);
  expect(table.view(2).legal).toContainEqual({ type: 'meld', meld: 'b', value: 40 });
  move(table, [2, 'meld', 'b']);
  expect(table.view(null)).toMatchObject({ points: [40, 0], contract: { needs: 40 }, melds: [{ seat: 2, meld: 'b', value: 40 }] });
  expect(code(() => playing(4, hands, { turn: 2, meldSide: 1 }).act(2, { type: 'meld', meld: 'b' }))).toBe('cannot_meld');
});

test('playing alone, only the bidder sings', () => {
  const hands = [['o4', 'e4'], ['c12', 'c11'], ['o6', 'e6']];
  expect(code(() => playing(3, hands, { turn: 1, meldSide: 1 }).act(1, { type: 'meld', meld: 'c' }))).toBe('cannot_meld');
  expect(code(() => playing(3, hands, { turn: 1, meldSide: 1, contract: { seat: 1, side: 1, bid: 60 } }).act(1, { type: 'meld', meld: 'c' }))).toBeNull();
});

test('a pair that reaches its bid scores all it made, and the other pair scores its own', () => {
  const table = finalTrick(4, [49, 50]);
  expect(table.view(null).last).toMatchObject({ contract: { seat: 0, side: 0, bid: 80, made: true, points: 80 }, lastTrick: 0, totals: [80, 50] });
  expect(table.view(null).last.rows).toEqual([{ side: 0, cards: 70, melds: 0, last: 10, points: 80, added: 80 }, { side: 1, cards: 50, melds: 0, last: 0, points: 50, added: 50 }]);
});

test('one point short loses the bid, also below zero, and the melds appear in the breakdown', () => {
  const table = finalTrick(4, [48, 71], { melds: [{ seat: 3, meld: 'c', value: 20 }] });
  expect(table.view(null).last.rows).toEqual([{ side: 0, cards: 69, melds: 0, last: 10, points: 79, added: -80 }, { side: 1, cards: 51, melds: 20, last: 0, points: 71, added: 71 }]);
  expect(table.view(null).score).toEqual([-80, 71]);
});

test('playing alone, a failed bid is lost and given to each rival, who get nothing if it is made', () => {
  expect(finalTrick(3, [48, 40, 11]).view(null).score).toEqual([-80, 80, 80]);
  expect(finalTrick(3, [59, 40, 0]).view(null).score).toEqual([90, 0, 0]);
});

test('the higher score wins when both get to the goal, and a tie needs another hand', () => {
  expect(finalTrick(4, [49, 50], { score: [430, 470] }).result()).toMatchObject({ winners: [1, 3], scores: [510, 520, 510, 520], reason: 'finished' });
  expect(finalTrick(4, [49, 50], { score: [440, 470] }).result()).toBeNull();
  expect(finalTrick(4, [49, 50], { score: [0, 0] }).view(null).phase).toBe('between');
});

test('a pair loses if one leaves; alone, the hand is finished and the best of the rest wins', () => {
  const pairs = seated('subastado', 4);
  pairs.leave(1);
  expect(pairs.result()).toMatchObject({ winners: [0, 2], reason: 'abandoned' });
  const table = seated('subastado', 3);
  table.leave(1);
  expect(table.result()).toBeNull();
  while (!table.result()) table.timeout();
  expect(table.view(null).round).toBeLessThanOrEqual(3);
  expect(table.result().reason).toBe('abandoned');
  const auctioned = auction(3);
  auctioned.leave(2);
  move(auctioned, [0, 'pass'], [1, 'pass']);
  expect(auctioned.result()).toMatchObject({ winners: [0, 1], draw: true, reason: 'abandoned' });
  const pause = finalTrick(3, [59, 40, 0]);
  pause.leave(0);
  expect(pause.result()).toMatchObject({ winners: [1, 2], draw: true, reason: 'abandoned' });
});

test('every game says who plays with whom in the same way', () => {
  for (const [game, sizes] of Object.entries(GAMES)) {
    for (const seats of sizes) {
      const { teams, sides, players } = seated(game, seats).view(null);
      const paired = seats === 4 && ['brisca', 'tute', 'subastado', 'mus', 'escoba'].includes(game);
      expect(teams, game).toBe(paired);
      expect(sides).toEqual(paired ? [[0, 2], [1, 3]] : players.map((player) => [player.seat]));
      expect(players.map((player) => player.partner)).toEqual(players.map((player) => (paired ? (player.seat + 2) % 4 : null)));
      for (const player of players) expect(sides[player.side]).toContain(player.seat);
    }
  }
});
