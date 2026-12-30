(function () {
  const B = Baraja;
  const GOAL = 15;
  const LISTED = 30;
  const PRIMIERA = { 7: 21, 6: 18, 1: 16, 5: 15, 4: 14, 3: 13, 2: 12, 10: 10, 11: 10, 12: 10 };

  const value = (card) => {
    const rank = B.rankOf(card);
    return rank > 7 ? rank - 2 : rank;
  };

  function captures(table, card, limit) {
    const sorted = table.slice().sort((a, b) => value(b) - value(a));
    const rest = sorted.map((_, index) => B.sum(sorted.slice(index).map(value)));
    const found = [];
    const search = (index, need, taken) => {
      if (found.length >= limit) return;
      if (need === 0) {
        found.push(taken);
        return;
      }
      if (index >= sorted.length || rest[index] < need) return;
      const own = value(sorted[index]);
      if (own <= need) search(index + 1, need - own, taken.concat(sorted[index]));
      search(index + 1, need, taken);
    };
    search(0, GOAL - value(card), []);
    return found;
  }

  function handSweeps(table) {
    const total = B.sum(table.map(value));
    if (total === GOAL) return [table.slice()];
    if (total !== GOAL * 2) return [];
    const [first] = captures(table.slice(1), table[0], 1);
    if (!first) return [];
    const group = [table[0]].concat(first);
    return [group, B.without(table, group)];
  }

  function take(state, seat, cards) {
    state.piles[seat] = state.piles[seat].concat(cards);
    state.lastTaker = seat;
  }

  function dealThree(state, emit) {
    state.stock = B.dealHands(state, emit, 3, state.stock);
  }

  const counted = (cards) => ({
    cards: cards.length,
    oros: cards.filter((card) => B.suitOf(card) === 'o').length,
    sevens: cards.filter((card) => B.rankOf(card) === 7).length,
    guindis: cards.includes('o7'),
  });

  function primiera(cards) {
    const best = B.SUITS.map((suit) => Math.max(0, ...cards.filter((card) => B.suitOf(card) === suit).map((card) => PRIMIERA[B.rankOf(card)])));
    return best.every(Boolean) ? B.sum(best) : 0;
  }

  const pileOf = (state, side) => B.seatsOf(state, side).flatMap((seat) => state.piles[seat]);
  const sweepsOf = (state, side) => B.sum(B.seatsOf(state, side).map((seat) => state.sweeps[seat]));

  function finishHand(state, emit) {
    if (state.table.length) {
      const seat = state.lastTaker === null ? state.dealer : state.lastTaker;
      emit('capture', { seat, card: null, cards: state.table, leftovers: true });
      take(state, seat, state.table);
      state.table = [];
    }
    const sides = B.sidesIn(state);
    const counts = B.perSide(state).map((_, side) => ({ ...counted(pileOf(state, side)), primiera: primiera(pileOf(state, side)), sweeps: sweepsOf(state, side) }));
    const most = (item, key) => {
      const best = B.leaders(sides, counts.map((count) => count[key]));
      return { item, side: best.length === 1 ? best[0] : null, points: best.length === 1 ? 1 : 0 };
    };
    const rows = [
      most('cards', 'cards'),
      most('oros', 'oros'),
      most('seventy', state.options.seventy === 'primiera' ? 'primiera' : 'sevens'),
      { item: 'guindis', side: sides.find((side) => counts[side].guindis), points: 1 },
      ...sides.filter((side) => counts[side].sweeps).map((side) => ({ item: 'sweeps', side, points: counts[side].sweeps })),
    ];
    const added = B.perSide(state);
    for (const row of rows) if (row.side !== null) added[row.side] += row.points;
    state.score = state.score.map((total, side) => total + added[side]);
    B.closeHand(state, emit, { rows, counts, added, totals: state.score });
    const best = B.leaders(B.sidesIn(state, B.present(state)), state.score);
    if (best.length === 1 && state.score[best[0]] >= state.options.target) B.finish(state, emit, best, scores(state), 'finished');
  }

  const scores = (state) => B.bySeat(state, state.score);

  function worth(state, cards) {
    const sweep = cards.length === state.table.length + 1 ? 100 : 0;
    const count = counted(cards);
    return sweep + (count.guindis ? 50 : 0) + count.sevens * 10 + count.oros * 3 + count.cards;
  }

  B.define('escoba', {
    options: {
      target: { values: [15, 21], initial: 15 },
      pairs: { values: [true, false], initial: true },
      seventy: { values: ['sevens', 'primiera'], initial: 'sevens' },
      handSweep: { values: [true, false], initial: true },
      forced: { values: [true, false], initial: false },
    },
    adjust: (options, seats) => ({ ...options, pairs: seats === 4 && options.pairs }),
    teams: (options, seats) => seats === 4 && options.pairs,
    scores,

    start(state) {
      state.score = B.perSide(state);
    },

    deal(state, ctx, emit) {
      state.piles = B.each(state.seats, () => []);
      state.sweeps = B.each(state.seats, () => 0);
      state.lastTaker = null;
      state.lastPlay = null;
      state.stock = ctx.random.shuffle(B.deck());
      dealThree(state, emit);
      state.table = state.stock.splice(-4);
      emit('table', { cards: state.table });
      state.turn = B.after(state.order, state.dealer);
      if (!state.options.handSweep) return;
      for (const cards of handSweeps(state.table)) {
        take(state, state.dealer, cards);
        state.sweeps[state.dealer] += 1;
        state.table = B.without(state.table, cards);
        emit('capture', { seat: state.dealer, card: null, cards });
        emit('sweep', { seat: state.dealer, sweeps: state.sweeps[state.dealer] });
      }
    },

    waiting: (state) => [state.turn],

    actions: {
      play(state, seat, action, ctx, emit) {
        const card = B.heldCard(state, seat, action);
        const capture = B.own(action, 'capture') ? action.capture : [];
        if (!Array.isArray(capture) || new Set(capture).size !== capture.length) throw illegal('bad_capture');
        if (!capture.every((other) => typeof other === 'string' && state.table.includes(other))) throw illegal('not_on_table');
        if (capture.length && B.sum(capture.map(value)) + value(card) !== GOAL) throw illegal('not_fifteen');
        if (!capture.length && state.options.forced && captures(state.table, card, 1).length) throw illegal('must_capture');
        state.hands[seat] = B.without(state.hands[seat], [card]);
        state.lastPlay = { seat, card, capture: capture.slice() };
        emit('play', { seat, card });
        if (capture.length) {
          take(state, seat, [card].concat(capture));
          state.table = B.without(state.table, capture);
          emit('capture', { seat, card, cards: capture });
          if (!state.table.length) {
            state.sweeps[seat] += 1;
            emit('sweep', { seat, sweeps: state.sweeps[seat] });
          }
        } else state.table.push(card);
        state.turn = B.after(state.order, seat);
        if (state.order.some((other) => state.hands[other].length)) return;
        if (state.stock.length) dealThree(state, emit);
        else finishHand(state, emit);
      },
    },

    legal: (state, seat) => state.hands[seat].flatMap((card) => {
      const found = captures(state.table, card, LISTED).map((capture) => ({ type: 'play', card, capture, sweep: capture.length === state.table.length }));
      return found.length && state.options.forced ? found : found.concat({ type: 'play', card, capture: [], sweep: false });
    }),

    auto(state, seat) {
      const options = state.hands[seat].flatMap((card) => captures(state.table, card, LISTED).map((capture) => ({ type: 'play', card, capture })));
      if (options.length) return options.sort((a, b) => worth(state, [b.card].concat(b.capture)) - worth(state, [a.card].concat(a.capture)))[0];
      const cost = (card) => (B.rankOf(card) === 7 ? 40 : 0) + (B.suitOf(card) === 'o' ? 20 : 0) + value(card);
      return { type: 'play', card: state.hands[seat].slice().sort((a, b) => cost(a) - cost(b))[0], capture: [] };
    },

    player: (state, seat) => ({ score: state.score[B.sideOf(state, seat)], sweeps: state.sweeps[seat], taken: counted(state.piles[seat]) }),

    view: (state) => ({ table: state.table, stock: state.stock.length, lastPlay: state.lastPlay, lastTaker: state.lastTaker, score: state.score, target: state.options.target }),
  });
})();
