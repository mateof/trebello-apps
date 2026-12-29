import { expect, test } from '@playwright/test';
import { code, prepared, seated, typed } from './mesa.mjs';

const DULL = [['o4', 'c5', 'e6', 'b7'], ['c4', 'e5', 'b6', 'o7'], ['e4', 'b5', 'o6', 'c7'], ['b4', 'o5', 'c6', 'e7']];

function hands(list, options = {}, patch = {}) {
  return prepared('mus', list.length, options, { hands: list, mano: 0, dealer: list.length - 1, order: list.map((_, seat) => seat), ...patch });
}

function say(table, ...moves) {
  for (const [seat, type, amount] of moves) table.act(seat, amount ? { type, amount } : { type });
  return table;
}

const passAll = (table) => {
  while (table.view(null).phase !== 'between' && !table.result()) table.act(table.turn()[0], { type: 'pass' });
  return table;
};
const rows = (table) => table.view(null).last.rows.map(({ lance, side, stones }) => [lance, side, stones]);

test('everybody must want mus to discard, and one cut starts the betting from the mano', () => {
  const table = say(hands(DULL), [0, 'mus'], [1, 'mus'], [2, 'mus']);
  expect(table.view(null).phase).toBe('mus');
  say(table, [3, 'mus']);
  expect(table.view(null).phase).toBe('discard');
  expect(table.turn()).toEqual([0, 1, 2, 3]);
  const cut = say(hands(DULL), [0, 'mus'], [1, 'cut']);
  expect(cut.view(null).phase).toBe('grande');
  expect(cut.turn()).toEqual([0]);
});

test('discards stay secret until everybody has chosen and then each hand is back to four', () => {
  const table = say(hands(DULL, {}, { stock: seated('mus', 4).state.stock }), [0, 'mus'], [1, 'mus'], [2, 'mus'], [3, 'mus']);
  table.act(2, { type: 'discard', cards: ['e4', 'b5'] });
  expect(table.view(0).players[2]).toMatchObject({ ready: true, thrown: null });
  expect(JSON.stringify(table.events)).not.toContain('e4');
  for (const seat of [0, 1, 3]) table.act(seat, { type: 'discard', cards: DULL[seat].slice(0, seat + 1) });
  expect(table.view(null).players.map((player) => player.thrown)).toEqual([1, 2, 2, 4]);
  expect(table.state.hands.map((hand) => hand.length)).toEqual([4, 4, 4, 4]);
  expect(table.view(null).phase).toBe('mus');
});

test('the discards are shuffled back when the stock runs out in the middle of a draw', () => {
  const table = hands(DULL, {}, { stock: ['o1'], discards: ['o10', 'c10', 'e10', 'b10', 'o11', 'c11', 'e11', 'b11', 'o12', 'c12', 'e12', 'b12', 'o2', 'c2', 'e2'], phase: 'discard' });
  for (const seat of [0, 1, 2, 3]) table.act(seat, { type: 'discard', cards: DULL[seat] });
  expect(typed(table, 'shuffle')).toEqual([{ type: 'shuffle', count: 15 }]);
  expect(table.state.hands.flat()).toHaveLength(16);
  expect(table.state.discards.sort()).toEqual(DULL.flat().sort());
});

test('with eight kings a three is a king and a two is an ace', () => {
  const table = hands([['o3', 'c12', 'e2', 'b1'], DULL[1]]);
  expect(table.view(0).mine).toMatchObject({ ranks: [12, 12, 1, 1], pares: { kind: 'duples', value: 3 }, total: 22 });
  const four = hands([['o3', 'c12', 'e2', 'b1'], DULL[1]], { kings: 4 });
  expect(four.view(0).mine).toMatchObject({ ranks: [12, 3, 2, 1], pares: null, total: 16 });
});

test('four of a kind are duples and three are medias', () => {
  const kind = (hand) => hands([hand, DULL[1]]).view(0).mine.pares;
  expect(kind(['o7', 'c7', 'e7', 'b7'])).toEqual({ kind: 'duples', ranks: [7, 7], value: 3 });
  expect(kind(['o7', 'c7', 'e7', 'b4'])).toEqual({ kind: 'medias', ranks: [7], value: 2 });
  expect(kind(['o7', 'c7', 'e5', 'b4'])).toEqual({ kind: 'pares', ranks: [7], value: 1 });
});

test('a tie goes to the seat closest to the mano', () => {
  const equal = [['o12', 'c11', 'e5', 'b4'], ['c12', 'e11', 'b5', 'o4']];
  const first = passAll(say(hands(equal), [0, 'cut']));
  expect(first.view(null).last.rows.map((row) => row.seat)).toEqual([0, 0, 0]);
  const second = passAll(say(hands(equal, {}, { mano: 1 }), [1, 'cut']));
  expect(second.view(null).last.rows.map((row) => row.seat)).toEqual([1, 1, 1]);
});

