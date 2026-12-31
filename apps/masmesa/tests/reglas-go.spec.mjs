import { expect, test } from '@playwright/test';
import { eventOf, randomFrom, rejection, rulesOf, tableOf } from './mesa-dedo.mjs';

const RULES = rulesOf('go');
const LETTERS = { X: 'b', O: 'w', '.': '.' };
const boardOf = (drawing) => [...drawing.replaceAll(/\s/g, '')].map((sign) => LETTERS[sign]).join('');
const at = (column, row, size = 9) => row * size + column;
const place = (game, point, [seat] = game.turn()) => game.act(seat, { type: 'place', at: point });
const pass = (game) => game.act(game.turn()[0], { type: 'pass' });

function tableWith(drawing, { state = {}, ...setup } = {}) {
  const game = tableOf(RULES, { options: { starts: 'seat0', ...setup.options }, seed: setup.seed });
  Object.assign(game.state, { board: boardOf(drawing), current: 0, ...state });
  return game;
}

const EMPTY_ROWS = (rows) => '.........\n'.repeat(rows);
const SETTLED = `
  . . . . O X . . .
  . . . . O X . . .
  . . . . O X . . .
  . . . . O X . . .
  O O O O O X X X X
  . . . . O X . . .
  . . . . O X . O .
  . . . . O X . . .
  . . . . O X . . .`;

test('black starts, and the options set the board, the komi and the handicap stones', () => {
  expect(tableOf(RULES, { options: { starts: 'seat1' } }).view(null)).toMatchObject({ size: 9, komi: 7, black: 1, turn: [1], phase: 'play' });
  expect(tableOf(RULES, { options: { size: 13, komi: 5 } }).view(null)).toMatchObject({ size: 13, komi: 5 });
  expect(tableOf(RULES, { options: { size: 19, komi: 6.5, handicap: 1 } }).options).toEqual({ size: 9, komi: 7, handicap: 0, starts: 'random' });
  for (const size of [9, 13]) {
    const view = tableOf(RULES, { options: { size, handicap: 4, starts: 'seat0' } }).view(null);
    expect([...view.board].filter((sign) => sign === 'b')).toHaveLength(4);
    expect(view).toMatchObject({ komi: 0, turn: [1] });
  }
});

test('taking the last liberty captures the whole group', () => {
  const game = tableWith(`. X X . . . . . .\nX O O . . . . . .\n. X X . . . . . .\n${EMPTY_ROWS(6)}`);
  place(game, at(3, 1));
  expect(eventOf(game, 'capture')).toEqual({ type: 'capture', seat: 0, points: [at(1, 1), at(2, 1)] });
  expect(game.view(1)).toMatchObject({ captures: [2, 0] });
  expect([...game.view(1).board].filter((sign) => sign === 'w')).toHaveLength(0);
});

test('suicide is forbidden unless it captures', () => {
  const alone = tableWith(`. O . . . . . . .\nO . . . . . . . .\n${EMPTY_ROWS(7)}`);
  expect(rejection(() => place(alone, 0))).toBe('suicide');
  expect(alone.view(0).legal.points).not.toContain(0);
  const capturing = tableWith(`. O X . . . . . .\nO X . . . . . . .\nX . . . . . . . .\n${EMPTY_ROWS(6)}`);
  place(capturing, 0);
  expect(capturing.view(0).captures[0]).toBe(2);
});

test('a capture cannot be taken back at once, but it can after playing elsewhere', () => {
  const game = tableWith(`. X O . . . . . .\nX . X O . . . . .\n. X O . . . . . .\n${EMPTY_ROWS(6)}`, { state: { current: 1 } });
  place(game, at(1, 1));
  place(game, at(8, 8));
  place(game, at(8, 0));
  place(game, at(2, 1));
  expect(game.view(1)).toMatchObject({ banned: [at(1, 1)], captures: [1, 1] });
  expect(game.view(1).legal.points).not.toContain(at(1, 1));
  expect(rejection(() => place(game, at(1, 1)))).toBe('repeated');
  place(game, at(4, 4));
  place(game, at(5, 5));
  expect(game.view(1).legal.points).toContain(at(1, 1));
});

test('two passes propose the dead stones and both have to agree', () => {
  const game = tableWith(SETTLED);
  pass(game);
  expect(game.view(1)).toMatchObject({ phase: 'play', passes: 1 });
  pass(game);
  expect(game.view(0)).toMatchObject({ phase: 'mark', dead: [at(7, 6)], turn: [0, 1], scores: [36, 52] });
  game.act(0, { type: 'agree' });
  expect(game.view(0)).toMatchObject({ agreed: [true, false], turn: [1] });
  game.act(1, { type: 'agree' });
  expect(game.result()).toEqual({ winners: [1], draw: false, scores: [36, 52], reason: 'score' });
});

test('marking a stone turns its whole group and asks both again', () => {
  const game = tableWith(SETTLED);
  pass(game);
  pass(game);
  game.act(0, { type: 'agree' });
  game.act(1, { type: 'mark', at: at(7, 6) });
  expect(game.view(0)).toMatchObject({ dead: [], agreed: [false, false], turn: [0, 1] });
  expect(eventOf(game, 'toggle')).toEqual({ type: 'toggle', seat: 1, points: [at(7, 6)], dead: false });
  expect(game.view(0).scores[0]).toBeLessThan(36);
  game.act(0, { type: 'mark', at: at(5, 0) });
  expect(game.view(0).dead).toHaveLength(12);
  expect(rejection(() => game.act(0, { type: 'mark', at: 0 }))).toBe('no_stone');
});

