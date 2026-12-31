(() => {
  const { TRACK, LAST_TRACK, GOAL, EXITS, COLORS, SAFE, squareOf } = Parchis;
  const LEVELS = { easy: { careful: 0.25, slip: 0.5, loss: 0.07 }, normal: { careful: 1, slip: 0, loss: 0 } };
  const ONE_DIE = [0, 1, 1, 1, 1, 1, 1, 1].map((ways) => ways / 6);
  const TWO_DICE = [0, 11, 12, 13, 14, 15, 16, 6, 5, 4, 3, 2, 1].map((ways) => ways / 36);
  const REACH = { 1: ONE_DIE, 2: TWO_DICE };
  const onTrack = (progress) => progress >= 0 && progress <= LAST_TRACK;

  function tableOf(view, seat, ctx) {
    const teamOf = (other) => view.players[other].team ?? other;
    return {
      pieces: view.players.map((player) => player.progress.map((progress) => progress - 1)),
      colors: view.players.map((player) => COLORS.indexOf(player.color)),
      mine: view.players.map((_, other) => teamOf(other) === teamOf(seat)),
      active: view.players.map((player) => player.active),
      reach: REACH[ctx.options.dice],
    };
  }

  function after(table, { owner, piece, value, exit, hit }) {
    const pieces = table.pieces.map((list) => [...list]);
    pieces[owner][piece] = exit ? 0 : pieces[owner][piece] + value;
    if (hit) pieces[hit[0]][hit[1]] = -1;
    return { ...table, pieces, bonus: (hit ? 20 : 0) + (pieces[owner][piece] === GOAL ? 10 : 0) };
  }

  function crowded(table) {
    const squares = new Array(TRACK + 1).fill(0);
    table.pieces.forEach((list, seat) => list.forEach((progress) => {
      if (onTrack(progress)) squares[squareOf(table.colors[seat], progress)] += 1;
    }));
    return squares;
  }

  function danger(table, squares, seat, progress) {
    const square = squareOf(table.colors[seat], progress);
    const crossing = EXITS.indexOf(square);
    if (SAFE.includes(square)) {
      const hunter = table.colors.indexOf(crossing);
      return squares[square] === 2 && hunter >= 0 && table.mine[hunter] !== table.mine[seat] && table.active[hunter] && table.pieces[hunter].includes(-1) ? 0.15 : 0;
    }
    let free = 1;
    table.pieces.forEach((list, hunter) => {
      if (!table.active[hunter] || table.mine[hunter] === table.mine[seat]) return;
      for (const from of list) {
        if (!onTrack(from)) continue;
        const steps = (square - squareOf(table.colors[hunter], from) + TRACK) % TRACK;
        if (from + steps <= LAST_TRACK) free *= 1 - (table.reach[steps] ?? 0.02);
      }
    });
    return 1 - free;
  }

  function worthOf(table, careful) {
    const squares = crowded(table);
    const rivals = table.active.filter((active, seat) => active && !table.mine[seat]).length;
    let total = 0.8 * table.bonus;
    table.pieces.forEach((list, seat) => {
      if (!table.active[seat]) return;
      const share = table.mine[seat] ? 1 : -1 / rivals;
      for (const progress of list) {
        let value = progress < 0 ? -9 : progress;
        if (progress > LAST_TRACK) value += 3;
        if (onTrack(progress)) value -= careful * (progress + 9 + 12) * (table.mine[seat] ? 1 : 0.6) * danger(table, squares, seat, progress);
        if (onTrack(progress) && squares[squareOf(table.colors[seat], progress)] === 2) value += 2 * careful;
        total += share * value;
      }
    });
    return total;
  }

  const actionOf = ({ piece, value }) => ({ type: 'move', piece, value });
  const options = ({ legal }) => (legal.roll ? [{ type: 'roll' }] : legal.moves.map(actionOf));

  function decide(view, seat, ctx) {
    const { moves } = view.legal;
    if (!moves || moves.length === 1) return { action: options(view)[0] };
    const { careful, slip, loss } = LEVELS[ctx.level];
    const table = tableOf(view, seat, ctx);
    const values = moves.map((move) => worthOf(after(table, move), careful));
    const top = Math.max(...values);
    return { action: ctx.bots.choose(moves.map((move, index) => ({ action: actionOf(move), value: Math.max(0, 0.9 - (top - values[index]) / 100) })), ctx, { slip, loss }) };
  }

  defineBot('parchis', { options, decide });
})();