test('juego ranks 31, 32, 40, 37, 36, 35, 34 and 33', () => {
  const totals = { 31: ['o12', 'c12', 'e10', 'b1'], 32: ['o12', 'c12', 'e5', 'b7'], 40: ['o12', 'c12', 'e10', 'b11'], 37: ['o12', 'c12', 'e10', 'b7'], 36: ['o12', 'c12', 'e10', 'b6'], 35: ['o12', 'c12', 'e10', 'b5'], 34: ['o12', 'c12', 'e10', 'b4'], 33: ['o12', 'c12', 'e6', 'b7'] };
  const swapped = (hand) => hand.map((card) => ({ o: 'e', c: 'b', e: 'o', b: 'c' })[card[0]] + card.slice(1));
  const order = [31, 32, 40, 37, 36, 35, 34, 33];
  for (let index = 1; index < order.length; index += 1) {
    const table = passAll(say(hands([totals[order[index]], swapped(totals[order[index - 1]])]), [0, 'cut']));
    expect(table.view(null).last.rows.find((row) => row.lance === 'juego'), `${order[index - 1]} beats ${order[index]}`).toMatchObject({ side: 1, stones: order[index - 1] === 31 ? 3 : 2 });
  }
});

test('without juego the punto is played and the highest one takes a stone', () => {
  const table = passAll(say(hands([['o7', 'c6', 'e5', 'b4'], ['c7', 'e6', 'b5', 'o5']]), [0, 'cut']));
  expect(rows(table)).toEqual([['grande', 1, 1], ['chica', 0, 1], ['pares', 1, 1], ['punto', 1, 1]]);
});

test('pares are only bet when both pairs have them, and the winners add those of both partners', () => {
  const table = say(hands([['o12', 'c12', 'e5', 'b4'], ['c11', 'e6', 'b5', 'o4'], ['e7', 'b7', 'o7', 'c4'], ['b6', 'o5', 'e4', 'c10']]), [0, 'cut'], [0, 'pass'], [1, 'pass'], [2, 'pass'], [3, 'pass'], [0, 'pass'], [1, 'pass'], [2, 'pass'], [3, 'pass']);
  expect(typed(table, 'declare').map(({ what, seats }) => [what, seats])).toEqual([['pares', [0, 2]], ['juego', []]]);
  expect(table.view(null).phase).toBe('punto');
  passAll(table);
  expect(rows(table).find(([lance]) => lance === 'pares')).toEqual(['pares', 0, 3]);
});

test('only those who have pares take part in betting on them', () => {
  const table = say(hands([['o12', 'c12', 'e5', 'b4'], ['c11', 'e6', 'b5', 'o4'], ['e7', 'b6', 'o5', 'c4'], ['b7', 'o7', 'e4', 'c10']]), [0, 'cut']);
  for (let step = 0; step < 8; step += 1) table.act(table.turn()[0], { type: 'pass' });
  expect(table.view(null)).toMatchObject({ phase: 'pares', bet: { talk: [0, 3] } });
  say(table, [0, 'bet', 2]);
  expect(table.turn()).toEqual([3]);
});

test('refusing pays one stone, or the last accepted amount after a raise', () => {
  const table = say(hands(DULL), [0, 'cut'], [0, 'bet', 2], [1, 'decline'], [3, 'decline']);
  expect(table.view(null)).toMatchObject({ phase: 'chica', stones: [1, 0], lances: { grande: { status: 'declined', side: 0, amount: 1 } } });
  say(table, [0, 'bet', 2], [1, 'raise', 5]);
  expect(table.view(null).bet).toMatchObject({ pending: 7, committed: 2, side: 1, queue: [2, 0] });
  say(table, [2, 'decline'], [0, 'decline']);
  expect(table.view(null).stones).toEqual([1, 2]);
});

test('a partner may still accept what the other refused', () => {
  const table = say(hands(DULL), [0, 'cut'], [0, 'bet', 3], [1, 'decline'], [3, 'accept']);
  expect(table.view(null).lances.grande).toMatchObject({ status: 'accepted', amount: 3 });
  expect(table.view(null).stones).toEqual([0, 0]);
});

test('somebody who passed may answer a later bet', () => {
  const table = say(hands(DULL), [0, 'cut'], [0, 'pass'], [1, 'bet', 2]);
  expect(table.turn()).toEqual([2]);
  say(table, [2, 'decline']);
  expect(table.turn()).toEqual([0]);
});

