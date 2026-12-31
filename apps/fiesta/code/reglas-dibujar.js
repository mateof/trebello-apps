(() => {
  const CHOOSE_MS = 15000;
  const REVEAL_MS = 9000;
  const PRIZES = [10, 8, 7, 6, 5, 4, 3];
  const FIRST_FOR_ARTIST = 5;
  const HINT_AT = [[], [0.5], [0.4, 0.7], [0.35, 0.55, 0.75]];
  const LEVELS = { easy: ['easy', 'easy', 'easy'], mixed: ['easy', 'normal', 'hard'], hard: ['normal', 'hard', 'hard'] };
  const MAX_INK = 40000;
  const MAX_FILLS = 40;
  const MAX_OPS = 60;
  const MAX_FEED = 24;
  const CODE = '[#-\\[\\]-~]';
  const SHAPES = { s: new RegExp(`^s${CODE}{6,}$`), c: new RegExp(`^c${CODE}+$`), f: new RegExp(`^f${CODE}{5}$`), u: /^u$/, x: /^x$/ };

  const letters = (word) => [...word].flatMap((char, i) => (/[\p{L}\p{N}]/u.test(char) ? [i] : []));
  const shown = (item) => item.split('/')[0];
  const cost = (stroke) => (stroke === 'x' ? 0 : stroke.length + 3);

  function pick(state, level, random) {
    const all = PalabrasDibujar[level].split(',').map((item) => item.trim());
    const fresh = all.filter((item) => !state.used.includes(shown(item)));
    const item = random.pick(fresh.length ? fresh : all);
    state.used.push(shown(item));
    return item;
  }

  function begin(state, ctx, emit) {
    do state.at += 1;
    while (state.at < state.queue.length && !state.players[state.queue[state.at]].active);
    if (state.at >= state.queue.length) {
      Grupo.finishByPoints(state, emit, 'points');
      return;
    }
    const artist = state.queue[state.at];
    Object.assign(state, {
      phase: 'choose', artist, waiting: [], until: ctx.now + CHOOSE_MS, word: null, solved: [], feed: [], gains: [], strokes: [], ink: 0, batches: 0, drawnMs: 0, hinted: 0, spots: [],
      choices: LEVELS[ctx.options.level].map((level) => pick(state, level, ctx.random)),
    });
    emit('turn', { seat: artist });
  }

  function start(state, index, ctx, emit) {
    state.word = state.choices[index];
    state.choices = [];
    state.phase = 'draw';
    state.startedAt = ctx.now;
    state.until = ctx.now + ctx.options.seconds * 1000;
    const spots = letters(shown(state.word));
    state.spots = ctx.options.hints ? ctx.random.shuffle(spots).slice(0, Math.min(3, Math.floor(spots.length / 3))) : [];
    emit('start', { seat: state.artist });
  }

  const hintTimes = (state, seconds) => HINT_AT[state.spots.length].map((part) => state.startedAt + part * seconds * 1000);

  function refresh(state, ctx, emit) {
    const due = hintTimes(state, ctx.options.seconds).filter((at) => ctx.now >= at).length;
    if (due <= state.hinted) return;
    state.hinted = due;
    emit('hint', { count: due });
  }

  const guessers = (state) => Grupo.everyone(state).filter((seat) => seat !== state.artist && !state.solved.includes(seat));

  function reveal(state, ctx, emit) {
    Grupo.wait(state, ctx, 'reveal', REVEAL_MS);
    const word = shown(state.word);
    state.history.push({ seat: state.artist, word, solved: state.solved });
    state.last = { seat: state.artist, word };
    emit('reveal', { seat: state.artist, word, gains: state.gains });
  }

  function award(state, seat, points) {
    state.players[seat].score += points;
    const gain = state.gains.find((item) => item.seat === seat);
    if (gain) gain.points += points;
    else state.gains.push({ seat, points });
  }

  function note(state, entry) {
    state.feed.push(entry);
    if (state.feed.length > MAX_FEED) state.feed.shift();
  }

  function guess(state, action, ctx, emit) {
    const { seat } = ctx;
    if (state.phase !== 'draw' || seat === state.artist) Grupo.fail('wrong_phase');
    const text = Grupo.line(action, 'text', 40);
    refresh(state, ctx, emit);
    const names = state.word.split('/');
    if (names.some((name) => Grupo.same(text, name))) {
      const place = state.solved.length;
      const points = PRIZES[place] ?? PRIZES.at(-1);
      state.solved.push(seat);
      award(state, seat, points);
      award(state, state.artist, place ? 1 : FIRST_FOR_ARTIST);
      note(state, { seat, kind: 'solved', text: null });
      emit('solved', { seat, points, place });
      if (!guessers(state).length) reveal(state, ctx, emit);
      return;
    }
    const kind = names.some((name) => Grupo.near(text, name)) ? 'near' : 'miss';
    const hidden = kind === 'near' || names.some((name) => Grupo.leaks(text, name));
    note(state, { seat, kind, text, hidden });
    emit('guess', { seat, kind, text }, hidden ? [seat, state.artist, ...state.solved] : undefined);
  }

  function applyStroke(state, op) {
    if (op === 'u') state.strokes.pop();
    else if (op[0] === 'c') {
      const last = state.strokes.at(-1);
      if (last?.[0] !== 's') Grupo.fail('bad_action');
      state.strokes[state.strokes.length - 1] = last + op.slice(1);
    } else if (op === 'x') {
      if (state.strokes.length && state.strokes.at(-1) !== 'x') state.strokes.push(op);
    } else {
      const wiped = state.strokes.lastIndexOf('x');
      if (wiped >= 0) state.strokes.splice(0, wiped + 1);
      state.strokes.push(op);
    }
  }

  function draw(state, action, ctx, emit) {
    if (state.phase !== 'draw' || ctx.seat !== state.artist) Grupo.fail('wrong_phase');
    const n = Grupo.int(action, 'n', 1, 100000);
    const ms = Grupo.int(action, 'ms', 0, 10000);
    const ops = Grupo.own(action, 'ops') ? action.ops : null;
    if (!Array.isArray(ops) || ops.length > MAX_OPS || !ops.every((op) => typeof op === 'string' && Grupo.own(SHAPES, op[0]) && SHAPES[op[0]].test(op))) Grupo.fail('bad_action');
    refresh(state, ctx, emit);
    if (n <= state.batches) return;
    if (n > state.batches + 1) Grupo.fail('out_of_order');
    for (const op of ops) applyStroke(state, op);
    state.ink = state.strokes.reduce((total, stroke) => total + cost(stroke), 0);
    if (state.ink > MAX_INK || state.strokes.filter((stroke) => stroke[0] === 'f').length > MAX_FILLS) Grupo.fail('paper_full');
    state.batches = n;
    state.drawnMs += ms;
  }

  Grupo.define('dibujar', {
    options: (input) => ({
      rounds: Grupo.choice(input, 'rounds', [1, 2, 3], 2),
      seconds: Grupo.choice(input, 'seconds', [60, 80, 120], 80),
      level: Grupo.choice(input, 'level', ['easy', 'mixed', 'hard'], 'mixed'),
      hints: Grupo.choice(input, 'hints', [true, false], true),
    }),
    setup(state, ctx, emit) {
      const first = ctx.random.int(ctx.seats);
      const lap = Array.from({ length: ctx.seats }, (_nothing, i) => (first + i) % ctx.seats);
      Object.assign(state, { queue: Array.from({ length: ctx.options.rounds }, () => lap).flat(), at: -1, used: [] });
      begin(state, ctx, emit);
    },
    turn: (state) => (state.phase === 'choose' ? [state.artist] : state.phase === 'reveal' ? state.waiting : [...guessers(state), state.artist]),
    actions: {
      choose(state, action, ctx, emit) {
        if (state.phase !== 'choose') Grupo.fail('wrong_phase');
        start(state, Grupo.int(action, 'index', 0, state.choices.length - 1), ctx, emit);
      },
      draw,
      guess,
      hint(state, action, ctx, emit) {
        if (state.phase !== 'draw') Grupo.fail('wrong_phase');
        refresh(state, ctx, emit);
      },
      continue(state, action, ctx, emit) {
        if (state.phase !== 'reveal') Grupo.fail('wrong_phase');
        if (Grupo.done(state, ctx.seat)) begin(state, ctx, emit);
      },
    },
    legal(state, seat) {
      if (state.phase === 'choose') return state.choices.map((_word, index) => ({ type: 'choose', index }));
      if (state.phase === 'reveal') return [{ type: 'continue' }];
      return [seat === state.artist ? { type: 'draw', n: state.batches + 1, ms: 0, ops: [] } : { type: 'guess', write: 'text' }];
    },
    view(state, seat, ctx) {
      const isArtist = seat !== null && seat === state.artist;
      const knows = isArtist || state.phase === 'reveal' || (seat !== null && state.solved.includes(seat));
      const word = state.word === null ? null : shown(state.word);
      const open = state.spots.slice(0, state.hinted);
      return {
        artist: state.artist,
        round: Math.min(ctx.options.rounds, Math.floor(state.at / ctx.seats) + 1),
        rounds: ctx.options.rounds,
        seconds: ctx.options.seconds,
        choices: isArtist ? state.choices.map(shown) : null,
        word: knows ? word : null,
        mask: word === null ? null : [...word].map((char, i) => (/[\p{L}\p{N}]/u.test(char) && !open.includes(i) ? '_' : char)).join(''),
        nextHint: state.phase === 'draw' ? (hintTimes(state, ctx.options.seconds)[state.hinted] ?? null) : null,
        strokes: state.strokes,
        batches: state.batches,
        drawnMs: state.drawnMs,
        solved: state.solved,
        gains: state.phase === 'reveal' ? state.gains : [],
        feed: state.feed.filter((entry) => !entry.hidden || knows || entry.seat === seat).map(({ hidden: _hidden, ...entry }) => entry),
      };
    },
    timeout(state, ctx, emit) {
      if (state.phase === 'choose') start(state, ctx.random.int(state.choices.length), ctx, emit);
      else if (state.phase === 'draw') reveal(state, ctx, emit);
      else begin(state, ctx, emit);
    },
    leave(state, ctx, emit) {
      if (Grupo.everyone(state).length < 2) Grupo.finishByPoints(state, emit, 'abandon');
      else if (state.phase === 'choose' && ctx.seat === state.artist) begin(state, ctx, emit);
      else if (state.phase === 'draw' && (ctx.seat === state.artist || !guessers(state).length)) reveal(state, ctx, emit);
      else if (state.phase === 'reveal' && !state.waiting.length) begin(state, ctx, emit);
    },
  });
})();
