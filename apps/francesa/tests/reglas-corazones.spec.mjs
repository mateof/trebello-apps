import { expect, test } from '@playwright/test';
import { code, expectNothingHidden, playMany, plays, prepared, seated, typed } from './mesa52.mjs';

const zeros = [0, 0, 0, 0];
const playing = (changes) => ({ phase: 'play', trick: [], tricks: [1, 0, 0, 0], broken: false, passes: [null, null, null, null], ...changes });

test('every game ends with the lowest score as the winner, whatever people play, and nobody sees a hidden card', () => {
  playMany('corazones', [4], [{}, { target: 100, jack: true }], {
    games: 5,
    watch: (table) => {
      expectNothingHidden(table);
      const over = table.result();
      if (over?.reason === 'target') expect(over.winners.every((seat) => over.scores[seat] === Math.min(...over.scores.filter((_score, other) => !table.state.left[other])))).toBe(true);
    },
  });
});

test('the options that do not exist become the usual ones', () => {
  expect(seated('corazones', 4, { target: 7, jack: 'yes' }).view(0).options).toEqual({ target: 50, jack: false });
});

test('three cards go left, right, across and then nowhere', () => {
  const table = seated('corazones', 4);
  for (const [round, shift] of [[1, 1], [2, 3], [3, 2]]) {
    Object.assign(table.state, { round });
    const hands = table.state.hands.map((hand) => hand.slice());
    Object.assign(table.state, { phase: 'pass', passes: [null, null, null, null] });
    expect(table.view(0).shift).toBe(shift);
    for (let seat = 3; seat >= 0; seat -= 1) table.act(seat, { type: 'pass', cards: hands[seat].slice(0, 3) });
    for (let seat = 0; seat < 4; seat += 1) expect(table.state.hands[(seat + shift) % 4]).toEqual(expect.arrayContaining(hands[seat].slice(0, 3)));
    expect(table.view(0).phase).toBe('play');
  }
  Object.assign(table.state, { round: 4 });
  expect(table.view(0).shift).toBe(0);
});

test('what each person passes is known only to them', () => {
  const table = seated('corazones', 4);
  const cards = table.state.hands[1].slice(0, 3);
  table.act(1, { type: 'pass', cards });
  expect(JSON.stringify(table.events)).not.toContain(cards[0]);
  expect(table.view(1).myPass).toEqual(cards);
  expect(table.view(0).myPass).toBeNull();
  expect(table.view(null).players.map(({ passed }) => passed)).toEqual([false, true, false, false]);
  expect(code(() => table.act(0, { type: 'pass', cards: table.state.hands[0].slice(0, 2) }))).toBe('bad_cards');
  expect(code(() => table.act(0, { type: 'pass', cards }))).toBe('not_your_card');
});

test('the two of clubs opens and the first trick takes no points', () => {
  const table = prepared('corazones', 4, {}, playing({ hands: [['t2', 'h3'], ['p12', 'd4', 'h5'], ['h6', 'p12'], ['t9', 't4']], tricks: zeros, turn: 0 }));
  expect(plays(table, 0)).toEqual(['t2']);
  expect(code(() => table.act(0, { type: 'play', card: 'h3' }))).toBe('must_open');
  table.act(0, { type: 'play', card: 't2' });
  expect(plays(table, 1)).toEqual(['d4']);
  expect(code(() => table.act(1, { type: 'play', card: 'p12' }))).toBe('no_points_yet');
  table.act(1, { type: 'play', card: 'd4' });
  expect(plays(table, 2)).toEqual(['h6', 'p12']);
});

test('nobody leads hearts until one has been thrown, unless they hold nothing else', () => {
  const table = prepared('corazones', 4, {}, playing({ hands: [['h3', 'd5'], ['h4', 'p2'], ['d9', 'p3'], ['d10', 'p4']], turn: 0 }));
  expect(plays(table, 0)).toEqual(['d5']);
  expect(code(() => table.act(0, { type: 'play', card: 'h3' }))).toBe('not_broken');
  table.act(0, { type: 'play', card: 'd5' });
  table.act(1, { type: 'play', card: 'h4' });
  expect(typed(table, 'broken')).toHaveLength(1);
  expect(table.view(0).broken).toBe(true);
  const only = prepared('corazones', 4, {}, playing({ hands: [['h3', 'h5'], ['h4'], ['d9'], ['d10']], turn: 0 }));
  expect(plays(only, 0)).toEqual(['h3', 'h5']);
});

test('the queen of spades costs thirteen and the ace is the highest card', () => {
  const table = prepared('corazones', 4, {}, playing({ hands: [['p13'], ['p12'], ['p1'], ['h2']], turn: 0, taken: [[], [], [], []], totals: zeros }));
  for (const [seat, card] of [[0, 'p13'], [1, 'p12'], [2, 'p1'], [3, 'h2']]) table.act(seat, { type: 'play', card });
  expect(table.view(null).summary.added).toEqual([0, 0, 14, 0]);
  expect(table.view(null).phase).toBe('between');
});

test('taking every point gives twenty-six to the rest', () => {
  const hearts = Array.from({ length: 12 }, (_nothing, index) => `h${index + 2}`);
  const table = prepared('corazones', 4, { jack: true }, playing({ hands: [['h1'], ['d2'], ['d3'], ['d4']], turn: 0, broken: true, taken: [[...hearts, 'p12'], [], ['d11'], []], totals: [10, 0, 0, 0] }));
  for (const [seat, card] of [[0, 'h1'], [1, 'd2'], [2, 'd3'], [3, 'd4']]) table.act(seat, { type: 'play', card });
  expect(table.view(null).summary).toMatchObject({ moon: 0, jack: 2, added: [0, 26, 16, 26], totals: [10, 26, 16, 26] });
});

test('at the target the lowest total wins and a tie is shared', () => {
  const table = prepared('corazones', 4, {}, playing({ hands: [['p13'], ['p12'], ['p1'], ['h2']], turn: 0, taken: [[], [], [], []], totals: [5, 5, 40, 20] }));
  for (const [seat, card] of [[0, 'p13'], [1, 'p12'], [2, 'p1'], [3, 'h2']]) table.act(seat, { type: 'play', card });
  expect(table.result()).toEqual({ winners: [0, 1], draw: true, scores: [5, 5, 54, 20], reason: 'target' });
});

test('someone who leaves does not stop the game and cannot win it', () => {
  const table = seated('corazones', 4);
  table.leave(2);
  expect(table.turn()).toEqual([0, 1, 3]);
  table.playOut((game, seat) => game.timeout(seat));
  expect(table.result().winners).not.toContain(2);
  const alone = seated('corazones', 4);
  for (const seat of [0, 1, 2]) alone.leave(seat);
  expect(alone.result()).toMatchObject({ winners: [3], reason: 'abandon' });
});
