import { expect, test } from '@playwright/test';
import { BotLab } from '../../../tests/harness/bots.mjs';

const SENSIBLE = ['normal', 'hard', 'expert'];
const STRONG = ['hard', 'expert'];
const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8];
const labs = {};
const labOf = (id) => (labs[id] ??= new BotLab('tablero', id));

function every(id, levels, setUp, check) {
  const lab = labOf(id);
  for (const level of levels) for (const seed of SEEDS) {
    lab.reseed(seed);
    const game = setUp(lab);
    check(game.ask(level), `${level} ${seed}`, game);
  }
}

function place(lab, changes, options = {}) {
  const game = lab.start({ starts: 'seat0', ...options });
  Object.assign(game.state, changes);
  return game;
}

function chess(lab, fen) {
  const game = lab.start({ starts: 'seat0' });
  game.state = lab.context.Ajedrez.start({ ...game.ctx, options: game.options }, () => {}, fen, 0);
  return game;
}

function draughts(lab, pieces, { variant = 'espanola', color = 'w' } = {}) {
  const game = lab.start({ starts: 'seat0', variant });
  const cells = Array(variant === 'internacional' ? 100 : 64).fill('.');
  for (const [at, piece] of Object.entries(pieces)) cells[at] = piece;
  game.state = lab.context.Damas.start({ ...game.ctx, options: game.options }, () => {}, cells.join(''), color, variant === 'inglesa' ? 1 : 0);
  return game;
}

test.describe('cuatro', () => {
  const rows = (...lines) => lines.join('').padStart(42, '.');

  test('completes its four before anything else', () => {
    every('cuatro', SENSIBLE, (lab) => place(lab, { board: rows('111....', '000....') }), ({ action }, name) => expect(action, name).toEqual({ type: 'drop', col: 3 }));
  });

  test('covers the four of the other', () => {
    every('cuatro', SENSIBLE, (lab) => place(lab, { board: rows('.0111..') }), ({ action }, name) => expect(action, name).toEqual({ type: 'drop', col: 5 }));
    every('cuatro', SENSIBLE, (lab) => place(lab, { board: rows('1......', '1..0...', '1..00..') }), ({ action }, name) => expect(action, name).toEqual({ type: 'drop', col: 0 }));
  });

  test('does not fill the hole under a four of the other', () => {
    every('cuatro', SENSIBLE, (lab) => place(lab, { board: rows('.1110..', '.0101..') }), ({ action }, name) => expect(action.col, name).not.toBe(0));
  });
});

test.describe('reversi', () => {
  test('takes most of the corners it finds free, even as a normal rival', () => {
    const lab = labOf('reversi');
    const corners = [0, 7, 56, 63];
    let free = 0;
    let taken = 0;
    for (let seed = 1; seed <= 12; seed += 1) {
      lab.reseed(seed);
      const game = lab.start();
      while (!game.result()) {
        const cells = game.view().legal.moves.map((move) => move.at);
        if (cells.length > 1 && cells.some((at) => corners.includes(at))) {
          free += 1;
          if (corners.includes(game.ask('normal').action.at)) taken += 1;
        }
        game.act({ type: 'place', at: lab.random.pick(cells) });
      }
    }
    expect(free).toBeGreaterThan(20);
    expect(taken / free).toBeGreaterThan(0.6);
  });

  test('plays the last discs without a mistake as an expert', () => {
    const lab = labOf('reversi');
    const best = (board) => {
      const list = board.moves();
      if (!list.length) return Math.sign(board.final());
      let top = -1;
      for (const move of list) {
        board.play(move);
        top = Math.max(top, -best(board));
        board.undo(move);
        if (top === 1) break;
      }
      return top;
    };
    for (let seed = 1; seed <= 20; seed += 1) {
      lab.reseed(seed);
      const game = lab.start();
      while (!game.result() && [...game.state.board].filter((mark) => mark === '.').length > 7) game.act(lab.random.pick(lab.bot.options(game.view())));
      if (game.result()) continue;
      const seat = game.turn();
      const promised = best(lab.bot.board(game.state, game.ctx));
      const { winners, draw } = game.play(() => 'expert');
      expect(draw ? 0 : winners[0] === seat ? 1 : -1, `${seed}`).toBe(promised);
    }
  });
});