test('an accepted bet on punto is worth one more and a refused one too', () => {
  const list = [['o7', 'c6', 'e5', 'b4'], ['c7', 'e6', 'b4', 'o4']];
  const reach = () => {
    const table = say(hands(list), [0, 'cut'], [0, 'pass'], [1, 'pass'], [0, 'pass'], [1, 'pass']);
    expect(table.view(null).phase).toBe('punto');
    return table;
  };
  const accepted = say(reach(), [0, 'bet', 4], [1, 'accept']);
  expect(accepted.view(null).last.rows.at(-1)).toMatchObject({ lance: 'punto', side: 0, bet: 4, bonus: 1, stones: 5 });
  const refused = say(reach(), [0, 'pass'], [1, 'bet', 2], [0, 'decline']);
  expect(refused.view(null).last.rows.at(-1)).toMatchObject({ lance: 'punto', side: 1, paid: 1, bonus: 1, stones: 1 });
});

test('refused pares still score the pares of the side that bet, even with worse ones', () => {
  const list = [['o12', 'c12', 'e5', 'b4'], ['c7', 'e7', 'b5', 'o4']];
  const table = say(hands(list), [0, 'cut'], [0, 'pass'], [1, 'pass'], [0, 'pass'], [1, 'pass'], [0, 'pass'], [1, 'bet', 2], [0, 'decline']);
  passAll(table);
  expect(table.view(null).last.rows.find((row) => row.lance === 'pares')).toMatchObject({ side: 1, paid: 1, bonus: 1, seat: null });
});

test('a refused bet can win the game before the hand is counted, and no card is shown', () => {
  const table = say(hands(DULL, {}, { stones: [39, 39] }), [0, 'cut'], [0, 'pass'], [1, 'bet', 2], [2, 'decline'], [0, 'decline']);
  expect(table.result()).toMatchObject({ winners: [1, 3], scores: [39, 40, 39, 40] });
  expect(table.view(0).last.hands).toBeNull();
});

test('stones are counted in order and counting stops when somebody gets there', () => {
  const list = [['o12', 'c11', 'e10', 'b7'], ['c12', 'e12', 'b1', 'o1']];
  const table = passAll(say(hands(list, {}, { stones: [38, 39] }), [0, 'cut']));
  expect(rows(table)).toEqual([['grande', 1, 1]]);
  expect(table.result()).toMatchObject({ winners: [1] });
  const other = passAll(say(hands(list, {}, { stones: [38, 37] }), [0, 'cut']));
  expect(rows(other)).toEqual([['grande', 1, 1], ['chica', 1, 1], ['pares', 1, 3]]);
  expect(other.result()).toMatchObject({ winners: [1], scores: [38, 40] });
});

test('an accepted ordago decides the whole game on that lance', () => {
  const list = [['o12', 'c5', 'e6', 'b7'], ['c4', 'e5', 'b6', 'o7'], ['e4', 'b5', 'o6', 'c7'], ['b4', 'o5', 'c6', 'e7']];
  const table = say(hands(list, { wins: 2 }, { stones: [0, 35] }), [0, 'cut'], [0, 'bet', 2], [1, 'ordago']);
  expect(table.view(2).legal).toEqual([{ type: 'accept' }, { type: 'decline' }]);
  say(table, [2, 'accept']);
  expect(table.view(null)).toMatchObject({ phase: 'between', wins: [1, 0], stones: [40, 35], last: { reason: 'ordago', winner: 0 } });
  table.act(3, { type: 'continue' });
  expect(table.view(null)).toMatchObject({ stones: [0, 0], wins: [1, 0], mano: 1 });
});

test('a refused ordago pays what was already on the table', () => {
  const opened = say(hands(DULL), [0, 'cut'], [0, 'ordago'], [1, 'decline'], [3, 'decline']);
  expect(opened.view(null).stones).toEqual([1, 0]);
  const raised = say(hands(DULL), [0, 'cut'], [0, 'bet', 6], [1, 'ordago'], [2, 'decline'], [0, 'decline']);
  expect(raised.view(null).stones).toEqual([0, 6]);
});

test('bets need at least two stones and never go over the goal', () => {
  const table = say(hands(DULL), [0, 'cut']);
  expect(code(() => table.act(0, { type: 'bet', amount: 1 }))).toBe('bad_amount');
  expect(code(() => table.act(0, { type: 'bet', amount: 41 }))).toBe('bad_amount');
  expect(code(() => table.act(0, { type: 'accept' }))).toBe('not_now');
  say(table, [0, 'bet', 39]);
  expect(table.view(1).legal.map((option) => option.type)).toEqual(['accept', 'decline', 'ordago']);
  expect(code(() => table.act(1, { type: 'pass' }))).toBe('not_now');
});
