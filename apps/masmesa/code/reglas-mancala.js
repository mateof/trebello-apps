(() => {
  const PITS = 6;
  const STORES = [6, 13];
  const SPOTS = 14;
  const pitsOf = (seat) => Array.from({ length: PITS }, (_, i) => seat * 7 + i);
  const sideSum = (board, seat) => pitsOf(seat).reduce((total, pit) => total + board[pit], 0);

  function pathOf(board, seat, pit) {
    const path = [];
    let at = pit;
    while (path.length < board[pit]) {
      at = (at + 1) % SPOTS;
      if (at !== STORES[1 - seat]) path.push(at);
    }
    return path;
  }

  function sow(state, action, ctx, emit) {
    const { seat, options } = ctx;
    const pit = Mesa.int(action, 'pit', 0, SPOTS - 1);
    const { board } = state;
    if (!pitsOf(seat).includes(pit)) Mesa.fail('not_your_pit');
    if (!board[pit]) Mesa.fail('empty_pit');
    const path = pathOf(board, seat, pit);
    board[pit] = 0;
    for (const at of path) board[at] += 1;
    const end = path.at(-1);
    emit('sow', { seat, from: pit, path });
    let taken = 0;
    const facing = 12 - end;
    if (options.capture && pitsOf(seat).includes(end) && board[end] === 1 && board[facing]) {
      taken = board[facing] + 1;
      board[facing] = 0;
      board[end] = 0;
      board[STORES[seat]] += taken;
      emit('capture', { seat, at: end, facing, seeds: taken });
    }
    const again = end === STORES[seat];
    state.last = { seat, pit, end, taken, again };
    Mesa.record(state, [seat, pit]);
    if (sideSum(board, 0) && sideSum(board, 1)) {
      if (again) emit('again', { seat });
      else state.current = 1 - seat;
      return;
    }
    const emptied = sideSum(board, seat) ? 1 - seat : seat;
    for (const owner of [0, 1]) {
      const seeds = sideSum(board, owner);
      if (!seeds) continue;
      const taker = options.rest === 'owner' ? owner : emptied;
      for (const at of pitsOf(owner)) board[at] = 0;
      board[STORES[taker]] += seeds;
      emit('sweep', { seat: taker, owner, seeds });
    }
    const scores = STORES.map((store) => board[store]);
    Mesa.finish(state, emit, scores[0] === scores[1] ? [] : [scores[0] > scores[1] ? 0 : 1], scores[0] === scores[1] ? 'tie' : 'most_seeds', scores);
  }

  Mesa.define('mancala', {
    options: (input) => ({ starts: Mesa.starts(input), seeds: Mesa.choice(input, 'seeds', [3, 4, 5, 6], 4), capture: Mesa.flag(input, 'capture', true), rest: Mesa.choice(input, 'rest', ['owner', 'finisher'], 'owner') }),
    setup(ctx, emit) {
      const first = Mesa.starter(ctx.options, ctx.random);
      emit('start', { seat: first });
      return Mesa.base({ phase: 'play', current: first, first, board: Array.from({ length: SPOTS }, (_, at) => (STORES.includes(at) ? 0 : ctx.options.seeds)) });
    },
    actions: { sow, ...Mesa.resign },
    legal: (state, seat) => ({ pits: pitsOf(seat).filter((pit) => state.board[pit]) }),
    view: (state) => ({ phase: state.phase, board: state.board, first: state.first, stores: STORES.map((store) => state.board[store]) }),
    timeout: Mesa.loseOnTime,
  });
})();
