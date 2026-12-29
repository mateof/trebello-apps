import { expect, test } from '@playwright/test';
import { code, prepared, seated, typed } from './mesa.mjs';

test.describe('cinquillo', () => {
  test('whoever holds the five of oros starts with it', () => {
    const table = seated('cinquillo', 4);
    const [seat] = table.turn();
    expect(table.state.hands[seat]).toContain('o5');
    expect(table.view(seat).legal).toEqual([{ type: 'play', card: 'o5' }]);
    const other = table.state.hands[seat].find((card) => card !== 'o5');
    expect(code(() => table.act(seat, { type: 'play', card: other }))).toBe('must_open');
  });

  const midway = (hands, rows, options = {}) => prepared('cinquillo', hands.length, options, { hands, rows: { o: null, c: null, e: null, b: null, ...rows }, opened: true, turn: 0, order: hands.map((_, seat) => seat) });

  test('only fives and neighbours fit, and ten follows seven', () => {
    const table = midway([['o10', 'o3', 'o2', 'c5', 'c6'], ['e1']], { o: { low: 4, high: 7 } });
    expect(table.view(0).legal.map((option) => option.card)).toEqual(['o10', 'o3', 'c5']);
    expect(code(() => table.act(0, { type: 'play', card: 'c6' }))).toBe('does_not_fit');
    table.act(0, { type: 'play', card: 'o10' });
    expect(table.view(null).rows.o).toEqual({ low: 4, high: 10 });
  });

  test('you pass only when nothing fits', () => {
    const table = midway([['c6'], ['o6', 'c1']], { o: { low: 5, high: 5 } });
    expect(table.view(0).legal).toEqual([{ type: 'pass' }]);
    table.act(0, { type: 'pass' });
    expect(code(() => table.act(1, { type: 'pass' }))).toBe('must_play');
  });

  test('the first to run out wins the hand and the rest add what they hold', () => {
    const end = (scoring) => midway([['o6'], ['c1', 'c12'], ['e7']], { o: { low: 5, high: 5 } }, { hands: 1, scoring }).act(0, { type: 'play', card: 'o6' });
    expect(end('cards').result()).toEqual({ winners: [0], draw: false, scores: [0, 2, 1], reason: 'finished' });
    expect(end('points').view(null)).toMatchObject({ totals: [0, 11, 7], last: { winner: 0 } });
  });
});

test.describe('siete y media', () => {
  const round = (hands, patch = {}, options = {}) => prepared('sieteymedia', hands.length, options, (state) => ({
    hands, dealer: 0, bank: 0, phase: 'players', bets: hands.map((_, seat) => (seat ? 10 : 0)), status: hands.map((_, seat) => (seat ? 'playing' : 'bank')), stock: state.stock.filter((card) => !hands.flat().includes(card)), ...patch,
  }));
  const next = (table, ...cards) => {
    table.state.stock = [...table.state.stock.filter((card) => !cards.includes(card)), ...cards.reverse()];
    return table;
  };

  test('everybody bets after seeing their own card and nobody sees the others', () => {
    const table = seated('sieteymedia', 3);
    const bank = table.state.dealer;
    expect(table.turn()).not.toContain(bank);
    const [first, second] = table.turn();
    expect(table.view(first).players[second].shown).toEqual([null]);
    expect(table.view(first).mine.hidden).toBe(table.state.hands[first][0]);
    expect(code(() => table.act(first, { type: 'hit' }))).toBe('bet_first');
    expect(code(() => table.act(first, { type: 'bet', amount: 11 }))).toBe('bad_amount');
    table.act(second, { type: 'bet', amount: 10 });
    table.act(first, { type: 'bet', amount: 1 });
    expect(table.view(null).phase).toBe('players');
  });

  test('going over loses the bet at once, even if the bank goes over later', () => {
    const table = next(round([['o7'], ['c7'], ['e5']]), 'c4', 'b6');
    table.act(1, { type: 'hit' });
    expect(table.view(null).chips).toEqual([110, 90, 100]);
    expect(table.view(null).players[1]).toMatchObject({ status: 'bust', shown: ['c7', 'c4'], total: 11 });
    table.act(2, { type: 'stand' });
    expect(table.view(null).players[2].shown).toEqual([null]);
    expect(table.view(null).players[0]).toMatchObject({ shown: ['o7'], total: 7 });
    table.act(0, { type: 'hit' });
    expect(table.view(null).chips).toEqual([100, 90, 110]);
  });

  test('seven and a half stands by itself and pays double', () => {
    const table = next(round([['o6'], ['c7']]), 'c12');
    table.act(1, { type: 'hit' });
    expect(table.view(null).players[1]).toMatchObject({ status: 'seven', total: 7.5 });
    table.act(0, { type: 'stand' });
    expect(table.view(null).chips).toEqual([80, 120]);
  });

  test('the bank wins ties, also with seven and a half', () => {
    const tie = round([['o6'], ['c6']]);
    tie.act(1, { type: 'stand' });
    tie.act(0, { type: 'stand' });
    expect(tie.view(null).chips).toEqual([110, 90]);
    const both = next(round([['o7'], ['c7']]), 'c12', 'e12');
    both.act(1, { type: 'hit' });
    both.act(0, { type: 'hit' });
    expect(both.view(null).chips).toEqual([110, 90]);
  });

  test('when everybody goes over the bank keeps its card covered', () => {
    const table = next(round([['o6'], ['c7']]), 'c5');
    table.act(1, { type: 'hit' });
    expect(table.view(1)).toMatchObject({ phase: 'between', last: { rows: [{ seat: 0, cards: [null], total: null, gain: 10 }, { seat: 1, gain: -10 }] } });
  });

  test('a bank without chips pays as far as it can and is out', () => {
    const table = round([['o1'], ['c7'], ['e7']], { chips: [15, 100, 185] });
    table.act(1, { type: 'stand' });
    table.act(2, { type: 'stand' });
    table.act(0, { type: 'stand' });
    expect(table.view(null).chips).toEqual([0, 110, 190]);
    expect(table.view(null).players[0].out).toBe(true);
    expect(table.turn()).toEqual([1, 2]);
  });

  test('the bank rotates, or goes to whoever makes seven and a half', () => {
    const play = (bank) => {
      const table = next(round([['o6'], ['c5'], ['e7']], {}, { bank }), 'c12');
      table.act(1, { type: 'stand' });
      table.act(2, { type: 'hit' });
      table.act(0, { type: 'stand' });
      return table.act(0, { type: 'continue' }).view(null).bank;
    };
    expect(play('rotate')).toBe(1);
    expect(play('seven')).toBe(2);
  });
});
