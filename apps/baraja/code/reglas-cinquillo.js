(function () {
  const B = Baraja;
  const ORDER = B.RANKS[40];

  const place = (card) => ORDER.indexOf(B.rankOf(card));

  function fits(state, card) {
    if (!state.opened) return card === 'o5';
    const row = state.rows[B.suitOf(card)];
    if (!row) return B.rankOf(card) === 5;
    return place(card) === ORDER.indexOf(row.low) - 1 || place(card) === ORDER.indexOf(row.high) + 1;
  }

  const playable = (state, seat) => state.hands[seat].filter((card) => fits(state, card));
  const penalty = (state, cards) => (state.options.scoring === 'cards' ? cards.length : B.sum(cards.map((card) => Math.min(B.rankOf(card), 10))));
  const scores = (state) => state.totals.slice();

  function finishHand(state, emit, winner) {
    const rows = state.order.map((seat) => ({ seat, cards: state.hands[seat].slice().sort(B.bySuit), added: penalty(state, state.hands[seat]) }));
    for (const { seat, cards, added } of rows) {
      state.totals[seat] += added;
      if (cards.length) emit('reveal', { seat, cards });
    }
    state.revealed = true;
    state.won[winner] += 1;
    B.closeHand(state, emit, { winner, rows, totals: state.totals });
    if (state.round >= state.options.hands) B.finish(state, emit, B.leaders(B.present(state), state.totals, (a, b) => a < b), scores(state), 'finished');
  }

  B.define('cinquillo', {
    options: {
      hands: { values: [1, 3, 5], initial: 3 },
      scoring: { values: ['cards', 'points'], initial: 'cards' },
    },
    scores,

    start(state) {
      state.totals = B.perSide(state);
      state.won = B.perSide(state);
    },

    deal(state, ctx, emit) {
      const count = state.order.length;
      state.revealed = false;
      state.rows = { o: null, c: null, e: null, b: null };
      state.opened = false;
      state.lastPlay = null;
      B.dealHands(state, emit, (index) => Math.floor(40 / count) + (index < 40 % count ? 1 : 0), ctx.random.shuffle(B.deck()));
      state.turn = state.order.find((seat) => state.hands[seat].includes('o5'));
      emit('start', { seat: state.turn });
    },

    waiting: (state) => [state.turn],

    actions: {
      play(state, seat, action, ctx, emit) {
        const card = B.heldCard(state, seat, action);
        if (!fits(state, card)) throw illegal(state.opened ? 'does_not_fit' : 'must_open');
        const row = state.rows[B.suitOf(card)];
        const rank = B.rankOf(card);
        state.rows[B.suitOf(card)] = row ? { low: Math.min(row.low, rank), high: Math.max(row.high, rank) } : { low: rank, high: rank };
        state.opened = true;
        state.hands[seat] = B.without(state.hands[seat], [card]);
        state.lastPlay = { seat, card };
        emit('play', { seat, card });
        if (!state.hands[seat].length) finishHand(state, emit, seat);
        else state.turn = B.after(state.order, seat);
      },
      pass(state, seat, action, ctx, emit) {
        if (playable(state, seat).length) throw illegal('must_play');
        state.lastPlay = { seat, card: null };
        emit('pass', { seat });
        state.turn = B.after(state.order, seat);
      },
    },

    legal(state, seat) {
      const cards = playable(state, seat);
      return cards.length ? cards.map((card) => ({ type: 'play', card })) : [{ type: 'pass' }];
    },

    auto(state, seat) {
      const cards = playable(state, seat);
      if (!cards.length) return { type: 'pass' };
      const ahead = (card) => {
        const step = place(card) < 4 ? -1 : 1;
        const edge = [0, ORDER.length - 1].includes(place(card));
        const follows = B.rankOf(card) === 5 ? ['4', '6'].some((rank) => state.hands[seat].includes(B.suitOf(card) + rank)) : state.hands[seat].includes(B.suitOf(card) + ORDER[place(card) + step]);
        return (follows ? 20 : 0) + (edge ? 10 : 0) + Math.abs(place(card) - 4);
      };
      return { type: 'play', card: cards.sort((a, b) => ahead(b) - ahead(a))[0] };
    },

    player: (state, seat) => ({ total: state.totals[seat], won: state.won[seat] }),

    view: (state) => ({ rows: state.rows, opened: state.opened, lastPlay: state.lastPlay, totals: state.totals, hands: state.options.hands }),
  });
})();
