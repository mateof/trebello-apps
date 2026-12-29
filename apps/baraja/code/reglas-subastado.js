(function () {
  const B = Baraja;
  const TOP = 230;
  const LAST_TRICK = 10;
  const PLAYERS = 3;
  const REDEALS = 2;
  const MOST_HANDS = 40;

  const scores = (state) => B.bySeat(state, state.score);
  const speakers = (state) => B.from(state.order, state.first).filter((seat) => !state.passed[seat]);
  const playable = (state, seat) => B.playable(state.hands[seat], state.trick, state.trump.suit, true);

  function nextBid(state) {
    const min = state.contract ? state.contract.bid + state.options.step : state.options.minimum;
    return min > TOP ? null : { min, max: TOP, step: state.options.step };
  }

  function mustBid(state) {
    const forced = state.options.allPass === 'last' || state.redeals >= REDEALS;
    return forced && !state.contract && speakers(state).length === 1;
  }

  function closeAuction(state, emit) {
    state.redeals = 0;
    state.phase = 'trump';
    state.turn = state.contract.seat;
    emit('contract', state.contract);
    emit('phase', { phase: 'trump' });
  }

  function meldsOf(state, seat) {
    if (state.turn !== seat || state.meldSide !== B.sideOf(state, seat)) return [];
    if (!state.teams && seat !== state.contract.seat) return [];
    return B.pairMelds(state, seat);
  }

  function breakdown(state, side) {
    const melds = B.sum(state.melds.filter((meld) => B.sideOf(state, meld.seat) === side).map((meld) => meld.value));
    const last = B.sideOf(state, state.lastTen) === side ? LAST_TRICK : 0;
    return { cards: state.points[side] - melds - last, melds, last, points: state.points[side] };
  }

  function endMatch(state, emit, sides, reason) {
    B.finish(state, emit, B.leaders(sides, state.score), scores(state), reason);
  }

  function finishHand(state, emit) {
    const { side, seat, bid } = state.contract;
    const made = state.points[side] >= bid;
    const earned = (other) => {
      if (other === side) return made ? state.points[side] : -bid;
      if (state.teams) return state.points[other];
      return made ? 0 : bid;
    };
    const rows = B.sidesIn(state).map((other) => ({ side: other, ...breakdown(state, other), added: earned(other) }));
    for (const row of rows) state.score[row.side] += row.added;
    B.closeHand(state, emit, { contract: { seat, side, bid, made, points: state.points[side] }, trump: state.trump.suit, rows, melds: state.melds, lastTrick: state.lastTen, totals: state.score });
    const present = B.present(state);
    const sides = B.sidesIn(state, present);
    const best = B.leaders(sides, state.score);
    if (present.length < PLAYERS) endMatch(state, emit, sides, 'abandoned');
    else if (best.length === 1 && state.score[best[0]] >= state.options.target) endMatch(state, emit, sides, 'finished');
    else if (state.round >= MOST_HANDS) endMatch(state, emit, sides, 'hand_limit');
  }

  B.define('subastado', {
    options: {
      pairs: { values: [true, false], initial: true },
      target: { values: [300, 500, 1000], initial: 500 },
      minimum: { values: [50, 60, 70, 80], initial: 60 },
      step: { values: [5, 10], initial: 10 },
      allPass: { values: ['redeal', 'last'], initial: 'redeal' },
      lead: { values: ['mano', 'bidder'], initial: 'mano' },
    },
    adjust: (options, seats) => ({ ...options, pairs: seats === 4 && options.pairs }),
    teams: (options) => options.pairs,
    scores,

    start(state) {
      state.score = B.perSide(state);
      state.redeals = 0;
    },

    deal(state, ctx, emit) {
      const resting = !state.teams && state.order.length === 4 ? state.dealer : null;
      state.resting = resting;
      state.order = state.order.filter((seat) => seat !== resting);
      state.removed = state.teams ? [] : B.SUITS.map((suit) => suit + 2);
      state.points = B.perSide(state);
      state.melds = [];
      state.meldSide = null;
      state.lastTen = null;
      state.trump = null;
      state.contract = null;
      state.history = [];
      state.passed = B.each(state.seats, () => false);
      B.resetTricks(state);
      B.dealHands(state, emit, state.teams ? 10 : 12, ctx.random.shuffle(B.without(B.deck(), state.removed)));
      state.first = B.after(state.order, state.dealer);
      state.turn = state.first;
      state.phase = 'auction';
      emit('phase', { phase: 'auction' });
    },

    waiting: (state) => [state.turn],

    actions: {
      bid(state, seat, action, ctx, emit) {
        if (state.phase !== 'auction') throw illegal('not_now');
        const { min, max, step } = nextBid(state);
        if (!Number.isInteger(action.amount) || action.amount < min || action.amount > max || (action.amount - min) % step) throw illegal('bad_amount');
        state.contract = { seat, side: B.sideOf(state, seat), bid: action.amount };
        state.history.push({ seat, amount: action.amount });
        emit('bet', { seat, amount: action.amount });
        if (speakers(state).length === 1 || !nextBid(state)) closeAuction(state, emit);
        else state.turn = B.after(speakers(state).sort((a, b) => a - b), seat);
      },
      pass(state, seat, action, ctx, emit, redeal) {
        if (state.phase !== 'auction') throw illegal('not_now');
        if (mustBid(state)) throw illegal('must_bid');
        state.passed[seat] = true;
        state.history.push({ seat, amount: null });
        emit('pass', { seat });
        const left = speakers(state);
        if (!left.length) {
          const present = B.present(state);
          if (present.length < PLAYERS) return endMatch(state, emit, B.sidesIn(state, present), 'abandoned');
          state.redeals += 1;
          emit('redeal', { redeals: state.redeals });
          redeal(state, ctx, emit);
        } else if (left.length === 1 && state.contract) closeAuction(state, emit);
        else state.turn = B.after(left.sort((a, b) => a - b), seat);
        return undefined;
      },
      trump(state, seat, action, ctx, emit) {
        if (state.phase !== 'trump') throw illegal('not_now');
        if (!B.SUITS.includes(action.suit)) throw illegal('bad_suit');
        state.trump = { card: null, suit: action.suit, seat };
        state.phase = 'play';
        state.turn = state.options.lead === 'bidder' ? seat : state.first;
        emit('trump', state.trump);
        emit('phase', { phase: 'play' });
      },
      play(state, seat, action, ctx, emit) {
        if (state.phase !== 'play') throw illegal('not_now');
        const card = B.heldCard(state, seat, action);
        if (!playable(state, seat).includes(card)) throw illegal('must_follow');
        const trick = B.layTrick(state, seat, card, emit);
        if (!trick) return;
        const side = B.sideOf(state, trick.winner);
        state.points[side] += trick.points;
        state.meldSide = side;
        if (state.hands[seat].length) return;
        state.lastTen = trick.winner;
        state.points[side] += LAST_TRICK;
        emit('declare', { seat: trick.winner, meld: 'last', value: LAST_TRICK });
        finishHand(state, emit);
      },
      meld(state, seat, action, ctx, emit) {
        if (state.phase !== 'play') throw illegal('not_now');
        const found = meldsOf(state, seat).find((meld) => meld.meld === action.meld);
        if (!found) throw illegal('cannot_meld');
        state.melds.push({ seat, ...found });
        state.meldSide = null;
        state.points[B.sideOf(state, seat)] += found.value;
        emit('declare', { seat, ...found });
      },
    },

    legal(state, seat) {
      if (state.phase === 'auction') return (mustBid(state) ? [] : [{ type: 'pass' }]).concat({ type: 'bid', amount: nextBid(state) });
      if (state.phase === 'trump') return B.SUITS.map((suit) => ({ type: 'trump', suit }));
      return playable(state, seat).map((card) => ({ type: 'play', card })).concat(meldsOf(state, seat).map((meld) => ({ type: 'meld', ...meld })));
    },

    auto(state, seat) {
      if (state.phase === 'auction') return mustBid(state) ? { type: 'bid', amount: nextBid(state).min } : { type: 'pass' };
      if (state.phase === 'trump') {
        const strength = (suit) => B.sum(state.hands[seat].filter((card) => B.suitOf(card) === suit).map((card) => 10 + B.points(card)));
        return { type: 'trump', suit: B.SUITS.slice().sort((a, b) => strength(b) - strength(a))[0] };
      }
      return { type: 'play', card: B.cheapest(playable(state, seat), state.trump.suit) };
    },

    leaveBetween(state, seat, ctx, emit) {
      const present = B.present(state);
      if (present.length < PLAYERS) endMatch(state, emit, B.sidesIn(state, present), 'abandoned');
    },

    player: (state, seat) => ({
      points: state.points[B.sideOf(state, seat)], tricks: state.tricks[seat], score: state.score[B.sideOf(state, seat)], passed: state.passed[seat], resting: state.resting === seat,
      bidder: Boolean(state.contract) && (state.teams ? state.contract.side === B.sideOf(state, seat) : state.contract.seat === seat),
    }),

    view: (state) => ({
      ...B.trickView(state), first: state.first, resting: state.resting, removed: state.removed,
      contract: state.contract && { ...state.contract, needs: Math.max(0, state.contract.bid - state.points[state.contract.side]) },
      auction: { history: state.history, passed: state.passed, next: state.phase === 'auction' ? nextBid(state) : null, forced: state.phase === 'auction' && mustBid(state), redeals: state.redeals },
      points: state.points, melds: state.melds, score: state.score, target: state.options.target,
    }),
  });
})();
