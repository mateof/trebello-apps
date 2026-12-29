import { expect, test } from '@playwright/test';
import { engine, event, rejection, table, types } from './mesa.mjs';

const draughts = engine('damas', 'Damas');

function boardOf(size, pieces) {
  const cells = Array(size * size).fill('.');
  for (const [spot, piece] of Object.entries(pieces)) cells[spot] = piece;
  return cells.join('');
}

function damas(pieces, color = 'w', variant = 'espanola') {
  const game = table('damas', { options: { variant, starts: 'seat0' } });
  const first = variant === 'inglesa' ? 1 : 0;
  game.apply({ state: draughts.start(game.context(null, true), () => {}, boardOf(variant === 'internacional' ? 10 : 8, pieces), color, first), events: [] });
  return game;
}

const paths = (game) => game.view(game.turn()[0]).legal.moves.map((move) => move.path);

test.describe('damas', () => {
  test('each variant starts with its pieces, its squares and its colour', () => {
    const spanish = table('damas', { options: { starts: 'seat0' } }).view(0);
    expect(spanish).toMatchObject({ size: 8, shade: 0, white: 0, turn: [0], pieces: [{ men: 12, kings: 0 }, { men: 12, kings: 0 }] });
    expect(spanish.board[63]).toBe('w');
    expect(spanish.legal.moves).toHaveLength(7);
    const english = table('damas', { options: { variant: 'inglesa', starts: 'seat0' } }).view(0);
    expect(english).toMatchObject({ white: 1, turn: [0], shade: 1 });
    expect(english.legal.moves).toHaveLength(7);
    const wide = table('damas', { options: { variant: 'internacional', starts: 'seat0' } }).view(0);
    expect(wide).toMatchObject({ size: 10, pieces: [{ men: 20, kings: 0 }, { men: 20, kings: 0 }] });
    expect(wide.legal.moves).toHaveLength(9);
  });

  test('capturing is mandatory and the longest chain wins', () => {
    const game = damas({ 54: 'w', 45: 'b', 27: 'b', 50: 'w', 41: 'b', 2: 'b' });
    expect(paths(game)).toEqual([[54, 36, 18]]);
    expect(rejection(() => game.act(0, { type: 'move', path: [50, 43] }))).toBe('must_capture');
    game.act(0, { type: 'move', path: [54, 18] });
    expect(event(game, 'move')).toMatchObject({ from: 54, dest: 18, path: [54, 36, 18] });
    expect(game.events.filter((item) => item.type === 'capture').map((item) => [item.at, item.step])).toEqual([[45, 1], [27, 2]]);
  });

  test('with equal numbers the Spanish rules force taking the king', () => {
    expect(paths(damas({ 54: 'w', 45: 'b', 50: 'w', 41: 'B', 2: 'b' }))).toEqual([[50, 32]]);
  });

  test('a flying king takes from afar, chooses where to land and never jumps a piece twice', () => {
    expect(paths(damas({ 63: 'W', 36: 'b', 6: 'b' }))).toEqual([[63, 27], [63, 18], [63, 9], [63, 0]]);
    expect(paths(damas({ 63: 'W', 36: 'b', 27: 'b', 6: 'b' })).every((path) => path[1] > 36)).toBe(true);
  });

  test('men never capture backwards except in the international game', () => {
    expect(paths(damas({ 27: 'w', 36: 'b', 6: 'b' })).every((path) => path[1] < 27)).toBe(true);
    expect(paths(damas({ 45: 'w', 54: 'b', 1: 'b' }, 'w', 'internacional'))).toEqual([[45, 63]]);
  });

  test('an international man that passes the last row while capturing is not crowned', () => {
    const game = damas({ 23: 'w', 12: 'b', 14: 'b', 81: 'b' }, 'w', 'internacional');
    expect(game.view(0).legal.moves.filter((move) => move.path[1] === 1 || move.path[1] === 5)).toEqual([
      { path: [23, 1], captures: [12], promotes: true },
      { path: [23, 5], captures: [14], promotes: true },
    ]);
    const through = damas({ 23: 'w', 14: 'b', 16: 'b', 81: 'b' }, 'w', 'internacional');
    expect(through.view(0).legal.moves).toEqual([{ path: [23, 5, 27], captures: [14, 16], promotes: false }]);
  });

  test('English kings move one step and any capture may be chosen', () => {
    const game = damas({ 35: 'W', 26: 'b', 28: 'b', 14: 'b' }, 'w', 'inglesa');
    expect(paths(game)).toEqual([[35, 17], [35, 21, 7]]);
    expect(paths(damas({ 35: 'W', 1: 'b' }, 'w', 'inglesa'))).toHaveLength(4);
  });

  test('crowning, losing every piece and being blocked', () => {
    const crowned = damas({ 9: 'w', 6: 'b' }).act(0, { type: 'move', path: [9, 0] });
    expect(event(crowned, 'promote')).toEqual({ type: 'promote', seat: 0, at: 0 });
    expect(crowned.view(0).pieces[0]).toEqual({ men: 0, kings: 1 });
    expect(damas({ 27: 'w', 18: 'b' }).act(0, { type: 'move', path: [27, 9] }).result()).toMatchObject({ winners: [0], reason: 'no_pieces' });
    expect(damas({ 40: 'b', 49: 'w', 58: 'w', 63: 'w' }, 'w').act(0, { type: 'move', path: [63, 54] }).result()).toMatchObject({ winners: [0], reason: 'blocked' });
  });

  test('king shuffles end in a draw by repetition or without progress', () => {
    const game = damas({ 63: 'W', 2: 'B' });
    for (let turn = 0; turn < 2; turn += 1) for (const path of [[63, 54], [2, 11], [54, 63], [11, 2]]) if (!game.result()) game.act(game.turn()[0], { type: 'move', path });
    expect(game.result()).toMatchObject({ draw: true, reason: 'threefold' });
    const slow = damas({ 63: 'W', 2: 'B' });
    slow.state.quiet = 49;
    expect(slow.act(0, { type: 'move', path: [63, 54] }).result()).toMatchObject({ draw: true, reason: 'no_progress' });
  });
});

