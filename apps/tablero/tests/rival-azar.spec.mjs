import { expect, test } from '@playwright/test';
import { BotLab } from '../../../tests/harness/bots.mjs';

const GAMES = [
  ['flota', 2, {}],
  ['flota', 2, { fleet: 'espanola', again: false }],
  ['flota', 2, { salvo: true, touch: true }],
  ['flota', 2, { fleet: 'espanola', salvo: true }],
  ['domino', 2, {}],
  ['domino', 2, { draw: false, points: 0 }],
  ['domino', 3, { points: 150 }],
  ['domino', 3, { draw: false }],
  ['domino', 4, {}],
  ['domino', 4, { teams: false, points: 200 }],
  ['backgammon', 2, {}],
  ['backgammon', 2, { points: 3 }],
  ['backgammon', 2, { points: 7, cube: true }],
  ['parchis', 2, {}],
  ['parchis', 3, { dice: 2 }],
  ['parchis', 4, {}],
  ['parchis', 4, { teams: true, dice: 2 }],
  ['oca', 2, {}],
  ['oca', 6, { dice: 2, well: 'rescue', jail: 3 }],
];
const LEVELS = ['easy', 'normal', 'hard'];
const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8];
const MEMORY_BYTES = 8 * 1024;

const text = (value) => JSON.stringify(value);
const clone = (value) => JSON.parse(text(value));
const labs = {};
const labOf = (id) => (labs[id] ??= new BotLab('tablero', id));

function every(id, levels, { seats = 2, options = {}, changes }, check) {
  const lab = labOf(id);
  for (const level of levels) for (const seed of SEEDS) {
    lab.reseed(seed);
    const game = lab.start({ starts: 'seat0', ...options }, seats);
    changes(game.state, game);
    check(game.ask(level), `${level} ${seed}`, game);
  }
}

for (const [id, seats, options] of GAMES) test.describe(`${id} for ${seats} ${text(options)}`, () => {
  test('plays whole games at every level with moves that the rules accept, and remembers little', () => {
    test.setTimeout(240000);
    const lab = new BotLab('tablero', id);
    let decisions = 0;
    for (let seed = 1; seed <= 4; seed += 1) {
      lab.reseed(seed);
      const game = lab.start(options, seats);
      game.play((seat) => lab.levels[(seat + seed) % lab.levels.length], ({ answer }) => {
        decisions += 1;
        expect(answer.options.length).toBeGreaterThan(0);
        if (id !== 'flota') expect(answer.options).toContainEqual(answer.action);
        expect(text(answer.memory).length).toBeLessThan(MEMORY_BYTES);
      });
      expect(game.result().reason).not.toBe('timeout');
    }
    expect(decisions).toBeGreaterThan(20);
  });

  test('every option it lists is legal, and it goes on without memory, without time and after missing what happened', () => {
    test.setTimeout(240000);
    const lab = new BotLab('tablero', id);
    lab.reseed(11);
    const game = lab.start(options, seats);
    let clock = 0;
    for (; !game.result() && game.steps < 150; ) {
      const seat = game.turn();
      const view = game.view(seat);
      const level = lab.levels.at(-1);
      const before = clone(game.state);
      const known = { level, seats, options: game.options };
      lab.spent = () => (clock += 3);
      const answers = [
        lab.ask(view, { ...known, memory: null, events: [], missed: true, budget: clock + 1 }),
        lab.ask(view, { ...known, memory: game.memory[seat], events: game.events[seat].slice(-3), missed: true, budget: clock + 60 }),
        lab.ask(view, { ...known, memory: {}, events: [], budget: clock + 1 }),
      ];
      lab.spent = () => 0;
      for (const action of [...answers.map((answer) => answer.action), ...answers[0].options]) {
        lab.rules.act(clone(before), clone(action), { ...game.ctx, seat, random: lab.random });
      }
      game.act(game.ask(lab.levels[0], seat).action, seat);
    }
  });

  if (seats > 2) test('goes on with those who are left when someone leaves', () => {
    const lab = new BotLab('tablero', id);
    for (const steps of [0, 5, 30]) {
      lab.reseed(steps + 1);
      const game = lab.start(options, seats);
      while (game.steps < steps && !game.result()) game.act(game.ask(lab.levels[0]).action);
      if (game.result()) continue;
      game.follow(lab.rules.leave(game.state, 1, { ...game.ctx, random: lab.random }));
      game.play((seat) => lab.levels[seat % lab.levels.length], ({ seat }) => expect(seat).not.toBe(1));
    }
  });
});