test('asking to play on gives the turn to the rival, and the third count is final', () => {
  const game = tableWith(SETTLED);
  for (const left of [1, 0]) {
    pass(game);
    pass(game);
    game.act(1, { type: 'resume' });
    expect(game.view(0)).toMatchObject({ phase: 'play', turn: [0], resumes: left, dead: [] });
  }
  pass(game);
  pass(game);
  expect(game.result()).toMatchObject({ winners: [1], scores: [36, 52], reason: 'score' });
});

test('equal scores are a draw', () => {
  const game = tableWith(SETTLED, { state: { komi: 0, board: boardOf(`${'. . . . X O . . .\n'.repeat(8)}. . . . X X O . .`) } });
  game.state.komi = 9 * 5 + 1 - (9 * 4 - 1);
  pass(game);
  pass(game);
  game.act(0, { type: 'agree' });
  game.act(1, { type: 'agree' });
  expect(game.result()).toMatchObject({ winners: [], draw: true, reason: 'even', scores: [46, 46] });
});

test('nothing outside its phase is accepted', () => {
  const game = tableOf(RULES);
  const [seat] = game.turn();
  for (const type of ['agree', 'resume']) expect(rejection(() => game.act(seat, { type }))).toBe('wrong_phase');
  expect(rejection(() => game.act(seat, { type: 'mark', at: 0 }))).toBe('wrong_phase');
  for (const point of [-1, 81, 1.5, null, '3']) expect(rejection(() => game.act(seat, { type: 'place', at: point }))).toBe('bad_action');
  place(game, 40);
  expect(rejection(() => place(game, 40))).toBe('occupied');
});

test('running out of time loses the game but agrees with the count, and leaving gives the win away', () => {
  const playing = tableOf(RULES);
  const [seat] = playing.turn();
  playing.timeout();
  expect(playing.result()).toMatchObject({ winners: [1 - seat], reason: 'timeout' });
  const counting = tableWith(SETTLED);
  pass(counting);
  pass(counting);
  counting.timeout(0);
  counting.timeout(1);
  expect(counting.result()).toMatchObject({ winners: [1], reason: 'score' });
  const left = tableOf(RULES);
  left.leave(1);
  expect(left.result()).toMatchObject({ winners: [0], reason: 'abandon' });
});

test('random games always end and never repeat a position', () => {
  for (let seed = 1; seed <= 4; seed += 1) {
    const random = randomFrom(seed);
    const game = tableOf(RULES, { seed, options: { size: seed === 4 ? 13 : 9 } });
    const boards = new Set([game.view(null).board]);
    game.playOut((table, seat) => {
      const view = table.view(seat);
      if (view.phase === 'mark') return table.act(seat, { type: random.int(4) ? 'agree' : 'resume' });
      if (!view.legal.points.length || !random.int(60)) return table.act(seat, { type: 'pass' });
      table.act(seat, { type: 'place', at: random.pick(view.legal.points) });
      const { board } = table.view(null);
      expect(boards.has(board)).toBe(false);
      boards.add(board);
      return table;
    });
  }
});

const DISPUTED = '. . . . X O . . .\n'.repeat(9);

test('whoever does not answer the count in time gets the automatic proposal, not the marks of the rival', () => {
  const game = tableWith(DISPUTED);
  pass(game);
  pass(game);
  expect(game.view(0)).toMatchObject({ dead: [], scores: [45, 43] });
  game.act(0, { type: 'agree' });
  game.act(1, { type: 'mark', at: at(4, 0) });
  game.act(1, { type: 'agree' });
  game.timeout(0);
  expect(game.result()).toEqual({ winners: [0], draw: false, scores: [45, 43], reason: 'score' });
});

test('marks that both agreed on count, and a silent rival leaves the proposal open to the other', () => {
  const agreed = tableWith(SETTLED);
  pass(agreed);
  pass(agreed);
  agreed.act(1, { type: 'mark', at: at(7, 6) });
  for (const seat of [0, 1]) agreed.act(seat, { type: 'agree' });
  expect(agreed.result().scores[0]).toBeLessThan(36);
  const silent = tableWith(SETTLED);
  pass(silent);
  pass(silent);
  silent.act(1, { type: 'mark', at: at(7, 6) });
  silent.timeout(0);
  expect(silent.view(1)).toMatchObject({ dead: [at(7, 6)], agreed: [true, false], turn: [1], scores: [36, 52] });
});

const THREE_KOS = `
  . X O . . . . . .
  X . X O . . . . .
  . X O . . . . . .
  . X O . . . . . .
  X O . O . . . . .
  . X O . . . . . .
  . X O . . . . . .
  X . X O . . . . .
  . X O . . . . . .`;

test('a cycle through three kos cannot bring back a position from six turns before', () => {
  const game = tableWith(THREE_KOS, { state: { current: 1 } });
  const cycle = [at(1, 1), at(2, 4), at(1, 7), at(2, 1), at(1, 4), at(2, 7)];
  for (const point of cycle) {
    place(game, point);
    expect(eventOf(game, 'capture').points).toHaveLength(1);
  }
  expect(game.view(null).board).toBe(boardOf(THREE_KOS));
  expect(game.view(1).banned).toEqual([at(1, 1), at(1, 7)]);
  for (const point of [at(1, 1), at(1, 7)]) expect(rejection(() => place(game, point))).toBe('repeated');
});