test.describe('molino', () => {
  const at = (mine, theirs) => Array.from({ length: 24 }, (_, spot) => (mine.includes(spot) ? '0' : theirs.includes(spot) ? '1' : '.')).join('');

  test('closes its mill, and takes a piece with it', () => {
    every('molino', SENSIBLE, (lab) => place(lab, { board: at([0, 1, 7], [2, 4, 20]), hand: [6, 6] }), ({ action }, name, game) => {
      expect(action, name).toEqual({ type: 'place', at: 6 });
      expect(game.act(action).ask('normal').action.type).toBe('remove');
    });
  });

  test('blocks the mill of the other', () => {
    every('molino', ['normal', 'hard'], (lab) => place(lab, { board: at([12, 20], [0, 1, 22]), hand: [7, 6] }), ({ action }, name) => expect(action, name).toEqual({ type: 'place', at: 2 }));
  });

  test('accepts a draw only when it is worse, and gives up only from hard on after several lost turns', () => {
    const offered = { phase: 'move', hand: [0, 0], offer: 1 };
    const behind = at([0, 9, 20], [2, 4, 11, 14, 16, 22, 18, 7]);
    const ahead = at([2, 4, 11, 14, 16, 22, 18, 7], [0, 9, 20]);
    every('molino', SENSIBLE, (lab) => place(lab, { ...offered, board: behind }, { fly: false }), ({ action }, name) => expect(action, name).toEqual({ type: 'accept_draw' }));
    every('molino', SENSIBLE, (lab) => place(lab, { ...offered, board: ahead }), ({ action }, name) => expect(action.type, name).toBe('move'));
    every('molino', ['easy', 'normal', 'hard', 'expert'], (lab) => {
      const game = place(lab, { ...offered, offer: null, board: behind }, { fly: false });
      game.memory[0] = { seen: [], lost: 3, offered: false };
      return game;
    }, ({ action }, name) => expect(action.type, name).toBe(/^(easy|normal)/.test(name) ? 'move' : 'resign'));
  });
});

test.describe('damas', () => {
  test('does not give a piece away', () => {
    every('damas', SENSIBLE, (lab) => draughts(lab, { 45: 'w', 63: 'w', 61: 'w', 27: 'b', 0: 'b', 2: 'b' }), ({ action }, name) => expect(action.path, name).not.toEqual([45, 36]));
  });

  test('chooses the capture that wins the most', () => {
    every('damas', SENSIBLE, (lab) => draughts(lab, { 35: 'W', 26: 'b', 28: 'b', 14: 'b', 1: 'b' }, { variant: 'inglesa' }), ({ action }, name) => expect(action.path, name).toEqual([35, 21, 7]));
  });

  test('crowns when nothing stops it', () => {
    for (const variant of ['espanola', 'internacional']) every('damas', SENSIBLE, (lab) => draughts(lab, variant === 'espanola' ? { 9: 'w', 63: 'w', 38: 'b', 6: 'b' } : { 12: 'w', 98: 'w', 49: 'b' }, { variant }), ({ action }, name) => expect(action.path.at(-1), name).toBeLessThan(10));
  });

  test('accepts a draw when it is worse, offers it once in a level ending and gives up only from hard on', () => {
    every('damas', SENSIBLE, (lab) => {
      const game = draughts(lab, { 63: 'w', 0: 'B', 2: 'b', 4: 'b' });
      game.state.offer = 1;
      return game;
    }, ({ action }, name) => expect(action, name).toEqual({ type: 'accept_draw' }));
    every('damas', SENSIBLE, (lab) => {
      const game = draughts(lab, { 63: 'W', 2: 'B' });
      game.state.quiet = 14;
      return game;
    }, ({ action }, name, game) => {
      expect(action, name).toEqual({ type: 'offer_draw' });
      expect(game.act(action).ask('normal').action.type).toBe('move');
    });
    every('damas', ['easy', 'normal', 'hard', 'expert'], (lab) => {
      const game = draughts(lab, { 63: 'w', 61: 'w', 0: 'B', 2: 'B', 4: 'B', 6: 'B' });
      game.memory[0] = { seen: [], lost: 3, offered: false };
      return game;
    }, ({ action }, name) => expect(action.type, name).toBe(/^(easy|normal)/.test(name) ? 'move' : 'resign'));
  });
});

