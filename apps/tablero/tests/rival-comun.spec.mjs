import { expect, test } from '@playwright/test';
import { BotLab } from '../../../tests/harness/bots.mjs';

const RIVALS = [
  ['cuatro', {}],
  ['reversi', {}],
  ['molino', {}],
  ['molino', { fly: false }],
  ['damas', {}],
  ['damas', { variant: 'inglesa' }],
  ['damas', { variant: 'internacional' }],
  ['ajedrez', {}],
  ['ajedrez', { clock: '10+5' }],
];
const LEVELS = ['easy', 'normal', 'hard', 'expert'];
const MEMORY_BYTES = 8 * 1024;
const MANNERS = ['resign', 'offer_draw', 'accept_draw'];

const text = (value) => JSON.stringify(value);

function boardOf(lab, game, seat = game.turn()) {
  const ctx = { ...game.ctx, seat, memory: game.state.castle === undefined ? null : { castle: game.state.castle } };
  const view = game.view(seat);
  return { view, state: lab.bot.imagine(view, seat, ctx), board: lab.bot.board(lab.bot.imagine(view, seat, ctx), ctx) };
}

function rootsOf(lab, view, board) {
  const roots = lab.bot.options(view).map((action) => ({ action, move: moveOf(lab.gameId, view, action) }));
  return board.ready ? board.ready(roots) : roots;
}

function moveOf(id, view, action) {
  if (id === 'cuatro') return action.col;
  if (id === 'reversi') return action.at;
  if (id === 'damas') return view.legal.moves.find((move) => text(move.path) === text(action.path));
  if (id === 'ajedrez') return action;
  const none = 24;
  if (action.type === 'remove') return none | (none << 5) | (action.at << 10);
  return (action.from ?? none) | ((action.to ?? action.at) << 5) | (none << 10);
}

const nameOf = (move) => (typeof move === 'number' ? move : `${move.from}-${move.to}:${[...move.caps].sort()}`);
const signature = (board) => [board.low, board.high, board.score(0)].join();

for (const [id, options] of RIVALS) test.describe(`${id} ${text(options)}`, () => {
  test('imagines a state that gives back the same view, with the moves of the rules', () => {
    const lab = new BotLab('tablero', id);
    for (let seed = 1; seed <= 25; seed += 1) {
      lab.reseed(seed);
      const game = lab.start(options);
      while (!game.result()) {
        const { view, state, board } = boardOf(lab, game);
        expect(text(lab.rules.view(state, view.me, { ...game.ctx, seat: view.me }))).toBe(text(view));
        const roots = rootsOf(lab, view, board);
        const mine = board.moves(9).filter((move) => board.play(move) && (board.undo(move), true));
        if (id !== 'cuatro') expect(new Set(roots.map((root) => nameOf(root.move)))).toEqual(new Set(mine.map(nameOf)));
        game.act(lab.random.pick(lab.bot.options(view)));
      }
    }
  });

  test('its quick board follows the rules move by move and undoes every move', () => {
    const lab = new BotLab('tablero', id);
    for (let seed = 1; seed <= 25; seed += 1) {
      lab.reseed(seed);
      const game = lab.start(options);
      while (!game.result()) {
        const { view, board } = boardOf(lab, game);
        const before = signature(board);
        for (const move of board.moves(9)) if (board.play(move)) board.undo(move);
        expect(signature(board)).toBe(before);
        const { move, action } = lab.random.pick(rootsOf(lab, view, board));
        board.play(move);
        if (id === 'reversi' && board.moves()[0] === 64) board.play(64);
        game.act(action, view.me);
        const taken = id === 'molino' && action.type !== 'remove' ? move >> 10 : 24;
        if (taken < 24) game.act({ type: 'remove', at: taken }, view.me);
        if (!game.result()) expect(signature(board)).toBe(signature(boardOf(lab, game).board));
      }
    }
  });

  test('always finds a legal move by itself, remembers little and never needs the timeout', () => {
    test.setTimeout(240000);
    const lab = new BotLab('tablero', id);
    const games = [['easy', 'normal', 12], ['hard', 'easy', 2], ['expert', 'normal', 1]];
    let seed = 0;
    for (const [one, other, times] of games) for (let time = 0; time < times; time += 1) {
      lab.reseed((seed += 1));
      const game = lab.start(options);
      game.play((seat) => (seat === time % 2 ? one : other), ({ answer, game: now }) => {
        const legal = [...lab.bot.options(now.view()), ...MANNERS.map((type) => ({ type }))].map(text);
        expect(legal).toContain(text(answer.action));
        expect(text(answer.memory).length).toBeLessThan(MEMORY_BYTES);
      });
      expect(game.result().reason).not.toBe('timeout');
    }
  });

  test('answers with a legal move even when there is hardly any time', () => {
    const lab = new BotLab('tablero', id);
    for (const budget of [1, 60]) {
      lab.reseed(budget);
      const game = lab.start(options);
      let clock = 0;
      lab.spent = () => (clock += 3);
      while (!game.result()) {
        clock = 0;
        const view = game.view();
        const { action } = lab.ask(view, { level: 'expert', options: game.options, budget });
        expect([...lab.bot.options(view), ...MANNERS.map((type) => ({ type }))].map(text)).toContain(text(action));
        game.act(action);
      }
    }
  });

  test('does not always open in the same way, at any level', () => {
    const lab = new BotLab('tablero', id);
    for (const level of LEVELS) {
      const openings = new Set();
      for (let seed = 1; seed <= 8; seed += 1) {
        lab.reseed(seed);
        const game = lab.start({ ...options, starts: 'seat0' });
        const played = [];
        for (let step = 0; step < 4; step += 1) {
          const { action } = game.ask(level);
          played.push(action);
          game.act(action);
        }
        openings.add(text(played));
      }
      expect(openings.size, level).toBeGreaterThan(2);
    }
  });

  test('the same seed gives the same game', () => {
    const run = () => {
      const lab = new BotLab('tablero', id, 5);
      const game = lab.start(options);
      game.play(() => 'normal');
      return text(game.state);
    };
    expect(run()).toBe(run());
  });
});
