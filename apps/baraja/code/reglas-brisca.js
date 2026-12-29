(function () {
  const B = Baraja;

  function finishHand(state, emit) {
    const sides = B.sidesIn(state, B.present(state));
    const best = B.leaders(sides, state.points);
    const tie = best.length > 1;
    if (!tie) state.wins[best[0]] += 1;
    B.closeHand(state, emit, { points: state.points, winner: tie ? null : best[0], tie, wins: state.wins });
    const single = state.options.wins === 1;
    if (single || (!tie && state.wins[best[0]] >= state.options.wins)) B.finish(state, emit, best, scores(state), 'finished');
  }

  function scores(state) {
    return B.bySeat(state, state.options.wins === 1 ? state.points : state.wins);
  }

  B.define('brisca', {
    options: {
      wins: { values: [1, 2, 3], initial: 1 },
      swap: { values: ['none', 'seven', 'seven_two'], initial: 'seven_two' },
    },
    teams: (options, seats) => seats === 4,
    scores,

    start(state) {
      state.wins = B.perSide(state);
      state.points = B.perSide(state);
    },

    deal(state, ctx, emit) {
      state.removed = state.order.length === 3 ? ['o2'] : [];
      state.points = B.perSide(state);
      B.resetTricks(state);
      const cards = B.dealHands(state, emit, 3, ctx.random.shuffle(B.without(B.deck(), state.removed)));
      const card = cards.pop();
      state.stock = [card].concat(cards);
      state.trump = { card, suit: B.suitOf(card), seat: null };
      state.turn = B.after(state.order, state.dealer);
      emit('trump', { card, suit: state.trump.suit, seat: null });
    },

    waiting: (state) => [state.turn],

    actions: {
      play(state, seat, action, ctx, emit) {
        const trick = B.layTrick(state, seat, B.heldCard(state, seat, action), emit);
        if (!trick) return;
        state.points[B.sideOf(state, trick.winner)] += trick.points;
        if (state.stock.length) B.drawAround(state, trick.winner, emit);
        if (state.order.every((other) => !state.hands[other].length)) finishHand(state, emit);
      },
      swap(state, seat, action, ctx, emit) {
        B.doSwap(state, seat, state.options.swap, emit);
      },
    },

    legal(state, seat) {
      const gives = B.swapCard(state, seat, state.options.swap);
      const plays = state.hands[seat].map((card) => ({ type: 'play', card }));
      return gives ? plays.concat({ type: 'swap', card: gives, takes: state.trump.card }) : plays;
    },

    auto: (state, seat) => ({ type: 'play', card: B.cheapest(state.hands[seat], state.trump.suit) }),

    player: (state, seat) => ({ points: state.points[B.sideOf(state, seat)], tricks: state.tricks[seat], wins: state.wins[B.sideOf(state, seat)] }),

    view: (state) => ({ ...B.trickView(state), stock: state.stock.length, removed: state.removed, points: state.points, wins: state.wins }),
  });
})();
