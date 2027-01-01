(() => {
  const { PLANS, CLASSIC, SECONDS, isRecord, oneOf, questions, addFamily, isSeen, mergeSeen, wasSeen, countKind, pickByKind, nearLevel, deal } = Trivial;
  const { ORDEN, tipo, categoria, destinos, camino } = QuesitosTablero;
  const CATEGORIES = [...ORDEN];
  const LENGTHS = ['full', 'short'];
  const INTRO_MS = 9000;
  const TURN_MS = 30000;
  const CHOICE_MS = 20000;
  const LEAD_MS = 2500;
  const REVEAL_MS = 5000;
  const READ_MS = 2500;
  const FAMILY_PERCENT = 30;
  const own = (value, key) => Object.prototype.hasOwnProperty.call(value, key);
  const actives = (state) => state.players.flatMap(({ active }, seat) => (active ? [seat] : []));
  const player = (state) => state.players[state.current];
  const hasAll = ({ wedges }) => wedges.length === CATEGORIES.length;

  function need(condition, code = 'bad_action') {
    if (!condition) throw illegal(code);
  }

  function turnOf(state) {
    if (state.over || state.due !== null) return [];
    if (state.phase === 'intro') return actives(state).filter((seat) => !state.done[seat]);
    if (state.phase === 'vote') return actives(state).filter((seat) => seat !== state.current && !state.voted[seat]);
    return [state.current];
  }

  function enter(state, phase, until) {
    Object.assign(state, { phase, until, due: null });
  }

  function awaitRoll(state, ctx) {
    enter(state, 'roll', ctx.now + TURN_MS);
    Object.assign(state, { targets: [], question: null, pick: null, reveal: null });
  }

  function startTurn(state, seat, ctx, emit) {
    state.current = seat;
    awaitRoll(state, ctx);
    emit('turn', { seat });
  }

  function passTurn(state, ctx, emit) {
    const playing = actives(state);
    startTurn(state, playing.find((seat) => seat > state.current) ?? playing[0], ctx, emit);
  }

  function roll(state, ctx, emit) {
    state.die = ctx.random.dice(6);
    state.targets = destinos(player(state).at, state.die);
    enter(state, 'move', ctx.now + TURN_MS);
    emit('roll', { seat: state.current, die: state.die });
  }

  function takeFamily(state, category, ctx) {
    const list = state.family.filter((entry) => CLASSIC[entry.category] === category);
    if (!list.length || ctx.random.int(100) >= FAMILY_PERCENT) return null;
    const taken = list[ctx.random.int(list.length)];
    state.family = state.family.filter((entry) => entry !== taken);
    return taken;
  }

  function takeFromBank(state, category, ctx) {
    const plan = PLANS[ctx.options.level];
    const wanted = plan[ctx.random.int(plan.length)];
    const allowed = questions().filter((question) => question.classic === category && plan.includes(question.level));
    const unused = nearLevel(allowed.filter(({ id }) => !state.used.includes(id)), wanted);
    const unseen = unused.filter(({ id }) => !wasSeen(state.seen, id));
    const oldest = () => questions()[state.used.find((id) => allowed.some((question) => question.id === id))];
    const taken = unused.length ? pickByKind(unseen.length ? unseen : unused, state.kinds, ctx) : oldest();
    state.used = [...state.used.filter((id) => id !== taken.id), taken.id];
    countKind(state.kinds, taken);
    return taken;
  }

  function ask(state, category, stake, ctx, emit) {
    const taken = takeFamily(state, category, ctx) ?? takeFromBank(state, category, ctx);
    state.question = { ...deal(taken, ctx), category, stake, family: taken.id === null };
    state.n += 1;
    state.from = ctx.now + LEAD_MS;
    enter(state, 'question', state.from + ctx.options.seconds * 1000);
    emit('question', { seat: state.current, n: state.n, category, stake });
  }

  function land(state, ctx, emit) {
    const { at, wedges } = player(state);
    const kind = tipo(at);
    if (kind === 'dado') {
      awaitRoll(state, ctx);
      emit('again', { seat: state.current });
    } else if (kind === 'centro') {
      state.votes = state.players.map(() => null);
      state.voted = state.players.map(() => false);
      enter(state, hasAll(player(state)) ? 'vote' : 'pick', ctx.now + CHOICE_MS);
    } else {
      const gives = kind === 'quesito' || ctx.options.length === 'short';
      ask(state, categoria(at), gives && !wedges.includes(categoria(at)) ? 'wedge' : 'none', ctx, emit);
    }
  }

  function countVotes(state, ctx, emit) {
    if (turnOf(state).length) return;
    const votesFor = (category) => state.votes.filter((vote) => vote === category).length;
    const most = Math.max(...CATEGORIES.map(votesFor));
    const tied = CATEGORIES.filter((category) => votesFor(category) === most);
    ask(state, tied[ctx.random.int(tied.length)], 'final', ctx, emit);
  }

  function finish(state, emit, winners, reason) {
    state.phase = 'over';
    state.due = null;
    state.over = { winners, draw: false, scores: state.players.map(({ wedges }) => wedges.length), reason };
    emit('end', { winners, draw: false, reason });
  }

  function reveal(state, pick, ctx, emit) {
    const { id, correct, category, stake } = state.question;
    const won = pick === correct;
    const seat = state.current;
    state.reveal = { id, correct, pick, won };
    state.shown = ctx.now;
    enter(state, 'reveal', ctx.now + REVEAL_MS);
    emit('reveal', { seat, correct, pick, won });
    if (!won) player(state).misses[CATEGORIES.indexOf(category)] += 1;
    else if (stake === 'final') finish(state, emit, [seat], 'won');
    else if (stake === 'wedge') {
      player(state).wedges += category;
      emit('wedge', { seat, category });
    }
  }

  function closeReveal(state, rolls, ctx, emit) {
    if (!state.reveal.won) {
      passTurn(state, ctx, emit);
      return;
    }
    awaitRoll(state, ctx);
    if (rolls) roll(state, ctx, emit);
  }

  function beginWhenReady(state, ctx, emit) {
    if (!turnOf(state).length) startTurn(state, ctx.random.pick(actives(state)), ctx, emit);
  }

  const actions = {
    ready: {
      phase: 'intro',
      run(state, action, ctx, emit) {
        if (isSeen(action.seen)) state.seen = mergeSeen(state.seen, action.seen);
        if (ctx.options.family && Array.isArray(action.family)) addFamily(state.family, action.family, 'all');
        state.done[ctx.seat] = true;
        beginWhenReady(state, ctx, emit);
      },
    },
    roll: { phase: 'roll', run: (state, _action, ctx, emit) => roll(state, ctx, emit) },
    move: {
      phase: 'move',
      run(state, { to }, ctx, emit) {
        need(state.targets.includes(to), 'bad_move');
        const { at: from } = player(state);
        const path = camino(from, to, state.die);
        state.last = { seat: state.current, from, path, to };
        state.targets = [];
        player(state).at = to;
        emit('move', { seat: state.current, from, path });
        land(state, ctx, emit);
      },
    },
    pick: {
      phase: 'pick',
      run(state, { category }, ctx, emit) {
        need(CATEGORIES.includes(category));
        emit('pick', { seat: ctx.seat, category });
        ask(state, category, 'none', ctx, emit);
      },
    },
    vote: {
      phase: 'vote',
      run(state, { category }, ctx, emit) {
        need(CATEGORIES.includes(category));
        state.votes[ctx.seat] = category;
        state.voted[ctx.seat] = true;
        emit('vote', { seat: ctx.seat, category });
        countVotes(state, ctx, emit);
      },
    },
    answer: {
      phase: 'question',
      run(state, { pick, n, ms }, ctx, emit) {
        need(n === undefined || n === state.n, 'too_late');
        need(Number.isInteger(pick) && pick >= 0 && pick < 4);
        const due = Number.isInteger(ms) && ms > 0 ? Math.min(state.until, state.from + ms) : 0;
        if (due > ctx.now) Object.assign(state, { pick, due });
        else reveal(state, pick, ctx, emit);
      },
    },
    next: {
      phase: 'reveal',
      run(state, _action, ctx, emit) {
        const readable = state.shown + READ_MS;
        if (readable > ctx.now) state.due = readable;
        else closeReveal(state, true, ctx, emit);
      },
    },
  };

  const timeouts = {
    intro(state, seat, ctx, emit) {
      state.done[seat] = true;
      beginWhenReady(state, ctx, emit);
    },
    roll: (state, _seat, ctx, emit) => passTurn(state, ctx, emit),
    move: (state, _seat, ctx, emit) => passTurn(state, ctx, emit),
    pick: (state, _seat, ctx, emit) => passTurn(state, ctx, emit),
    vote(state, seat, ctx, emit) {
      state.voted[seat] = true;
      countVotes(state, ctx, emit);
    },
    question: (state, _seat, ctx, emit) => reveal(state, state.pick, ctx, emit),
    reveal: (state, _seat, ctx, emit) => closeReveal(state, state.due !== null, ctx, emit),
  };

  const LEGAL = {
    intro: () => [{ type: 'ready' }],
    roll: () => [{ type: 'roll' }],
    move: ({ targets }) => targets.map((to) => ({ type: 'move', to })),
    pick: () => CATEGORIES.map((category) => ({ type: 'pick', category })),
    vote: () => CATEGORIES.map((category) => ({ type: 'vote', category })),
    question: ({ n }) => [0, 1, 2, 3].map((pick) => ({ type: 'answer', pick, n })),
    reveal: () => [{ type: 'next' }],
  };

  function run(state, work) {
    const events = [];
    work((type, data) => events.push({ type, ...data }));
    return { state, events };
  }

  defineGame('quesitos', {
    options: (input) => ({
      length: oneOf(input?.length, LENGTHS, 'full'),
      level: oneOf(input?.level, Object.keys(PLANS), 'mixed'),
      seconds: oneOf(input?.seconds, SECONDS, 30),
      family: input?.family === true,
    }),
    setup(ctx) {
      const seats = Array.from({ length: ctx.seats });
      const state = {
        phase: 'intro',
        current: null,
        n: 0,
        die: null,
        targets: [],
        last: null,
        players: seats.map(() => ({ at: 0, wedges: '', active: true, misses: CATEGORIES.map(() => 0) })),
        used: [],
        kinds: {},
        seen: '',
        family: [],
        done: seats.map(() => false),
        question: null,
        pick: null,
        reveal: null,
        shown: null,
        votes: seats.map(() => null),
        voted: seats.map(() => false),
        from: ctx.now,
        until: ctx.now + INTRO_MS,
        due: null,
        over: null,
      };
      return { state, events: [{ type: 'start' }] };
    },
    act(state, action, ctx) {
      need(!state.over, 'game_over');
      need(isRecord(action) && typeof action.type === 'string');
      need(own(actions, action.type), 'unknown_action');
      need(turnOf(state).includes(ctx.seat), 'not_your_turn');
      need(actions[action.type].phase === state.phase, 'wrong_phase');
      return run(state, (emit) => actions[action.type].run(state, action, ctx, emit));
    },
    view(state, seat) {
      const turn = turnOf(state);
      const { phase, current, n, die, targets, last, players, question, votes, from, until, reveal: outcome, over } = state;
      return {
        me: seat,
        phase,
        turn,
        current,
        legal: seat !== null && turn.includes(seat) ? LEGAL[phase](state) : null,
        n,
        die,
        targets,
        last,
        players,
        question: question && { category: question.category, text: question.text, options: question.options, family: question.family, stake: question.stake },
        votes: phase === 'vote' ? votes : [],
        from,
        until: over ? null : until,
        reveal: outcome,
        bank: questions().length,
        over,
      };
    },
    turn: turnOf,
    result: (state) => state.over,
    timer: (state, ctx) => (state.over ? null : Math.max(0, (state.due ?? state.until) - ctx.now)),
    timeout: (state, seat, ctx) => run(state, (emit) => {
      if (state.over || (state.due === null && !turnOf(state).includes(seat))) return;
      timeouts[state.phase](state, seat, ctx, emit);
    }),
    leave: (state, seat, ctx) => run(state, (emit) => {
      if (state.over || !state.players[seat].active) return;
      state.players[seat].active = false;
      state.votes[seat] = null;
      emit('leave', { seat });
      const left = actives(state);
      if (left.length < 2) finish(state, emit, left, 'abandon');
      else if (state.phase === 'intro') beginWhenReady(state, ctx, emit);
      else if (seat === state.current) passTurn(state, ctx, emit);
      else if (state.phase === 'vote') countVotes(state, ctx, emit);
    }),
  });
})();
