import { expect, test } from '@playwright/test';
import { code, prepared, resume, seated, typed } from './ronda.mjs';

const RUNS = ['p1', 'p2', 'p3', 'h5', 'h6', 'h7', 'd9', 'h9', 't9'];
const LOOSE = ['p5', 'h11', 'd3', 't7', 'p8', 'h2', 'd12', 't13', 'p10', 'h13'];
const closing = (hand, rival, options = {}, patch = {}) => prepared('gin', 2, options, { hands: [hand, rival], turn: 0, step: 'discard', drawn: { card: hand.at(-1), from: 'stock' }, ...patch });
const plan = (hand) => closing(hand, LOOSE).view(0).plan;

test('the best split of a hand leaves the fewest points loose, with the ace always low', () => {
  expect(plan(['p5', 'p6', 'p7', 'h7', 'd7', 'h1', 'h2', 't4'])).toMatchObject({ points: 18 });
  expect(plan(['p4', 'p5', 'p6', 'p7', 'h7', 'd7', 't7'])).toMatchObject({ points: 0, loose: [] });
  expect(plan(['p12', 'p13', 'p1'])).toMatchObject({ points: 21, melds: [] });
  expect(plan(['p3', 'h3', 'd3', 't3', 'p4', 'p5'])).toMatchObject({ points: 0 });
});

test('the player who did not deal may take the first card up, then the dealer, and after two refusals the stock comes first', () => {
  const table = seated('gin', 2);
  const { dealer } = table.view(null);
  expect(table.turn()).toEqual([1 - dealer]);
  expect(code(() => table.act(1 - dealer, { type: 'draw', from: 'stock' }))).toBe('offer_first');
  table.act(1 - dealer, { type: 'pass' });
  expect(table.view(dealer).legal).toEqual([{ type: 'pass' }, { type: 'draw', from: 'discard' }]);
  table.act(dealer, { type: 'pass' });
  expect(table.turn()).toEqual([1 - dealer]);
  expect(table.view(1 - dealer).legal).toEqual([{ type: 'draw', from: 'stock' }]);
  expect(code(() => table.act(1 - dealer, { type: 'draw', from: 'discard' }))).toBe('refused');
});

test('a card just taken from the pile cannot be thrown back', () => {
  const table = seated('gin', 2);
  const [seat] = table.turn();
  const { top } = table.view(seat);
  table.act(seat, { type: 'draw', from: 'discard' });
  expect(code(() => table.act(seat, { type: 'discard', card: top }))).toBe('just_taken');
});

test('knocking needs ten points or fewer and pays the difference', () => {
  const table = closing([...RUNS, 't8', 'p13'], LOOSE);
  expect(code(() => table.act(0, { type: 'knock', card: 't8' }))).toBeNull();
  expect(table.view(null).last).toMatchObject({ kind: 'knock', winner: 0, closer: 0 });
  const eleven = closing([...RUNS.slice(0, 6), 'd9', 'h2', 't1', 't8', 'p13'], LOOSE);
  expect(code(() => eleven.act(0, { type: 'knock', card: 'p13' }))).toBe('cannot_knock');
});

test('the rival gets rid of cards on the melds of the one who knocks, but never on a gin', () => {
  const rival = ['p4', 'p5', 'd13', 't13', 'h13', 't2', 'd2', 'h2', 'p9', 't11'];
  const knock = closing([...RUNS, 't8', 'p12'], rival);
  knock.act(0, { type: 'knock', card: 'p12' });
  expect(knock.view(null).last.rows[1]).toMatchObject({ points: 10 });
  expect(knock.view(null).last.rows[1].laid.map(({ cards }) => cards).sort()).toEqual([['p4', 'p5'], ['p9']]);
  expect(knock.view(null).totals).toEqual([2, 0]);
  const gin = closing([...RUNS, 'h10', 'h8'], rival);
  gin.act(0, { type: 'knock', card: 'h10' });
  expect(gin.view(null).last).toMatchObject({ kind: 'gin', extra: 25, rows: [{ points: 0 }, { points: 28, laid: [] }] });
  expect(gin.view(null).totals).toEqual([53, 0]);
});

test('a rival with the same points or fewer turns the knock around', () => {
  const rival = ['d1', 't1', 'h1', 'd4', 'd5', 'd6', 't11', 't12', 't13', 'h3'];
  const table = closing([...RUNS, 't3', 'p13'], rival);
  table.act(0, { type: 'knock', card: 'p13' });
  expect(table.view(null).last).toMatchObject({ kind: 'undercut', winner: 1, added: 25 });
  const classic = closing([...RUNS, 't5', 'p13'], rival, { bonus: 'classic' });
  classic.act(0, { type: 'knock', card: 'p13' });
  expect(classic.view(null).totals).toEqual([0, 12]);
});

test('reaching the target ends the match and adds the bonus of the game and of each hand won', () => {
  const table = closing([...RUNS, 't1', 'p13'], LOOSE, {}, { totals: [60, 80], boxes: [2, 3] });
  table.act(0, { type: 'knock', card: 'p13' });
  const { last } = table.view(null);
  expect(last.final).toEqual([{ boxes: 75, game: 100 }, { boxes: 75, game: 0 }]);
  expect(table.result()).toEqual({ winners: [0], draw: false, scores: [last.totals[0] + 175, 155], reason: 'finished' });
});

test('with the card on the table setting the limit, an ace asks for one point and spades count double', () => {
  let ace = null;
  let spade = null;
  for (let seed = 1; seed < 300 && !(ace && spade); seed += 1) {
    const table = seated('gin', 2, { oklahoma: 'spades' }, seed);
    const { top, knock, doubled } = table.view(null);
    expect(knock).toBe(Math.min(10, Number(top.slice(1))));
    expect(doubled).toBe(top[0] === 'p');
    if (knock === 1) ace = table;
    if (doubled) spade = table;
  }
  expect(ace).not.toBeNull();
  const table = closing([...RUNS, 't1', 'p13'], LOOSE, { oklahoma: 'spades' }, { knock: 1, doubled: true });
  table.act(0, { type: 'knock', card: 'p13' });
  const { rows, added } = table.view(null).last;
  expect(added).toBe(2 * (rows[1].points - 1));
});

test('with two cards left in the stock the hand is void and the same player deals again', () => {
  const table = closing([...LOOSE, 'h12'], RUNS.concat('t5'), {}, (state) => ({ hands: [[...LOOSE, 'h12'], RUNS.concat('t5')], turn: 0, step: 'discard', drawn: { card: 'h12', from: 'stock' }, stock: state.stock.slice(0, 2), dealer: 1 }));
  table.state.stock = table.state.stock.slice(0, 2);
  table.state.dealer = 1;
  table.act(0, { type: 'discard', card: 'h13' });
  expect(typed(table, 'exhausted')).toHaveLength(1);
  expect(table.view(null).last).toMatchObject({ kind: 'void', totals: [0, 0] });
  resume(table);
  expect(table.view(null).dealer).toBe(1);
});

test('whoever wins the hand deals the next one', () => {
  const table = closing([...RUNS, 't1', 'p13'], LOOSE);
  table.act(0, { type: 'knock', card: 'p13' });
  resume(table);
  expect(table.view(null).dealer).toBe(0);
});
