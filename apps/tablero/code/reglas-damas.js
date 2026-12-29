var Damas = (() => {
  const VARIANTS = {
    espanola: { size: 8, rows: 3, shade: 0, first: 'w', fly: true, back: false, most: true, quality: true, quiet: 50 },
    inglesa: { size: 8, rows: 3, shade: 1, first: 'b', fly: false, back: false, most: false, quality: false, quiet: 80 },
    internacional: { size: 10, rows: 4, shade: 1, first: 'w', fly: true, back: true, most: true, quality: false, quiet: 50 },
  };
  const WAYS = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  const colorOf = (piece) => piece.toLowerCase();
  const isKing = (piece) => piece === 'W' || piece === 'B';
  const rivalOf = (color) => (color === 'w' ? 'b' : 'w');

  function opening(rule) {
    let board = '';
    for (let row = 0; row < rule.size; row += 1) {
      for (let col = 0; col < rule.size; col += 1) {
        const playable = ((row + col) & 1) === rule.shade;
        board += playable && row < rule.rows ? 'b' : playable && row >= rule.size - rule.rows ? 'w' : '.';
      }
    }
    return board;
  }

  const inside = (rule, row, col) => row >= 0 && col >= 0 && row < rule.size && col < rule.size;
  const forward = (piece) => (piece === 'w' ? -1 : 1);

  function jumps(rule, b, at, piece, taken) {
    const { size } = rule;
    const king = isKing(piece);
    const rival = rivalOf(colorOf(piece));
    const found = [];
    for (const [down, right] of WAYS) {
      if (!king && !rule.back && down !== forward(piece)) continue;
      let row = Math.floor(at / size) + down;
      let col = (at % size) + right;
      if (king && rule.fly) while (inside(rule, row, col) && b[row * size + col] === '.') {
        row += down;
        col += right;
      }
      if (!inside(rule, row, col)) continue;
      const victim = row * size + col;
      if (b[victim] === '.' || colorOf(b[victim]) !== rival || taken.includes(victim)) continue;
      row += down;
      col += right;
      while (inside(rule, row, col) && b[row * size + col] === '.') {
        found.push([row * size + col, victim]);
        if (!king || !rule.fly) break;
        row += down;
        col += right;
      }
    }
    return found;
  }

  function captures(rule, b, color) {
    let best = 0;
    let found = [];
    for (let from = 0; from < b.length; from += 1) {
      const piece = b[from];
      if (piece === '.' || colorOf(piece) !== color) continue;
      const seen = new Set();
      b[from] = '.';
      const walk = (at, path, taken) => {
        const key = `${at}:${[...taken].sort((x, y) => x - y)}`;
        if (seen.has(key)) return;
        seen.add(key);
        const next = jumps(rule, b, at, piece, taken);
        if (next.length) {
          for (const [to, victim] of next) walk(to, [...path, to], [...taken, victim]);
          return;
        }
        if (!taken.length || (rule.most && taken.length < best)) return;
        if (rule.most && taken.length > best) {
          best = taken.length;
          found = [];
        }
        found.push({ path, captures: taken });
      };
      walk(from, [from], []);
      b[from] = piece;
    }
    if (!rule.quality || found.length < 2) return found;
    const worth = found.map((move) => move.captures.filter((at) => isKing(b[at])).length);
    const top = Math.max(...worth);
    return found.filter((_, index) => worth[index] === top);
  }

  function walks(rule, b, color) {
    const { size } = rule;
    const found = [];
    for (let from = 0; from < b.length; from += 1) {
      const piece = b[from];
      if (piece === '.' || colorOf(piece) !== color) continue;
      const king = isKing(piece);
      for (const [down, right] of WAYS) {
        if (!king && down !== forward(piece)) continue;
        let row = Math.floor(from / size) + down;
        let col = (from % size) + right;
        while (inside(rule, row, col) && b[row * size + col] === '.') {
          found.push({ path: [from, row * size + col], captures: [] });
          if (!king || !rule.fly) break;
          row += down;
          col += right;
        }
      }
    }
    return found;
  }

  const crowns = (rule, piece, at) => (piece === 'w' && at < rule.size) || (piece === 'b' && at >= rule.size * (rule.size - 1));

  function legalMoves(variant, board, color) {
    const rule = VARIANTS[variant];
    const b = [...board];
    const forced = captures(rule, b, color);
    return (forced.length ? forced : walks(rule, b, color)).map((move) => ({ ...move, promotes: crowns(rule, b[move.path[0]], move.path.at(-1)) }));
  }

  function tally(board) {
    const total = { w: 0, W: 0, b: 0, B: 0 };
    for (const piece of board) if (piece !== '.') total[piece] += 1;
    return total;
  }

  function choose(state, action, size) {
    const path = Mesa.list(action, 'path', 2, 40);
    if (!path.every((at) => Number.isInteger(at) && at >= 0 && at < size * size)) Mesa.fail('bad_action');
    if (state.board[path[0]].toLowerCase() !== state.color) Mesa.fail('not_your_piece');
    const exact = state.moves.find((move) => move.path.length === path.length && move.path.every((at, index) => at === path[index]));
    if (exact) return exact;
    const ends = path.length === 2 ? state.moves.filter((move) => move.path[0] === path[0] && move.path.at(-1) === path[1]) : [];
    if (ends.length === 1) return ends[0];
    if (ends.length > 1) Mesa.fail('ambiguous_path');
    return Mesa.fail(state.moves[0].captures.length ? 'must_capture' : 'illegal_move');
  }

  function move(state, action, ctx, emit) {
    const { variant } = ctx.options;
    const rule = VARIANTS[variant];
    const chosen = choose(state, action, rule.size);
    Mesa.dropOffer(state, ctx.seat);
    const b = [...state.board];
    const from = chosen.path[0];
    const dest = chosen.path.at(-1);
    const piece = b[from];
    const taken = chosen.captures.map((at) => b[at]);
    b[from] = '.';
    for (const at of chosen.captures) b[at] = '.';
    b[dest] = chosen.promotes ? piece.toUpperCase() : piece;
    state.board = b.join('');
    const number = (at) => (at >> 1) + 1;
    const text = chosen.path.map(number).join(taken.length ? 'x' : '-');
    state.last = { seat: ctx.seat, ...chosen };
    Mesa.record(state, text);
    emit('move', { seat: ctx.seat, piece, from, dest, path: chosen.path });
    chosen.captures.forEach((at, step) => emit('capture', { seat: ctx.seat, at, piece: taken[step], step: step + 1 }));
    if (chosen.promotes) emit('promote', { seat: ctx.seat, at: dest });
    if (isKing(piece) && !taken.length) state.quiet += 1;
    else {
      state.quiet = 0;
      state.keys = [];
    }
    state.color = rivalOf(state.color);
    state.current = 1 - ctx.seat;
    state.moves = legalMoves(variant, state.board, state.color);
    const key = state.board + state.color;
    state.keys.push(key);
    if (!state.moves.length) Mesa.finish(state, emit, [ctx.seat], state.board.toLowerCase().includes(state.color) ? 'blocked' : 'no_pieces');
    else if (state.keys.filter((other) => other === key).length >= 3) Mesa.finish(state, emit, [], 'threefold');
    else if (state.quiet >= rule.quiet) Mesa.finish(state, emit, [], 'no_progress');
  }

  function start(ctx, emit, board, color, first) {
    const rule = VARIANTS[ctx.options.variant];
    const white = rule.first === 'w' ? first : 1 - first;
    emit('start', { seat: first });
    return Mesa.base({
      phase: 'play',
      white,
      current: color === 'w' ? white : 1 - white,
      color,
      board,
      moves: legalMoves(ctx.options.variant, board, color),
      quiet: 0,
      keys: [board + color],
      offer: null,
    });
  }

  Mesa.define('damas', {
    options: (input) => ({ variant: Mesa.choice(input, 'variant', Object.keys(VARIANTS), 'espanola'), starts: Mesa.starts(input) }),
    setup(ctx, emit) {
      const rule = VARIANTS[ctx.options.variant];
      return start(ctx, emit, opening(rule), rule.first, Mesa.starter(ctx.options, ctx.random));
    },
    actions: { move, ...Mesa.resign, ...Mesa.draws },
    legal: (state) => ({ moves: state.moves, mustCapture: state.moves[0].captures.length > 0 }),
    view(state, seat, ctx) {
      const rule = VARIANTS[ctx.options.variant];
      const total = tally(state.board);
      const pieces = [];
      pieces[state.white] = { men: total.w, kings: total.W };
      pieces[1 - state.white] = { men: total.b, kings: total.B };
      return { phase: state.phase, variant: ctx.options.variant, size: rule.size, shade: rule.shade, board: state.board, white: state.white, pieces, quiet: state.quiet, quietLimit: rule.quiet, draw: Mesa.drawView(state, seat) };
    },
    timeout: Mesa.loseOnTime,
  });

  return { legalMoves, start };
})();
