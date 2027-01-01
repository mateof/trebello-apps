var Mesa = (() => {
  const REST_MS = 20000;
  const MAX_EVENTS = 50;
  const own = (value, key) => Object.prototype.hasOwnProperty.call(value, key);
  const isRecord = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

  function fail(code) {
    throw illegal(code);
  }

  function choice(input, key, allowed, fallback) {
    return own(input, key) && allowed.includes(input[key]) ? input[key] : fallback;
  }

  function flag(input, key, fallback) {
    return choice(input, key, [true, false], fallback);
  }

  function int(action, key, min, max, code = 'bad_action') {
    const value = own(action, key) ? action[key] : undefined;
    if (!Number.isInteger(value) || value < min || value > max) fail(code);
    return value;
  }

  function optionalInt(action, key, min, max) {
    return own(action, key) && action[key] !== null ? int(action, key, min, max) : null;
  }

  function word(action, key, allowed, code = 'bad_action') {
    const value = own(action, key) ? action[key] : undefined;
    if (!allowed.includes(value)) fail(code);
    return value;
  }

  function list(action, key, min, max, code = 'bad_action') {
    const value = own(action, key) ? action[key] : undefined;
    if (!Array.isArray(value) || value.length < min || value.length > max) fail(code);
    return value;
  }

  function starts(input) {
    return choice(input, 'starts', ['random', 'seat0', 'seat1'], 'random');
  }

  function starter(options, random) {
    if (options.starts === 'seat0') return 0;
    if (options.starts === 'seat1') return 1;
    return random.int(2);
  }

  function base(extra) {
    return { over: null, last: null, history: [], ...extra };
  }

  function record(state, entry, limit = 300) {
    state.history.push(entry);
    if (state.history.length > limit) state.history.splice(0, state.history.length - limit);
  }

  function finish(state, emit, winners, reason, scores = null) {
    state.over = { winners, draw: winners.length === 0, scores, reason };
    emit('end', { winners, draw: winners.length === 0, reason });
  }

  function dropOffer(state, seat) {
    if (state.offer !== null && state.offer !== seat) state.offer = null;
  }

  function drawView(state, seat) {
    const mine = !state.over && seat !== null && state.current === seat;
    return { by: state.offer, canOffer: mine && state.offer === null, canAnswer: mine && state.offer === 1 - seat };
  }

  const resign = {
    resign(state, action, ctx, emit) {
      finish(state, emit, [1 - ctx.seat], 'resign');
    },
  };

  const draws = {
    offer_draw(state, action, ctx, emit) {
      if (state.offer !== null) fail('already_offered');
      state.offer = ctx.seat;
      emit('draw-offer', { seat: ctx.seat });
    },
    accept_draw(state, action, ctx, emit) {
      if (state.offer !== 1 - ctx.seat) fail('no_offer');
      state.offer = null;
      finish(state, emit, [], 'agreement');
    },
    decline_draw(state, action, ctx, emit) {
      if (state.offer !== 1 - ctx.seat) fail('no_offer');
      state.offer = null;
      emit('draw-declined', { seat: ctx.seat });
    },
  };

  function loseOnTime(state, seat, ctx, emit) {
    finish(state, emit, [1 - seat], 'timeout');
  }

  function rest(state, seats, ctx) {
    state.phase = 'summary';
    state.waiting = seats;
    state.restUntil = ctx.now + REST_MS;
  }

  function wake(state, seat) {
    state.waiting = state.waiting.filter((item) => item !== seat);
    return state.waiting.length === 0;
  }

  function restTimer(state, ctx) {
    return state.phase === 'summary' ? Math.max(0, state.restUntil - ctx.now) : undefined;
  }

  function define(id, spec) {
    function run(state, work) {
      const events = [];
      work((type, data, to) => events.push(to ? { type, ...data, to } : { type, ...data }));
      return { state, events: events.slice(-MAX_EVENTS) };
    }
    const turn = (state) => (state.over ? [] : spec.turn ? spec.turn(state) : [state.current]);
    const outOfTurn = (state, ctx) => (state.over || !spec.outOfTurn ? [] : spec.outOfTurn.seats(state, ctx));
    const mayAct = (state, type, ctx) => turn(state).includes(ctx.seat) || (outOfTurn(state, ctx).includes(ctx.seat) && spec.outOfTurn.actions.includes(type));
    const game = {
      options: (input, info) => spec.options(isRecord(input) ? input : {}, info),
      setup(ctx) {
        let state;
        const { events } = run(null, (emit) => {
          state = spec.setup(ctx, emit);
        });
        return { state, events };
      },
      act(state, action, ctx) {
        if (state.over) fail('game_over');
        if (!isRecord(action) || !own(action, 'type') || typeof action.type !== 'string') fail('bad_action');
        if (!own(spec.actions, action.type)) fail('unknown_action');
        if (!mayAct(state, action.type, ctx)) fail('not_your_turn');
        return run(state, (emit) => spec.actions[action.type](state, action, ctx, emit));
      },
      view(state, seat, ctx) {
        const current = turn(state);
        return {
          me: seat,
          turn: current,
          over: state.over,
          last: state.last,
          history: state.history,
          legal: seat !== null && current.includes(seat) ? spec.legal(state, seat, ctx) : null,
          ...spec.view(state, seat, ctx),
        };
      },
      turn,
      result: (state) => state.over,
      timeout: (state, seat, ctx) => run(state, (emit) => {
        if (turn(state).includes(seat)) spec.timeout(state, seat, { ...ctx, seat }, emit);
      }),
      leave: (state, seat, ctx) => run(state, (emit) => {
        if (state.over) return;
        if (spec.leave) spec.leave(state, seat, { ...ctx, seat }, emit);
        else finish(state, emit, [1 - seat], 'abandon');
      }),
    };
    if (spec.outOfTurn) game.outOfTurn = outOfTurn;
    if (spec.timer) game.timer = (state, ctx) => (state.over ? null : spec.timer(state, ctx));
    defineGame(id, game);
  }

  return { own, isRecord, fail, choice, flag, int, optionalInt, word, list, starts, starter, base, record, finish, dropOffer, drawView, resign, draws, loseOnTime, rest, wake, restTimer, define };
})();
