var Ajedrez = (() => {
  const LETTERS = '.PNBRQK..pnbrqk';
  const [PAWN, KNIGHT, BISHOP, ROOK, QUEEN, KING] = [1, 2, 3, 4, 5, 6];
  const BLACK = 8;
  const KNIGHT_STEPS = [-33, -31, -18, -14, 14, 18, 31, 33];
  const LINES = [-16, -1, 1, 16];
  const DIAGONALS = [-17, -15, 15, 17];
  const AROUND = [...LINES, ...DIAGONALS];
  const [DOUBLE, PASSANT, SHORT, LONG] = [1, 2, 3, 4];
  const CORNERS = { 0: 8, 7: 4, 112: 2, 119: 1 };
  const to88 = (square) => square + (square & ~7);
  const to64 = (square) => (square + (square & 7)) >> 1;
  const name = (square) => 'abcdefgh'[square & 7] + (8 - (square >> 4));
  const fromOf = (move) => move & 127;
  const destOf = (move) => (move >> 7) & 127;
  const flagOf = (move) => (move >> 14) & 7;
  const promotionOf = (move) => move >> 17;

  function parse(board, side, castle, ep) {
    const b = new Array(128).fill(0);
    const kings = [-1, -1];
    for (let i = 0; i < 64; i += 1) {
      const piece = board[i] === '.' ? 0 : LETTERS.indexOf(board[i]);
      const square = to88(i);
      b[square] = piece;
      if ((piece & 7) === KING) kings[piece >> 3] = square;
    }
    return { b, side, castle, ep, kings };
  }

  function boardText(position) {
    let text = '';
    for (let i = 0; i < 64; i += 1) text += LETTERS[position.b[to88(i)]];
    return text;
  }

  function fromFen(fen) {
    const [rows, side, castling, ep] = fen.split(' ');
    const board = rows.replace(/\//g, '').replace(/\d/g, (digit) => '.'.repeat(Number(digit)));
    let castle = 0;
    for (const letter of castling) castle |= { K: 1, Q: 2, k: 4, q: 8 }[letter] ?? 0;
    return parse(board, side === 'b' ? BLACK : 0, castle, ep === '-' ? -1 : (8 - Number(ep[1])) * 16 + 'abcdefgh'.indexOf(ep[0]));
  }

  function slides(b, square, steps, first, second) {
    for (let i = 0; i < 4; i += 1) {
      const step = steps[i];
      let at = square + step;
      while (!(at & 0x88)) {
        const piece = b[at];
        if (piece) {
          if (piece === first || piece === second) return true;
          break;
        }
        at += step;
      }
    }
    return false;
  }

  function attacked(b, square, by) {
    const down = by ? -16 : 16;
    const left = square + down - 1;
    const right = square + down + 1;
    if (!(left & 0x88) && b[left] === (by | PAWN)) return true;
    if (!(right & 0x88) && b[right] === (by | PAWN)) return true;
    for (let i = 0; i < 8; i += 1) {
      const jump = square + KNIGHT_STEPS[i];
      if (!(jump & 0x88) && b[jump] === (by | KNIGHT)) return true;
      const near = square + AROUND[i];
      if (!(near & 0x88) && b[near] === (by | KING)) return true;
    }
    return slides(b, square, LINES, by | ROOK, by | QUEEN) || slides(b, square, DIAGONALS, by | BISHOP, by | QUEEN);
  }

  function pawnMoves(position, from, out) {
    const { b, side, ep } = position;
    const step = side ? 16 : -16;
    const lastRow = side ? 7 : 0;
    const add = (dest, flag) => {
      const base = from | (dest << 7) | (flag << 14);
      if (dest >> 4 === lastRow) for (let piece = QUEEN; piece >= KNIGHT; piece -= 1) out.push(base | (piece << 17));
      else out.push(base);
    };
    const ahead = from + step;
    if (!b[ahead]) {
      add(ahead, 0);
      if (from >> 4 === (side ? 1 : 6) && !b[ahead + step]) add(ahead + step, DOUBLE);
    }
    for (let side88 = -1; side88 <= 1; side88 += 2) {
      const dest = ahead + side88;
      if (dest & 0x88) continue;
      if (b[dest] && (b[dest] & BLACK) !== side) add(dest, 0);
      else if (dest === ep) add(dest, PASSANT);
    }
  }

  function castleMoves(position, from, out) {
    const { b, side, castle } = position;
    const rival = side ^ BLACK;
    const shift = side ? 2 : 0;
    if (!(castle & (3 << shift)) || attacked(b, from, rival)) return;
    if (castle & (1 << shift) && !b[from + 1] && !b[from + 2] && !attacked(b, from + 1, rival)) out.push(from | ((from + 2) << 7) | (SHORT << 14));
    if (castle & (2 << shift) && !b[from - 1] && !b[from - 2] && !b[from - 3] && !attacked(b, from - 1, rival)) out.push(from | ((from - 2) << 7) | (LONG << 14));
  }

  function candidates(position) {
    const { b, side } = position;
    const out = [];
    for (let from = 0; from < 120; from += 1) {
      if (from & 0x88) {
        from += 7;
        continue;
      }
      const piece = b[from];
      if (!piece || (piece & BLACK) !== side) continue;
      const kind = piece & 7;
      if (kind === PAWN) {
        pawnMoves(position, from, out);
        continue;
      }
      const steps = kind === KNIGHT ? KNIGHT_STEPS : kind === BISHOP ? DIAGONALS : kind === ROOK ? LINES : AROUND;
      const far = kind === BISHOP || kind === ROOK || kind === QUEEN;
      for (let i = 0; i < steps.length; i += 1) {
        let dest = from + steps[i];
        while (!(dest & 0x88)) {
          const target = b[dest];
          if (target && (target & BLACK) === side) break;
          out.push(from | (dest << 7));
          if (target || !far) break;
          dest += steps[i];
        }
      }
      if (kind === KING) castleMoves(position, from, out);
    }
    return out;
  }

  function play(position, move) {
    const { b, side, castle, ep, kings } = position;
    const from = fromOf(move);
    const dest = destOf(move);
    const flag = flagOf(move);
    const piece = b[from];
    const at = flag === PASSANT ? dest + (side ? -16 : 16) : dest;
    const captured = b[at];
    b[at] = 0;
    b[from] = 0;
    b[dest] = promotionOf(move) ? side | promotionOf(move) : piece;
    if ((piece & 7) === KING) {
      kings[side >> 3] = dest;
      if (flag === SHORT) {
        b[dest - 1] = b[dest + 1];
        b[dest + 1] = 0;
      } else if (flag === LONG) {
        b[dest + 1] = b[dest - 2];
        b[dest - 2] = 0;
      }
      position.castle &= side ? ~12 : ~3;
    }
    if (position.castle) position.castle &= ~((CORNERS[from] ?? 0) | (CORNERS[dest] ?? 0));
    position.ep = flag === DOUBLE ? (from + dest) >> 1 : -1;
    position.side = side ^ BLACK;
    return { piece, captured, at, castle, ep };
  }

  function unplay(position, move, undo) {
    const { b, kings } = position;
    const from = fromOf(move);
    const dest = destOf(move);
    const flag = flagOf(move);
    const side = position.side ^ BLACK;
    position.side = side;
    position.castle = undo.castle;
    position.ep = undo.ep;
    if ((undo.piece & 7) === KING) {
      kings[side >> 3] = from;
      if (flag === SHORT) {
        b[dest + 1] = b[dest - 1];
        b[dest - 1] = 0;
      } else if (flag === LONG) {
        b[dest - 2] = b[dest + 1];
        b[dest + 1] = 0;
      }
    }
    b[dest] = 0;
    b[undo.at] = undo.captured;
    b[from] = undo.piece;
  }

  function legalMoves(position) {
    const { side } = position;
    return candidates(position).filter((move) => {
      const undo = play(position, move);
      const safe = !attacked(position.b, position.kings[side >> 3], side ^ BLACK);
      unplay(position, move, undo);
      return safe;
    });
  }

  function inCheck(position) {
    return attacked(position.b, position.kings[position.side >> 3], position.side ^ BLACK);
  }

  function perft(position, depth) {
    const moves = legalMoves(position);
    if (depth <= 1) return moves.length;
    let total = 0;
    for (const move of moves) {
      const undo = play(position, move);
      total += perft(position, depth - 1);
      unplay(position, move, undo);
    }
    return total;
  }

  function notation(position, move, legal) {
    const flag = flagOf(move);
    if (flag === SHORT) return 'O-O';
    if (flag === LONG) return 'O-O-O';
    const from = fromOf(move);
    const dest = destOf(move);
    const piece = position.b[from];
    const capture = position.b[dest] || flag === PASSANT ? 'x' : '';
    if ((piece & 7) === PAWN) return (capture ? name(from)[0] + 'x' : '') + name(dest) + (promotionOf(move) ? `=${LETTERS[promotionOf(move)]}` : '');
    const rivals = legal.filter((other) => destOf(other) === dest && fromOf(other) !== from && position.b[fromOf(other)] === piece).map(fromOf);
    let origin = '';
    if (rivals.length) {
      const sameFile = rivals.some((other) => (other & 7) === (from & 7));
      const sameRow = rivals.some((other) => other >> 4 === from >> 4);
      origin = !sameFile ? name(from)[0] : !sameRow ? name(from)[1] : name(from);
    }
    return LETTERS[piece & 7] + origin + capture + name(dest);
  }

  function insufficient(board) {
    let knights = 0;
    const bishops = [];
    for (let i = 0; i < 64; i += 1) {
      const letter = board[i].toLowerCase();
      if (letter === '.' || letter === 'k') continue;
      if (letter === 'n') knights += 1;
      else if (letter === 'b') bishops.push(((i >> 3) + i) & 1);
      else return false;
    }
    if (knights) return knights === 1 && !bishops.length;
    return bishops.every((shade) => shade === bishops[0]);
  }

  const engine = { fromFen, perft, legalMoves, insufficient, parse, candidates, play, unplay, attacked };

  const CLOCKS = {
    none: null,
    '3+2': { start: 180000, increment: 2000, perMove: false },
    '5+0': { start: 300000, increment: 0, perMove: false },
    '10+5': { start: 600000, increment: 5000, perMove: false },
    '15+10': { start: 900000, increment: 10000, perMove: false },
    '1d': { start: 86400000, increment: 0, perMove: true },
  };
  const VALUES = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
  const positionOf = (state) => parse(state.board, state.side, state.castle, state.ep);

  function keyOf(state) {
    const passant = state.legal.some((move) => flagOf(move) === PASSANT) ? state.ep : '';
    return `${state.board}${state.side}/${state.castle}/${passant}`;
  }

  function spend(state, ctx) {
    const { clock } = state;
    if (!clock) return true;
    const left = clock.left[ctx.seat] - (ctx.now - clock.since);
    clock.left[ctx.seat] = Math.max(0, left);
    return left > 0;
  }

  function flagFall(state, seat, ctx, emit) {
    const rival = 1 - seat;
    if (state.clock) state.clock.left[seat] = 0;
    const alone = rival === state.white ? /^[^PNBRQ]*$/ : /^[^pnbrq]*$/;
    if (alone.test(state.board)) Mesa.finish(state, emit, [], 'timeout_draw');
    else Mesa.finish(state, emit, [rival], 'timeout');
  }

  function start(ctx, emit, fen, white) {
    const position = fromFen(fen);
    const setting = CLOCKS[ctx.options.clock];
    const state = Mesa.base({
      phase: 'play',
      white,
      current: position.side ? 1 - white : white,
      board: boardText(position),
      side: position.side,
      castle: position.castle,
      ep: position.ep,
      half: 0,
      plies: 0,
      keys: [],
      legal: legalMoves(position),
      check: inCheck(position),
      captured: '',
      offer: null,
      clock: setting && { left: [setting.start, setting.start], since: ctx.now },
    });
    state.keys.push(keyOf(state));
    emit('start', { white });
    return state;
  }

  function pick(state, action, seat) {
    const from = Mesa.int(action, 'from', 0, 63);
    const dest = Mesa.int(action, 'to', 0, 63);
    const piece = LETTERS.indexOf(state.board[from]);
    if (state.board[from] === '.' || (piece & BLACK) !== state.side) Mesa.fail('not_your_piece');
    const options = state.legal.filter((move) => fromOf(move) === to88(from) && destOf(move) === to88(dest));
    if (!options.length) Mesa.fail(state.check ? 'in_check' : 'illegal_move');
    if (!promotionOf(options[0])) return options[0];
    const letter = Mesa.word(action, 'promotion', ['q', 'r', 'b', 'n'], 'promotion_required');
    return options.find((move) => LETTERS[BLACK | promotionOf(move)] === letter);
  }

  function announce(emit, seat, move, undo, san) {
    const from = to64(fromOf(move));
    const dest = to64(destOf(move));
    const flag = flagOf(move);
    emit('move', { seat, piece: LETTERS[undo.piece], from, dest, san });
    if (undo.captured) emit('capture', { seat, piece: LETTERS[undo.captured], at: to64(undo.at) });
    if (flag === SHORT) emit('castle', { seat, from: dest + 1, dest: dest - 1 });
    if (flag === LONG) emit('castle', { seat, from: dest - 2, dest: dest + 1 });
    if (promotionOf(move)) emit('promote', { seat, at: dest, piece: LETTERS[(undo.piece & BLACK) | promotionOf(move)] });
  }

  function verdict(state, seat, emit) {
    if (!state.legal.length) return state.check ? Mesa.finish(state, emit, [seat], 'checkmate') : Mesa.finish(state, emit, [], 'stalemate');
    if (insufficient(state.board)) return Mesa.finish(state, emit, [], 'insufficient_material');
    const key = state.keys.at(-1);
    if (state.keys.filter((other) => other === key).length >= 3) return Mesa.finish(state, emit, [], 'threefold');
    if (state.half >= 100) return Mesa.finish(state, emit, [], 'fifty_moves');
    return null;
  }

  function move(state, action, ctx, emit) {
    const chosen = pick(state, action, ctx.seat);
    if (!spend(state, ctx)) return flagFall(state, ctx.seat, ctx, emit);
    Mesa.dropOffer(state, ctx.seat);
    const position = positionOf(state);
    let san = notation(position, chosen, state.legal);
    const undo = play(position, chosen);
    const quiet = !undo.captured && (undo.piece & 7) !== PAWN;
    state.board = boardText(position);
    state.side = position.side;
    state.castle = position.castle;
    state.ep = position.ep;
    state.legal = legalMoves(position);
    state.check = inCheck(position);
    state.half = quiet ? state.half + 1 : 0;
    state.plies += 1;
    if (!quiet) state.keys = [];
    state.keys.push(keyOf(state));
    if (undo.captured) state.captured += LETTERS[undo.captured];
    if (state.check) san += state.legal.length ? '+' : '#';
    const from = to64(fromOf(chosen));
    const dest = to64(destOf(chosen));
    state.last = { seat: ctx.seat, from, to: dest, piece: LETTERS[undo.piece], captured: undo.captured ? LETTERS[undo.captured] : null, san };
    Mesa.record(state, san, 1200);
    announce(emit, ctx.seat, chosen, undo, san);
    if (state.check) emit('check', { seat: 1 - ctx.seat, at: to64(position.kings[position.side >> 3]) });
    if (state.clock) {
      const setting = CLOCKS[ctx.options.clock];
      state.clock.left[ctx.seat] = setting.perMove ? setting.start : state.clock.left[ctx.seat] + setting.increment;
      state.clock.since = ctx.now;
    }
    state.current = 1 - ctx.seat;
    return verdict(state, ctx.seat, emit);
  }

  function legalView(state) {
    const seen = {};
    const moves = [];
    for (const item of state.legal) {
      const from = to64(fromOf(item));
      const dest = to64(destOf(item));
      if (seen[from * 64 + dest]) continue;
      seen[from * 64 + dest] = true;
      const entry = { from, to: dest };
      if (state.board[dest] !== '.' || flagOf(item) === PASSANT) entry.capture = true;
      if (promotionOf(item)) entry.promotion = true;
      if (flagOf(item) === SHORT || flagOf(item) === LONG) entry.castle = true;
      moves.push(entry);
    }
    return { moves };
  }

  function clockView(state, ctx) {
    if (!state.clock) return null;
    const setting = CLOCKS[ctx.options.clock];
    const left = [...state.clock.left];
    if (!state.over) left[state.current] = Math.max(0, left[state.current] - (ctx.now - state.clock.since));
    return { left, running: state.over ? null : state.current, at: ctx.now, increment: setting.increment, perMove: setting.perMove };
  }

  function view(state, seat, ctx) {
    const taken = [[], []];
    for (const letter of state.captured) taken[letter === letter.toLowerCase() ? state.white : 1 - state.white].push(letter);
    const material = [0, 0];
    for (const letter of state.board) if (letter !== '.') material[letter === letter.toLowerCase() ? 1 - state.white : state.white] += VALUES[letter.toLowerCase()];
    return {
      phase: state.phase,
      board: state.board,
      white: state.white,
      check: state.check ? state.board.indexOf(state.side ? 'k' : 'K') : null,
      plies: state.plies,
      halfmoves: state.half,
      taken,
      material,
      draw: Mesa.drawView(state, seat),
      clock: clockView(state, ctx),
    };
  }

  Mesa.define('ajedrez', {
    options: (input) => ({ clock: Mesa.choice(input, 'clock', Object.keys(CLOCKS), 'none'), starts: Mesa.starts(input) }),
    setup: (ctx, emit) => start(ctx, emit, 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -', Mesa.starter(ctx.options, ctx.random)),
    actions: { move, ...Mesa.resign, ...Mesa.draws },
    legal: legalView,
    view,
    timeout: flagFall,
    timer: (state, ctx) => (state.clock ? Math.max(0, state.clock.left[state.current] - (ctx.now - state.clock.since)) : undefined),
  });

  return { ...engine, start };
})();
