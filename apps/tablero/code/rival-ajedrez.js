(() => {
  const BLACK = 8;
  const [PAWN, KNIGHT, BISHOP, ROOK, QUEEN, KING] = [1, 2, 3, 4, 5, 6];
  const [PASSANT, SHORT, LONG] = [2, 3, 4];
  const PROMOTIONS = { q: QUEEN, r: ROOK, b: BISHOP, n: KNIGHT };
  const EARLY = [0, 90, 325, 335, 490, 960, 0];
  const LATE = [0, 115, 300, 325, 530, 960, 0];
  const PHASES = [0, 0, 1, 1, 2, 4, 0];
  const FULL_PHASE = 24;
  const PASSED = [0, 5, 10, 20, 38, 65, 105, 0];
  const PAWN_SLOTS = 4096;
  const LINES = [-16, -1, 1, 16];
  const DIAGONALS = [-17, -15, 15, 17];
  const AROUND = [...LINES, ...DIAGONALS];
  const JUMPS = [-33, -31, -18, -14, 14, 18, 31, 33];
  const STEPS = [[], [], JUMPS, DIAGONALS, LINES, AROUND, AROUND];
  const PLACES = [
    '',
    '00000000jjjjjjjjbbdffdbbaabeebaa000dd000aAB00BAaabbDDbba00000000',
    'JHFFFFHJHD0000DHF0bccb0FFacddcaFF0cddc0FFabccbaFHD0aa0DHJHFFFFHJ',
    'DBBBBBBDB000000BB0abba0BBaabbaaBB0bbbb0BBbbbbbbBBa0000aBDBBBBBBD',
    '00000000abbbbbbaA000000AA000000AA000000AA000000AA000000A000aa000',
    'DBBAABBDB000000BB0aaaa0BA0aaaa0A00aaaa0ABaaaaa0BB0a0000BDBBAABBD',
    'FHHJJHHFFHHJJHHFFHHJJHHFFHHJJHHFDFFHHFFDBDDDDDDBdd0000dddfb00bfd',
  ];
  const LATE_PAWN = '00000000hhhhhhhheeeeeeeeccccccccaaaaaaaa000000000000000000000000';
  const LATE_KING = 'JHFDDFHJFDB00BDFFBdffdBFFBfhhfBFFBfhhfBFFBdffdBFFF0000FFJFFFFFFJ';
  const BOOK = [
    'e2e4e7e5g1f3b8c6f1b5a7a6b5a4g8f6e1g1f8e7',
    'e2e4e7e5g1f3b8c6f1b5g8f6e1g1f6e4d2d4e4d6',
    'e2e4e7e5g1f3b8c6f1c4f8c5c2c3g8f6d2d3d7d6',
    'e2e4e7e5g1f3b8c6f1c4g8f6d2d3f8c5c2c3d7d6',
    'e2e4e7e5g1f3b8c6d2d4e5d4f3d4g8f6b1c3f8b4',
    'e2e4e7e5g1f3g8f6f3e5d7d6e5f3f6e4d2d4d6d5',
    'e2e4e7e5b1c3g8f6g1f3b8c6f1b5f8b4e1g1e8g8',
    'e2e4c7c5g1f3d7d6d2d4c5d4f3d4g8f6b1c3a7a6',
    'e2e4c7c5g1f3b8c6d2d4c5d4f3d4g8f6b1c3d7d6',
    'e2e4c7c5g1f3e7e6d2d4c5d4f3d4a7a6f1d3g8f6',
    'e2e4c7c5c2c3g8f6e4e5f6d5d2d4c5d4g1f3b8c6',
    'e2e4e7e6d2d4d7d5b1c3g8f6e4e5f6d7f2f4c7c5',
    'e2e4e7e6d2d4d7d5e4d5e6d5g1f3g8f6f1d3f8d6',
    'e2e4c7c6d2d4d7d5b1c3d5e4c3e4c8f5e4g3f5g6',
    'e2e4c7c6d2d4d7d5e4e5c8f5g1f3e7e6f1e2c6c5',
    'e2e4d7d5e4d5d8d5b1c3d5a5d2d4g8f6g1f3c7c6',
    'd2d4d7d5c2c4e7e6b1c3g8f6c1g5f8e7e2e3e8g8',
    'd2d4d7d5c2c4c7c6g1f3g8f6b1c3d5c4a2a4c8f5',
    'd2d4d7d5c2c4d5c4g1f3g8f6e2e3e7e6f1c4c7c5',
    'd2d4d7d5g1f3g8f6c1f4e7e6e2e3f8d6f4g3e8g8',
    'd2d4g8f6c2c4e7e6b1c3f8b4e2e3e8g8f1d3d7d5',
    'd2d4g8f6c2c4e7e6g1f3b7b6g2g3c8b7f1g2f8e7',
    'd2d4g8f6c2c4g7g6b1c3f8g7e2e4d7d6g1f3e8g8',
    'd2d4g8f6g1f3e7e6c1f4d7d5e2e3c7c5c2c3b8c6',
    'c2c4e7e5b1c3g8f6g1f3b8c6g2g3d7d5c4d5f6d5',
    'c2c4g8f6b1c3e7e6g1f3d7d5d2d4f8e7c1g5e8g8',
    'g1f3d7d5g2g3g8f6f1g2e7e6e1g1f8e7d2d3e8g8',
    'g1f3g8f6c2c4g7g6g2g3f8g7f1g2e8g8e1g1d7d6',
  ];
  const START = 'rnbqkbnrpppppppp................................PPPPPPPPRNBQKBNR';
  const HOMES = [[1, 60, 63, 'K', 'R'], [2, 60, 56, 'K', 'R'], [4, 4, 7, 'k', 'r'], [8, 4, 0, 'k', 'r']];
  const to88 = (square) => square + (square & ~7);
  const squareOf = (name) => 'abcdefgh'.indexOf(name[0]) + 8 * (8 - Number(name[1]));
  const stepOf = (letter) => (letter === '0' ? 0 : letter > 'Z' ? 5 * (letter.charCodeAt(0) - 96) : -5 * (letter.charCodeAt(0) - 64));
  const early = new Array(15 * 128).fill(0);
  const late = new Array(15 * 128).fill(0);
  for (let kind = PAWN; kind <= KING; kind += 1) {
    const lateShape = kind === PAWN ? LATE_PAWN : kind === KING ? LATE_KING : PLACES[kind];
    for (let square = 0; square < 64; square += 1) {
      const mirrored = square ^ 56;
      early[kind * 128 + to88(square)] = EARLY[kind] + stepOf(PLACES[kind][square]);
      late[kind * 128 + to88(square)] = LATE[kind] + stepOf(lateShape[square]);
      early[(kind | BLACK) * 128 + to88(square)] = -EARLY[kind] - stepOf(PLACES[kind][mirrored]);
      late[(kind | BLACK) * 128 + to88(square)] = -LATE[kind] - stepOf(lateShape[mirrored]);
    }
  }
  const LOW = Rival.marks(15 * 128, 604171);
  const HIGH = Rival.marks(15 * 128, 27449);
  const edgeOf = (square) => Math.abs(2 * (square & 7) - 7) + Math.abs(2 * (square >> 4) - 7);

  function board({ board: text, side: first, castle, ep, half }) {
    const position = Ajedrez.parse(text, first, castle, ep);
    const { b, kings } = position;
    const stack = [];
    const counts = new Array(15).fill(0);
    const files = [new Array(10).fill(0), new Array(10).fill(0)];
    const pawnChecks = new Array(PAWN_SLOTS).fill(0);
    const pawnValues = new Array(PAWN_SLOTS).fill(0);
    let quiet = half;
    let begin = 0;
    let end = 0;
    let phase = 0;
    let pawns = 1;

    function put(piece, square, step) {
      const slot = piece * 128 + square;
      begin += step * early[slot];
      end += step * late[slot];
      phase += step * PHASES[piece & 7];
      counts[piece] += step;
      game.low ^= LOW[slot];
      game.high ^= HIGH[slot];
      if ((piece & 7) === PAWN) {
        pawns ^= LOW[slot];
        files[piece >> 3][(square & 7) + 1] += step;
      }
    }

    function rights() {
      const slot = position.castle;
      game.low ^= LOW[slot] ^ (position.ep < 0 ? 0 : LOW[16 + position.ep]);
      game.high ^= HIGH[slot] ^ (position.ep < 0 ? 0 : HIGH[16 + position.ep]);
    }

    function turn() {
      game.low ^= LOW[127];
      game.high ^= HIGH[127];
    }

    function structure() {
      const slot = pawns & (PAWN_SLOTS - 1);
      if (pawnChecks[slot] === pawns) return pawnValues[slot];
      let value = 0;
      for (let square = 16; square < 112; square += 1) {
        if (square & 0x88) continue;
        const piece = b[square];
        if ((piece & 7) !== PAWN) continue;
        const who = piece >> 3;
        const ahead = who ? 16 : -16;
        const file = (square & 7) + 1;
        let own = 0;
        if (files[who][file] > 1) own -= 8;
        if (!files[who][file - 1] && !files[who][file + 1]) own -= 12;
        let free = true;
        for (let at = square + ahead; free && at >= 16 && at < 112; at += ahead) for (let near = -1; near < 2; near += 1) if (!((at + near) & 0x88) && b[at + near] === (piece ^ BLACK)) free = false;
        if (free) own += PASSED[who ? square >> 4 : 7 - (square >> 4)];
        value += who ? -own : own;
      }
      pawnChecks[slot] = pawns;
      pawnValues[slot] = value;
      return value;
    }

    function shelter(who) {
      const file = (kings[who] & 7) + 1;
      let bare = 0;
      for (let near = Math.max(1, file - 1); near <= Math.min(8, file + 1); near += 1) if (!files[who][near]) bare += files[1 - who][near] ? 14 : 22;
      return bare;
    }

    function chase(who) {
      const near = Math.max(Math.abs((kings[0] & 7) - (kings[1] & 7)), Math.abs((kings[0] >> 4) - (kings[1] >> 4)));
      return 6 * edgeOf(kings[1 - who]) + 9 * (7 - near);
    }

    function captures(gap) {
      const { side } = position;
      const rival = side ^ BLACK;
      const found = [];
      const add = (from, dest, flag) => {
        const victim = flag ? PAWN : b[dest] & 7;
        if (EARLY[victim] + 130 < gap) return;
        if (EARLY[b[from] & 7] > EARLY[victim] + 40 && Ajedrez.attacked(b, dest, rival)) return;
        found.push(from | (dest << 7) | (flag << 14));
      };
      for (let from = 0; from < 120; from += 1) {
        if (from & 0x88) {
          from += 7;
          continue;
        }
        const piece = b[from];
        if (!piece || (piece & BLACK) !== side) continue;
        const kind = piece & 7;
        if (kind === PAWN) {
          const ahead = from + (side ? 16 : -16);
          const crown = ahead >> 4 === (side ? 7 : 0) ? QUEEN << 17 : 0;
          if (crown && !b[ahead]) found.push(from | (ahead << 7) | crown);
          for (let dest = ahead - 1; dest <= ahead + 1; dest += 2) {
            if (dest & 0x88) continue;
            if (b[dest] && (b[dest] & BLACK) === rival) {
              if (crown) found.push(from | (dest << 7) | crown);
              else add(from, dest, 0);
            } else if (dest === position.ep) add(from, dest, PASSANT);
          }
          continue;
        }
        const steps = STEPS[kind];
        const far = kind > KNIGHT && kind < KING;
        for (let i = 0; i < steps.length; i += 1) {
          const step = steps[i];
          let dest = from + step;
          if (far) while (!(dest & 0x88) && !b[dest]) dest += step;
          if (!(dest & 0x88) && b[dest] && (b[dest] & BLACK) === rival) add(from, dest, 0);
        }
      }
      return found;
    }

    const game = {
      low: 0,
      high: 0,
      repeats: true,
      reduces: true,
      castle: () => position.castle,
      idOf: (move) => move & 16383,
      urgent: () => Ajedrez.attacked(b, kings[position.side >> 3], position.side ^ BLACK),
      stuck: (ply) => (game.urgent() ? ply - Rival.MATE : 0),
      ended: () => (quiet >= 100 || (phase <= 1 && !counts[PAWN] && !counts[PAWN | BLACK]) ? 0 : null),
      sturdy() {
        const { side } = position;
        return counts[side | KNIGHT] + counts[side | BISHOP] + counts[side | ROOK] + counts[side | QUEEN] > 0;
      },
      noisy: captures,
      moves: () => Ajedrez.candidates(position),
      ready(roots) {
        const legal = Ajedrez.legalMoves(position);
        return roots.map(({ move: { from, to, promotion }, action }) => ({ action, move: legal.find((move) => (move & 127) === to88(from) && ((move >> 7) & 127) === to88(to) && move >> 17 === (promotion ? PROMOTIONS[promotion] : 0)) }));
      },
      rank(move) {
        const victim = ((move >> 14) & 7) === PASSANT ? PAWN : b[(move >> 7) & 127] & 7;
        const crown = move >> 17;
        if (crown && crown !== QUEEN) return -1;
        return victim || crown ? Rival.NOISY + 16 * (EARLY[victim] + EARLY[crown]) - (b[move & 127] & 7) : 0;
      },
      score() {
        const { side } = position;
        const weight = Math.min(FULL_PHASE, phase);
        let value = (begin * weight + end * (FULL_PHASE - weight)) / FULL_PHASE + structure();
        if (counts[BISHOP] > 1) value += 30;
        if (counts[BISHOP | BLACK] > 1) value -= 30;
        if (weight > 6) value -= ((shelter(0) - shelter(1)) * weight) / FULL_PHASE;
        else if (value > 300) value += chase(0);
        else if (value < -300) value -= chase(1);
        if (weight <= 6 && Math.abs(value) < 420 && !counts[value > 0 ? PAWN : PAWN | BLACK]) value /= 6;
        return Math.round((side ? -value : value) * (1 - quiet / 200)) + 10;
      },
      play(move) {
        rights();
        const undo = Ajedrez.play(position, move);
        const { side } = position;
        if (Ajedrez.attacked(b, kings[(side ^ BLACK) >> 3], side)) {
          Ajedrez.unplay(position, move, undo);
          rights();
          return false;
        }
        const dest = (move >> 7) & 127;
        const flag = (move >> 14) & 7;
        stack.push(undo, quiet);
        quiet = undo.captured || (undo.piece & 7) === PAWN ? 0 : quiet + 1;
        put(undo.piece, move & 127, -1);
        if (undo.captured) put(undo.captured, undo.at, -1);
        put(b[dest], dest, 1);
        if (flag === SHORT || flag === LONG) {
          const rook = ROOK | (undo.piece & BLACK);
          put(rook, flag === SHORT ? dest + 1 : dest - 2, -1);
          put(rook, flag === SHORT ? dest - 1 : dest + 1, 1);
        }
        rights();
        turn();
        return true;
      },
      undo(move) {
        const dest = (move >> 7) & 127;
        const flag = (move >> 14) & 7;
        quiet = stack.pop();
        const undo = stack.pop();
        turn();
        rights();
        if (flag === SHORT || flag === LONG) {
          const rook = ROOK | (undo.piece & BLACK);
          put(rook, flag === SHORT ? dest - 1 : dest + 1, -1);
          put(rook, flag === SHORT ? dest + 1 : dest - 2, 1);
        }
        put(b[dest], dest, -1);
        if (undo.captured) put(undo.captured, undo.at, 1);
        put(undo.piece, move & 127, 1);
        Ajedrez.unplay(position, move, undo);
        rights();
      },
      skip() {
        rights();
        stack.push(position.ep);
        position.ep = -1;
        position.side ^= BLACK;
        rights();
        turn();
      },
      unskip() {
        turn();
        rights();
        position.side ^= BLACK;
        position.ep = stack.pop();
        rights();
      },
    };
    for (let square = 0; square < 120; square += 1) if (!(square & 0x88) && b[square]) put(b[square], square, 1);
    rights();
    if (position.side) turn();
    return game;
  }

  function rightsLeft({ board: text, last }, known) {
    let castle = known;
    for (const [right, king, rook, kingLetter, rookLetter] of HOMES) if (text[king] !== kingLetter || text[rook] !== rookLetter || last?.to === rook) castle &= ~right;
    return castle;
  }

  function imagine(view, seat, ctx) {
    const { me, over, last, history, phase, white, board: text, check, plies, halfmoves, taken, draw, clock } = view;
    const side = me === white ? 0 : BLACK;
    const jumped = last && last.piece.toLowerCase() === 'p' && Math.abs(last.from - last.to) === 16;
    const state = {
      over, last, history, phase, white, side, plies,
      current: me,
      board: text,
      castle: rightsLeft(view, ctx.memory?.castle ?? 15),
      ep: jumped ? to88((last.from + last.to) >> 1) : -1,
      half: halfmoves,
      keys: [],
      check: check !== null,
      captured: taken.flat().join(''),
      offer: draw.by,
      clock: clock && { left: clock.left, since: ctx.now },
    };
    return { ...state, legal: Ajedrez.legalMoves(Ajedrez.parse(text, side, state.castle, state.ep)) };
  }

  function follow(line, plies) {
    const cells = [...START];
    for (let ply = 0; ply < plies; ply += 1) {
      const from = squareOf(line.slice(ply * 4, ply * 4 + 2));
      const dest = squareOf(line.slice(ply * 4 + 2, ply * 4 + 4));
      const piece = cells[from];
      cells[dest] = piece;
      cells[from] = '.';
      if (piece.toLowerCase() === 'k' && Math.abs(from - dest) === 2) {
        const [rook, beside] = dest > from ? [dest + 1, dest - 1] : [dest - 2, dest + 1];
        cells[beside] = cells[rook];
        cells[rook] = '.';
      }
    }
    return cells.join('');
  }

  function book({ plies, board: text }, ctx, roots) {
    if (plies >= 10) return null;
    const lines = BOOK.filter((line) => line.length >= (plies + 1) * 4 && follow(line, plies) === text);
    if (!lines.length) return null;
    const line = ctx.random.pick(lines);
    const from = squareOf(line.slice(plies * 4, plies * 4 + 2));
    const dest = squareOf(line.slice(plies * 4 + 2, plies * 4 + 4));
    return roots.find(({ action }) => action.from === from && action.to === dest) ?? null;
  }

  Rival.define('ajedrez', {
    imagine,
    board,
    book,
    roots: (view) => view.legal.moves.flatMap(({ from, to, promotion }) => (promotion ? Object.keys(PROMOTIONS) : [undefined]).map((letter) => {
      const step = letter ? { from, to, promotion: letter } : { from, to };
      return { move: step, action: { type: 'move', ...step } };
    })),
    note: (game) => ({ castle: game.castle() }),
    played: (view) => view.plies,
    fresh: { plies: 12, loss: 15 },
    level: (view) => view.plies >= 60 && view.halfmoves >= 16 && view.material.every((points) => points <= 13),
    even: 45,
    hopeless: 850,
    levels: {
      easy: { nodes: 100, whole: 1, slip: 0.4, loss: 90 },
      normal: { nodes: 700, slip: 0.2, loss: 35 },
      hard: { nodes: 4000, slip: 0.05, loss: 12, resigns: true },
      expert: { nodes: 30000, slip: 0, loss: 0, resigns: true },
    },
  });
})();