test.describe('ajedrez', () => {
  const mates = [
    ['6k1/5ppp/8/8/8/8/5PPP/R5K1 w - -', [[56, 0]]],
    ['r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w KQkq -', [[45, 13]]],
    ['7k/8/5KQ1/8/8/8/8/8 w - -', [[22, 14], [22, 6], [22, 15], [22, 4]]],
  ];

  test('gives mate in one', () => {
    for (const [fen, good] of mates.slice(0, 2)) every('ajedrez', SENSIBLE, (lab) => chess(lab, fen), ({ action }, name) => expect(good, `${name} ${fen}`).toContainEqual([action.from, action.to]));
    every('ajedrez', SENSIBLE, (lab) => chess(lab, mates[2][0]), ({ action }, name, game) => expect(game.act(action).result(), name).toMatchObject({ reason: 'checkmate' }));
  });

  test('does not walk into a mate in one', () => {
    const fens = ['r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq -', '6k1/5ppp/8/8/8/8/r4PPP/1R4K1 w - -', '3r2k1/5ppp/8/8/8/7P/5PP1/3R2K1 w - -'];
    for (const fen of fens) every('ajedrez', SENSIBLE, (lab) => chess(lab, fen), ({ action }, name, game) => {
      game.act(action);
      if (game.result()) return;
      const before = JSON.stringify(game.state);
      for (const reply of labOf('ajedrez').bot.options(game.view())) {
        expect(game.act(reply).result()?.reason, `${name} ${fen} ${JSON.stringify(action)}`).not.toBe('checkmate');
        game.state = JSON.parse(before);
      }
    });
  });

  test('takes a piece left for free and does not leave its own', () => {
    every('ajedrez', SENSIBLE, (lab) => chess(lab, 'rnb1kbnr/pppp1ppp/8/4p1q1/4P3/3P4/PPP2PPP/RNBQKBNR w KQkq -'), ({ action }, name) => expect([action.from, action.to], name).toEqual([58, 30]));
    every('ajedrez', SENSIBLE, (lab) => chess(lab, 'rnbqkb1r/pppp1ppp/8/4p3/4n3/2N2N2/PPPP1PPP/R1BQKB1R w KQkq -'), ({ action }, name) => expect([action.from, action.to], name).toEqual([42, 36]));
    every('ajedrez', SENSIBLE, (lab) => chess(lab, 'rnbqkb1r/pppp1ppp/5n2/4p1Q1/4P3/8/PPPP1PPP/RNB1KBNR w KQkq -'), ({ value }, name) => expect(value, name).toBeGreaterThan(-150));
  });

  test('sees a mate in two from hard on', () => {
    every('ajedrez', STRONG, (lab) => chess(lab, 'kbK5/pp6/1P6/8/8/8/8/R7 w - -'), ({ action }, name) => expect([action.from, action.to], name).toEqual([56, 16]));
  });

  test('wins with queen or rook against a lone king', () => {
    for (const fen of ['8/8/8/3k4/8/8/8/3QK3 w - -', '8/8/8/3k4/8/8/8/R3K3 w - -']) for (const seed of [1, 2, 3]) {
      const lab = labOf('ajedrez');
      lab.reseed(seed);
      expect(chess(lab, fen).play((seat) => (seat === 0 ? 'expert' : 'easy')), `${fen} ${seed}`).toMatchObject({ winners: [0] });
    }
  });

  test('every line of its opening book is legal', () => {
    const lab = labOf('ajedrez');
    const seen = new Set();
    for (let seed = 1; seed <= 200; seed += 1) {
      lab.reseed(seed);
      const game = lab.start({ starts: 'seat0' });
      for (let ply = 0; ply < 10; ply += 1) {
        const answer = game.ask('expert');
        if (answer.nodes) break;
        game.act(answer.action);
        if (ply === 9) seen.add(game.state.history.join(' '));
      }
    }
    expect(seen.size).toBeGreaterThan(20);
  });

  test('accepts a draw when it is worse, refuses it when it is better and offers it once in a level ending', () => {
    const offered = (fen, changes = {}) => (lab) => {
      const game = chess(lab, fen);
      Object.assign(game.state, changes);
      return game;
    };
    every('ajedrez', SENSIBLE, offered('3qk3/8/8/8/8/8/4P3/4K3 w - -', { offer: 1 }), ({ action }, name) => expect(action, name).toEqual({ type: 'accept_draw' }));
    every('ajedrez', SENSIBLE, offered('4k3/4p3/8/8/8/8/8/3QK3 w - -', { offer: 1 }), ({ action }, name) => expect(action.type, name).toBe('move'));
    every('ajedrez', SENSIBLE, offered('4k3/4p3/8/8/8/8/4P3/4K3 w - -', { half: 20, plies: 80 }), ({ action }, name, game) => {
      expect(action, name).toEqual({ type: 'offer_draw' });
      expect(game.act(action).ask('normal').action.type).toBe('move');
    });
    every('ajedrez', ['easy', 'normal', 'hard', 'expert'], (lab) => {
      const game = chess(lab, '3qk3/3r4/8/8/8/8/4P3/4K3 w - -');
      game.memory[0] = { seen: [], lost: 3, offered: false, castle: 0 };
      return game;
    }, ({ action }, name) => expect(action.type, name).toBe(/^(easy|normal)/.test(name) ? 'move' : 'resign'));
  });
});
