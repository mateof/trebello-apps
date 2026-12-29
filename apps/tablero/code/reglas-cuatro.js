(() => {
  const COLS = 7;
  const ROWS = 6;
  const DIRECTIONS = [[0, 1], [1, 0], [1, 1], [1, -1]];
  const put = (board, at, mark) => board.slice(0, at) + mark + board.slice(at + 1);
  const freeCols = (board) => [...Array(COLS).keys()].filter((col) => board[col] === '.');

  function lineThrough(board, cell, [down, right]) {
    const mark = board[cell];
    const cells = [cell];
    for (const way of [-1, 1]) {
      let row = Math.floor(cell / COLS) + way * down;
      let col = (cell % COLS) + way * right;
      while (row >= 0 && row < ROWS && col >= 0 && col < COLS && board[row * COLS + col] === mark) {
        cells.push(row * COLS + col);
        row += way * down;
        col += way * right;
      }
    }
    return cells.length >= 4 ? cells.sort((a, b) => a - b) : null;
  }

  function drop(state, action, ctx, emit) {
    const col = Mesa.int(action, 'col', 0, COLS - 1);
    if (state.board[col] !== '.') Mesa.fail('column_full');
    let row = ROWS - 1;
    while (state.board[row * COLS + col] !== '.') row -= 1;
    const cell = row * COLS + col;
    state.board = put(state.board, cell, String(ctx.seat));
    state.last = { seat: ctx.seat, col, cell };
    state.current = 1 - ctx.seat;
    Mesa.record(state, col);
    emit('place', { seat: ctx.seat, at: cell, col });
    const lines = DIRECTIONS.map((direction) => lineThrough(state.board, cell, direction)).filter(Boolean);
    if (lines.length) {
      state.lines = lines;
      emit('win-line', { seat: ctx.seat, lines });
      Mesa.finish(state, emit, [ctx.seat], 'line');
    } else if (!freeCols(state.board).length) Mesa.finish(state, emit, [], 'full_board');
  }

  Mesa.define('cuatro', {
    options: (input) => ({ starts: Mesa.starts(input) }),
    setup(ctx, emit) {
      const first = Mesa.starter(ctx.options, ctx.random);
      emit('start', { seat: first });
      return Mesa.base({ phase: 'play', current: first, first, board: '.'.repeat(COLS * ROWS), lines: [] });
    },
    actions: { drop, ...Mesa.resign },
    legal: (state) => ({ cols: freeCols(state.board) }),
    view: (state) => ({ phase: state.phase, board: state.board, first: state.first, lines: state.lines }),
    timeout: Mesa.loseOnTime,
  });
})();
