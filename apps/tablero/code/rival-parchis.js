(() => {
  const { TRACK, LAST_TRACK, GOAL, COLORS, SAFE, squareOf } = Parchis;
  const EASY = { slip: 0.5, loss: 0.07 };
  const GLANCE = 0.25;
  const SHORT = { sims: 110, depth: 14, explore: 0.25, trust: 1, slip: 0, loss: 0 };
  const REACH = { 1: [0, 6, 6, 6, 6, 6, 6, 6], 2: [0, 11, 12, 13, 14, 15, 16, 6, 5, 4, 3, 2, 1] };
  const onTrack = (progress) => progress >= 0 && progress <= LAST_TRACK;

  function imagine(view, seat) {
    const each = (read) => view.players.map(read);
    return {
      ...view,
      current: seat,
      teams: view.players[0].team !== null,
      colors: each((player) => COLORS.indexOf(player.color)),
      pieces: each((player) => player.progress.map((progress) => progress - 1)),
      arrivals: each(() => [0, 0, 0, 0]),
      active: each((player) => player.active),
      captures: each(() => 0),
      clock: 1,
      moves: view.legal.moves,
      again: view.streak > 0,
      mustOpen: false,
      moved: null,
      history: [],
    };
  }

  const tableOf = (state, seat, ctx) => ({ ...state, prize: 0, mine: state.pieces.map((_, other) => (other - seat) % (state.teams ? 2 : 4) === 0), reach: REACH[ctx.options.dice] });

  function after(table, { owner, piece, value, exit, hit }) {
    const pieces = table.pieces.map((list) => [...list]);
    pieces[owner][piece] = exit ? 0 : pieces[owner][piece] + value;
    if (hit) pieces[hit[0]][hit[1]] = -1;
    return { ...table, pieces, prize: (hit ? 20 : 0) + (pieces[owner][piece] === GOAL ? 10 : 0) };
  }

  function danger(table, seat, progress) {
    const square = squareOf(table.colors[seat], progress);
    if (SAFE.includes(square)) return 0;
    let free = 1;
    table.pieces.forEach((list, hunter) => {
      if (!table.active[hunter] || table.mine[hunter] === table.mine[seat]) return;
      for (const from of list) {
        if (!onTrack(from)) continue;
        const steps = (square - squareOf(table.colors[hunter], from) + TRACK) % TRACK;
        if (from + steps <= LAST_TRACK) free *= 1 - ((table.reach[steps] ?? 0.7) / 36);
      }
    });
    return 1 - free;
  }

  function worthOf(table, careful) {
    const rivals = table.active.filter((active, seat) => active && !table.mine[seat]).length;
    let total = 0.8 * table.prize;
    table.pieces.forEach((list, seat) => {
      if (!table.active[seat]) return;
      const mine = table.mine[seat];
      for (const progress of list) {
        let value = progress < 0 ? -9 : progress;
        if (progress > LAST_TRACK) value += 3;
        if (onTrack(progress)) value -= careful * (progress + 21) * (mine ? 1 : 0.6) * danger(table, seat, progress);
        total += mine ? value : -value / rivals;
      }
    });
    return total;
  }

  const actionOf = ({ piece, value }) => ({ type: 'move', piece, value });
  const options = ({ legal }) => (legal.roll ? [{ type: 'roll' }] : legal.moves.map(actionOf));

  const safety = (square) => (SAFE.includes(square) || square > TRACK ? 40 : 0);

  function policy(state, seat, moves, ctx) {
    if (moves.length === 1) return moves[0];
    const eager = state.moves.map(({ from, to, hit, exit }) => (hit || exit || to === GOAL + 5 ? 90 : 0) + safety(to) - safety(from) + ctx.random.int(30));
    return moves[eager.indexOf(Math.max(...eager))];
  }

  function decide(view, seat, ctx) {
    const { moves } = view.legal;
    if (!moves || moves.length === 1) return { action: options(view)[0], hard: 0 };
    if (ctx.level !== 'easy') {
      const { action, sims } = ctx.bots.sample(view, seat, ctx, SHORT);
      return { action, hard: 0, nodes: sims };
    }
    const table = tableOf(imagine(view, seat), seat, ctx);
    const values = moves.map((move) => worthOf(after(table, move), GLANCE));
    const top = Math.max(...values);
    return { action: ctx.bots.choose(moves.map((move, index) => ({ action: actionOf(move), value: Math.max(0, 0.9 - (top - values[index]) / 100) })), ctx, EASY), hard: 0 };
  }

  defineBot('parchis', {
    imagine,
    options,
    decide,
    policy,
    moves: (state) => (state.phase === 'roll' ? [{ type: 'roll' }] : state.moves.map(actionOf)),
    score: (state, seat, ctx) => 1 / (1 + Math.exp(-worthOf(tableOf(state, seat, ctx), 1) / 40)),
  });
})();
