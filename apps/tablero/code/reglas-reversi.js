(() => {
  const DIRECTIONS = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];

  function flips(board, cell, seat) {
    if (board[cell] !== '.') return [];
    const mine = String(seat);
    const all = [];
    for (const [down, right] of DIRECTIONS) {
      const run = [];
      let row = (cell >> 3) + down;
      let col = (cell & 7) + right;
      while (row >= 0 && row < 8 && col >= 0 && col < 8 && board[row * 8 + col] !== '.') {
        if (board[row * 8 + col] === mine) {
          all.push(...run);
          break;
        }
        run.push(row * 8 + col);
        row += down;
        col += right;
      }
    }
    return all;
  }

  function movesOf(board, seat) {
    const moves = [];
    for (let cell = 0; cell < 64; cell += 1) {
      const turned = flips(board, cell, seat);
      if (turned.length) moves.push({ at: cell, flips: turned });
    }
    return moves;
  }

  function count(board) {
    const discs = [0, 0];
    for (const mark of board) if (mark !== '.') discs[mark] += 1;
    return discs;
  }

  function place(state, action, ctx, emit) {
    const at = Mesa.int(action, 'at', 0, 63);
    const move = state.moves.find((item) => item.at === at);
    if (!move) Mesa.fail(state.board[at] === '.' ? 'no_flips' : 'occupied');
    const board = [...state.board];
    for (const cell of [at, ...move.flips]) board[cell] = String(ctx.seat);
    state.board = board.join('');
    state.last = { seat: ctx.seat, at, flips: move.flips };
    Mesa.record(state, [ctx.seat, at]);
    emit('place', { seat: ctx.seat, at });
    emit('flip', { seat: ctx.seat, at: move.flips, from: at });
    const rival = 1 - ctx.seat;
    state.moves = movesOf(state.board, rival);
    state.current = rival;
    if (state.moves.length) return;
    state.moves = movesOf(state.board, ctx.seat);
    if (state.moves.length) {
      state.current = ctx.seat;
      Mesa.record(state, [rival, -1]);
      emit('pass', { seat: rival, reason: 'no_move' });
      return;
    }
    const discs = count(state.board);
    Mesa.finish(state, emit, discs[0] === discs[1] ? [] : [discs[0] > discs[1] ? 0 : 1], discs[0] === discs[1] ? 'tie' : 'most_discs', discs);
  }

  Mesa.define('reversi', {
    options: (input) => ({ starts: Mesa.starts(input) }),
    setup(ctx, emit) {
      const black = Mesa.starter(ctx.options, ctx.random);
      const board = Array(64).fill('.');
      board[28] = board[35] = String(black);
      board[27] = board[36] = String(1 - black);
      emit('start', { seat: black });
      return Mesa.base({ phase: 'play', current: black, black, board: board.join(''), moves: movesOf(board.join(''), black) });
    },
    actions: { place, ...Mesa.resign },
    legal: (state) => ({ moves: state.moves }),
    view: (state) => ({ phase: state.phase, board: state.board, black: state.black, discs: count(state.board) }),
    timeout: Mesa.loseOnTime,
  });
})();
