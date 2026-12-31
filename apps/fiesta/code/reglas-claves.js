(() => {
  const CARDS = 25;
  const FOG = 'n';
  const STORM = 't';
  const LAYOUT = [9, 8, 7];

  const teamOf = (seat) => seat % 2;
  const crew = (state, team) => Grupo.everyone(state).filter((seat) => teamOf(seat) === team);
  const searchers = (state) => crew(state, state.team).filter((seat) => seat !== state.guides[state.team]);
  const left = (state, team) => [...state.key].filter((kind, i) => kind === String(team) && !state.open[i]).length;
  const current = (state) => state.log.at(-1);
  const found = (state, team) => [...state.key].filter((kind, i) => kind === String(team) && state.open[i]).length;

  function deal(first, random) {
    const [most, fewer, fog] = LAYOUT;
    return random.shuffle([...String(first).repeat(most), ...String(1 - first).repeat(fewer), ...FOG.repeat(fog), STORM]).join('');
  }

  function enter(state, phase, ctx) {
    state.phase = phase;
    state.until = ctx.options.clock ? ctx.now + ctx.options.clock * 1000 : null;
    state.marks = state.players.map(() => null);
  }

  function pass(state, ctx, emit) {
    state.team = 1 - state.team;
    enter(state, 'signal', ctx);
    emit('turn', { seat: state.guides[state.team], team: state.team });
  }

  function win(state, team, reason, emit) {
    Grupo.finish(state, emit, crew(state, team), reason, state.players.map((_player, seat) => found(state, teamOf(seat))));
  }

  function touch(state, action, ctx, emit) {
    if (state.phase !== 'search') Grupo.fail('wrong_phase');
    const card = Grupo.int(action, 'card', 0, CARDS - 1);
    if (state.open[card]) Grupo.fail('already_open');
    if (state.marks[ctx.seat] !== card) Grupo.fail('point_first');
    const kind = state.key[card];
    const { team } = state;
    state.open[card] = true;
    state.marks = state.marks.map((mark) => (mark === card ? null : mark));
    const { cards, count } = current(state);
    cards.push({ card, kind });
    state.last = { seat: ctx.seat, card, kind };
    emit('touch', { seat: ctx.seat, card, kind, team });
    if (kind === STORM) win(state, 1 - team, 'storm', emit);
    else if ([0, 1].some((side) => left(state, side) === 0)) win(state, left(state, team) === 0 ? team : 1 - team, 'found', emit);
    else if (kind !== String(team) || cards.length > count) pass(state, ctx, emit);
  }

  Grupo.define('claves', {
    options: (input) => ({
      clock: Grupo.choice(input, 'clock', [0, 60, 120, 180], 120),
      guides: Grupo.choice(input, 'guides', ['random', 'first'], 'random'),
    }),
    setup(state, ctx, emit) {
      const team = ctx.random.int(2);
      const words = ctx.random.shuffle(PalabrasClaves.trim().split(/\s+/)).slice(0, CARDS);
      Object.assign(state, { team, first: team, words, key: deal(team, ctx.random), open: words.map(() => false), log: [] });
      state.guides = [0, 1].map((side) => (ctx.options.guides === 'first' ? side : ctx.random.pick(crew(state, side))));
      enter(state, 'signal', ctx);
      emit('start', { team, guides: state.guides });
    },
    turn: (state) => (state.phase === 'signal' ? [state.guides[state.team]] : searchers(state)),
    actions: {
      signal(state, action, ctx, emit) {
        if (state.phase !== 'signal') Grupo.fail('wrong_phase');
        const word = Grupo.oneWord(action, 'word');
        const count = Grupo.int(action, 'count', 1, 9);
        if (state.words.some((item, i) => !state.open[i] && Grupo.overlaps(item, word))) Grupo.fail('on_board');
        state.log.push({ team: state.team, seat: ctx.seat, word, count, cards: [] });
        enter(state, 'search', ctx);
        emit('signal', { seat: ctx.seat, team: state.team, word, count });
      },
      point(state, action, ctx, emit) {
        if (state.phase !== 'search') Grupo.fail('wrong_phase');
        const card = Grupo.own(action, 'card') && action.card === null ? null : Grupo.int(action, 'card', 0, CARDS - 1);
        if (card !== null && state.open[card]) Grupo.fail('already_open');
        state.marks[ctx.seat] = card;
        emit('point', { seat: ctx.seat, card });
      },
      touch,
      end(state, action, ctx, emit) {
        if (state.phase !== 'search') Grupo.fail('wrong_phase');
        if (!current(state).cards.length) Grupo.fail('touch_first');
        emit('stop', { seat: ctx.seat, team: state.team });
        pass(state, ctx, emit);
      },
    },
    legal(state, seat) {
      if (state.phase === 'signal') return [{ type: 'signal', write: 'word', count: 1 }];
      const mark = state.marks[seat];
      const points = state.words.flatMap((_word, card) => (state.open[card] || card === mark ? [] : [{ type: 'point', card }]));
      return [...(mark === null ? [] : [{ type: 'touch', card: mark }]), ...(current(state).cards.length ? [{ type: 'end' }] : []), ...points];
    },
    view(state, seat) {
      const sees = Boolean(state.over) || (seat !== null && state.players[seat].active && state.guides.includes(seat));
      return {
        team: state.team,
        first: state.first,
        guides: state.guides,
        guide: seat !== null && state.guides.includes(seat),
        cards: state.words.map((word, i) => ({ word, open: state.open[i], kind: sees || state.open[i] ? state.key[i] : null })),
        left: [left(state, 0), left(state, 1)],
        marks: state.marks,
        signal: state.phase === 'search' ? current(state) : null,
        log: state.log,
      };
    },
    timeout(state, ctx, emit) {
      emit('late', { team: state.team, phase: state.phase });
      pass(state, ctx, emit);
    },
    leave(state, ctx, emit) {
      const team = teamOf(ctx.seat);
      state.marks[ctx.seat] = null;
      const mates = crew(state, team);
      if (mates.length < 2) {
        win(state, 1 - team, 'abandon', emit);
        return;
      }
      if (state.guides[team] !== ctx.seat) return;
      state.guides[team] = mates.find((seat) => seat > ctx.seat) ?? mates[0];
      state.marks[state.guides[team]] = null;
      emit('guide', { seat: state.guides[team], team });
    },
  });
})();
