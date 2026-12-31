(() => {
  const PATIENCE = 30;
  const LONGEST = 150;
  const HISTORY = 240;

  const put = (board, at, piece) => board.slice(0, at) + piece + board.slice(at + 1);
  const sidesOf = (ctx) => Estrella.plan(ctx.seats, ctx.options.pieces);
  const racing = (state) => state.active.flatMap((active, seat) => (active && !state.order.includes(seat) ? [seat] : []));
  const cellsOf = (state, seat) => [...state.board].flatMap((owner, i) => (owner === String(seat) ? [i] : []));
  const homeCount = (state, side, seat) => side.target.filter((i) => state.board[i] === String(seat)).length;
  const stayerFor = (state, sides, seat) => {
    const owner = sides.findIndex((side) => side.tip === sides[seat].goal);
    return owner >= 0 && state.active[owner] && state.moved[owner] >= PATIENCE ? owner : null;
  };
  const legalMoves = (state, seat, ctx) => {
    const sides = sidesOf(ctx);
    return Estrella.movesOf(state.board, sides[seat], seat, stayerFor(state, sides, seat));
  };

  function follow(state, seat) {
    let at = seat;
    do at = (at + 1) % state.active.length;
    while (!state.active[at] || state.order.includes(at));
    return at;
  }

  function close(state, reason, ctx, emit) {
    const sides = sidesOf(ctx);
    const steps = (seat) => cellsOf(state, seat).reduce((total, i) => total + sides[seat].left[i], 0);
    const late = racing(state).sort((one, other) => homeCount(state, sides[other], other) - homeCount(state, sides[one], one) || steps(one) - steps(other) || one - other);
    state.order.push(...late);
    const gone = state.active.flatMap((active, seat) => (active || state.order.includes(seat) ? [] : [seat]));
    const places = [...state.order, ...gone];
    Mesa.finish(state, emit, [places[0]], reason, state.active.map((_active, seat) => places.indexOf(seat) + 1));
  }

  function advance(state, ctx, emit) {
    const left = racing(state);
    if (left.length < 2 || (state.order.length && ctx.options.race === 'first')) return close(state, state.order.length ? 'arrived' : 'abandon', ctx, emit);
    for (let tries = 0; tries < state.active.length; tries += 1) {
      state.current = follow(state, state.current);
      if (state.moved[state.current] >= LONGEST) break;
      if (legalMoves(state, state.current, ctx).length) return null;
      emit('pass', { seat: state.current });
    }
    return close(state, 'limit', ctx, emit);
  }

  function settle(state, side, seat, from, to, emit) {
    const count = homeCount(state, side, seat);
    if (side.inside.has(to) && !side.inside.has(from)) emit('home', { seat, count });
    if (count < side.target.length) return;
    state.order.push(seat);
    emit('arrive', { seat, place: state.order.length });
  }

  function travel(state, seat, { from, to, path, swap = false }, ctx, emit) {
    const sides = sidesOf(ctx);
    const other = swap ? Number(state.board[to]) : null;
    state.board = put(put(state.board, from, swap ? state.board[to] : '.'), to, String(seat));
    state.moved[seat] += 1;
    state.last = { seat, path };
    Mesa.record(state, [seat, from, to], HISTORY);
    emit('move', { seat, from, dest: to, path, swapped: other });
    settle(state, sides[seat], seat, from, to, emit);
    if (swap) settle(state, sides[other], other, to, from, emit);
    advance(state, ctx, emit);
  }

  Mesa.define('chinas', {
    options: (input, { seats }) => ({
      pieces: seats === 2 ? Mesa.choice(input, 'pieces', [10, 15], 10) : 10,
      race: seats === 2 ? 'first' : Mesa.choice(input, 'race', ['all', 'first'], 'all'),
      starts: seats === 2 ? Mesa.starts(input) : 'random',
    }),
    setup(ctx, emit) {
      const first = ctx.seats === 2 ? Mesa.starter(ctx.options, ctx.random) : ctx.random.int(ctx.seats);
      let board = '.'.repeat(Estrella.CELLS.length);
      sidesOf(ctx).forEach(({ home }, seat) => {
        for (const i of home) board = put(board, i, String(seat));
      });
      emit('start', { seat: first });
      return Mesa.base({ board, current: first, active: Array(ctx.seats).fill(true), moved: Array(ctx.seats).fill(0), order: [] });
    },
    actions: {
      move(state, action, ctx, emit) {
        const top = Estrella.CELLS.length - 1;
        const from = Mesa.int(action, 'from', 0, top);
        const to = Mesa.int(action, 'to', 0, top);
        if (state.board[from] !== String(ctx.seat)) Mesa.fail('not_your_piece');
        const move = legalMoves(state, ctx.seat, ctx).find((item) => item.from === from && item.to === to);
        if (!move) {
          const side = sidesOf(ctx)[ctx.seat];
          Mesa.fail(side.inside.has(from) && !side.inside.has(to) ? 'stay_home' : !side.rests[to] ? 'foreign_tip' : 'illegal_move');
        }
        travel(state, ctx.seat, move, ctx, emit);
      },
      resign(state, action, ctx, emit) {
        if (ctx.seats !== 2) Mesa.fail('unknown_action');
        Mesa.finish(state, emit, [1 - ctx.seat], 'resign', ctx.seat ? [1, 2] : [2, 1]);
      },
    },
    legal: (state, seat, ctx) => ({ moves: legalMoves(state, seat, ctx) }),
    view(state, seat, ctx) {
      const sides = sidesOf(ctx);
      return {
        phase: 'play',
        board: state.board,
        pieces: ctx.options.pieces,
        race: ctx.options.race,
        order: state.order,
        players: sides.map((side, item) => ({ tip: side.tip, goal: side.goal, home: homeCount(state, side, item), active: state.active[item], moved: state.moved[item] })),
      };
    },
    timeout(state, seat, ctx, emit) {
      const { left } = sidesOf(ctx)[seat];
      const moves = legalMoves(state, seat, ctx);
      const best = moves.reduce((top, move) => (left[move.from] - left[move.to] > left[top.from] - left[top.to] ? move : top));
      travel(state, seat, best, ctx, emit);
    },
    leave(state, seat, ctx, emit) {
      if (!state.active[seat]) return;
      state.active[seat] = false;
      emit('leave', { seat });
      const arrived = state.order.includes(seat);
      if (!arrived) state.board = state.board.replaceAll(String(seat), '.');
      if (racing(state).length < 2) close(state, state.order.length ? 'arrived' : 'abandon', ctx, emit);
      else if (state.current === seat) advance(state, ctx, emit);
    },
  });
})();
