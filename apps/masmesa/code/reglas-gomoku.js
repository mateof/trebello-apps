(() => {
  const DIRECTIONS = [[0, 1], [1, 0], [1, 1], [1, -1]];
  const put = (board, at, mark) => board.slice(0, at) + mark + board.slice(at + 1);
  const other = { b: 'w', w: 'b' };

  function lineThrough(board, size, at, [down, right]) {
    const cells = [at];
    for (const way of [-1, 1]) {
      let row = Math.floor(at / size) + way * down;
      let col = (at % size) + way * right;
      while (row >= 0 && row < size && col >= 0 && col < size && board[row * size + col] === board[at]) {
        cells.push(row * size + col);
        row += way * down;
        col += way * right;
      }
    }
    return cells.sort((a, b) => a - b);
  }

  const seatOf = (state, mark) => (mark === 'b' ? state.black : 1 - state.black);

  function playOn(state) {
    state.phase = 'play';
    state.current = seatOf(state, state.next);
  }

  function place(state, action, ctx, emit) {
    const { options, seat } = ctx;
    if (state.phase === 'choose') Mesa.fail('wrong_phase');
    const at = Mesa.int(action, 'at', 0, options.size ** 2 - 1);
    if (state.board[at] !== '.') Mesa.fail('occupied');
    const mark = state.next;
    state.board = put(state.board, at, mark);
    state.next = other[mark];
    state.last = { seat, at, mark };
    state.moves += 1;
    Mesa.record(state, at, options.size ** 2);
    emit('place', { seat, at, mark, n: state.moves });
    const lines = DIRECTIONS.map((direction) => lineThrough(state.board, options.size, at, direction)).filter(({ length }) => (options.exact ? length === 5 : length >= 5));
    if (state.phase === 'open') {
      state.left -= 1;
      if (state.left) return;
      state.phase = 'choose';
      state.current = 1 - seat;
      emit('choose', { seat: state.current });
      return;
    }
    if (lines.length) {
      state.lines = lines;
      emit('win-line', { seat, lines });
      Mesa.finish(state, emit, [seat], 'line');
    } else if (state.moves === options.size ** 2) Mesa.finish(state, emit, [], 'full_board');
    else state.current = 1 - seat;
  }

  const choicesOf = (state, { opening }) => (opening === 'swap2' && state.moves === 3 ? ['black', 'white', 'more'] : ['black', 'white']);

  function choose(state, action, ctx, emit) {
    if (state.phase !== 'choose') Mesa.fail('wrong_phase');
    const take = Mesa.word(action, 'take', choicesOf(state, ctx.options));
    emit('chosen', { seat: ctx.seat, take });
    if (take === 'more') {
      Object.assign(state, { phase: 'open', left: 2 });
      return;
    }
    state.black = take === 'black' ? ctx.seat : 1 - ctx.seat;
    playOn(state);
  }

  const OPENING = { free: 0, swap: 1, swap2: 3 };

  Mesa.define('gomoku', {
    options: (input) => ({
      starts: Mesa.starts(input),
      size: Mesa.choice(input, 'size', [13, 15, 19], 15),
      exact: Mesa.flag(input, 'exact', false),
      opening: Mesa.choice(input, 'opening', ['free', 'swap', 'swap2'], 'swap'),
    }),
    setup(ctx, emit) {
      const { opening, size } = ctx.options;
      const first = Mesa.starter(ctx.options, ctx.random);
      const left = OPENING[opening];
      emit('start', { seat: first });
      return Mesa.base({ phase: left ? 'open' : 'play', current: first, first, black: left ? null : first, next: 'b', left, moves: 0, board: '.'.repeat(size ** 2), lines: [] });
    },
    actions: { place, choose, ...Mesa.resign },
    legal: (state, seat, ctx) => (state.phase === 'choose' ? { place: false, choose: choicesOf(state, ctx.options) } : { place: true, choose: null }),
    view: (state, seat, ctx) => ({ phase: state.phase, size: ctx.options.size, board: state.board, first: state.first, black: state.black, next: state.next, left: state.phase === 'open' ? state.left : 0, lines: state.lines }),
    timeout: Mesa.loseOnTime,
  });
})();
