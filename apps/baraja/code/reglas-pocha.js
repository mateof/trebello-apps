(function () {
  const B = Baraja;

  const scores = (state) => state.totals.slice();
  const cardsNow = (state) => state.sequence[state.round - 1];
  const playable = (state, seat) => B.playable(state.hands[seat], state.trick, state.trump.suit, state.options.strict);

  function sequenceFor(options, seats) {
    const top = Math.min(options.top === 'max' ? 40 : options.top, Math.floor(40 / seats));
    const up = B.each(top, (index) => index + 1);
    return options.down ? up.concat(up.slice(0, -1).reverse()) : up;
  }

  const pending = (state) => B.from(state.order, B.after(state.order, state.dealer)).filter((seat) => state.bids[seat] === null);

  function forbidden(state) {
    if (!state.options.hook || pending(state).length !== 1) return null;
    const rest = cardsNow(state) - B.sum(state.bids.filter((bid) => bid !== null));
    return rest >= 0 ? rest : null;
  }

  const bids = (state) => B.each(cardsNow(state) + 1, (tricks) => tricks).filter((tricks) => tricks !== forbidden(state));

  function finishHand(state, emit) {
    const rows = state.order.map((seat) => {
      const miss = Math.abs(state.bids[seat] - state.tricks[seat]);
      return { seat, bid: state.bids[seat], tricks: state.tricks[seat], added: miss ? -5 * miss : 10 + 5 * state.tricks[seat] };
    });
    for (const { seat, added } of rows) state.totals[seat] += added;
    state.history.push(B.each(state.seats, (seat) => {
      const row = rows.find((other) => other.seat === seat);
      return row ? { bid: row.bid, tricks: row.tricks, added: row.added } : null;
    }));
    B.closeHand(state, emit, { cards: cardsNow(state), rows, totals: state.totals });
    if (state.round >= state.sequence.length) B.finish(state, emit, B.leaders(B.present(state), state.totals), scores(state), 'finished');
  }

  B.define('pocha', {
    options: {
      top: { values: [5, 8, 'max'], initial: 5 },
      down: { values: [true, false], initial: true },
      hook: { values: [true, false], initial: true },
      strict: { values: [true, false], initial: true },
    },
    scores,

    start(state) {
      state.totals = B.perSide(state);
      state.sequence = sequenceFor(state.options, state.seats);
      state.history = [];
    },

    deal(state, ctx, emit) {
      const rest = B.dealHands(state, emit, cardsNow(state), ctx.random.shuffle(B.deck()));
      const owner = rest.length ? null : state.dealer;
      const card = rest.length ? rest.pop() : state.hands[state.dealer][0];
      B.resetTricks(state);
      state.stock = rest;
      state.trump = { card, suit: B.suitOf(card), seat: owner };
      state.bids = B.each(state.seats, () => null);
      state.phase = 'bids';
      state.turn = B.after(state.order, state.dealer);
      emit('trump', state.trump);
      emit('phase', { phase: 'bids' });
    },

    waiting: (state) => (state.phase === 'bids' ? pending(state).slice(0, 1) : [state.turn]),

    actions: {
      bid(state, seat, action, ctx, emit) {
        if (state.phase !== 'bids') throw illegal('not_now');
        if (!Number.isInteger(action.tricks) || action.tricks < 0 || action.tricks > cardsNow(state)) throw illegal('bad_bid');
        if (action.tricks === forbidden(state)) throw illegal('forbidden_bid');
        state.bids[seat] = action.tricks;
        emit('bet', { seat, tricks: action.tricks });
        if (pending(state).length) return;
        state.phase = 'play';
        emit('phase', { phase: 'play' });
      },
      play(state, seat, action, ctx, emit) {
        if (state.phase !== 'play') throw illegal('bid_first');
        const card = B.heldCard(state, seat, action);
        if (!playable(state, seat).includes(card)) throw illegal('must_follow');
        const trick = B.layTrick(state, seat, card, emit);
        if (trick && !state.hands[seat].length) finishHand(state, emit);
      },
    },

    legal: (state, seat) => (state.phase === 'bids' ? bids(state).map((tricks) => ({ type: 'bid', tricks })) : playable(state, seat).map((card) => ({ type: 'play', card }))),

    auto(state, seat) {
      if (state.phase === 'bids') {
        const strong = state.hands[seat].filter((card) => B.rankOf(card) === 1 || (B.suitOf(card) === state.trump.suit && B.power(card) >= 5)).length;
        return { type: 'bid', tricks: bids(state).sort((a, b) => Math.abs(a - strong) - Math.abs(b - strong) || a - b)[0] };
      }
      return { type: 'play', card: B.cheapest(playable(state, seat), state.trump.suit) };
    },

    player: (state, seat) => ({ bid: state.bids[seat], tricks: state.tricks[seat], total: state.totals[seat] }),

    view: (state) => ({
      ...B.trickView(state), stock: state.stock.length, cardsEach: cardsNow(state), sequence: state.sequence, bids: state.bids, forbidden: state.phase === 'bids' ? forbidden(state) : null,
      totals: state.totals, history: state.history,
    }),
  });
})();
