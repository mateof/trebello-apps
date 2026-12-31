(() => {
  const AROUND = [[-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0]];
  const put = (board, at, mark) => board.slice(0, at) + mark + board.slice(at + 1);

  function pathThrough(board, size, mark) {
    const along = (at) => (mark === 'r' ? Math.floor(at / size) : at % size);
    const from = new Map();
    const queue = [];
    for (let at = 0; at < size * size; at += 1) if (board[at] === mark && along(at) === 0) {
      from.set(at, null);
      queue.push(at);
    }
    for (const at of queue) {
      if (along(at) === size - 1) {
        const path = [];
        for (let step = at; step !== null; step = from.get(step)) path.push(step);
        return path;
      }
      for (const [down, right] of AROUND) {
        const row = Math.floor(at / size) + down;
        const col = (at % size) + right;
        const near = row * size + col;
        if (row < 0 || col < 0 || row >= size || col >= size || board[near] !== mark || from.has(near)) continue;
        from.set(near, at);
        queue.push(near);
      }
    }
    return null;
  }

  function place(state, action, ctx, emit) {
    const { seat, options } = ctx;
    const at = Mesa.int(action, 'at', 0, options.size ** 2 - 1);
    if (state.board[at] !== '.') Mesa.fail('occupied');
    const mark = state.red === seat ? 'r' : 'b';
    state.board = put(state.board, at, mark);
    state.last = { seat, at, mark };
    state.moves += 1;
    Mesa.record(state, at);
    emit('place', { seat, at, mark });
    const path = pathThrough(state.board, options.size, mark);
    if (path) {
      state.path = path;
      emit('joined', { seat, path });
      Mesa.finish(state, emit, [seat], 'joined');
    } else state.current = 1 - seat;
  }

  const canSwap = (state, options) => options.swap && state.moves === 1 && !state.swapped;

  function swap(state, action, ctx, emit) {
    if (!canSwap(state, ctx.options)) Mesa.fail('no_swap');
    state.swapped = true;
    state.red = ctx.seat;
    state.current = 1 - ctx.seat;
    Mesa.record(state, -1);
    emit('swap', { seat: ctx.seat, at: state.last.at });
  }

  Mesa.define('hex', {
    options: (input) => ({ starts: Mesa.starts(input), size: Mesa.choice(input, 'size', [7, 9, 11], 11), swap: Mesa.flag(input, 'swap', true) }),
    setup(ctx, emit) {
      const first = Mesa.starter(ctx.options, ctx.random);
      emit('start', { seat: first });
      return Mesa.base({ phase: 'play', current: first, first, red: first, swapped: false, moves: 0, board: '.'.repeat(ctx.options.size ** 2), path: [] });
    },
    actions: { place, swap, ...Mesa.resign },
    legal: (state, seat, ctx) => ({ place: true, swap: canSwap(state, ctx.options) }),
    view: (state, seat, ctx) => ({ phase: state.phase, size: ctx.options.size, board: state.board, first: state.first, red: state.red, swapped: state.swapped, path: state.path }),
    timeout: Mesa.loseOnTime,
  });
})();
