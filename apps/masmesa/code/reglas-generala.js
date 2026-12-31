(() => {
  const NUMBERS = ['n1', 'n2', 'n3', 'n4', 'n5', 'n6'];
  const TABLES = {
    classic: [...NUMBERS, 'straight', 'full', 'poker', 'generala', 'double'],
    extended: [...NUMBERS, 'trio', 'short', 'long', 'full', 'poker', 'generala', 'double', 'chance'],
  };
  const FIXED = { straight: 20, short: 20, long: 40, full: 30, poker: 40, generala: 50, double: 100 };
  const SERVED = ['straight', 'long', 'full', 'poker', 'generala'];
  const SERVED_POINTS = 5;
  const ROLLS = 3;
  const DICE = 5;
  const BONUS_FROM = 63;
  const BONUS = 35;

  function countsOf(dice) {
    const counts = [0, 0, 0, 0, 0, 0, 0];
    for (const value of dice) counts[value] += 1;
    return counts;
  }

  function longestRun(counts) {
    let best = 0;
    let run = 0;
    for (let value = 1; value <= 6; value += 1) {
      run = counts[value] ? run + 1 : 0;
      best = Math.max(best, run);
    }
    return best;
  }

  function fits(box, counts, most) {
    if (box === 'straight' || box === 'long') return longestRun(counts) >= 5;
    if (box === 'short') return longestRun(counts) >= 4;
    if (box === 'full') return most === 5 || (most === 3 && counts.includes(2));
    if (box === 'poker') return most >= 4;
    return most === 5;
  }

  function pointsFor(box, dice, { served = false, first = null } = {}) {
    const counts = countsOf(dice);
    const most = Math.max(...counts);
    const sum = dice.reduce((total, value) => total + value, 0);
    if (box[0] === 'n') return counts[Number(box[1])] * Number(box[1]);
    if (box === 'chance') return sum;
    if (box === 'trio') return most >= 3 ? sum : 0;
    if (!fits(box, counts, most) || (box === 'double' && !first)) return 0;
    return FIXED[box] + (served && SERVED.includes(box) ? SERVED_POINTS : 0);
  }

  const fresh = () => ({ dice: [], kept: [], rolls: 0, served: false });

  function totalsOf({ boxes }, options) {
    const upper = NUMBERS.reduce((total, box) => total + (boxes[box] ?? 0), 0);
    const bonus = options.table === 'extended' && upper >= BONUS_FROM ? BONUS : 0;
    const total = Object.values(boxes).reduce((sum, points) => sum + (points ?? 0), 0) + bonus;
    return { upper, bonus, total };
  }

  function openBoxes(state, seat, options) {
    const { boxes } = state.players[seat];
    const context = { served: state.served && options.served !== 'none', first: boxes.generala };
    return Object.fromEntries(TABLES[options.table].filter((box) => boxes[box] === null).map((box) => [box, pointsFor(box, state.dice, context)]));
  }

  const unfinished = (player) => player.active && Object.values(player.boxes).includes(null);

  function closeGame(state, options, emit) {
    const scores = state.players.map((player) => totalsOf(player, options).total);
    const active = state.players.flatMap((player, seat) => (player.active ? [seat] : []));
    const top = Math.max(...active.map((seat) => scores[seat]));
    const winners = active.filter((seat) => scores[seat] === top);
    Mesa.finish(state, emit, winners.length === active.length ? [] : winners, winners.length === active.length ? 'tie' : 'points', scores);
  }

  function next(state, options, emit) {
    Object.assign(state, fresh());
    if (!state.players.some(unfinished)) {
      closeGame(state, options, emit);
      return;
    }
    do state.current = (state.current + 1) % state.players.length;
    while (!unfinished(state.players[state.current]));
    emit('turn', { seat: state.current });
  }

  function roll(state, action, ctx, emit) {
    if (state.rolls >= ROLLS) Mesa.fail('no_rolls');
    const keep = state.rolls ? Mesa.list(action, 'keep', 0, DICE - 1) : [];
    if (new Set(keep).size !== keep.length || keep.some((at) => !Number.isInteger(at) || at < 0 || at >= DICE)) Mesa.fail('bad_action');
    state.dice = Array.from({ length: DICE }, (_, at) => (keep.includes(at) ? state.dice[at] : ctx.random.dice(6)));
    state.kept = [...keep].sort((a, b) => a - b);
    state.rolls += 1;
    state.served = state.rolls === 1;
    emit('roll', { seat: ctx.seat, dice: state.dice, kept: state.kept, n: state.rolls });
  }

  function score(state, action, ctx, emit) {
    if (!state.rolls) Mesa.fail('wrong_phase');
    const player = state.players[ctx.seat];
    const box = Mesa.word(action, 'box', TABLES[ctx.options.table]);
    if (player.boxes[box] !== null) Mesa.fail('box_taken');
    const points = openBoxes(state, ctx.seat, ctx.options)[box];
    const before = totalsOf(player, ctx.options);
    player.boxes[box] = points;
    const { bonus, total } = totalsOf(player, ctx.options);
    state.last = { seat: ctx.seat, box, points, dice: state.dice, served: state.served };
    Mesa.record(state, [ctx.seat, box, points], 120);
    emit('score', { seat: ctx.seat, box, points, dice: state.dice, served: state.served, total });
    if (bonus > before.bonus) emit('bonus', { seat: ctx.seat, points: bonus });
    if (ctx.options.served === 'win' && box === 'generala' && state.served && points) {
      Mesa.finish(state, emit, [ctx.seat], 'served', state.players.map((item) => totalsOf(item, ctx.options).total));
      return;
    }
    next(state, ctx.options, emit);
  }

  function bestBox(open) {
    const list = Object.entries(open);
    const top = list.reduce((best, item) => (item[1] > best[1] ? item : best));
    return top[1] > 0 ? top[0] : list[0][0];
  }

  Mesa.define('generala', {
    options: (input) => ({ table: Mesa.choice(input, 'table', ['classic', 'extended'], 'classic'), served: Mesa.choice(input, 'served', ['bonus', 'win', 'none'], 'bonus') }),
    setup(ctx, emit) {
      const current = ctx.random.int(ctx.seats);
      emit('start', { seat: current });
      const boxes = Object.fromEntries(TABLES[ctx.options.table].map((box) => [box, null]));
      return Mesa.base({ phase: 'play', current, ...fresh(), players: Array.from({ length: ctx.seats }, () => ({ active: true, boxes: { ...boxes } })) });
    },
    actions: { roll, score },
    legal: (state, seat, ctx) => ({ roll: state.rolls < ROLLS, score: state.rolls ? openBoxes(state, seat, ctx.options) : null }),
    view: (state, seat, ctx) => ({
      phase: state.phase,
      dice: state.dice,
      kept: state.kept,
      rolls: state.rolls,
      served: state.served,
      boxes: TABLES[ctx.options.table],
      players: state.players.map((player) => ({ ...player, ...totalsOf(player, ctx.options) })),
    }),
    timeout(state, seat, ctx, emit) {
      if (!state.rolls) roll(state, null, ctx, emit);
      score(state, { box: bestBox(openBoxes(state, seat, ctx.options)) }, ctx, emit);
    },
    leave(state, seat, ctx, emit) {
      const player = state.players[seat];
      if (!player.active) return;
      player.active = false;
      emit('leave', { seat });
      const left = state.players.flatMap((item, other) => (item.active ? [other] : []));
      if (left.length === 1) Mesa.finish(state, emit, left, 'abandon', state.players.map((item) => totalsOf(item, ctx.options).total));
      else if (state.current === seat) next(state, ctx.options, emit);
    },
  });
})();
