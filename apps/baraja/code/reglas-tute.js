(function () {
  const B = Baraja;
  const GOAL = 101;
  const FOURS = { kings: 12, knights: 11 };

  const scores = (state) => B.bySeat(state, state.options.wins === 1 ? totals(state) : state.wins);
  const totals = (state) => state.carried.map((value, side) => value + state.points[side]);

  function endHand(state, emit, winner, reason) {
    if (winner !== null) {
      state.wins[winner] += 1;
      state.fresh = true;
    }
    B.closeHand(state, emit, { points: state.points, totals: totals(state), melds: state.melds, lastTrick: state.lastTen, winner, reason, wins: state.wins });
    if (winner === null) return;
    if (reason === 'tute_match') B.finish(state, emit, [winner], scores(state), 'tute');
    else if (state.wins[winner] >= state.options.wins) B.finish(state, emit, [winner], scores(state), 'finished');
  }

  function gain(state, emit, side, amount) {
    state.points[side] += amount;
    if (state.options.mode !== 'points' || totals(state)[side] < GOAL) return false;
    endHand(state, emit, side, 'goal');
    return true;
  }

  function meldsOf(state, seat) {
    if (state.turn !== seat || state.meldSide !== B.sideOf(state, seat)) return [];
    const holds = (card) => state.hands[seat].includes(card);
    const pairs = B.SUITS.filter((suit) => holds(suit + 12) && holds(suit + 11) && !state.melds.some((meld) => meld.meld === suit))
      .map((suit) => ({ meld: suit, value: suit === state.trump.suit ? 40 : 20 }));
    const fours = state.options.tute === 'off' ? [] : Object.keys(FOURS).filter((name) => B.SUITS.every((suit) => holds(suit + FOURS[name]))).map((meld) => ({ meld, value: 0 }));
    return fours.concat(pairs);
  }

  const playable = (state, seat) => (state.stock.length ? state.hands[seat].slice() : B.playable(state.hands[seat], state.trick, state.trump.suit, true));

  B.define('tute', {
    options: {
      mode: { values: ['points', 'hands'], initial: 'points' },
      wins: { values: [1, 2, 3], initial: 1 },
      tute: { values: ['match', 'game', 'off'], initial: 'match' },
      swap: { values: ['none', 'seven', 'seven_two'], initial: 'seven_two' },
    },
    teams: (options, seats) => seats === 4,
    scores,

    start(state) {
      state.wins = B.perSide(state);
      state.carried = B.perSide(state);
      state.points = B.perSide(state);
      state.fresh = false;
    },

    deal(state, ctx, emit) {
      state.carried = state.fresh || state.options.mode === 'hands' ? B.perSide(state) : totals(state);
      state.fresh = false;
      state.points = B.perSide(state);
      state.melds = [];
      state.meldSide = null;
      state.lastTen = null;
      B.resetTricks(state);
      const pairs = state.order.length === 4;
      const cards = B.dealHands(state, emit, pairs ? 10 : 8, ctx.random.shuffle(B.deck()));
      const card = pairs ? state.hands[state.dealer][0] : cards.pop();
      state.stock = pairs ? [] : [card].concat(cards);
      state.trump = { card, suit: B.suitOf(card), seat: pairs ? state.dealer : null };
      state.turn = B.after(state.order, state.dealer);
      emit('trump', state.trump);
    },

    waiting: (state) => [state.turn],

    actions: {
      play(state, seat, action, ctx, emit) {
        const card = B.heldCard(state, seat, action);
        if (!playable(state, seat).includes(card)) throw illegal('must_follow');
        const trick = B.layTrick(state, seat, card, emit);
        if (!trick) return;
        const side = B.sideOf(state, trick.winner);
        const finished = state.order.every((other) => !state.hands[other].length);
        state.meldSide = side;
        if (finished) {
          state.lastTen = trick.winner;
          emit('declare', { seat: trick.winner, meld: 'last', value: 10 });
        }
        if (gain(state, emit, side, trick.points + (finished ? 10 : 0))) return;
        if (state.stock.length) B.drawAround(state, trick.winner, emit);
        if (!finished) return;
        if (state.options.mode === 'points') return endHand(state, emit, null, 'more');
        const best = B.leaders(B.sidesIn(state), state.points);
        endHand(state, emit, best.length > 1 ? side : best[0], 'hand');
      },
      swap(state, seat, action, ctx, emit) {
        B.doSwap(state, seat, state.options.swap, emit);
      },
      meld(state, seat, action, ctx, emit) {
        const found = meldsOf(state, seat).find((meld) => meld.meld === action.meld);
        if (!found) throw illegal('cannot_meld');
        state.melds.push({ seat, ...found });
        state.meldSide = null;
        emit('declare', { seat, ...found });
        const side = B.sideOf(state, seat);
        if (B.own(FOURS, found.meld)) endHand(state, emit, side, state.options.tute === 'match' ? 'tute_match' : 'tute_game');
        else gain(state, emit, side, found.value);
      },
    },

    legal(state, seat) {
      const gives = B.swapCard(state, seat, state.options.swap);
      return playable(state, seat).map((card) => ({ type: 'play', card }))
        .concat(meldsOf(state, seat).map((meld) => ({ type: 'meld', ...meld })))
        .concat(gives ? [{ type: 'swap', card: gives, takes: state.trump.card }] : []);
    },

    auto: (state, seat) => ({ type: 'play', card: B.cheapest(playable(state, seat), state.trump.suit) }),

    player: (state, seat) => ({ points: totals(state)[B.sideOf(state, seat)], tricks: state.tricks[seat], wins: state.wins[B.sideOf(state, seat)] }),

    view: (state) => ({
      ...B.trickView(state), stock: state.stock.length, strict: !state.stock.length, goal: state.options.mode === 'points' ? GOAL : null,
      points: state.points, totals: totals(state), melds: state.melds, wins: state.wins,
    }),
  });
})();
