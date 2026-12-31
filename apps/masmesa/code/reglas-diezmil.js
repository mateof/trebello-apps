(() => {
  const DICE = 6;
  const STRAIGHT = 1500;
  const PAIRS = 1000;
  const SINGLE = { 1: 100, 5: 50 };

  function group(value, count) {
    if (count >= 3) return (value === 1 ? 1000 : value * 100) * 2 ** (count - 3);
    return count ? (SINGLE[value] ?? 0) * count : 0;
  }

  function pointsOf(values) {
    if (!values.length) return 0;
    const counts = [0, 0, 0, 0, 0, 0, 0];
    for (const value of values) counts[value] += 1;
    let whole = 0;
    if (values.length === DICE) {
      if (counts.slice(1).every((count) => count === 1)) whole = STRAIGHT;
      else if (counts.every((count) => count % 2 === 0)) whole = PAIRS;
    }
    const parts = counts.map((count, value) => group(value, count));
    const loose = counts.some((count, value) => count && !parts[value]);
    return Math.max(whole, loose ? 0 : parts.reduce((total, points) => total + points, 0));
  }

  function picksOf(dice) {
    const picks = [];
    for (let mask = 1; mask < 1 << dice.length; mask += 1) {
      const chosen = dice.flatMap((_, at) => ((mask >> at) & 1 ? [at] : []));
      const points = pointsOf(chosen.map((at) => dice[at]));
      if (points) picks.push({ dice: chosen, points });
    }
    return picks;
  }

  const fresh = () => ({ dice: [], picks: [], points: 0, aside: [] });

  function next(state, emit) {
    Object.assign(state, fresh());
    const { players } = state;
    const waiting = players.some((player) => player.active && (state.closer === null || !player.last));
    if (!waiting) {
      const scores = players.map((player) => player.score);
      const active = players.flatMap((player, seat) => (player.active ? [seat] : []));
      const top = Math.max(...active.map((seat) => scores[seat]));
      const winners = active.filter((seat) => scores[seat] === top);
      Mesa.finish(state, emit, winners.length === active.length ? [] : winners, winners.length === active.length ? 'tie' : 'goal', scores);
      return;
    }
    do state.current = (state.current + 1) % players.length;
    while (!players[state.current].active || (state.closer !== null && players[state.current].last));
    emit('turn', { seat: state.current });
  }

  function setAside(state, action) {
    const keep = Mesa.list(action, 'keep', 1, DICE);
    const chosen = [...keep].sort((a, b) => a - b).join();
    const pick = state.picks.find(({ dice }) => dice.join() === chosen);
    if (!pick) Mesa.fail('no_points');
    state.points += pick.points;
    state.aside.push(...pick.dice.map((at) => state.dice[at]));
    state.dice = state.dice.filter((_, at) => !pick.dice.includes(at));
    if (state.aside.length === DICE) state.aside = [];
  }

  function endTurn(state, seat, gained, emit) {
    const player = state.players[seat];
    player.turns += 1;
    if (state.closer !== null) player.last = true;
    Mesa.record(state, [seat, gained, player.score], 80);
    next(state, emit);
  }

  function roll(state, action, ctx, emit) {
    const { seat } = ctx;
    const before = state.points;
    const rolled = state.dice.length > 0;
    if (rolled) setAside(state, action);
    const hot = rolled && state.aside.length === 0;
    if (rolled) emit('aside', { seat, points: state.points - before, total: state.points, hot });
    state.dice = Array.from({ length: DICE - state.aside.length }, () => ctx.random.dice(6));
    state.picks = picksOf(state.dice);
    emit('roll', { seat, dice: state.dice, aside: state.aside, hot });
    if (state.picks.length) return;
    state.last = { seat, points: 0, lost: state.points, dice: state.dice, aside: state.aside };
    emit('bust', { seat, dice: state.dice, lost: state.points });
    endTurn(state, seat, 0, emit);
  }

  function bank(state, action, ctx, emit) {
    const { seat } = ctx;
    if (!state.dice.length) Mesa.fail('wrong_phase');
    setAside(state, action);
    const player = state.players[seat];
    if (!player.score && state.points < ctx.options.entry) Mesa.fail('below_entry');
    const { points } = state;
    player.score += points;
    state.last = { seat, points, lost: 0, dice: [], aside: [] };
    emit('bank', { seat, points, score: player.score });
    if (state.closer === null && player.score >= ctx.options.goal) {
      state.closer = seat;
      emit('last-round', { seat });
    }
    endTurn(state, seat, points, emit);
  }

  const needOf = (state, seat, options) => (state.players[seat].score ? 0 : Math.max(0, options.entry - state.points));

  Mesa.define('diezmil', {
    options: (input) => ({ goal: Mesa.choice(input, 'goal', [10000, 5000], 10000), entry: Mesa.choice(input, 'entry', [0, 500, 1000], 500) }),
    setup(ctx, emit) {
      const current = ctx.random.int(ctx.seats);
      emit('start', { seat: current });
      return Mesa.base({ phase: 'play', current, closer: null, ...fresh(), players: Array.from({ length: ctx.seats }, () => ({ active: true, score: 0, turns: 0, last: false })) });
    },
    actions: { roll, bank },
    legal: (state, seat, ctx) => ({ picks: state.picks, need: needOf(state, seat, ctx.options) }),
    view: (state) => ({ phase: state.phase, dice: state.dice, aside: state.aside, points: state.points, closer: state.closer, players: state.players }),
    timeout(state, seat, ctx, emit) {
      if (!state.dice.length) roll(state, null, ctx, emit);
      if (state.over || state.current !== seat || !state.dice.length) return;
      const best = state.picks.reduce((top, pick) => (pick.points > top.points ? pick : top));
      if (needOf(state, seat, ctx.options) <= best.points) {
        bank(state, { keep: best.dice }, ctx, emit);
        return;
      }
      state.last = { seat, points: 0, lost: state.points, dice: state.dice, aside: state.aside };
      emit('pass', { seat, lost: state.points });
      endTurn(state, seat, 0, emit);
    },
    leave(state, seat, ctx, emit) {
      const player = state.players[seat];
      if (!player.active) return;
      player.active = false;
      emit('leave', { seat });
      const left = state.players.flatMap((item, other) => (item.active ? [other] : []));
      if (left.length === 1) Mesa.finish(state, emit, left, 'abandon', state.players.map((item) => item.score));
      else if (state.current === seat) next(state, emit);
    },
  });
})();
