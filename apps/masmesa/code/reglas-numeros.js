(() => {
  const HAND = 14;
  const HISTORY = 80;
  const actives = (state) => state.active.flatMap((active, seat) => (active ? [seat] : []));
  const keyOf = (group) => [...group].sort((one, other) => one - other).join();

  function follow(state, seat) {
    let at = seat;
    do at = (at + 1) % state.hands.length;
    while (!state.active[at]);
    return at;
  }

  function deal(state, ctx, emit) {
    const tiles = ctx.random.shuffle(Array.from({ length: Fichas.TOTAL }, (_nothing, id) => id));
    state.round += 1;
    Object.assign(state, { phase: 'play', table: [], fresh: [], idle: 0, summary: null, waiting: [], last: null, history: [], current: state.starter });
    state.opened = state.active.map(() => !ctx.options.opening);
    state.hands = state.active.map((active) => (active ? tiles.splice(0, HAND) : []));
    state.stock = tiles;
    emit('deal', { round: state.round, seat: state.starter });
  }

  function closeRound(state, reason, ctx, emit) {
    const playing = actives(state);
    const left = state.hands.map(Fichas.cost);
    const low = Math.min(...playing.map((seat) => left[seat]));
    const winners = playing.filter((seat) => left[seat] === low);
    const gains = state.hands.map((_hand, seat) => (state.active[seat] ? low - left[seat] : 0));
    const pot = -gains.reduce((total, gain) => total + gain, 0);
    for (const seat of winners) gains[seat] = Math.floor(pot / winners.length);
    gains.forEach((gain, seat) => {
      state.score[seat] += gain;
    });
    state.summary = { round: state.round, reason, winners, gains, left, hands: state.hands, score: [...state.score] };
    emit('round', { round: state.round, reason, winners, gains });
    if (state.round >= ctx.options.rounds) {
      const top = Math.max(...playing.map((seat) => state.score[seat]));
      const best = playing.filter((seat) => state.score[seat] === top);
      state.phase = 'summary';
      Mesa.finish(state, emit, best.length === playing.length ? [] : best, ctx.options.rounds > 1 ? 'points' : reason, [...state.score]);
      return;
    }
    state.starter = follow(state, state.starter);
    Mesa.rest(state, playing, ctx);
  }

  function advance(state, seat, ctx, emit) {
    if (!state.hands[seat].length) return closeRound(state, 'empty', ctx, emit);
    if (state.idle >= actives(state).length) return closeRound(state, 'block', ctx, emit);
    state.current = follow(state, seat);
    return null;
  }

  function needPlay(state) {
    if (state.phase !== 'play') Mesa.fail('wrong_phase');
  }

  function readGroups(action) {
    const groups = Mesa.list(action, 'groups', 1, Fichas.TOTAL);
    const seen = new Set();
    for (const group of groups) {
      if (!Array.isArray(group) || !group.length || group.length > Fichas.TOTAL) Mesa.fail('bad_action');
      for (const id of group) {
        if (!Number.isInteger(id) || id < 0 || id >= Fichas.TOTAL || seen.has(id)) Mesa.fail('bad_action');
        seen.add(id);
      }
    }
    return { groups, seen };
  }

  function openingPoints(state, groups, mine) {
    const kept = new Set(state.table.map(keyOf));
    const added = groups.filter((group) => !kept.has(keyOf(group)));
    if (groups.length - added.length !== state.table.length || added.some((group) => group.some((id) => !mine.has(id)))) Mesa.fail('opening_own');
    return added.reduce((total, group) => total + Fichas.arrange(group).points, 0);
  }

  function play(state, action, ctx, emit) {
    needPlay(state);
    const { groups, seen } = readGroups(action);
    const { seat } = ctx;
    const before = new Set(state.table.flat());
    for (const id of before) if (!seen.has(id)) Mesa.fail('tile_missing');
    const mine = new Set(state.hands[seat]);
    const placed = [...seen].filter((id) => !before.has(id));
    if (placed.some((id) => !mine.has(id))) Mesa.fail('not_your_tile');
    if (!placed.length) Mesa.fail('nothing_played');
    const arranged = groups.map(Fichas.arrange);
    if (arranged.includes(null)) Mesa.fail('bad_group');
    const opening = !state.opened[seat];
    const points = opening ? openingPoints(state, groups, mine) : null;
    if (opening && points < ctx.options.opening) Mesa.fail('opening_low');
    const kept = new Set(state.table.map(keyOf));
    const moved = groups.filter((group) => !kept.has(keyOf(group)) && group.some((id) => before.has(id))).length;
    state.table = arranged.map((group) => group.tiles);
    state.hands[seat] = state.hands[seat].filter((id) => !seen.has(id));
    state.opened[seat] = true;
    state.fresh = placed;
    state.idle = 0;
    state.last = { seat, type: 'play', count: placed.length };
    Mesa.record(state, [seat, placed.length], HISTORY);
    emit('play', { seat, tiles: placed, moved, opening: points });
    advance(state, seat, ctx, emit);
  }

  function draw(state, action, ctx, emit) {
    needPlay(state);
    if (!state.stock.length) Mesa.fail('empty_stock');
    const { seat } = ctx;
    const tile = state.stock.pop();
    state.hands[seat].push(tile);
    state.fresh = [];
    state.last = { seat, type: 'draw', count: 1 };
    Mesa.record(state, [seat, 0], HISTORY);
    emit('draw', { seat });
    emit('drawn', { seat, tile }, [seat]);
    advance(state, seat, ctx, emit);
  }

  function pass(state, action, ctx, emit) {
    needPlay(state);
    if (state.stock.length) Mesa.fail('must_draw');
    const { seat } = ctx;
    state.idle += 1;
    state.fresh = [];
    state.last = { seat, type: 'pass', count: 0 };
    Mesa.record(state, [seat, 0], HISTORY);
    emit('pass', { seat });
    advance(state, seat, ctx, emit);
  }

  function proceed(state, seat, ctx, emit) {
    emit('continue', { seat });
    if (Mesa.wake(state, seat)) deal(state, ctx, emit);
  }

  Mesa.define('numeros', {
    options: (input) => ({ opening: Mesa.choice(input, 'opening', [0, 30, 50], 30), rounds: Mesa.choice(input, 'rounds', [1, 3, 5], 1) }),
    setup(ctx, emit) {
      const state = Mesa.base({ round: 0, starter: ctx.random.int(ctx.seats), active: Array(ctx.seats).fill(true), score: Array(ctx.seats).fill(0) });
      deal(state, ctx, emit);
      return state;
    },
    actions: {
      play,
      draw,
      pass,
      continue(state, action, ctx, emit) {
        if (state.phase !== 'summary') Mesa.fail('wrong_phase');
        proceed(state, ctx.seat, ctx, emit);
      },
    },
    turn: (state) => (state.phase === 'summary' ? state.waiting : [state.current]),
    legal: (state) => (state.phase === 'summary' ? { continue: true } : { play: true, draw: state.stock.length > 0, pass: !state.stock.length }),
    view: (state, seat, ctx) => ({
      phase: state.phase,
      round: state.round,
      rounds: ctx.options.rounds,
      opening: ctx.options.opening,
      starter: state.starter,
      table: state.table,
      fresh: state.fresh,
      stock: state.stock.length,
      hand: seat === null ? null : state.hands[seat],
      players: state.hands.map((hand, item) => ({ count: hand.length, score: state.score[item], opened: state.opened[item], active: state.active[item] })),
      summary: state.summary,
      restUntil: state.phase === 'summary' && !state.over ? state.restUntil : null,
    }),
    timer: Mesa.restTimer,
    timeout(state, seat, ctx, emit) {
      if (state.phase === 'summary') proceed(state, seat, ctx, emit);
      else (state.stock.length ? draw : pass)(state, null, ctx, emit);
    },
    leave(state, seat, ctx, emit) {
      if (!state.active[seat]) return;
      state.active[seat] = false;
      emit('leave', { seat });
      const left = actives(state);
      if (left.length === 1) {
        Mesa.finish(state, emit, left, 'abandon', [...state.score]);
        return;
      }
      if (state.phase === 'summary') {
        if (!state.active[state.starter]) state.starter = follow(state, state.starter);
        if (Mesa.wake(state, seat)) deal(state, ctx, emit);
        return;
      }
      state.stock = ctx.random.shuffle([...state.stock, ...state.hands[seat]]);
      state.hands[seat] = [];
      state.idle = 0;
      if (state.current === seat) state.current = follow(state, seat);
    },
  });
})();
