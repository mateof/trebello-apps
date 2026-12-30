(() => {
  const PIECES = 9;
  const QUIET_LIMIT = 100;
  const NEIGHBOURS = Array.from({ length: 24 }, (_, at) => {
    const ring = at >> 3;
    const spot = at & 7;
    const near = [ring * 8 + ((spot + 1) & 7), ring * 8 + ((spot + 7) & 7)];
    if (spot & 1 && ring > 0) near.push(at - 8);
    if (spot & 1 && ring < 2) near.push(at + 8);
    return near;
  });
  const MILLS = [];
  for (let ring = 0; ring < 3; ring += 1) for (let side = 0; side < 8; side += 2) MILLS.push([ring * 8 + side, ring * 8 + side + 1, ring * 8 + ((side + 2) & 7)]);
  for (let spot = 1; spot < 8; spot += 2) MILLS.push([spot, spot + 8, spot + 16]);

  const spots = (board, mark) => [...board].flatMap((item, at) => (item === mark ? [at] : []));
  const put = (board, at, mark) => board.slice(0, at) + mark + board.slice(at + 1);
  const millsAt = (board, at) => MILLS.filter((mill) => mill.includes(at) && mill.every((spot) => board[spot] === board[at]));
  const flying = (state, seat, options) => options.fly && state.hand[seat] === 0 && spots(state.board, String(seat)).length === 3;

  function slides(state, seat, options) {
    const empty = spots(state.board, '.');
    const fly = flying(state, seat, options);
    return spots(state.board, String(seat)).flatMap((from) => (fly ? empty : NEIGHBOURS[from].filter((to) => state.board[to] === '.')).map((to) => ({ from, to })));
  }

  function removable(state, seat) {
    const rival = spots(state.board, String(1 - seat));
    const loose = rival.filter((at) => !millsAt(state.board, at).length);
    return loose.length ? loose : rival;
  }

  function pass(state, ctx, emit) {
    const rival = 1 - ctx.seat;
    state.phase = state.hand[rival] > 0 ? 'place' : 'move';
    state.current = rival;
    const left = spots(state.board, String(rival)).length + state.hand[rival];
    if (left < 3) return Mesa.finish(state, emit, [ctx.seat], 'few_pieces');
    if (state.phase === 'place') return null;
    if (!slides(state, rival, ctx.options).length) return Mesa.finish(state, emit, [ctx.seat], 'blocked');
    const key = state.board + rival;
    state.keys.push(key);
    if (state.keys.filter((other) => other === key).length >= 3) return Mesa.finish(state, emit, [], 'threefold');
    if (state.quiet >= QUIET_LIMIT) return Mesa.finish(state, emit, [], 'no_progress');
    return null;
  }

  function settle(state, at, ctx, emit) {
    const mills = millsAt(state.board, at);
    if (!mills.length) return pass(state, ctx, emit);
    state.phase = 'remove';
    emit('mill', { seat: ctx.seat, lines: mills });
    return null;
  }

  function place(state, action, ctx, emit) {
    if (state.phase !== 'place') Mesa.fail('wrong_phase');
    const at = Mesa.int(action, 'at', 0, 23);
    if (state.board[at] !== '.') Mesa.fail('occupied');
    Mesa.dropOffer(state, ctx.seat);
    state.board = put(state.board, at, String(ctx.seat));
    state.hand[ctx.seat] -= 1;
    state.last = { seat: ctx.seat, kind: 'place', from: null, to: at };
    Mesa.record(state, [ctx.seat, null, at]);
    emit('place', { seat: ctx.seat, at });
    settle(state, at, ctx, emit);
  }

  function move(state, action, ctx, emit) {
    if (state.phase !== 'move') Mesa.fail('wrong_phase');
    const from = Mesa.int(action, 'from', 0, 23);
    const to = Mesa.int(action, 'to', 0, 23);
    if (state.board[from] !== String(ctx.seat)) Mesa.fail('not_your_piece');
    if (state.board[to] !== '.') Mesa.fail('occupied');
    const fly = !NEIGHBOURS[from].includes(to);
    if (fly && !flying(state, ctx.seat, ctx.options)) Mesa.fail('not_adjacent');
    Mesa.dropOffer(state, ctx.seat);
    state.board = put(put(state.board, from, '.'), to, String(ctx.seat));
    state.quiet += 1;
    state.last = { seat: ctx.seat, kind: 'move', from, to };
    Mesa.record(state, [ctx.seat, from, to]);
    emit('move', { seat: ctx.seat, from, dest: to, fly });
    settle(state, to, ctx, emit);
  }

  function remove(state, action, ctx, emit) {
    if (state.phase !== 'remove') Mesa.fail('wrong_phase');
    const at = Mesa.int(action, 'at', 0, 23);
    if (state.board[at] !== String(1 - ctx.seat)) Mesa.fail('not_rival_piece');
    if (!removable(state, ctx.seat).includes(at)) Mesa.fail('in_mill');
    Mesa.dropOffer(state, ctx.seat);
    state.board = put(state.board, at, '.');
    state.removed[ctx.seat] += 1;
    state.quiet = 0;
    state.keys = [];
    state.last = { ...state.last, removed: at };
    state.history.at(-1).push(at);
    emit('capture', { seat: ctx.seat, at });
    pass(state, ctx, emit);
  }

  Mesa.define('molino', {
    options: (input) => ({ fly: Mesa.flag(input, 'fly', true), starts: Mesa.starts(input) }),
    setup(ctx, emit) {
      const first = Mesa.starter(ctx.options, ctx.random);
      emit('start', { seat: first });
      return Mesa.base({ phase: 'place', current: first, first, board: '.'.repeat(24), hand: [PIECES, PIECES], removed: [0, 0], quiet: 0, keys: [], offer: null });
    },
    actions: { place, move, remove, ...Mesa.resign, ...Mesa.draws },
    legal(state, seat, ctx) {
      if (state.phase === 'place') return { place: spots(state.board, '.') };
      if (state.phase === 'remove') return { remove: removable(state, seat) };
      return { moves: slides(state, seat, ctx.options) };
    },
    view: (state, seat, ctx) => ({
      phase: state.phase,
      board: state.board,
      first: state.first,
      hand: state.hand,
      onBoard: [0, 1].map((item) => spots(state.board, String(item)).length),
      removed: state.removed,
      flying: [0, 1].map((item) => flying(state, item, ctx.options)),
      mills: MILLS.filter((mill) => state.board[mill[0]] !== '.' && mill.every((at) => state.board[at] === state.board[mill[0]])),
      quiet: state.quiet,
      draw: Mesa.drawView(state, seat),
    }),
    timeout: Mesa.loseOnTime,
  });
})();
