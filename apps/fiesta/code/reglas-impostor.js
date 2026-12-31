(() => {
  const LOOK_MS = 40000;
  const VOTE_MS = 60000;
  const GUESS_MS = 45000;
  const REVEAL_MS = 30000;
  const FEWEST = 3;
  const FEWEST_FOR_TWO = 6;
  const POINTS = { hidden: 3, stolen: 2, caught: 2, suspicion: 1 };

  const allPairs = () => Object.entries(PalabrasImpostor).flatMap(([category, text]) => text.split(',').map((pair) => ({ category, pair: pair.split('~').map((word) => word.trim()) })));

  function begin(state, ctx, emit) {
    if (state.round >= ctx.options.rounds) {
      Grupo.finishByPoints(state, emit, 'points');
      return;
    }
    state.round += 1;
    const seats = Grupo.everyone(state);
    const many = ctx.options.impostors === 2 && seats.length >= FEWEST_FOR_TWO ? 2 : 1;
    const all = allPairs();
    const fresh = all.filter(({ pair }) => !state.used.includes(pair[0]));
    const { category, pair } = ctx.random.pick(fresh.length ? fresh : all);
    state.used.push(pair[0]);
    const [word, decoy] = ctx.random.shuffle(pair);
    const first = ctx.random.int(seats.length);
    const lap = [...seats.slice(first), ...seats.slice(0, first)];
    Object.assign(state, {
      secret: { category, word, decoy },
      impostors: ctx.random.shuffle(seats).slice(0, many).sort((a, b) => a - b),
      queue: Array.from({ length: ctx.options.laps }, (_nothing, i) => lap.map((seat) => ({ seat, lap: i + 1 }))).flat(),
      clues: [], votes: {}, accused: null, guess: null, outcome: null, gains: [],
    });
    Grupo.wait(state, ctx, 'look', LOOK_MS);
    emit('round', { round: state.round });
  }

  const speaker = (state) => state.queue[0]?.seat;

  function advance(state, ctx, emit) {
    while (state.queue.length && !state.players[speaker(state)].active) state.queue.shift();
    if (state.queue.length) {
      Object.assign(state, { phase: 'clue', waiting: [], until: null });
      emit('turn', { seat: speaker(state) });
      return;
    }
    Grupo.wait(state, ctx, 'talk', ctx.options.talk * 1000);
    emit('talk', {});
  }

  function say(state, seat, text, ctx, emit) {
    const { lap } = state.queue.shift();
    state.clues.push({ seat, lap, text });
    state.last = { seat, text };
    emit('clue', { seat, text });
    advance(state, ctx, emit);
  }

  function vote(state, ctx, emit) {
    Grupo.wait(state, ctx, 'vote', VOTE_MS);
    state.votes = {};
    emit('vote-open', {});
  }

  function give(state, seat, points) {
    if (!state.players[seat].active) return;
    state.players[seat].score += points;
    const gain = state.gains.find((item) => item.seat === seat);
    if (gain) gain.points += points;
    else state.gains.push({ seat, points });
  }

  function reveal(state, outcome, ctx, emit) {
    const innocent = Grupo.everyone(state).filter((seat) => !state.impostors.includes(seat));
    if (outcome !== 'gone') for (const seat of innocent) if (state.impostors.includes(state.votes[seat])) give(state, seat, POINTS.suspicion);
    if (outcome === 'caught') for (const seat of innocent) give(state, seat, POINTS.caught);
    if (outcome === 'stolen') give(state, state.accused, POINTS.stolen);
    if (outcome === 'hidden') for (const seat of state.impostors) give(state, seat, POINTS.hidden);
    state.outcome = outcome;
    state.history.push({ round: state.round, word: state.secret.word, impostors: state.impostors, outcome });
    Grupo.wait(state, ctx, 'reveal', REVEAL_MS);
    emit('reveal', { outcome, word: state.secret.word, impostors: state.impostors, gains: state.gains });
  }

  function tally(state, ctx, emit) {
    const counts = state.players.map((_player, seat) => Object.values(state.votes).filter((target) => target === seat).length);
    const top = Math.max(...counts);
    const most = counts.flatMap((count, seat) => (top > 0 && count === top ? [seat] : []));
    state.accused = most.length === 1 ? most[0] : null;
    emit('tally', { votes: state.votes, accused: state.accused });
    if (state.accused === null || !state.impostors.includes(state.accused)) {
      reveal(state, 'hidden', ctx, emit);
      return;
    }
    Object.assign(state, { phase: 'guess', waiting: [], until: ctx.now + GUESS_MS });
  }

  const wordOf = (state, seat, options) => (state.impostors.includes(seat) ? (options.mode === 'similar' ? state.secret.decoy : null) : state.secret.word);
  const need = (state, ...phases) => phases.includes(state.phase) || Grupo.fail('wrong_phase');

  Grupo.define('impostor', {
    options: (input, { seats }) => ({
      mode: Grupo.choice(input, 'mode', ['blank', 'similar'], 'blank'),
      impostors: Grupo.choice(input, 'impostors', seats >= FEWEST_FOR_TWO ? [1, 2] : [1], 1),
      clues: Grupo.choice(input, 'clues', ['written', 'spoken'], 'written'),
      laps: Grupo.choice(input, 'laps', [1, 2, 3], 2),
      talk: Grupo.choice(input, 'talk', [60, 120, 180], 120),
      rounds: Grupo.choice(input, 'rounds', [1, 3, 5], 3),
      category: Grupo.choice(input, 'category', [true, false], true),
    }),
    setup(state, ctx, emit) {
      Object.assign(state, { round: 0, used: [] });
      begin(state, ctx, emit);
    },
    turn: (state) => (state.phase === 'clue' ? [speaker(state)] : state.phase === 'guess' ? [state.accused] : state.waiting),
    actions: {
      ready(state, action, ctx, emit) {
        need(state, 'look', 'talk');
        if (!Grupo.done(state, ctx.seat)) return;
        if (state.phase === 'look') advance(state, ctx, emit);
        else vote(state, ctx, emit);
      },
      clue(state, action, ctx, emit) {
        need(state, 'clue');
        if (ctx.options.clues === 'spoken') {
          say(state, ctx.seat, null, ctx, emit);
          return;
        }
        const text = Grupo.oneWord(action, 'text');
        const mine = wordOf(state, ctx.seat, ctx.options);
        if (mine !== null && Grupo.overlaps(text, mine)) Grupo.fail('own_word');
        if (state.clues.some((clue) => clue.text !== null && Grupo.same(clue.text, text))) Grupo.fail('repeated');
        say(state, ctx.seat, text, ctx, emit);
      },
      vote(state, action, ctx, emit) {
        need(state, 'vote');
        const target = Grupo.int(action, 'seat', 0, ctx.seats - 1);
        if (target === ctx.seat || !state.players[target].active) Grupo.fail('bad_vote');
        state.votes[ctx.seat] = target;
        emit('voted', { seat: ctx.seat });
        if (Grupo.done(state, ctx.seat)) tally(state, ctx, emit);
      },
      guess(state, action, ctx, emit) {
        need(state, 'guess');
        state.guess = Grupo.line(action, 'text', 40);
        const right = Grupo.same(state.guess, state.secret.word);
        emit('guess', { seat: ctx.seat, text: state.guess, right });
        reveal(state, right ? 'stolen' : 'caught', ctx, emit);
      },
      continue(state, action, ctx, emit) {
        need(state, 'reveal');
        if (Grupo.done(state, ctx.seat)) begin(state, ctx, emit);
      },
    },
    legal(state, seat, ctx) {
      if (state.phase === 'clue') return [ctx.options.clues === 'spoken' ? { type: 'clue' } : { type: 'clue', write: 'text' }];
      if (state.phase === 'vote') return Grupo.everyone(state).filter((other) => other !== seat).map((other) => ({ type: 'vote', seat: other }));
      if (state.phase === 'guess') return [{ type: 'guess', write: 'text' }];
      return [{ type: state.phase === 'reveal' ? 'continue' : 'ready' }];
    },
    view(state, seat, ctx) {
      const { mode, category } = ctx.options;
      const plays = seat !== null && state.players[seat].active;
      const knowsRole = mode === 'blank' && plays;
      const isImpostor = plays && state.impostors.includes(seat);
      const open = state.phase === 'reveal';
      const counted = open || state.phase === 'guess';
      return {
        round: state.round,
        rounds: ctx.options.rounds,
        many: state.impostors.length,
        mine: plays ? { word: wordOf(state, seat, ctx.options), category: category || !(knowsRole && isImpostor) ? state.secret.category : null, impostor: knowsRole ? isImpostor : null, mates: knowsRole && isImpostor ? state.impostors.filter((other) => other !== seat) : [] } : null,
        speaker: state.phase === 'clue' ? speaker(state) : null,
        lap: state.queue[0]?.lap ?? ctx.options.laps,
        order: state.phase === 'clue' ? state.queue : [],
        clues: state.clues,
        voted: state.phase === 'vote' ? Object.keys(state.votes).map(Number) : [],
        myVote: seat !== null && state.phase === 'vote' ? (state.votes[seat] ?? null) : null,
        votes: counted ? state.votes : null,
        accused: counted ? state.accused : null,
        guess: open ? state.guess : null,
        secret: open || state.over ? state.secret : null,
        impostors: open || state.over ? state.impostors : null,
        outcome: open ? state.outcome : null,
        gains: open ? state.gains : [],
      };
    },
    timeout(state, ctx, emit) {
      if (state.phase === 'look') advance(state, ctx, emit);
      else if (state.phase === 'clue') say(state, ctx.seat, null, ctx, emit);
      else if (state.phase === 'talk') vote(state, ctx, emit);
      else if (state.phase === 'vote') tally(state, ctx, emit);
      else if (state.phase === 'guess') reveal(state, 'caught', ctx, emit);
      else begin(state, ctx, emit);
    },
    leave(state, ctx, emit) {
      const { seat } = ctx;
      if (Grupo.everyone(state).length < FEWEST) {
        Grupo.finishByPoints(state, emit, 'abandon');
        return;
      }
      if (state.phase === 'reveal') {
        if (!state.waiting.length) begin(state, ctx, emit);
        return;
      }
      if (!state.impostors.some((other) => state.players[other].active) || (state.phase === 'guess' && state.accused === seat)) {
        reveal(state, 'gone', ctx, emit);
        return;
      }
      const speaking = state.phase === 'clue' && speaker(state) === seat;
      state.queue = state.queue.filter((item) => item.seat !== seat);
      if (speaking) advance(state, ctx, emit);
      for (const [voter, target] of Object.entries(state.votes)) if (Number(voter) === seat || target === seat) delete state.votes[voter];
      if (state.phase === 'vote') state.waiting = Grupo.everyone(state).filter((other) => state.votes[other] === undefined);
      if (state.waiting.length) return;
      if (state.phase === 'look') advance(state, ctx, emit);
      else if (state.phase === 'talk') vote(state, ctx, emit);
      else if (state.phase === 'vote') tally(state, ctx, emit);
    },
  });
})();