test.describe('cuatro', () => {
  const drop = (game, ...cols) => {
    for (const col of cols) game.act(game.turn()[0], { type: 'drop', col });
    return game;
  };
  const start = () => table('cuatro', { options: { starts: 'seat0' } });

  test('wins in the four directions and shows the line', () => {
    expect(drop(start(), 0, 0, 1, 1, 2, 2, 3).view(null)).toMatchObject({ lines: [[35, 36, 37, 38]], over: { winners: [0], reason: 'line' } });
    expect(drop(start(), 0, 1, 0, 1, 0, 1, 0).view(null).lines).toEqual([[14, 21, 28, 35]]);
    expect(drop(start(), 0, 1, 1, 2, 2, 3, 2, 3, 3, 6, 3).view(null).lines).toEqual([[17, 23, 29, 35]]);
    expect(drop(start(), 6, 5, 5, 4, 4, 3, 4, 3, 3, 0, 3).view(null).lines).toEqual([[17, 25, 33, 41]]);
  });

  test('a piece that closes two lines reports both', () => {
    const game = drop(start(), 0, 0, 1, 1, 2, 2, 4, 4, 5, 5, 6, 6, 3);
    expect(event(game, 'win-line').lines).toEqual([[35, 36, 37, 38, 39, 40, 41]]);
    const cross = start();
    cross.state.board = `${'.'.repeat(14)}0.......0.......0....000....`;
    expect(event(drop(cross, 3), 'win-line').lines).toEqual([[35, 36, 37, 38], [14, 22, 30, 38]]);
  });

  test('a full column is refused and a full board is a draw', () => {
    const game = drop(start(), 0, 0, 0, 0, 0, 0);
    expect(rejection(() => drop(game, 0))).toBe('column_full');
    expect(game.view(0).legal.cols).toEqual([1, 2, 3, 4, 5, 6]);
    game.state.board = '.10101010101011010101010101001010101010101';
    game.state.current = 1;
    expect(drop(game, 0).result()).toMatchObject({ draw: true, reason: 'full_board' });
  });
});

test.describe('reversi', () => {
  const start = () => table('reversi', { options: { starts: 'seat0' } });

  test('the opening offers the four usual moves and flips the disc in between', () => {
    const game = start();
    expect(game.view(0).legal.moves.map((move) => move.at)).toEqual([19, 26, 37, 44]);
    game.act(0, { type: 'place', at: 19 });
    expect(event(game, 'flip')).toEqual({ type: 'flip', seat: 0, at: [27], from: 19 });
    expect(game.view(null).discs).toEqual([4, 1]);
    expect(rejection(() => game.act(1, { type: 'place', at: 0 }))).toBe('no_flips');
    expect(rejection(() => game.act(1, { type: 'place', at: 19 }))).toBe('occupied');
  });

  test('a player without moves passes and the turn comes back', () => {
    const game = start();
    game.state.board = `.10${'.'.repeat(53)}.1000000`;
    game.state.moves = [{ at: 0, flips: [1] }];
    game.act(0, { type: 'place', at: 0 });
    expect(event(game, 'pass')).toEqual({ type: 'pass', seat: 1, reason: 'no_move' });
    expect(game.turn()).toEqual([0]);
    game.act(0, { type: 'place', at: 56 });
    expect(game.result()).toMatchObject({ winners: [0], scores: [11, 0], reason: 'most_discs' });
  });
});

