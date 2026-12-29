import { expect, test } from '@playwright/test';
import { anyAction, GAMES, IDS, quickTable, randomFrom, table } from './mesa.mjs';

const JUNK = [
  null, 7, 'move', [], {}, { type: null }, { type: 'nope' }, { type: '__proto__' }, { type: 'constructor' }, { type: 'toString' }, { type: ['move'] },
  { type: 'move' }, { type: 'move', from: -1, to: 999 }, { type: 'move', from: 1.5, to: '3' }, { type: 'move', from: null, to: {}, die: [] }, { type: 'move', from: 'bar', die: 7 },
  { type: 'move', from: '__proto__', die: 1 }, { type: 'move', piece: '0' }, { type: 'move', piece: 9, value: -4 }, { type: 'move', piece: 0, value: 'x' },
  { type: 'move', path: [] }, { type: 'move', path: [0, 'length'] }, { type: 'move', path: [0, 9999] }, { type: 'move', path: { length: 2 } }, { type: 'move', path: Array(5000).fill(1) },
  { type: 'place' }, { type: 'place', at: NaN }, { type: 'place', at: 1e9 }, { type: 'place', at: '__proto__' }, { type: 'place', ships: 'xxxxx' }, { type: 'place', ships: [{}, {}, {}, {}, {}] },
  { type: 'remove', at: -3 }, { type: 'drop', col: 7 }, { type: 'drop', col: '1' }, { type: 'fire' }, { type: 'fire', cells: [100] }, { type: 'fire', cells: [[0]] }, { type: 'fire', cells: ['constructor'] },
  { type: 'play' }, { type: 'play', tile: [7, 7] }, { type: 'play', tile: ['0', 0] }, { type: 'play', tile: 'ab', side: 'left' }, { type: 'play', tile: [0, 0], side: 'constructor' },
  { type: 'accept_draw' }, { type: 'decline_draw' }, { type: 'take' }, JSON.parse('{"__proto__":{"type":"resign"}}'),
];

const VARIANTS = [
  ['ajedrez', 2, 100, {}],
  ['damas', 2, 120, {}],
  ['damas', 2, 100, { variant: 'inglesa' }],
  ['damas', 2, 100, { variant: 'internacional' }],
  ['flota', 2, 100, {}],
  ['flota', 2, 100, { fleet: 'espanola', salvo: true }],
  ['flota', 2, 100, { again: false, touch: true }],
  ['cuatro', 2, 300, {}],
  ['reversi', 2, 150, {}],
  ['parchis', 2, 150, {}],
  ['parchis', 3, 100, {}],
  ['parchis', 4, 100, { dice: 2 }],
  ['parchis', 4, 100, { teams: true }],
  ['oca', 2, 100, {}],
  ['oca', 4, 100, { dice: 2, well: 'rescue' }],
  ['oca', 6, 100, { well: 'rescue', jail: 3 }],
  ['domino', 2, 100, {}],
  ['domino', 3, 100, { draw: false }],
  ['domino', 4, 100, {}],
  ['domino', 4, 100, { teams: false, points: 200 }],
  ['backgammon', 2, 100, {}],
  ['backgammon', 2, 100, { points: 5, cube: true }],
  ['molino', 2, 100, {}],
  ['molino', 2, 100, { fly: false }],
];

const total = (list) => list.reduce((sum, value) => sum + value, 0);

const COHERENT = {
  ajedrez: ({ board, taken }) => [...board].filter((piece) => piece !== '.').length + taken.flat().length === 32 && [...board].filter((piece) => piece.toLowerCase() === 'k').length === 2,
  damas: ({ pieces, size, board }) => pieces.every(({ men, kings }) => men + kings <= (size === 10 ? 20 : 12)) && board.length === size * size,
  flota: ({ boards }) => boards.every((board) => board.shots.length === 100),
  cuatro: ({ board, history }) => [...board].filter((mark) => mark !== '.').length === history.length,
  reversi: ({ discs, history }) => total(discs) === 4 + history.filter(([, at]) => at >= 0).length,
  parchis: ({ players }) => players.every((player) => player.pieces.length === 4 && player.pieces.every((code) => code >= 0 && code <= 76)),
  oca: ({ players }) => players.every((player) => player.at >= 0 && player.at <= 63),
  domino: ({ players, stock, line }) => total(players.map((player) => player.count)) + stock + line.length <= 28,
  backgammon: ({ board, bar, off }) => [1, -1].every((sign, seat) => total(board.map((count) => Math.max(0, count * sign))) + bar[seat] + off[seat] === 15),
  molino: ({ hand, onBoard, removed }) => [0, 1].every((seat) => hand[seat] + onBoard[seat] + removed[1 - seat] === 9),
};

function crowded(view) {
  const seen = {};
  for (const player of view.players) for (const code of player.pieces) if (code >= 1 && code <= 68) seen[code] = (seen[code] ?? 0) + 1;
  return Object.values(seen).some((count) => count > 2);
}

