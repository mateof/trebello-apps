import { expect, test } from '@playwright/test';
import { event, quickTable, rejection, table, types } from './mesa.mjs';

const COLUMN = [{ cell: 0, dir: 'h' }, { cell: 20, dir: 'h' }, { cell: 40, dir: 'h' }, { cell: 60, dir: 'h' }, { cell: 80, dir: 'h' }];

function ready(options) {
  const game = table('flota', { options: { starts: 'seat0', ...options } });
  return game.act(0, { type: 'place', ships: COLUMN }).act(1, { type: 'place', ships: COLUMN });
}

const fire = (game, ...cells) => game.act(game.turn()[0], { type: 'fire', cells });

test('both place at the same time and nobody shoots until both are ready', () => {
  const game = table('flota', { options: { starts: 'seat0' } });
  expect(game.turn()).toEqual([0, 1]);
  game.act(1, { type: 'place', ships: COLUMN });
  expect(game.turn()).toEqual([0]);
  expect(rejection(() => game.act(0, { type: 'fire', cells: [0] }))).toBe('wrong_phase');
  expect(game.view(0).boards[1]).toMatchObject({ ready: true, ships: null });
  expect(rejection(() => game.act(0, { type: 'ready' }))).toBe('no_fleet');
  game.act(0, { type: 'auto' });
  expect(game.events).toEqual([{ type: 'draft', seat: 0, to: [0] }]);
  expect(game.view(0).boards[0].ships).toHaveLength(5);
  expect(game.view(1).boards[0]).toMatchObject({ ready: false, ships: null });
  expect(game.act(0, { type: 'ready' }).view(0)).toMatchObject({ phase: 'fire', turn: [0] });
});

test('placing by hand refuses ships out of the board, crossed, touching or incomplete', () => {
  const attempt = (ships, options) => rejection(() => table('flota', { options }).act(0, { type: 'place', ships }));
  const swap = (index, ship) => COLUMN.map((item, at) => (at === index ? ship : item));
  expect(attempt(swap(0, { cell: 6, dir: 'h' }))).toBe('ship_out');
  expect(attempt(swap(0, { cell: 69, dir: 'v' }))).toBe('ship_out');
  expect(attempt(swap(1, { cell: 2, dir: 'v' }))).toBe('ship_overlap');
  expect(attempt(swap(1, { cell: 15, dir: 'h' }))).toBe('ship_touch');
  expect(attempt(swap(1, { cell: 15, dir: 'h' }), { touch: true })).toBe(null);
  expect(attempt(COLUMN.slice(1))).toBe('bad_action');
  expect(attempt(swap(2, { cell: '40', dir: 'h' }))).toBe('bad_action');
  expect(attempt(swap(2, { cell: 40, dir: 'x' }))).toBe('bad_action');
  expect(attempt(swap(2, null))).toBe('bad_action');
});

test('a hit repeats the turn only with that option', () => {
  expect(fire(ready(), 0).turn()).toEqual([0]);
  expect(fire(ready(), 99).turn()).toEqual([1]);
  expect(fire(ready({ again: false }), 0).turn()).toEqual([1]);
});

test('sinking reveals the ship and only that ship', () => {
  const game = fire(fire(ready(), 80), 81);
  expect(event(game, 'sunk')).toEqual({ type: 'sunk', seat: 0, target: 1, cells: [80, 81], size: 2 });
  expect(game.view(0).boards[1]).toMatchObject({ ships: null, sunk: [{ size: 2, cells: [80, 81] }], afloat: [5, 4, 3, 3] });
  expect(game.view(0).boards[1].shots.slice(80, 83)).toBe('##.');
  expect(rejection(() => fire(game, 80))).toBe('already_shot');
});

test('the salvo has one shot per ship afloat', () => {
  const game = ready({ salvo: true });
  expect(game.view(0)).toMatchObject({ again: false, legal: { shots: 5 } });
  expect(rejection(() => fire(game, 1, 2, 3))).toBe('wrong_shots');
  expect(rejection(() => fire(game, 1, 1, 2, 3, 4))).toBe('already_shot');
  fire(game, 80, 81, 0, 1, 99);
  expect(game.view(null).last.shots.map((shot) => shot.result)).toEqual(['hit', 'sunk', 'hit', 'hit', 'miss']);
  expect(game.view(1).legal.shots).toBe(4);
});

test('sinking the whole fleet wins and shows every ship', () => {
  const game = ready();
  for (const [row, size] of [[0, 5], [20, 4], [40, 3], [60, 3], [80, 2]]) for (let i = 0; i < size; i += 1) fire(game, row + i);
  expect(game.result()).toEqual({ winners: [0], draw: false, scores: [5, 0], reason: 'fleet_sunk' });
  expect(game.view(null).boards.every((board) => board.ships.length === 5)).toBe(true);
});

test('running out of time places at random and shoots once', () => {
  const game = table('flota').timeout(0).timeout(1);
  expect(game.view(null).phase).toBe('fire');
  expect(game.timeout().events[0].type).toMatch(/hit|miss/);
  expect(types(table('flota').leave(0))).toEqual(['end']);
});

test('ships never appear in the view or the events of the rival or the public', () => {
  for (let seed = 0; seed < 40; seed += 1) {
    const fleet = seed % 2 ? 'espanola' : 'clasica';
    const game = quickTable('flota', { options: { fleet, salvo: seed % 3 === 0 }, seed });
    const other = table('flota', { options: { fleet, salvo: seed % 3 === 0 }, seed: seed + 5000 });
    for (const seat of [0, 1]) {
      game.act(seat, { type: 'auto' });
      other.act(seat, { type: 'auto' });
      expect(JSON.stringify(game.events.filter((item) => !item.to))).toBe('[]');
    }
    for (const seat of [0, 1]) game.act(seat, { type: 'ready' });
    for (let turn = 0; turn < 60 && !game.result(); turn += 1) {
      game.timeout();
      if (game.result()) break;
      for (const hidden of [0, 1]) for (const viewer of [1 - hidden, null]) {
        const { state } = game;
        const untouched = other.state.fleets[hidden].filter((ship) => ship.cells.every((cell) => state.shots[hidden][cell] === '.'));
        const swapped = JSON.parse(JSON.stringify(state));
        swapped.fleets[hidden] = state.fleets[hidden].map((ship) => {
          if (ship.cells.some((cell) => state.shots[hidden][cell] !== '.')) return ship;
          const index = untouched.findIndex((item) => item.size === ship.size);
          return index < 0 ? ship : untouched.splice(index, 1)[0];
        });
        const view = JSON.stringify(game.view(viewer));
        if (JSON.stringify(game.rules.view(swapped, viewer, game.context(viewer))) !== view) throw new Error(`seed ${seed}: seat ${viewer} can tell hidden ships apart`);
      }
      if (game.events.some((item) => item.type !== 'sunk' && 'cells' in item)) throw new Error('leaking event');
    }
  }
});