test('the same seed gives the same game, and what a rival cannot see does not change its decision', () => {
  const swaps = {
    flota(state, seat) {
      const ships = state.fleets[1 - seat];
      if (!ships || state.shots[1 - seat].includes('x') || state.shots[1 - seat].includes('#')) return false;
      const shots = state.shots[1 - seat];
      const turned = ships.map((ship) => ({ ...ship, cells: ship.cells.map((cell) => 99 - cell) }));
      if (turned.some((ship) => ship.cells.some((cell) => shots[cell] !== '.'))) return false;
      state.fleets[1 - seat] = turned;
      return true;
    },
    domino(state, seat) {
      const others = state.hands.map((_, other) => other).filter((other) => other !== seat);
      const pool = [...others.flatMap((other) => state.hands[other]), ...state.stock].reverse();
      for (const other of others) state.hands[other] = pool.splice(0, state.hands[other].length);
      state.stock = pool;
      return state.phase === 'play' && pool.length + others.length > 1;
    },
  };
  for (const [id, seats, options] of [['flota', 2, {}], ['domino', 2, {}], ['domino', 3, {}], ['domino', 4, {}]]) {
    const lab = labOf(id);
    let swapped = 0;
    for (const seed of SEEDS.slice(0, 3)) {
      lab.reseed(seed);
      const game = lab.start(options, seats);
      while (!game.result() && game.steps < 60) {
        const seat = game.turn();
        const other = clone(game.state);
        if (swaps[id](other, seat)) {
          const asked = { level: 'hard', seats, options: game.options, memory: game.memory[seat], events: game.events[seat] };
          const view = clone(lab.rules.view(other, seat, { ...game.ctx, seat }));
          expect(view).toEqual(game.view(seat));
          lab.reseed(seed);
          const one = lab.ask(game.view(seat), asked);
          lab.reseed(seed);
          expect(lab.ask(view, asked)).toEqual(one);
          swapped += 1;
        }
        game.act(game.ask('normal', seat).action, seat);
      }
    }
    expect(swapped, id).toBeGreaterThan(10);
  }
});

test.describe('flota', () => {
  const shots = (marks) => Array.from({ length: 100 }, (_, cell) => marks[cell] ?? '.').join('');
  const ship = (size, cell, dir) => ({ size, cell, dir, cells: Array.from({ length: size }, (_, i) => cell + i * (dir === 'h' ? 1 : 10)) });
  const fleet = [ship(5, 0, 'h'), ship(4, 20, 'h'), ship(3, 40, 'h'), ship(3, 60, 'h'), ship(2, 80, 'h')];
  const firing = (marks) => (state) => Object.assign(state, { phase: 'fire', ready: [true, true], fleets: [fleet, fleet], shots: [shots({}), shots(marks)] });

  test('finishes the ship it has found: beside one hit, and in line with two', () => {
    every('flota', LEVELS, { changes: firing({ 41: 'x' }) }, ({ action }, name) => expect([31, 51, 40, 42], name).toContain(action.cells[0]));
    every('flota', LEVELS, { changes: firing({ 41: 'x', 42: 'x' }) }, ({ action }, name) => expect([40, 43], name).toContain(action.cells[0]));
  });

  test('except the easy one, never shoots where no remaining ship fits', () => {
    const marks = { 80: '#', 81: '#', 9: '.', 8: 'o', 19: 'o' };
    every('flota', ['normal', 'hard'], { changes: firing(marks) }, ({ action }, name) => expect([9, 70, 71, 72, 82, 90, 91, 92], name).not.toContain(action.cells[0]));
  });

  test('hides its fleet in a different way each time, and uses every part of the sea', () => {
    const lab = labOf('flota');
    for (const level of LEVELS) for (const options of [{}, { fleet: 'espanola' }]) {
      const layouts = new Set();
      const used = Array(100).fill(0);
      for (let seed = 1; seed <= 100; seed += 1) {
        lab.reseed(seed);
        const game = lab.start(options);
        const { action } = game.ask(level);
        layouts.add(text(action));
        game.act(action);
        for (const { cells } of game.state.fleets[0]) for (const cell of cells) used[cell] += 1;
      }
      expect(layouts.size).toBe(100);
      expect(Math.min(...used), level).toBeGreaterThan(1);
      expect(Math.max(...used), level).toBeLessThan(60);
    }
  });
});

