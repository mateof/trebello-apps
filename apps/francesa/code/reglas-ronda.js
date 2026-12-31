var Ronda = (function () {
  const SUITS = ['p', 'h', 't', 'd'];
  const COPIES = ['', 'b', 'c'];
  const PAUSE_MS = 20000;

  const own = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
  const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
  const each = (count, make) => Array.from({ length: count }, (_, index) => make(index));
  const sum = (list) => list.reduce((total, value) => total + value, 0);
  const suitOf = (card) => card[0];
  const rankOf = (card) => parseInt(card.slice(1), 10);
  const isJoker = (card) => card[0] === 'j';
  const without = (list, cards) => list.filter((card) => !cards.includes(card));
  const bySuit = (a, b) => 'phtdj'.indexOf(a[0]) - 'phtdj'.indexOf(b[0]) || rankOf(a) - rankOf(b) || (a < b ? -1 : 1);

  function deck(copies = 1, jokers = 0) {
    return COPIES.slice(0, copies).flatMap((copy) => SUITS.flatMap((suit) => each(13, (rank) => suit + (rank + 1) + copy)).concat(each(jokers, (joker) => `j${joker + 1}${copy}`)));
  }

  function after(list, seat) {
    const next = list.find((other) => other > seat);
    return next === undefined ? list[0] : next;
  }

  function from(list, first) {
    const sorted = list.slice().sort((a, b) => a - b);
    return sorted.filter((seat) => seat >= first).concat(sorted.filter((seat) => seat < first));
  }

  function normalize(schema, input) {
    const given = isObject(input) ? input : {};
    return Object.fromEntries(Object.entries(schema).map(([key, { values, initial }]) => [key, own(given, key) && values.includes(given[key]) ? given[key] : initial]));
  }

  const present = (state) => each(state.seats, (seat) => seat).filter((seat) => !state.left[seat] && !state.out[seat]);

  function finish(state, emit, winners, scores, reason) {
    state.result = { winners, draw: winners.length > 1, scores, reason };
    state.phase = 'over';
    emit('gameover', state.result);
  }

  function closeHand(state, emit, summary) {
    state.last = { round: state.round, ...summary };
    state.phase = 'between';
    emit('score', summary);
  }

  function heldCard(state, seat, card) {
    if (typeof card !== 'string' || !state.hands[seat].includes(card)) throw illegal('not_your_card');
    return card;
  }

  function dealHands(state, emit, count, cards) {
    state.hands = each(state.seats, () => []);
    const order = from(state.order, after(state.order, state.dealer));
    for (const seat of order) state.hands[seat] = cards.splice(-count);
    emit('deal', { dealer: state.dealer, counts: state.hands.map((hand) => hand.length) });
    for (const seat of order) emit('hand', { seat, cards: state.hands[seat].slice(), to: [seat] });
    return cards;
  }

  function define(id, spec) {
    const ready = (state) => (state.phase === 'between' && state.pause ? present(state).filter((seat) => state.pause.ready.includes(seat)) : []);

    const waiting = (state) => {
      if (state.result) return [];
      return state.phase === 'between' ? present(state).filter((seat) => !ready(state).includes(seat)) : spec.waiting(state);
    };

    const collector = () => {
      const events = [];
      return { events, emit: (type, data) => events.push(JSON.parse(JSON.stringify({ type, ...data }))) };
    };

    function nextHand(state, ctx, emit) {
      state.pause = null;
      state.order = present(state);
      state.round += 1;
      state.dealer = spec.dealer ? spec.dealer(state) : after(state.order, state.dealer);
      state.phase = 'play';
      emit('round', { round: state.round, dealer: state.dealer, order: state.order });
      spec.deal(state, ctx, emit);
    }

    function perform(state, seat, action, ctx, emit) {
      if (!own(spec.actions, action.type)) throw illegal('unknown_action');
      spec.actions[action.type](state, seat, action, ctx, emit);
    }

    function settle(state, ctx, emit) {
      while (!state.result && state.phase === 'between') {
        if (!state.pause) state.pause = { until: ctx.now + (spec.pauseMs || PAUSE_MS), ready: [] };
        if (waiting(state).length) return;
        nextHand(state, ctx, emit);
      }
    }

    defineGame(id, {
      options: (input, info) => {
        const options = normalize(spec.options, input);
        return spec.adjust ? spec.adjust(options, info.seats) : options;
      },

      setup(ctx) {
        const { events, emit } = collector();
        const state = {
          game: id,
          seats: ctx.seats,
          options: ctx.options,
          phase: 'play',
          round: 0,
          dealer: ctx.random.int(ctx.seats),
          left: each(ctx.seats, () => false),
          out: each(ctx.seats, () => false),
          order: [],
          last: null,
          result: null,
          pause: null,
        };
        spec.start(state, ctx);
        nextHand(state, ctx, emit);
        settle(state, ctx, emit);
        return { state, events };
      },

      act(state, action, ctx) {
        if (!isObject(action) || !own(action, 'type') || typeof action.type !== 'string') throw illegal('bad_action');
        if (state.result) throw illegal('game_over');
        if (!waiting(state).includes(ctx.seat)) throw illegal('not_your_turn');
        const { events, emit } = collector();
        if (state.phase !== 'between') {
          if (action.type === 'continue') throw illegal('not_now');
          perform(state, ctx.seat, action, ctx, emit);
        } else if (action.type === 'continue') state.pause.ready.push(ctx.seat);
        else if (spec.meanwhile && own(spec.meanwhile, action.type)) spec.meanwhile[action.type](state, ctx.seat, emit);
        else throw illegal('not_now');
        settle(state, ctx, emit);
        return { state, events };
      },

      timeout(state, seat, ctx) {
        const { events, emit } = collector();
        if (!waiting(state).includes(seat)) return { state, events };
        if (state.phase === 'between') state.pause.ready.push(seat);
        else perform(state, seat, spec.auto(state, seat), ctx, emit);
        settle(state, ctx, emit);
        return { state, events };
      },

      leave(state, seat, ctx) {
        const { events, emit } = collector();
        if (state.result || !Number.isInteger(seat) || seat < 0 || seat >= state.seats || state.left[seat]) return { state, events };
        state.left[seat] = true;
        emit('left', { seat });
        if (state.out[seat]) return { state, events };
        if (spec.leaving) spec.leaving(state, seat);
        const rest = present(state);
        if (rest.length <= 1) finish(state, emit, rest, spec.scores(state), 'abandoned');
        else {
          if (state.phase !== 'between') spec.leave(state, seat, ctx, emit);
          settle(state, ctx, emit);
        }
        return { state, events };
      },

      turn: waiting,

      result: (state) => state.result,

      timer(state, ctx) {
        if (state.phase === 'between') return Math.max(0, state.pause.until - ctx.now);
        return spec.timer ? spec.timer(state, ctx) : undefined;
      },

      view(state, seat) {
        const me = Number.isInteger(seat) && seat >= 0 && seat < state.seats ? seat : null;
        const turn = waiting(state);
        const mine = me !== null && turn.includes(me);
        const idle = [{ type: 'continue' }].concat(spec.idle && mine && state.phase === 'between' ? spec.idle(state, me) : []);
        return {
          game: id,
          phase: state.phase,
          round: state.round,
          dealer: state.dealer,
          order: state.order,
          me,
          turn,
          options: state.options,
          players: each(state.seats, (other) => ({
            seat: other,
            cards: state.hands[other].length,
            left: state.left[other],
            out: state.out[other],
            ...spec.player(state, other, me),
          })),
          hand: me === null ? [] : state.hands[me].slice().sort(bySuit),
          legal: !mine ? [] : state.phase === 'between' ? idle : spec.legal(state, me),
          ...spec.view(state, me),
          ready: ready(state),
          last: state.last,
          over: Boolean(state.result),
          result: state.result,
        };
      },
    });
  }

  return { SUITS, own, isObject, each, sum, suitOf, rankOf, isJoker, without, bySuit, deck, after, from, present, finish, closeHand, heldCard, dealHands, define };
})();
