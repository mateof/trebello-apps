(() => {
  const [EMPTY, BLACK] = [0, 1];
  const RESUMES = 2;
  const FORECASTS = { 9: 60, 13: 30 };
  const FORECAST_MOVES = 2000;
  const HISTORY = 420;
  const LETTERS = '.bw';

  const sideOf = (state, seat) => (seat === state.black ? 1 : 2);
  const cellsOf = (state) => [...state.board].map((letter) => LETTERS.indexOf(letter));
  const lettersOf = (cells) => cells.map((side) => LETTERS[side]).join('');

  const packFrom = (cells, start) => String.fromCharCode(48 + cells.slice(start, start + 5).reduce((sum, side) => sum * 3 + side, 0));

  function pack(cells) {
    let key = '';
    for (let i = 0; i < cells.length; i += 5) key += packFrom(cells, i);
    return key;
  }

  function packWith(key, cells, at, side) {
    const start = at - (at % 5);
    const part = cells.slice(start, start + 5);
    part[at - start] = side;
    return key.slice(0, start / 5) + packFrom(part, 0) + key.slice(start / 5 + 1);
  }

  function after(cells, size, at, side) {
    const board = Goban.on(size);
    board.load(cells);
    if (!board.legal(board.at[at], side)) return null;
    const taken = board.play(board.at[at], side);
    return { cells: board.cells(), taken };
  }

  function options(state) {
    const side = sideOf(state, state.current);
    const cells = cellsOf(state);
    const board = Goban.on(state.size);
    board.load(cells);
    const open = board.at.flatMap((point, i) => (board.legal(point, side) ? [i] : []));
    if (!state.captures[0] && !state.captures[1]) return { points: open, banned: [] };
    const seen = new Set(state.seen);
    const key = pack(cells);
    const taking = new Set(open.filter((at) => board.threatens(board.at[at], 3 - side)));
    const banned = open.filter((at) => seen.has(taking.has(at) ? pack(after(cells, state.size, at, side).cells) : packWith(key, cells, at, side)));
    return { points: open.filter((at) => !banned.includes(at)), banned };
  }

  function tally(state) {
    const { owners, black, white } = Goban.areas(cellsOf(state), state.size, state.dead);
    const scores = [0, 0];
    scores[state.black] = black;
    scores[1 - state.black] = white + state.komi;
    return { owners: lettersOf(owners), scores };
  }

  function settle(state, emit) {
    const { scores } = tally(state);
    const lead = scores[0] - scores[1];
    Mesa.finish(state, emit, lead ? [lead > 0 ? 0 : 1] : [], lead ? 'score' : 'even', scores);
  }

  function stop(state, ctx, emit) {
    state.proposed = Goban.deadOf(cellsOf(state), state.size, FORECASTS[state.size], 1 + ctx.random.int(1e9), FORECAST_MOVES);
    state.dead = state.proposed;
    state.passes = 0;
    if (!state.resumes) {
      settle(state, emit);
      return;
    }
    state.phase = 'mark';
    state.agreed = [false, false];
    emit('mark', { dead: state.dead });
  }

  function pass(state, seat, ctx, emit) {
    state.last = { seat, at: null };
    Mesa.record(state, [seat, null], HISTORY);
    state.current = 1 - seat;
    state.passes += 1;
    emit('pass', { seat });
    if (state.passes === 2) stop(state, ctx, emit);
  }

  function agree(state, seat, emit) {
    if (state.agreed[seat]) return;
    state.agreed[seat] = true;
    emit('agree', { seat });
    if (state.agreed[0] && state.agreed[1]) settle(state, emit);
  }

  const inPhase = (state, phase) => {
    if (state.phase !== phase) Mesa.fail('wrong_phase');
  };

  Mesa.define('go', {
    options: (input) => ({
      size: Mesa.choice(input, 'size', [9, 13], 9),
      komi: Mesa.choice(input, 'komi', [0, 5, 6, 7], 7),
      handicap: Mesa.choice(input, 'handicap', [0, 2, 3, 4, 5], 0),
      starts: Mesa.starts(input),
    }),
    setup(ctx, emit) {
      const { size, handicap } = ctx.options;
      const black = Mesa.starter(ctx.options, ctx.random);
      const cells = Array(size * size).fill(EMPTY);
      for (const [x, y] of Goban.HANDICAPS[size].slice(0, handicap)) cells[y * size + x] = BLACK;
      emit('start', { seat: black });
      return Mesa.base({
        phase: 'play',
        size,
        black,
        komi: handicap ? 0 : ctx.options.komi,
        board: lettersOf(cells),
        current: handicap ? 1 - black : black,
        captures: [0, 0],
        passes: 0,
        moves: 0,
        resumes: RESUMES,
        dead: [],
        proposed: [],
        agreed: [false, false],
        seen: [pack(cells)],
      });
    },
    turn: (state) => (state.phase === 'mark' ? [0, 1].filter((seat) => !state.agreed[seat]) : [state.current]),
    actions: {
      place(state, action, ctx, emit) {
        inPhase(state, 'play');
        const at = Mesa.int(action, 'at', 0, state.size * state.size - 1);
        const cells = cellsOf(state);
        if (cells[at]) Mesa.fail('occupied');
        const played = after(cells, state.size, at, sideOf(state, ctx.seat));
        if (!played) Mesa.fail('suicide');
        const key = pack(played.cells);
        if (state.seen.includes(key)) Mesa.fail('repeated');
        state.board = lettersOf(played.cells);
        state.seen.push(key);
        state.captures[ctx.seat] += played.taken;
        state.passes = 0;
        state.moves += 1;
        state.last = { seat: ctx.seat, at };
        Mesa.record(state, [ctx.seat, at], HISTORY);
        emit('place', { seat: ctx.seat, at });
        if (played.taken) emit('capture', { seat: ctx.seat, points: cells.flatMap((side, i) => (side && !played.cells[i] ? [i] : [])) });
        state.current = 1 - ctx.seat;
        if (state.moves >= state.size * state.size * 3) stop(state, ctx, emit);
      },
      pass(state, action, ctx, emit) {
        inPhase(state, 'play');
        pass(state, ctx.seat, ctx, emit);
      },
      mark(state, action, ctx, emit) {
        inPhase(state, 'mark');
        const at = Mesa.int(action, 'at', 0, state.size * state.size - 1);
        const cells = cellsOf(state);
        if (!cells[at]) Mesa.fail('no_stone');
        const { points } = Goban.region(cells, state.size, at);
        const dead = !state.dead.includes(at);
        const others = state.dead.filter((i) => !points.includes(i));
        state.dead = (dead ? [...others, ...points] : others).sort((one, other) => one - other);
        state.agreed = [false, false];
        emit('toggle', { seat: ctx.seat, points, dead });
      },
      agree(state, action, ctx, emit) {
        inPhase(state, 'mark');
        agree(state, ctx.seat, emit);
      },
      resume(state, action, ctx, emit) {
        inPhase(state, 'mark');
        state.phase = 'play';
        state.resumes -= 1;
        state.dead = [];
        state.moves = Math.min(state.moves, state.size * state.size * 2);
        state.current = 1 - ctx.seat;
        emit('resume', { seat: ctx.seat });
      },
      ...Mesa.resign,
    },
    legal: (state) => (state.phase === 'mark' ? { mark: true, agree: true, resume: true } : { points: options(state).points, pass: true }),
    view(state) {
      const marking = state.phase === 'mark' || (state.over && ['score', 'even'].includes(state.over.reason));
      return {
        phase: state.phase,
        size: state.size,
        board: state.board,
        black: state.black,
        komi: state.komi,
        captures: state.captures,
        passes: state.passes,
        moves: state.moves,
        banned: state.phase === 'play' && !state.over ? options(state).banned : [],
        dead: state.dead,
        agreed: state.agreed,
        resumes: state.resumes,
        ...(marking ? tally(state) : { owners: null, scores: null }),
      };
    },
    timeout(state, seat, ctx, emit) {
      if (state.phase === 'mark') {
        state.dead = state.proposed;
        agree(state, seat, emit);
      } else Mesa.loseOnTime(state, seat, ctx, emit);
    },
  });
})();
