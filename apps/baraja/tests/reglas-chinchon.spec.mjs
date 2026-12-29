import { expect, test } from '@playwright/test';
import { code, prepared, seated, typed } from './mesa.mjs';

const holding = (hands, options = {}, patch = {}) => prepared('chinchon', hands.length, options, { hands, turn: 0, step: 'discard', drawn: { card: hands[0].at(-1), from: 'stock' }, order: hands.map((_, seat) => seat), ...patch });
const plan = (hand, options) => holding([hand, ['o1']], options).view(0).plan;
const NOTHING = ['o1', 'c3', 'e5', 'b7', 'o10', 'c12', 'e11'];

test('a run goes from seven to ten with forty cards and needs eight and nine with forty-eight', () => {
  expect(plan(['o6', 'o7', 'o10', 'c1', 'e3', 'b5', 'c12'])).toMatchObject({ melds: [['o6', 'o7', 'o10']], points: 19 });
  expect(plan(['o6', 'o7', 'o10', 'c1', 'e3', 'b5', 'c12'], { deck: 48 })).toMatchObject({ melds: [], points: 42 });
  expect(plan(['o7', 'o8', 'o9', 'o10', 'c1', 'e3', 'b5'], { deck: 48 }).points).toBe(9);
});

test('a card shared by two melds goes where it leaves fewer points', () => {
  const { melds, loose, points } = plan(['o5', 'o6', 'o7', 'c7', 'e7', 'c1', 'c2']);
  expect(melds).toEqual([['o7', 'c7', 'e7']]);
  expect(loose.sort()).toEqual(['c1', 'c2', 'o5', 'o6']);
  expect(points).toBe(14);
  expect(plan(['o5', 'o6', 'o7', 'c7', 'e7', 'b7', 'c1'])).toMatchObject({ points: 1 });
  expect(plan(['o4', 'o5', 'o6', 'o7', 'c7', 'e7', 'b7']).points).toBe(0);
});

test('a joker fills a gap or completes a set, but two jokers and one card are no meld', () => {
  expect(plan(['o4', 'j1', 'o6', 'c1', 'e2', 'b10', 'c12'], { jokers: 1 }).melds).toEqual([['o4', 'j1', 'o6']]);
  expect(plan(['o4', 'c4', 'j1', 'c1', 'e2', 'b10', 'c12'], { jokers: 1 }).melds).toEqual([['o4', 'c4', 'j1']]);
  expect(plan(['o4', 'j1', 'j2', 'c1', 'e6', 'b10', 'c12'], { jokers: 2 })).toMatchObject({ melds: [], points: 81 });
  expect(plan(['o4', 'j1', 'j2', 'o10', 'c1', 'e6', 'b12'], { jokers: 2 })).toMatchObject({ melds: [], points: 81 });
  expect(plan(['o11', 'o12', 'j1', 'c1', 'e6', 'b10', 'c4'], { jokers: 1 }).melds).toEqual([['j1', 'o11', 'o12']]);
});

test('closing needs five points or fewer and adds them to the closer', () => {
  const hand = ['o4', 'o5', 'o6', 'c7', 'e7', 'b7', 'c5', 'b12'];
  const table = holding([hand, NOTHING], { layOff: false });
  expect(code(() => table.act(0, { type: 'close', card: 'c5' }))).toBe('cannot_close');
  expect(table.view(0).legal.filter((option) => option.type === 'close')).toEqual([{ type: 'close', card: 'b12', kind: 'normal', points: 5 }]);
  table.act(0, { type: 'close', card: 'b12' });
  expect(table.view(null).totals).toEqual([5, 46]);
  expect(table.view(null).last).toMatchObject({ closer: 0, kind: 'normal' });
  expect(code(() => holding([hand, NOTHING], { closeAt: 3 }).act(0, { type: 'close', card: 'b12' }))).toBe('cannot_close');
});

test('closing with everything melded takes ten away', () => {
  const table = holding([['o4', 'o5', 'o6', 'o7', 'c7', 'e7', 'b7', 'b12'], NOTHING], { closeAt: 0 });
  table.act(0, { type: 'close', card: 'b12' });
  expect(table.view(null).totals[0]).toBe(-10);
  expect(table.view(null).last.kind).toBe('minus10');
});

test('seven in a row win the match, unless a joker is among them', () => {
  const run = ['o3', 'o4', 'o5', 'o6', 'o7', 'o10', 'o11', 'b12'];
  const table = holding([run, NOTHING], {}, { totals: [90, 0] });
  table.act(0, { type: 'close', card: 'b12' });
  expect(table.result()).toMatchObject({ winners: [0], reason: 'chinchon' });
  const joker = holding([['o3', 'o4', 'j1', 'o6', 'o7', 'o10', 'o11', 'b12'], NOTHING], { jokers: 1 });
  joker.act(0, { type: 'close', card: 'b12' });
  expect(joker.result()).toBeNull();
  expect(joker.view(null).last).toMatchObject({ kind: 'chinchon_joker', table: [['o3', 'o4', 'j1', 'o6', 'o7', 'o10', 'o11']] });
  expect(joker.view(null).totals[0]).toBe(-25);
  const fifty = holding([run, NOTHING], { chinchon: 'minus50' });
  fifty.act(0, { type: 'close', card: 'b12' });
  expect(fifty.view(null).totals).toEqual([-50, 46]);
});