function checkTable(game, id) {
  const view = game.view(null);
  const turn = game.turn();
  if (!COHERENT[id](view) || (id === 'parchis' && crowded(view))) throw new Error(`incoherent ${id}: ${JSON.stringify(view)}`);
  if (view.legal !== null || view.me !== null) throw new Error('spectators must not get moves');
  if (Boolean(game.result()) === turn.length > 0) throw new Error('somebody must be able to act until the result, and nobody after it');
  for (const seat of turn) if (!game.view(seat).legal) throw new Error('missing legal moves');
  if (game.events.length > 49) throw new Error(`${game.events.length} events`);
  for (const item of game.events) if (item.to !== undefined && !(Array.isArray(item.to) && item.to.every(Number.isInteger))) throw new Error(`"to" is only for recipients: ${JSON.stringify(item)}`);
}

for (const [id, seats, games, options] of VARIANTS) test(`${id} with ${seats}: ${games} random games end and stay coherent ${JSON.stringify(options)}`, () => {
  for (let seed = 1; seed <= games; seed += 1) {
    const random = randomFrom(seed);
    const game = quickTable(id, { seats, options, seed });
    checkTable(game, id);
    game.playOut(() => {
      const seat = random.pick(game.turn());
      if (random.int(12) === 0 && !['ajedrez', 'damas', 'cuatro', 'reversi', 'molino'].includes(id)) game.timeout(seat);
      else game.act(seat, anyAction(game, id, seat, random));
      checkTable(game, id);
    }, 8000);
    const { winners, draw, scores } = game.result();
    expect(draw).toBe(winners.length === 0);
    expect(winners.every((seat) => Number.isInteger(seat) && seat < seats)).toBe(true);
    if (scores) expect(scores).toHaveLength(seats);
  }
});

for (const [id, seats, options] of [['parchis', 3, {}], ['parchis', 4, {}], ['parchis', 4, { teams: true }], ['oca', 5, { well: 'rescue' }], ['domino', 3, {}], ['domino', 3, { draw: false }], ['domino', 4, {}], ['domino', 4, { teams: false }]]) {
  test(`${id} with ${seats}: leaving at any moment never blocks the table ${JSON.stringify(options)}`, () => {
    for (let seed = 1; seed <= 100; seed += 1) {
      const random = randomFrom(seed);
      const game = quickTable(id, { seats, options, seed });
      const gone = [];
      game.playOut((_, __, step) => {
        if (step > 0 && random.int(40) === 0) {
          const seat = random.pick([...Array(seats).keys()].filter((item) => !gone.includes(item)));
          gone.push(seat);
          game.leave(seat);
        } else {
          const seat = random.pick(game.turn());
          game.act(seat, anyAction(game, id, seat, random));
        }
        checkTable(game, id);
        if (game.turn().some((seat) => gone.includes(seat))) throw new Error('waiting for somebody who left');
      }, 8000);
      expect(game.result().winners.some((seat) => gone.includes(seat))).toBe(false);
    }
  });
}

test('malformed actions are refused with a code and leave the state alone', () => {
  for (const id of IDS) for (let seed = 1; seed <= 12; seed += 1) {
    const random = randomFrom(seed);
    const game = table(id, { seed });
    for (let step = 0; step < 30 && !game.result(); step += 1) {
      const [seat] = game.turn();
      const before = JSON.stringify(game.state);
      for (const action of JUNK) {
        const state = JSON.parse(before);
        let code = 'accepted';
        try {
          GAMES[id].act(state, action, game.context(seat, true));
        } catch (error) {
          code = error.illegal ?? `crash ${error.stack}`;
        }
        if (code === 'accepted' || !/^[a-z0-9_]{1,40}$/.test(code)) throw new Error(`${id} ${JSON.stringify(action)}: ${code}`);
        if (JSON.stringify(state) !== before) throw new Error(`${id} ${JSON.stringify(action)} changed the state`);
      }
      game.act(seat, anyAction(game, id, seat, random));
    }
  }
});

test('odd options fall back to the defaults', () => {
  const odd = [undefined, null, 'x', [], { points: '100', dice: 3, clock: '__proto__', variant: 'constructor', fleet: 'toString', starts: 5, teams: 'yes', cube: 1, draw: 0, well: {}, jail: 9, fly: null, salvo: 'true', again: 'no', touch: [] }];
  for (const id of IDS) for (const seats of [2, 4]) for (const input of odd) expect(GAMES[id].options(input, { seats })).toEqual(GAMES[id].options({}, { seats }));
});

test('the same seed gives the same game', () => {
  for (const id of IDS) {
    const run = () => {
      const random = randomFrom(9);
      return quickTable(id, { seed: 9 }).playOut((game, seat) => game.act(seat, anyAction(game, id, seat, random)), 8000).state;
    };
    expect(run()).toEqual(run());
  }
});