test.describe('domino', () => {
  test('what it remembers of a hand never contradicts the tiles that are really there', () => {
    test.setTimeout(120000);
    const lab = labOf('domino');
    let checked = 0;
    for (const seats of [2, 3]) for (const seed of SEEDS) {
      lab.reseed(seed);
      const game = lab.start({}, seats);
      game.play(() => 'hard', ({ answer, seat }) => {
        (answer.memory?.hands ?? []).forEach((groups, other) => {
          if (other === seat) return;
          for (const [count, lacks] of groups) {
            if (!lacks) continue;
            checked += 1;
            expect(game.state.hands[other].filter((tile) => tile.every((number) => !(lacks & (1 << number)))).length).toBeGreaterThanOrEqual(count);
          }
        });
      });
    }
    expect(checked).toBeGreaterThan(100);
  });

  const line = (...tiles) => tiles.map((tile, order) => ({ tile, seat: order % 2 }));
  const round = (extra) => (state) => Object.assign(state, { opening: null, current: 0, passed: [], history: [], stock: [], ...extra });

  test('goes out when it can', () => {
    every('domino', LEVELS, { changes: round({ line: line([6, 6], [6, 1]), hands: [[[1, 0]], [[5, 5], [4, 4]]] }) }, ({ action }, name) => expect(action.tile, name).toEqual([1, 0]));
  });

  test('the hard one leaves the numbers on which the other passed', () => {
    const changes = (state, game) => {
      round({
        line: [{ tile: [5, 5], seat: 0 }, { tile: [5, 2], seat: 0 }, { tile: [2, 2], seat: 1 }, { tile: [2, 0], seat: 0 }],
        history: [[0, 5, 5, 'R'], [1, null], [0, 5, 2, 'R'], [1, 2, 2, 'R'], [0, 2, 0, 'R'], [1, null]],
        hands: [[[0, 5], [0, 3], [0, 4], [6, 3], [2, 1]], [[4, 4], [6, 6], [6, 4], [4, 1], [6, 1]]],
      })(state);
      game.events[0] = [];
    };
    every('domino', ['hard'], { options: { draw: false }, changes }, ({ action }, name) => expect(action, name).toMatchObject({ tile: [0, 5], side: 'right' }));
  });

  test('knows from the draws that the tiles kept by the other do not match, also when the memory comes from before', () => {
    const lab = labOf('domino');
    const deal = { type: 'deal', counts: [7, 7] };
    const put = (seat, tile, side) => ({ type: 'place', seat, tile, side });
    const view = { phase: 'play', history: [], line: [], players: [] };
    const ctx = { missed: false };
    const early = lab.bot.remember(null, [deal, put(0, [6, 6], 'right'), { type: 'draw', seat: 1 }], view, ctx);
    const late = lab.bot.remember(clone(early), [{ type: 'draw', seat: 1 }, put(1, [6, 2], 'right')], view, ctx);
    expect(late.hands[1]).toEqual([[7, 1 << 6], [1, 1 << 6]]);
    expect(late.ends).toEqual([6, 2]);
    expect(lab.bot.remember(late, [{ type: 'pass', seat: 1 }], view, ctx).hands[1]).toEqual([[7, (1 << 6) | (1 << 2)], [1, (1 << 6) | (1 << 2)]]);
  });
});