test('the others add their spare cards to the melds of the closer, one after another', () => {
  const closer = ['o4', 'o5', 'o6', 'c7', 'e7', 'b7', 'c1', 'b12'];
  const table = holding([closer, ['o3', 'o7', 'c12', 'e11', 'b5', 'c3', 'e1'], ['o2', 'o10', 'c5', 'e4', 'b2', 'c10', 'b6']]);
  table.act(0, { type: 'close', card: 'b12' });
  const { rows, table: melds } = table.view(null).last;
  expect(rows[1].laid).toEqual([{ meld: 1, cards: ['o3', 'o7'] }]);
  expect(rows[2].laid).toEqual([{ meld: 1, cards: ['o2', 'o10'] }]);
  expect(melds[1]).toEqual(['o2', 'o3', 'o4', 'o5', 'o6', 'o7', 'o10']);
  expect(rows.map((row) => row.added)).toEqual([1, 29, 27]);
});

test('a card is laid off only when that beats keeping it in an own meld', () => {
  const table = holding([['o4', 'o5', 'o6', 'c12', 'e12', 'b12', 'c1', 'b10'], ['o7', 'c7', 'e7', 'o1', 'c2', 'e3', 'b4']]);
  table.act(0, { type: 'close', card: 'b10' });
  expect(table.view(null).last.rows[1]).toMatchObject({ laid: [], melds: [['o7', 'c7', 'e7']], added: 10 });
});

test('nobody lays off on a chinchon', () => {
  const table = holding([['o3', 'o4', 'o5', 'o6', 'o7', 'o10', 'o11', 'b12'], ['o12', 'o2', 'c4', 'e6', 'b10', 'c1', 'e3']], { chinchon: 'minus25' });
  table.act(0, { type: 'close', card: 'b12' });
  expect(table.view(null).last.rows[1]).toMatchObject({ laid: [], added: 36 });
});

test('you draw before discarding and cannot return the card just taken from the pile', () => {
  const table = prepared('chinchon', 2, {}, { hands: [NOTHING.slice(), ['c1']], turn: 0, step: 'draw', discards: ['c2', 'b3'] });
  expect(code(() => table.act(0, { type: 'discard', card: 'o1' }))).toBe('draw_first');
  table.act(0, { type: 'draw', from: 'discard' });
  expect(typed(table, 'draw')).toEqual([{ type: 'draw', seat: 0, from: 'discard', count: 1, card: 'b3' }]);
  expect(code(() => table.act(0, { type: 'draw', from: 'stock' }))).toBe('already_drawn');
  expect(code(() => table.act(0, { type: 'discard', card: 'b3' }))).toBe('just_taken');
  table.act(0, { type: 'discard', card: 'o1' });
  expect(table.view(null)).toMatchObject({ top: 'o1', step: 'draw', turn: [1] });
});

test('an empty stock is refilled with the discards except the top one, three times at most', () => {
  const empty = { hands: [NOTHING.slice(), ['c1', 'c2']], turn: 0, step: 'draw', stock: [], discards: ['e1', 'e2', 'e3'] };
  const table = prepared('chinchon', 2, {}, empty);
  table.act(0, { type: 'draw', from: 'stock' });
  expect(table.state.discards).toEqual(['e3']);
  expect(table.state.stock).toHaveLength(1);
  const last = prepared('chinchon', 2, {}, { ...empty, recycled: 3 });
  last.act(0, { type: 'draw', from: 'stock' });
  expect(last.view(null).last).toMatchObject({ kind: 'exhausted', closer: null });
  expect(last.view(null).totals).toEqual([46, 3]);
});

test('reaching the limit eliminates, with one comeback at the highest score of those still safe', () => {
  const hands = [['o4', 'o5', 'o6', 'c7', 'e7', 'b7', 'c1', 'b12'], NOTHING, ['o12', 'c11', 'e10', 'b5', 'c3', 'e1', 'b2']];
  const close = (options, patch) => {
    const table = holding(hands, { layOff: false, ...options }, patch);
    return table.act(0, { type: 'close', card: 'b12' });
  };
  const back = close({}, { totals: [10, 60, 40] });
  expect(back.view(null)).toMatchObject({ totals: [11, 81, 81], phase: 'between', last: { reentered: [1], eliminated: [] } });
  const again = close({}, { totals: [10, 60, 40], reentered: [false, true, false] });
  expect(again.view(null).players.map((player) => player.out)).toEqual([false, true, false]);
  expect(again.turn()).toEqual([0, 2]);
  again.act(0, { type: 'continue' });
  expect(again.state.hands.map((hand) => hand.length)).toEqual([7, 0, 7]);
  const alone = close({}, { totals: [10, 60, 70] });
  expect(alone.result()).toMatchObject({ winners: [0], reason: 'finished' });
  expect(close({ reentry: false }, { totals: [10, 60, 40] }).view(null).last.eliminated).toEqual([1]);
});

test('when somebody leaves, their cards go under the stock and the turn moves on', () => {
  const table = seated('chinchon', 3);
  const [seat] = table.turn();
  const before = table.state.stock.length;
  table.leave(seat);
  expect(table.state.stock).toHaveLength(before + 7);
  expect(table.turn()).not.toContain(seat);
  expect(table.result()).toBeNull();
});

test('more than four players always use forty-eight cards', () => {
  expect(seated('chinchon', 6, { deck: 40 }).options.deck).toBe(48);
  expect(seated('chinchon', 4, { deck: 40 }).options.deck).toBe(40);
});
