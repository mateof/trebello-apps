var Trivial = (() => {
  const THEMES = {
    all: ['geo', 'his', 'cie', 'nat', 'art', 'cin', 'dep', 'cas', 'dia'],
    world: ['geo', 'his'],
    science: ['cie', 'nat'],
    culture: ['art', 'cin'],
    sport: ['dep'],
    home: ['cas', 'dia'],
  };
  const PLANS = { kids: [0], easy: [1], mixed: [1, 1, 2, 2, 3], hard: [3, 2, 3] };
  const FAMILY = { perPlayer: 12, total: 40, share: 0.5, question: 140, answer: 48 };
  let bank = null;

  function questions() {
    bank ??= `${Preguntas.trim()}\n${PreguntasOtdb.trim()}`.split('\n').map((line, id) => {
      const [head, text, ...answers] = line.split('|');
      return { id, category: head.slice(0, 3), level: Number(head[3]), text, answers };
    });
    return bank;
  }

  return { THEMES, PLANS, FAMILY, questions };
})();

(() => {
  const { THEMES, PLANS, FAMILY, questions } = Trivial;
  const COUNTS = [5, 10, 15, 20];
  const SECONDS = [10, 20, 30, 45];
  const INTRO_MS = 9000;
  const LEAD_MS = 2200;
  const GRACE_MS = 1500;
  const REVEAL_MS = 9000;
  const BASE = 100;
  const SPEED = 100;
  const STREAK = { step: 10, most: 50 };
  const own = (value, key) => Object.prototype.hasOwnProperty.call(value, key);
  const isRecord = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
  const actives = (state) => state.active.flatMap((active, seat) => (active ? [seat] : []));
  const oneOf = (value, list, usual) => (list.includes(value) ? value : usual);

  function need(condition, code = 'bad_action') {
    if (!condition) throw illegal(code);
  }

  const tidy = (value, longest) => {
    if (typeof value !== 'string') return null;
    const text = value.replace(/\s+/g, ' ').trim();
    return text.length >= 1 && text.length <= longest ? text : null;
  };

  function readFamily(entry) {
    if (!isRecord(entry) || !Array.isArray(entry.wrong) || entry.wrong.length !== 3) return null;
    const text = tidy(entry.text, FAMILY.question);
    const answers = [entry.right, ...entry.wrong].map((answer) => tidy(answer, FAMILY.answer));
    if (!text || answers.includes(null) || new Set(answers.map((answer) => answer.toLowerCase())).size !== 4) return null;
    return { id: null, category: oneOf(entry.category, THEMES.all, 'dia'), text, answers };
  }

  function mergeSeen(a, b) {
    return Array.from({ length: Math.max(a.length, b.length) }, (_, i) => (parseInt(a[i] ?? '0', 16) | parseInt(b[i] ?? '0', 16)).toString(16)).join('');
  }

  const wasSeen = (seen, id) => ((parseInt(seen[id >> 2] ?? '0', 16) >> (id & 3)) & 1) === 1;
  const kindOf = ({ text }) => text.split(' ').slice(0, 4).join(' ');

  function choose(state, ctx) {
    const { count, theme, level } = ctx.options;
    const plan = PLANS[level];
    const themes = ctx.random.shuffle(THEMES[theme]);
    const inTheme = questions().filter(({ category }) => themes.includes(category));
    const taken = new Set();
    const kinds = {};
    const pick = (list) => {
      const fewest = Math.min(...list.map((question) => kinds[kindOf(question)] ?? 0));
      const fresh = list.filter((question) => (kinds[kindOf(question)] ?? 0) === fewest);
      return fresh[ctx.random.int(fresh.length)];
    };
    const levels = level === 'mixed' ? Array.from({ length: count }, (_, i) => plan[Math.floor((i * plan.length) / count)]) : Array.from({ length: count }, (_, i) => plan[i % plan.length]);
    return levels.map((wanted, i) => {
      const category = themes[i % themes.length];
      const free = inTheme.filter(({ id }) => !taken.has(id));
      const unseen = free.filter(({ id }) => !wasSeen(state.seen, id));
      const near = (list) => {
        const closest = Math.min(...list.map((question) => Math.abs(question.level - wanted)));
        return list.filter((question) => Math.abs(question.level - wanted) === closest);
      };
      const sameLevel = unseen.filter((question) => question.level === wanted);
      const exact = sameLevel.filter((question) => question.category === category);
      const question = pick(exact.length ? exact : sameLevel.length ? sameLevel : near(unseen.length ? unseen : free));
      taken.add(question.id);
      kinds[kindOf(question)] = (kinds[kindOf(question)] ?? 0) + 1;
      return question;
    });
  }

  function mixFamily(deck, state, ctx) {
    const family = ctx.random.shuffle(state.family).slice(0, Math.ceil(deck.length * FAMILY.share));
    const places = ctx.random.shuffle(deck.map((_, i) => i)).slice(0, family.length);
    places.forEach((place, i) => (deck[place] = family[i]));
    return deck;
  }

  function deal({ id, category, text, answers }, ctx) {
    const order = ctx.random.shuffle([0, 1, 2, 3]);
    return { id, category, text, options: order.map((at) => answers[at]), correct: order.indexOf(0) };
  }

  const question = (state) => state.deck[state.round];
  const waiting = (state) => actives(state).filter((seat) => !state.done[seat]);
  const blank = (state, value) => state.active.map(() => value);

  function ask(state, ctx, emit) {
    state.round += 1;
    state.phase = 'question';
    state.done = blank(state, false);
    state.answers = blank(state, null);
    state.gains = null;
    state.from = ctx.now + LEAD_MS;
    state.until = state.from + ctx.options.seconds * 1000;
    emit('question', { number: state.round + 1, category: question(state).category });
  }

  function begin(state, ctx, emit) {
    state.deck = mixFamily(choose(state, ctx), state, ctx).map((one) => deal(one, ctx));
    state.seen = '';
    state.family = [];
    ask(state, ctx, emit);
  }

  function finish(state, emit, winners, reason) {
    state.phase = 'over';
    state.over = { winners, draw: winners.length === 0, scores: [...state.scores], reason };
    emit('end', { winners, draw: winners.length === 0, reason });
  }

  const isLast = (state) => state.round === state.deck.length - 1;

  function worth(state, seat, ctx) {
    const total = ctx.options.seconds * 1000;
    const late = Math.min(1, Math.max(0, state.answers[seat].ms - GRACE_MS) / (total - GRACE_MS));
    const streak = Math.min(STREAK.most, STREAK.step * (state.streaks[seat] - 1));
    return (BASE + Math.round(SPEED * (1 - late)) + streak) * (isLast(state) ? 2 : 1);
  }

  function reveal(state, ctx, emit) {
    const { correct, category } = question(state);
    const right = actives(state).filter((seat) => state.answers[seat]?.pick === correct);
    state.phase = 'reveal';
    state.done = blank(state, false);
    state.until = ctx.now + REVEAL_MS;
    state.gains = blank(state, 0);
    for (const seat of actives(state)) {
      state.streaks[seat] = right.includes(seat) ? state.streaks[seat] + 1 : 0;
      state.bestStreaks[seat] = Math.max(state.bestStreaks[seat], state.streaks[seat]);
    }
    for (const seat of right) {
      state.gains[seat] = worth(state, seat, ctx);
      state.scores[seat] += state.gains[seat];
      state.hits[seat] += 1;
    }
    state.last = { round: state.round + 1, category, right };
    state.history = [...state.history, state.last];
    emit('reveal', { correct, right, gains: [...state.gains] });
  }

  function proceed(state, ctx, emit) {
    if (waiting(state).length) return;
    if (state.phase === 'intro') begin(state, ctx, emit);
    else if (state.phase === 'question') reveal(state, ctx, emit);
    else if (!isLast(state)) ask(state, ctx, emit);
    else {
      const playing = actives(state);
      const top = Math.max(...playing.map((seat) => state.scores[seat]));
      const winners = playing.filter((seat) => state.scores[seat] === top);
      finish(state, emit, winners.length === playing.length ? [] : winners, 'played');
    }
  }

  function settle(state, seat, ctx, emit) {
    state.done[seat] = true;
    proceed(state, ctx, emit);
  }

  const actions = {
    ready(state, action, ctx, emit) {
      need(state.phase === 'intro', 'wrong_phase');
      const size = Math.ceil(questions().length / 4);
      if (typeof action.seen === 'string' && action.seen.length <= size && /^[0-9a-f]*$/.test(action.seen)) state.seen = mergeSeen(state.seen, action.seen);
      if (ctx.options.family && Array.isArray(action.family)) {
        const sent = action.family.slice(0, FAMILY.perPlayer).map(readFamily).filter((entry) => entry && THEMES[ctx.options.theme].includes(entry.category));
        for (const entry of sent) if (state.family.length < FAMILY.total && !state.family.some(({ text }) => text.toLowerCase() === entry.text.toLowerCase())) state.family.push(entry);
      }
      settle(state, ctx.seat, ctx, emit);
    },
    answer(state, action, ctx, emit) {
      need(state.phase === 'question', 'wrong_phase');
      need(action.round === undefined || action.round === state.round + 1, 'too_late');
      need(Number.isInteger(action.pick) && action.pick >= 0 && action.pick < 4);
      const real = Math.max(0, ctx.now - state.from);
      const claimed = Number.isInteger(action.ms) && action.ms > 0 ? action.ms : 0;
      state.answers[ctx.seat] = { pick: action.pick, ms: Math.min(ctx.options.seconds * 1000, Math.max(real, claimed)) };
      emit('answered', { seat: ctx.seat });
      settle(state, ctx.seat, ctx, emit);
    },
    next(state, action, ctx, emit) {
      need(state.phase === 'reveal', 'wrong_phase');
      settle(state, ctx.seat, ctx, emit);
    },
  };

  const LEGAL = {
    intro: () => [{ type: 'ready' }],
    question: ({ round }) => [0, 1, 2, 3].map((pick) => ({ type: 'answer', pick, round: round + 1 })),
    reveal: () => [{ type: 'next' }],
  };

  function run(state, work) {
    const events = [];
    work((type, data) => events.push({ type, ...data }));
    return { state, events };
  }

  const turnOf = (state) => (state.over ? [] : waiting(state));

  defineGame('trivial', {
    options: (input) => ({
      count: oneOf(input?.count, COUNTS, 10),
      theme: oneOf(input?.theme, Object.keys(THEMES), 'all'),
      level: oneOf(input?.level, Object.keys(PLANS), 'mixed'),
      seconds: oneOf(input?.seconds, SECONDS, 20),
      family: input?.family === true,
    }),
    setup(ctx) {
      const seats = Array.from({ length: ctx.seats });
      const state = {
        phase: 'intro',
        round: -1,
        deck: [],
        seen: '',
        family: [],
        done: seats.map(() => false),
        answers: seats.map(() => null),
        gains: null,
        scores: seats.map(() => 0),
        streaks: seats.map(() => 0),
        bestStreaks: seats.map(() => 0),
        hits: seats.map(() => 0),
        active: seats.map(() => true),
        from: ctx.now,
        until: ctx.now + INTRO_MS,
        last: null,
        history: [],
        over: null,
      };
      return { state, events: [{ type: 'start' }] };
    },
    act(state, action, ctx) {
      need(!state.over, 'game_over');
      need(isRecord(action) && typeof action.type === 'string');
      need(own(actions, action.type), 'unknown_action');
      need(turnOf(state).includes(ctx.seat), 'not_your_turn');
      return run(state, (emit) => actions[action.type](state, action, ctx, emit));
    },
    view(state, seat, ctx) {
      const turn = turnOf(state);
      const shown = state.phase === 'intro' ? null : question(state);
      const closed = state.phase === 'reveal' || state.phase === 'over';
      return {
        me: seat,
        turn,
        phase: state.phase,
        legal: seat !== null && turn.includes(seat) ? LEGAL[state.phase](state) : null,
        bank: state.phase === 'intro' ? questions().length : null,
        round: state.round + 1,
        rounds: ctx.options.count,
        double: shown !== null && isLast(state),
        question: shown && { category: shown.category, text: shown.text, options: shown.options, family: shown.id === null },
        from: state.from,
        until: state.over ? null : state.until,
        answered: state.phase === 'question' ? actives(state).filter((at) => state.answers[at]) : [],
        mine: seat === null ? null : (state.answers[seat]?.pick ?? null),
        reveal: closed && shown && state.gains ? { id: shown.id, correct: shown.correct, picks: state.answers.map((answer) => answer?.pick ?? null), times: state.answers.map((answer) => answer?.ms ?? null), gains: state.gains } : null,
        players: state.scores.map((score, at) => ({ score, streak: state.streaks[at], best: state.bestStreaks[at], hits: state.hits[at], active: state.active[at] })),
        last: state.last,
        history: state.history,
        over: state.over,
      };
    },
    turn: turnOf,
    result: (state) => state.over,
    timer: (state, ctx) => (state.over ? null : Math.max(0, state.until - ctx.now)),
    timeout: (state, seat, ctx) => run(state, (emit) => {
      if (turnOf(state).includes(seat)) settle(state, seat, ctx, emit);
    }),
    leave: (state, seat, ctx) => run(state, (emit) => {
      if (state.over || !state.active[seat]) return;
      state.active[seat] = false;
      emit('leave', { seat });
      const left = actives(state);
      if (left.length < 2) finish(state, emit, left, 'abandon');
      else proceed(state, ctx, emit);
    }),
  });
})();
