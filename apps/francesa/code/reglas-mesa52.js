var Mesa52 = (function () {
  const SUITS = ['p', 'h', 'd', 't'];
  const RANKS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
  const PAUSE_MS = 20000;

  const own = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
  const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
  const copy = (value) => JSON.parse(JSON.stringify(value));
  const each = (count, make) => Array.from({ length: count }, (_, index) => make(index));
  const sum = (list) => list.reduce((total, value) => total + value, 0);
  const suitOf = (card) => card[0];
  const rankOf = (card) => parseInt(card.slice(1), 10);
  const height = (card) => (rankOf(card) === 1 ? 14 : rankOf(card));
  const without = (list, cards) => list.filter((card) => !cards.includes(card));
  const bySuit = (a, b) => SUITS.indexOf(suitOf(a)) - SUITS.indexOf(suitOf(b)) || height(a) - height(b) || (a < b ? -1 : 1);

  function deck(copies = 1) {
    return each(copies, (index) => (index ? String.fromCharCode(97 + index) : '')).flatMap((mark) => SUITS.flatMap((suit) => RANKS.map((rank) => suit + rank + mark)));
  }

  function normalize(schema, input) {
    const given = isObject(input) ? input : {};
    return Object.fromEntries(Object.entries(schema).map(([key, { values, initial }]) => [key, own(given, key) && values.includes(given[key]) ? given[key] : initial]));
  }

  const everyone = (state) => each(state.seats, (seat) => seat);
  const present = (state) => everyone(state).filter((seat) => !state.left[seat]);

  function after(state, seat, step = 1) {
    const jump = step < 0 ? state.seats - 1 : 1;
    let next = (seat + jump) % state.seats;
    while (state.left[next] && next !== seat) next = (next + jump) % state.seats;
    return next;
  }

  function heldCards(state, seat, cards, min, max) {
    if (!Array.isArray(cards) || cards.length < min || cards.length > max || new Set(cards).size !== cards.length) throw illegal('bad_cards');
    if (cards.some((card) => typeof card !== 'string' || !state.hands[seat].includes(card))) throw illegal('not_your_card');
    return cards.slice();
  }

  function heldCard(state, seat, card) {
    if (typeof card !== 'string' || !state.hands[seat].includes(card)) throw illegal('not_your_card');
    return card;
  }

  function finish(state, emit, winners, scores, reason) {
    state.over = { winners: winners.slice().sort((a, b) => a - b), draw: false, scores, reason };
    state.over.draw = !state.teams && winners.length > 1;
    state.phase = 'over';
    emit('end', state.over);
  }

  function best(seats, scores, better) {
    const top = seats.reduce((held, seat) => (held === null || better(scores[seat], held) ? scores[seat] : held), null);
    return seats.filter((seat) => scores[seat] === top);
  }

  function closeHand(state, emit, summary) {
    state.summary = { round: state.round, ...summary };
    state.phase = 'between';
    emit('score', state.summary);
  }

  function deal(state, emit, cards, count) {
    state.hands = everyone(state).map((seat) => (state.left[seat] && !state.playsOn ? [] : cards.splice(-count(seat))));
    emit('deal', { dealer: state.dealer, counts: state.hands.map((hand) => hand.length) });
    state.hands.forEach((hand, seat) => emit('hand', { seat, cards: hand.slice(), to: [seat] }));
    return cards;
  }

  function define(id, spec) {
    const waiting = (state) => {
      if (state.over) return [];
      return state.phase === 'between' ? present(state).filter((seat) => !state.pause || !state.pause.ready.includes(seat)) : spec.waiting(state);
    };

    const collector = () => {
      const events = [];
      return { events, emit: (type, data) => events.push(copy({ type, ...data })) };
    };

    function nextHand(state, ctx, emit) {
      state.pause = null;
      state.round += 1;
      state.dealer = state.round === 1 ? state.dealer : (state.dealer + 1) % state.seats;
      while (state.left[state.dealer]) state.dealer = (state.dealer + 1) % state.seats;
      state.phase = 'play';
      emit('round', { round: state.round, dealer: state.dealer });
      spec.deal(state, ctx, emit);
    }

    function perform(state, seat, action, ctx, emit) {
      if (!own(spec.actions, action.type)) throw illegal('unknown_action');
      spec.actions[action.type](state, seat, action, ctx, emit);
    }

    function settle(state, ctx, emit) {
      while (!state.over && state.phase !== 'between') {
        const absent = waiting(state).find((seat) => state.left[seat]);
        if (absent === undefined) break;
        perform(state, absent, spec.auto(state, absent), ctx, emit);
      }
      if (state.over || state.phase !== 'between') return;
      if (!state.pause) state.pause = { until: ctx.now + PAUSE_MS, ready: [] };
      if (waiting(state).length) return;
      nextHand(state, ctx, emit);
      settle(state, ctx, emit);
    }

    defineGame(id, {
      options: (input) => normalize(spec.options, input),

      setup(ctx) {
        const { events, emit } = collector();
        const state = { game: id, seats: ctx.seats, options: ctx.options, teams: Boolean(spec.teams), playsOn: Boolean(spec.playsOn), phase: 'play', round: 0, dealer: ctx.random.int(ctx.seats), left: each(ctx.seats, () => false), hands: [], history: [], last: null, summary: null, over: null, pause: null };
        spec.start(state, ctx);
        nextHand(state, ctx, emit);
        return { state, events };
      },

      act(state, action, ctx) {
        if (!isObject(action) || typeof action.type !== 'string') throw illegal('bad_action');
        if (state.over) throw illegal('game_over');
        if (!waiting(state).includes(ctx.seat)) throw illegal('not_your_turn');
        const { events, emit } = collector();
        if ((state.phase === 'between') !== (action.type === 'continue')) throw illegal('wrong_phase');
        if (action.type === 'continue') state.pause.ready.push(ctx.seat);
        else perform(state, ctx.seat, action, ctx, emit);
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
        if (state.over || !Number.isInteger(seat) || seat < 0 || seat >= state.seats || state.left[seat]) return { state, events };
        state.left[seat] = true;
        emit('leave', { seat });
        const rest = present(state);
        if (state.teams || rest.length < 2) finish(state, emit, state.teams ? everyone(state).filter((other) => other % 2 !== seat % 2) : rest, spec.scores(state), 'abandon');
        else if (state.phase !== 'between' && spec.leave) spec.leave(state, seat, ctx, emit);
        settle(state, ctx, emit);
        return { state, events };
      },

      turn: waiting,
      result: (state) => state.over,
      timer(state, ctx) {
        const until = state.phase === 'between' ? state.pause.until : state.until;
        return until ? Math.max(0, until - ctx.now) : undefined;
      },

      view(state, seat) {
        const me = Number.isInteger(seat) && seat >= 0 && seat < state.seats ? seat : null;
        const turn = waiting(state);
        const mine = me !== null && turn.includes(me);
        return {
          game: id,
          me,
          turn,
          phase: state.phase,
          round: state.round,
          dealer: state.dealer,
          options: state.options,
          players: everyone(state).map((other) => ({ seat: other, cards: state.hands[other].length, left: state.left[other], ...spec.player(state, other) })),
          hand: me === null ? [] : state.hands[me].slice().sort(bySuit),
          legal: !mine ? null : state.phase === 'between' ? [{ type: 'continue' }] : spec.legal(state, me),
          last: state.last,
          history: state.history,
          ready: state.phase === 'between' ? state.pause.ready : [],
          summary: state.summary,
          over: state.over,
          ...spec.view(state, me),
        };
      },
    });
  }

  return { SUITS, RANKS, each, sum, suitOf, rankOf, height, without, bySuit, deck, everyone, present, after, heldCard, heldCards, finish, best, closeHand, deal, define };
})();
