(function () {
  const B = Baraja;
  const SEVEN_HALF = 7.5;
  const BANK_STOPS = 5;

  const value = (card) => (B.rankOf(card) > 7 ? 0.5 : B.rankOf(card));
  const total = (cards) => B.sum(cards.map(value));
  const scores = (state) => state.chips.slice();
  const players = (state) => B.from(state.order, state.dealer).slice(1);

  function pay(state, from, to, amount) {
    const paid = Math.min(amount, state.chips[from]);
    state.chips[from] -= paid;
    state.chips[to] += paid;
    return paid;
  }

  function show(state, seat, emit) {
    if (state.shown[seat]) return;
    state.shown[seat] = true;
    emit('reveal', { seat, cards: state.hands[seat], total: total(state.hands[seat]) });
  }

  function giveCard(state, seat, emit) {
    const card = state.stock.pop();
    state.hands[seat].push(card);
    emit('draw', { seat, from: 'stock', count: 1, card });
    const reached = total(state.hands[seat]);
    if (reached < SEVEN_HALF) return;
    state.status[seat] = reached > SEVEN_HALF ? 'bust' : 'seven';
    show(state, seat, emit);
    emit(state.status[seat], { seat, total: reached });
  }

  function settle(state, emit) {
    const bank = state.dealer;
    const bankTotal = total(state.hands[bank]);
    const bankBust = state.status[bank] === 'bust';
    const live = players(state).filter((seat) => state.status[seat] !== 'bust');
    for (const seat of live) show(state, seat, emit);
    const wins = (seat) => bankBust || total(state.hands[seat]) > bankTotal;
    for (const seat of live.filter((other) => !wins(other))) state.gains[seat] = -pay(state, seat, bank, state.bets[seat]);
    for (const seat of live.filter(wins)) state.gains[seat] = pay(state, bank, seat, state.bets[seat] * (state.status[seat] === 'seven' ? 2 : 1));
    if (state.options.bank === 'seven') state.heir = live.find((seat) => wins(seat) && state.status[seat] === 'seven');
    if (state.heir === undefined) state.heir = null;
    finishHand(state, emit);
  }

  function finishHand(state, emit) {
    const bank = state.dealer;
    state.gains[bank] = -B.sum(state.gains.filter((_, seat) => seat !== bank));
    const rows = B.from(state.order, bank).map((seat) => ({
      seat, bank: seat === bank, bet: state.bets[seat], status: state.status[seat], gain: state.gains[seat],
      cards: seenCards(state, seat), total: state.shown[seat] ? total(state.hands[seat]) : null,
    }));
    B.closeHand(state, emit, { bank, rows, chips: state.chips });
    for (const seat of B.present(state).filter((other) => state.chips[other] === 0)) {
      state.out[seat] = true;
      emit('out', { seat });
    }
    const rest = B.present(state);
    if (rest.length === 1 || state.round >= state.options.laps * state.seats) B.finish(state, emit, B.leaders(rest, state.chips), scores(state), 'finished');
  }

  const seenCards = (state, seat) => state.hands[seat].map((card, index) => (index || state.shown[seat] ? card : null));

  function advance(state, emit) {
    if (state.phase === 'players' && !players(state).some((seat) => state.status[seat] === 'playing')) {
      if (players(state).every((seat) => state.status[seat] === 'bust')) return finishHand(state, emit);
      state.phase = 'bank';
      state.status[state.dealer] = 'playing';
      emit('phase', { phase: 'bank' });
      show(state, state.dealer, emit);
    }
    if (state.phase === 'bank' && state.status[state.dealer] !== 'playing') settle(state, emit);
    return undefined;
  }

  const topBet = (state, seat) => Math.min(state.options.maxBet, state.chips[seat]);

  B.define('sieteymedia', {
    options: {
      chips: { values: [50, 100, 200], initial: 100 },
      maxBet: { values: [5, 10, 20], initial: 10 },
      laps: { values: [1, 2, 3], initial: 2 },
      bank: { values: ['rotate', 'seven'], initial: 'rotate' },
    },
    scores,

    start(state) {
      state.chips = B.perSide(state, state.options.chips);
      state.heir = null;
      state.bank = null;
    },

    dealer(state) {
      if (state.options.bank === 'rotate' || state.bank === null) return state.dealer;
      return [state.heir, state.bank].find((seat) => state.order.includes(seat)) ?? state.dealer;
    },

    deal(state, ctx, emit) {
      state.bank = state.dealer;
      state.heir = null;
      state.bets = B.perSide(state);
      state.gains = B.perSide(state);
      state.shown = B.each(state.seats, () => false);
      state.status = B.each(state.seats, (seat) => (seat === state.dealer ? 'bank' : state.order.includes(seat) ? 'betting' : null));
      state.stock = B.dealHands(state, emit, 1, ctx.random.shuffle(B.deck()));
      state.phase = 'bets';
      emit('phase', { phase: 'bets' });
    },

    waiting(state) {
      if (state.phase === 'bets') return players(state).filter((seat) => state.status[seat] === 'betting');
      if (state.phase === 'bank') return [state.dealer];
      return players(state).filter((seat) => state.status[seat] === 'playing').slice(0, 1);
    },

    actions: {
      bet(state, seat, action, ctx, emit) {
        if (state.phase !== 'bets') throw illegal('not_now');
        if (!Number.isInteger(action.amount) || action.amount < 1 || action.amount > topBet(state, seat)) throw illegal('bad_amount');
        state.bets[seat] = action.amount;
        state.status[seat] = 'playing';
        emit('bet', { seat, amount: action.amount });
        if (players(state).some((other) => state.status[other] === 'betting')) return;
        state.phase = 'players';
        emit('phase', { phase: 'players' });
      },
      hit(state, seat, action, ctx, emit) {
        if (state.phase === 'bets') throw illegal('bet_first');
        giveCard(state, seat, emit);
        if (state.phase === 'players' && state.status[seat] === 'bust') state.gains[seat] = -pay(state, seat, state.dealer, state.bets[seat]);
        advance(state, emit);
      },
      stand(state, seat, action, ctx, emit) {
        if (state.phase === 'bets') throw illegal('bet_first');
        state.status[seat] = 'stood';
        emit('stand', { seat });
        advance(state, emit);
      },
    },

    legal: (state, seat) => (state.phase === 'bets' ? [{ type: 'bet', amount: { min: 1, max: topBet(state, seat) } }] : [{ type: 'hit' }, { type: 'stand' }]),

    auto(state, seat) {
      if (state.phase === 'bets') return { type: 'bet', amount: 1 };
      return { type: state.phase === 'bank' && total(state.hands[seat]) < BANK_STOPS ? 'hit' : 'stand' };
    },

    player: (state, seat) => ({
      chips: state.chips[seat], bet: state.bets[seat], status: state.status[seat], gain: state.gains[seat], bank: seat === state.dealer,
      shown: seenCards(state, seat), total: state.shown[seat] ? total(state.hands[seat]) : null,
    }),

    view: (state, me) => ({
      bank: state.dealer, stock: state.stock.length, chips: state.chips, hands: state.options.laps * state.seats,
      mine: me === null || !state.hands[me].length ? null : { hidden: state.hands[me][0], total: total(state.hands[me]) },
    }),
  });
})();
