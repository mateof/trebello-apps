(() => {
  const TILES = [];
  for (let a = 6; a >= 0; a -= 1) for (let b = a; b >= 0; b -= 1) TILES.push([a, b]);
  const HAND = 7;
  const pips = (tiles) => tiles.reduce((total, [a, b]) => total + a + b, 0);
  const same = ([a, b], [c, d]) => (a === c && b === d) || (a === d && b === c);
  const teamOf = (state, seat) => (state.teams ? seat % 2 : seat);
  const actives = (state) => state.active.flatMap((active, seat) => (active ? [seat] : []));

  function sidesOf(state, tile) {
    if (!state.line.length) return ['right'];
    const left = state.line[0].tile[0];
    const right = state.line.at(-1).tile[1];
    const sides = [];
    if (tile.includes(left)) sides.push('left');
    if (tile.includes(right)) sides.push('right');
    return sides;
  }

  function playable(state, seat) {
    if (state.opening) return [{ tile: state.opening, sides: ['right'] }];
    return state.hands[seat].map((tile) => ({ tile, sides: sidesOf(state, tile) })).filter((move) => move.sides.length);
  }

  const canDraw = (state) => state.draw && state.stock.length > 0;

  function follow(state, seat) {
    let at = seat;
    do at = (at + 1) % state.hands.length;
    while (!state.active[at]);
    return at;
  }

  function deal(state, ctx, emit) {
    const tiles = ctx.random.shuffle(TILES);
    const playing = actives(state);
    state.round += 1;
    state.phase = 'play';
    state.line = [];
    state.passed = [];
    state.summary = null;
    state.waiting = [];
    state.last = null;
    state.history = [];
    state.hands = state.active.map((active) => (active ? tiles.splice(0, HAND) : []));
    state.stock = tiles;
    state.opening = null;
    if (state.starter === null) {
      const rank = ([a, b]) => (a === b ? 100 + a : a + b + a / 10);
      const best = playing.map((seat) => [...state.hands[seat]].sort((x, y) => rank(y) - rank(x))[0]);
      const winner = best.reduce((top, tile, index) => (rank(tile) > rank(best[top]) ? index : top), 0);
      state.starter = playing[winner];
      state.opening = best[winner];
    }
    state.current = state.starter;
    emit('deal', { round: state.round, seat: state.starter, counts: state.hands.map((hand) => hand.length), stock: state.stock.length });
  }

  function teamTotals(state) {
    return [0, 1].map((team) => pips(actives(state).filter((seat) => teamOf(state, seat) === team).flatMap((seat) => state.hands[seat])));
  }

  function closeRound(state, winner, reason, ctx, emit) {
    const playing = actives(state);
    let side = winner === null ? null : teamOf(state, winner);
    if (reason === 'block') {
      const totals = state.teams ? teamTotals(state) : state.hands.map((hand, seat) => (state.active[seat] ? pips(hand) : Infinity));
      const low = Math.min(...totals);
      const lowest = totals.flatMap((total, index) => (total === low ? [index] : []));
      side = lowest.length === 1 ? lowest[0] : null;
    }
    const winners = side === null ? [] : playing.filter((seat) => teamOf(state, seat) === side);
    const gained = side === null ? 0 : pips(playing.filter((seat) => !winners.includes(seat)).flatMap((seat) => state.hands[seat]));
    for (let seat = 0; seat < state.score.length; seat += 1) if (side !== null && teamOf(state, seat) === side) state.score[seat] += gained;
    state.summary = { round: state.round, reason, winners, gained, hands: state.hands, pips: state.hands.map(pips), score: [...state.score] };
    if (reason === 'block') emit('block', { seat: state.last.seat });
    emit('round', { round: state.round, reason, winners, gained, hands: state.hands, pips: state.summary.pips });
    emit('score', { score: [...state.score] });
    const target = ctx.options.points;
    if (!target || (winners.length && state.score[winners[0]] >= target)) {
      state.phase = 'summary';
      Mesa.finish(state, emit, winners, winners.length ? (target ? 'points' : reason) : 'tie', [...state.score]);
      return;
    }
    state.starter = follow(state, state.starter);
    Mesa.rest(state, playing, ctx);
  }

  function settle(state, ctx, emit) {
    for (const seat of actives(state)) if (!state.hands[seat].length) return closeRound(state, seat, 'domino', ctx, emit);
    for (let tries = 0; tries < state.hands.length; tries += 1) {
      if (playable(state, state.current).length || canDraw(state)) return null;
      emit('pass', { seat: state.current, reason: 'no_move' });
      if (!state.passed.includes(state.current)) state.passed.push(state.current);
      Mesa.record(state, [state.current, null], 60);
      state.current = follow(state, state.current);
      if (actives(state).every((seat) => state.passed.includes(seat))) break;
    }
    return closeRound(state, null, 'block', ctx, emit);
  }

  function put(state, seat, tile, side, ctx, emit) {
    const index = state.hands[seat].findIndex((item) => same(item, tile));
    const [held] = state.hands[seat].splice(index, 1);
    const double = held[0] === held[1];
    let oriented = held;
    if (state.line.length && side === 'left' && held[1] !== state.line[0].tile[0]) oriented = [held[1], held[0]];
    if (state.line.length && side === 'right' && held[0] !== state.line.at(-1).tile[1]) oriented = [held[1], held[0]];
    const entry = { tile: oriented, seat };
    if (side === 'left') {
      state.line.unshift(entry);
      state.origin += 1;
    } else state.line.push(entry);
    if (state.line.length === 1) state.origin = 0;
    state.opening = null;
    state.passed = [];
    state.last = { seat, tile: oriented, side };
    Mesa.record(state, [seat, oriented[0], oriented[1], side === 'left' ? 'L' : 'R'], 60);
    emit('place', { seat, tile: oriented, side, double });
    state.current = follow(state, seat);
    settle(state, ctx, emit);
  }

  function needPlay(state) {
    if (state.phase !== 'play') Mesa.fail('wrong_phase');
  }

  function play(state, action, ctx, emit) {
    needPlay(state);
    const tile = Mesa.list(action, 'tile', 2, 2);
    if (!tile.every((value) => Number.isInteger(value) && value >= 0 && value <= 6)) Mesa.fail('bad_action');
    if (!state.hands[ctx.seat].some((item) => same(item, tile))) Mesa.fail('not_your_tile');
    const move = playable(state, ctx.seat).find((item) => same(item.tile, tile));
    if (!move) Mesa.fail(state.opening ? 'opening_tile' : 'no_match');
    const asked = Mesa.own(action, 'side') && action.side !== null ? Mesa.word(action, 'side', ['left', 'right']) : null;
    if (!asked && move.sides.length > 1) Mesa.fail('side_required');
    if (asked && state.line.length && !move.sides.includes(asked)) Mesa.fail('no_match');
    put(state, ctx.seat, tile, state.line.length ? asked ?? move.sides[0] : 'right', ctx, emit);
  }

  function draw(state, action, ctx, emit) {
    needPlay(state);
    if (playable(state, ctx.seat).length) Mesa.fail('must_play');
    if (!canDraw(state)) Mesa.fail('empty_stock');
    const tile = state.stock.pop();
    state.hands[ctx.seat].push(tile);
    emit('draw', { seat: ctx.seat, count: state.hands[ctx.seat].length, stock: state.stock.length });
    emit('drawn', { seat: ctx.seat, tile }, [ctx.seat]);
    settle(state, ctx, emit);
  }

  function proceed(state, seat, ctx, emit) {
    emit('continue', { seat });
    if (Mesa.wake(state, seat)) deal(state, ctx, emit);
  }

  Mesa.define('domino', {
    options: (input, { seats }) => ({ points: Mesa.choice(input, 'points', [0, 100, 150, 200], 100), draw: seats < 4 && Mesa.flag(input, 'draw', true), teams: seats === 4 && Mesa.flag(input, 'teams', true) }),
    setup(ctx, emit) {
      const state = Mesa.base({
        phase: 'play',
        current: 0,
        teams: ctx.options.teams,
        draw: ctx.options.draw,
        round: 0,
        starter: null,
        active: Array(ctx.seats).fill(true),
        score: Array(ctx.seats).fill(0),
        origin: 0,
      });
      deal(state, ctx, emit);
      return state;
    },
    actions: {
      play,
      draw,
      continue(state, action, ctx, emit) {
        if (state.phase !== 'summary') Mesa.fail('wrong_phase');
        proceed(state, ctx.seat, ctx, emit);
      },
    },
    turn: (state) => (state.phase === 'summary' ? state.waiting : [state.current]),
    legal(state, seat) {
      if (state.phase === 'summary') return { continue: true };
      const plays = playable(state, seat);
      return { plays, draw: !plays.length };
    },
    view: (state, seat, ctx) => ({
      phase: state.phase,
      round: state.round,
      points: ctx.options.points,
      line: state.line,
      origin: state.origin,
      ends: state.line.length ? [state.line[0].tile[0], state.line.at(-1).tile[1]] : null,
      stock: state.stock.length,
      starter: state.starter,
      hand: seat === null ? null : state.hands[seat],
      players: state.hands.map((hand, item) => ({ count: hand.length, score: state.score[item], team: state.teams ? item % 2 : null, active: state.active[item], passed: state.passed.includes(item) })),
      summary: state.summary,
      restUntil: state.phase === 'summary' && !state.over ? state.restUntil : null,
    }),
    timer: Mesa.restTimer,
    timeout(state, seat, ctx, emit) {
      if (state.phase === 'summary') {
        proceed(state, seat, ctx, emit);
        return;
      }
      while (state.phase === 'play' && state.current === seat && !playable(state, seat).length) draw(state, null, ctx, emit);
      if (state.phase !== 'play' || state.current !== seat) return;
      const best = playable(state, seat).reduce((top, move) => (pips([move.tile]) > pips([top.tile]) ? move : top));
      put(state, seat, best.tile, best.sides[0], ctx, emit);
    },
    leave(state, seat, ctx, emit) {
      if (!state.active[seat]) return;
      const starting = state.opening && state.current === seat;
      state.active[seat] = false;
      emit('leave', { seat });
      const left = actives(state);
      if (new Set(left.map((item) => teamOf(state, item))).size === 1) {
        Mesa.finish(state, emit, left, 'abandon', [...state.score]);
        return;
      }
      if (state.phase === 'summary') {
        if (!state.active[state.starter]) state.starter = follow(state, state.starter);
        if (Mesa.wake(state, seat)) deal(state, ctx, emit);
        return;
      }
      if (state.draw) {
        state.stock = ctx.random.shuffle([...state.stock, ...state.hands[seat]]);
        state.passed = [];
      }
      state.hands[seat] = [];
      if (starting) state.opening = null;
      if (state.current === seat) state.current = follow(state, seat);
      settle(state, ctx, emit);
    },
  });
})();