test.describe('backgammon', () => {
  const men = (places) => Array.from({ length: 26 }, (_, pip) => places[pip] ?? 0);
  const start = { 24: 2, 13: 5, 8: 3, 6: 5 };

  function rolled(lab, dice, one = start, other = start, extra = {}) {
    const game = lab.start(extra.options);
    const moves = lab.context.Backgammon.legalSteps(men(one), men(other), dice);
    Object.assign(game.state, { men: [men(one), men(other)], current: 0, phase: 'move', dice, roll: { seat: 0, dice }, notes: [], moves });
    return game;
  }

  function whole(level, dice, one, other) {
    const lab = labOf('backgammon');
    return SEEDS.map((seed) => {
      lab.reseed(seed);
      const game = rolled(lab, dice, one, other);
      while (!game.result() && game.state.phase === 'move' && game.turn() === 0) game.act(game.ask(level).action);
      return game.state.men[0];
    });
  }

  test('makes the points that everyone makes with 3-1, 4-2 and 6-1', () => {
    for (const [dice, points] of [[[3, 1], [5, 6]], [[4, 2], [4, 6]], [[6, 1], [7, 8]]]) for (const mine of whole('hard', dice)) for (const point of points) expect(mine[point], text(dice)).toBeGreaterThan(1);
  });

  test('wins at once when it can, at any level', () => {
    for (const level of LEVELS) for (const mine of whole(level, [6, 1], { 0: 13, 5: 1, 1: 1 }, { 0: 10, 3: 5 })) expect(mine[0], level).toBe(15);
  });

  test('the turn it plans is the one it plays, even if it forgets the plan half way', () => {
    const lab = labOf('backgammon');
    for (const dice of [[6, 4], [5, 2], [1, 1, 1, 1], [2, 2, 2, 2], [3, 3, 3, 3]]) {
      const [first] = whole('hard', dice);
      lab.reseed(1);
      const game = rolled(lab, dice);
      while (game.state.phase === 'move' && game.turn() === 0) {
        game.memory[0] = null;
        game.act(game.ask('hard').action);
      }
      expect(game.state.men[0], text(dice)).toEqual(first);
    }
  });

  test('with one move of a double left it plans one move, not four', () => {
    const lab = labOf('backgammon');
    const game = rolled(lab, [1], { 0: 13, 2: 1, 1: 1 }, { 0: 10, 3: 5 });
    game.state.roll.dice = [1, 1];
    expect(game.ask('hard').action.from).toBe(1);
  });

  function cube(phase, one, other, score = [0, 0]) {
    return { options: { points: 5, cube: true }, changes: (state) => Object.assign(state, { men: [men(one), men(other)], current: 0, phase, dice: [], moves: [], cube: { value: 1, owner: null }, crawford: false, score }) };
  }
  const ahead = { 0: 5, 1: 4, 2: 4, 3: 2 };
  const behind = { 6: 5, 5: 5, 4: 5 };

  test('doubles when it is well ahead, waits when it is even and drops what is lost', () => {
    every('backgammon', ['normal', 'hard'], cube('roll', ahead, behind), ({ action }, name) => expect(action.type, name).toBe('double'));
    every('backgammon', ['normal', 'hard'], cube('roll', start, start), ({ action }, name) => expect(action.type, name).toBe('roll'));
    every('backgammon', LEVELS, cube('double', behind, ahead), ({ action }, name) => expect(action.type, name).toBe('drop'));
    every('backgammon', LEVELS, cube('double', start, start), ({ action }, name) => expect(action.type, name).toBe('take'));
  });

  test('has nothing to lose with the cube when the other is one point from winning the match', () => {
    every('backgammon', ['normal', 'hard'], cube('roll', start, start, [2, 4]), ({ action }, name) => expect(action.type, name).toBe('double'));
    every('backgammon', LEVELS, cube('double', behind, ahead, [2, 4]), ({ action }, name) => expect(['take', 'drop'], name).toContain(action.type));
  });
});

test.describe('parchis', () => {
  function moving(pieces, dice) {
    return (state, game) => {
      Object.assign(state, { current: 0, phase: 'roll', pieces });
      const luck = { ...game.lab.random, dice: () => dice };
      game.follow(game.lab.rules.act(state, { type: 'roll' }, { ...game.ctx, seat: 0, random: luck }));
    };
  }

  test('captures when nothing else is at stake', () => {
    every('parchis', ['easy', 'hard'], { changes: moving([[20, 2, -1, -1], [57, -1, -1, -1]], 3) }, ({ action }, name) => expect(action, name).toEqual({ type: 'move', piece: 0, value: 3 }));
  });

  test('takes a piece home instead of moving another one', () => {
    every('parchis', ['easy', 'hard'], { changes: moving([[68, 2, -1, -1], [3, -1, -1, -1]], 3) }, ({ action }, name) => expect(action, name).toEqual({ type: 'move', piece: 0, value: 3 }));
  });

  test('the hard one runs from the piece behind it to a safe square', () => {
    every('parchis', ['hard'], { changes: moving([[8, 45, -1, -1], [39, -1, -1, -1]], 4) }, ({ action }, name) => expect(action, name).toEqual({ type: 'move', piece: 0, value: 4 }));
  });
});

test('oca has a single level because only the dice decide', () => {
  expect(labOf('oca').levels).toEqual(['normal']);
});

test('oca asks for the pause of a normal move, so that every roll is seen on the screen', () => {
  const lab = labOf('oca');
  lab.reseed(1);
  expect(lab.start({}, 5).ask('normal').hard).toBe(0);
});