test.describe('molino', () => {
  const start = (options) => table('molino', { options: { starts: 'seat0', ...options } });
  const place = (game, ...spots) => {
    for (const at of spots) game.act(game.turn()[0], { type: 'place', at });
    return game;
  };

  function moving(mine, theirs, options) {
    const game = start(options);
    const board = Array(24).fill('.');
    for (const at of mine) board[at] = '0';
    for (const at of theirs) board[at] = '1';
    Object.assign(game.state, { board: board.join(''), hand: [0, 0], phase: 'move' });
    return game;
  }

  test('closing a mill makes the player take a piece outside mills', () => {
    const game = place(start(), 0, 8, 1, 9, 5, 10);
    expect(game.view(1)).toMatchObject({ phase: 'remove', turn: [1], legal: { remove: [0, 1, 5] } });
    expect(rejection(() => game.act(1, { type: 'remove', at: 8 }))).toBe('not_rival_piece');
    game.act(1, { type: 'remove', at: 5 });
    place(game, 2);
    expect(event(game, 'mill').lines).toEqual([[0, 1, 2]]);
    expect(game.view(0).legal.remove).toEqual([8, 9, 10]);
    place(game.act(0, { type: 'remove', at: 8 }), 20);
    expect(game.view(null)).toMatchObject({ removed: [1, 1], hand: [5, 5] });
  });

  test('a piece in a mill is protected while there is another one', () => {
    const game = moving([0, 1, 3, 20], [8, 9, 10, 21]).act(0, { type: 'move', from: 3, to: 2 });
    expect(game.view(0).legal.remove).toEqual([21]);
    expect(rejection(() => game.act(0, { type: 'remove', at: 8 }))).toBe('in_mill');
  });

  test('three pieces fly only with the option', () => {
    expect(moving([0, 4, 9], [16, 18, 20, 22]).view(0)).toMatchObject({ flying: [true, false] });
    expect(moving([0, 4, 9], [16, 18, 20, 22]).act(0, { type: 'move', from: 0, to: 23 }).result()).toBe(null);
    expect(rejection(() => moving([0, 4, 9], [16, 18, 20, 22], { fly: false }).act(0, { type: 'move', from: 0, to: 23 }))).toBe('not_adjacent');
  });

  test('two pieces left or no moves loses, repeating is a draw', () => {
    const few = moving([0, 1, 3, 20], [8, 11, 22]).act(0, { type: 'move', from: 3, to: 2 }).act(0, { type: 'remove', at: 8 });
    expect(few.result()).toMatchObject({ winners: [0], reason: 'few_pieces' });
    expect(moving([7, 1, 11, 20], [0, 2, 4, 3], { fly: false }).act(0, { type: 'move', from: 20, to: 21 }).result()).toBe(null);
    expect(moving([7, 1, 11, 6], [0, 2, 4, 3]).act(0, { type: 'move', from: 6, to: 5 }).result()).toMatchObject({ winners: [0], reason: 'blocked' });
    const loop = moving([0, 4, 9, 12], [16, 18, 20, 22]);
    for (let turn = 0; turn < 3; turn += 1) for (const [from, to] of [[0, 1], [16, 17], [1, 0], [17, 16]]) if (!loop.result()) loop.act(loop.turn()[0], { type: 'move', from, to });
    expect(loop.result()).toMatchObject({ draw: true, reason: 'threefold' });
  });
});

for (const id of ['damas', 'cuatro', 'reversi', 'molino']) test(`${id}: running out of time, resigning or leaving loses`, () => {
  const start = () => table(id, { options: { starts: 'seat0' } });
  expect(start().timeout().result()).toMatchObject({ winners: [1], reason: 'timeout' });
  expect(start().act(0, { type: 'resign' }).result()).toMatchObject({ winners: [1], reason: 'resign' });
  expect(start().leave(1).result()).toMatchObject({ winners: [0], reason: 'abandon' });
  expect(types(start().leave(1))).toEqual(['end']);
});
