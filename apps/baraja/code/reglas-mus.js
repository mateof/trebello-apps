(function () {
  const B = Baraja;
  const JUEGO_ORDER = [33, 34, 35, 36, 37, 40, 32, 31];
  const PARES = { pares: 1, medias: 2, duples: 3 };
  const LANCES = ['grande', 'chica', 'pares', 'juego'];
  const BETTING = LANCES.concat('punto');

  function rankOf(card, kings) {
    const rank = B.rankOf(card);
    if (kings === 8 && rank === 3) return 12;
    if (kings === 8 && rank === 2) return 1;
    return rank;
  }

  function evaluate(hand, kings) {
    const ranks = hand.map((card) => rankOf(card, kings)).sort((a, b) => b - a);
    const groups = [...new Set(ranks)].map((rank) => ({ rank, count: ranks.filter((other) => other === rank).length })).filter((group) => group.count > 1);
    const kind = !groups.length ? null : groups.length === 2 || groups[0].count === 4 ? 'duples' : groups[0].count === 3 ? 'medias' : 'pares';
    const pairs = !kind ? [] : groups[0].count === 4 ? [groups[0].rank, groups[0].rank] : groups.map((group) => group.rank);
    const total = B.sum(ranks.map((rank) => Math.min(rank, 10)));
    return { ranks, pares: kind && { kind, ranks: pairs, value: PARES[kind] }, total, juego: total >= 31, juegoValue: total === 31 ? 3 : total > 31 ? 2 : 0 };
  }

  const lexicographic = (a, b) => {
    const index = a.findIndex((value, position) => value !== b[position]);
    return index < 0 ? 0 : a[index] - b[index];
  };

  const COMPARE = {
    grande: (a, b) => lexicographic(a.ranks, b.ranks),
    chica: (a, b) => lexicographic(b.ranks.slice().reverse(), a.ranks.slice().reverse()),
    pares: (a, b) => (a.pares ? a.pares.value : 0) - (b.pares ? b.pares.value : 0) || (a.pares ? lexicographic(a.pares.ranks, b.pares.ranks) : 0),
    juego: (a, b) => JUEGO_ORDER.indexOf(a.total) - JUEGO_ORDER.indexOf(b.total),
    punto: (a, b) => a.total - b.total,
  };

  const evaluated = (state, seat) => evaluate(state.hands[seat], state.options.kings);
  const fromMano = (state) => B.from(state.order, state.mano);
  const qualifies = (name, value) => (name === 'pares' ? Boolean(value.pares) : name === 'juego' ? value.juego : true);

  function bestSeat(state, name) {
    return fromMano(state).filter((seat) => qualifies(name, evaluated(state, seat)))
      .reduce((best, seat) => (best === null || COMPARE[name](evaluated(state, seat), evaluated(state, best)) > 0 ? seat : best), null);
  }

  function endHand(state, emit, winner, reason, rows, reveal) {
    if (winner !== null) {
      state.wins[winner] += 1;
      state.fresh = true;
    }
    state.revealed = reveal;
    const hands = reveal ? state.order.map((seat) => ({ seat, cards: state.hands[seat].slice().sort(B.bySuit), ...evaluated(state, seat) })) : null;
    if (hands) for (const { seat, cards } of hands) emit('reveal', { seat, cards });
    B.closeHand(state, emit, { reason, rows, hands, stones: state.stones, winner, wins: state.wins, lances: state.lances });
    if (winner !== null && state.wins[winner] >= state.options.wins) B.finish(state, emit, [winner], scores(state), 'finished');
  }

  const scores = (state) => B.bySeat(state, state.options.wins === 1 ? state.stones : state.wins);

  function addStones(state, side, amount) {
    state.stones[side] = Math.min(state.options.stones, state.stones[side] + amount);
    return state.stones[side] >= state.options.stones;
  }

  function tally(state, emit) {
    const rows = [];
    for (const lance of LANCES) {
      const played = state.lances[lance] ? lance : 'punto';
      const outcome = state.lances[played];
      if (outcome.status === 'none' && !outcome.talk.length) continue;
      const seat = outcome.status === 'declined' ? null : bestSeat(state, played);
      const side = outcome.status === 'declined' ? outcome.side : B.sideOf(state, seat);
      const members = state.order.filter((other) => B.sideOf(state, other) === side).map((other) => evaluated(state, other));
      const bonus = played === 'pares' ? B.sum(members.map((value) => (value.pares ? value.pares.value : 0)))
        : played === 'juego' ? B.sum(members.map((value) => value.juegoValue))
          : played === 'punto' || outcome.status === 'passed' ? 1 : 0;
      const bet = outcome.status === 'accepted' ? outcome.amount : 0;
      const paid = outcome.status === 'declined' ? outcome.amount : 0;
      const reached = addStones(state, side, bet + bonus);
      rows.push({ lance: played, status: outcome.status, side, seat, bet, bonus, paid, stones: bet + bonus });
      if (reached) return endHand(state, emit, side, 'tally', rows, true);
    }
    return endHand(state, emit, null, 'tally', rows, true);
  }

  function startLance(state, emit, name) {
    state.phase = name;
    const order = fromMano(state);
    const talk = order.filter((seat) => qualifies(name, evaluated(state, seat)));
    if (name === 'pares' || name === 'juego') {
      state.declared[name] = B.each(state.seats, (seat) => talk.includes(seat));
      emit('declare', { what: name, seats: talk });
      if (name === 'juego' && !talk.length) return startLance(state, emit, 'punto');
    }
    emit('phase', { phase: name });
    if (B.sidesIn(state, talk).length < 2) {
      state.lances[name] = { status: 'none', talk };
      return nextLance(state, emit, name);
    }
    state.bet = { talk, queue: talk.slice(), seat: null, side: null, pending: 0, committed: 0, ordago: false };
    return undefined;
  }

  function nextLance(state, emit, name) {
    state.bet = null;
    if (name === 'juego' || name === 'punto') return tally(state, emit);
    return startLance(state, emit, LANCES[LANCES.indexOf(name) + 1]);
  }

  function settleLance(state, emit, outcome) {
    const name = state.phase;
    state.lances[name] = { talk: state.bet.talk, ...outcome };
    emit('lance', { lance: name, ...outcome });
    return nextLance(state, emit, name);
  }

  function put(state, seat, change) {
    const side = B.sideOf(state, seat);
    const rivals = state.bet.talk.filter((other) => B.sideOf(state, other) !== side);
    const opening = state.bet.seat === null;
    state.bet = { ...state.bet, committed: opening ? 1 : state.bet.pending, ...change, seat, side, queue: B.from(rivals, seat) };
  }

  function amountOf(action, max) {
    if (!Number.isInteger(action.amount) || action.amount < 2 || action.amount > max) throw illegal('bad_amount');
    return action.amount;
  }

  const betting = (state) => BETTING.includes(state.phase) && state.bet;
  const raiseRoom = (state) => (state.bet.ordago ? 0 : state.options.stones - state.bet.pending);

  function needOpening(state) {
    if (!betting(state) || state.bet.seat !== null) throw illegal('not_now');
  }

  function needBet(state) {
    if (!betting(state) || state.bet.seat === null) throw illegal('not_now');
  }

  function startLances(state, emit) {
    state.lances = {};
    state.declared = { pares: null, juego: null };
    startLance(state, emit, 'grande');
  }

  function redraw(state, ctx, emit) {
    const order = fromMano(state);
    const thrown = order.map((seat) => ({ seat, count: state.picks[seat].length }));
    for (const seat of order) {
      state.hands[seat] = B.without(state.hands[seat], state.picks[seat]);
      emit('discard', { seat, count: state.picks[seat].length });
    }
    for (const { seat, count } of thrown) {
      const cards = [];
      while (cards.length < count) {
        if (!state.stock.length) {
          state.stock = ctx.random.shuffle(state.discards);
          state.discards = [];
          emit('shuffle', { count: state.stock.length });
        }
        cards.push(state.stock.pop());
      }
      state.hands[seat] = state.hands[seat].concat(cards);
      emit('draw', { seat, from: 'stock', count });
      emit('hand', { seat, cards, to: [seat] });
    }
    state.discards = state.discards.concat(...state.picks.map((cards) => cards || []));
    state.thrown = B.each(state.seats, (seat) => (state.picks[seat] ? state.picks[seat].length : 0));
    state.picks = B.each(state.seats, () => null);
    state.said = B.each(state.seats, () => null);
    state.talks += 1;
    state.phase = 'mus';
    emit('phase', { phase: 'mus' });
  }

  B.define('mus', {
    options: {
      kings: { values: [8, 4], initial: 8 },
      stones: { values: [30, 40], initial: 40 },
      wins: { values: [1, 2, 3], initial: 1 },
    },
    teams: (options, seats) => seats === 4,
    scores,

    start(state) {
      state.stones = B.perSide(state);
      state.wins = B.perSide(state);
      state.fresh = false;
    },

    deal(state, ctx, emit) {
      if (state.fresh) state.stones = B.perSide(state);
      state.fresh = false;
      state.revealed = false;
      state.mano = B.after(state.order, state.dealer);
      state.stock = B.dealHands(state, emit, 4, ctx.random.shuffle(B.deck()));
      state.discards = [];
      state.picks = B.each(state.seats, () => null);
      state.said = B.each(state.seats, () => null);
      state.thrown = null;
      state.talks = 1;
      state.lances = {};
      state.declared = { pares: null, juego: null };
      state.bet = null;
      state.phase = 'mus';
      emit('phase', { phase: 'mus' });
    },

    waiting(state) {
      if (state.phase === 'mus') return fromMano(state).filter((seat) => !state.said[seat]).slice(0, 1);
      if (state.phase === 'discard') return state.order.filter((seat) => !state.picks[seat]);
      return state.bet ? state.bet.queue.slice(0, 1) : [];
    },

    actions: {
      mus(state, seat, action, ctx, emit) {
        if (state.phase !== 'mus') throw illegal('not_now');
        state.said[seat] = 'mus';
        emit('say', { seat, say: 'mus' });
        if (!state.order.every((other) => state.said[other])) return;
        state.phase = 'discard';
        emit('phase', { phase: 'discard' });
      },
      cut(state, seat, action, ctx, emit) {
        if (state.phase !== 'mus') throw illegal('not_now');
        state.said[seat] = 'cut';
        emit('say', { seat, say: 'cut' });
        startLances(state, emit);
      },
      discard(state, seat, action, ctx, emit) {
        if (state.phase !== 'discard') throw illegal('not_now');
        const { cards } = action;
        if (!Array.isArray(cards) || !cards.length || cards.length > 4 || new Set(cards).size !== cards.length) throw illegal('bad_discard');
        if (!cards.every((card) => typeof card === 'string' && state.hands[seat].includes(card))) throw illegal('not_your_card');
        state.picks[seat] = cards.slice();
        emit('ready', { seat });
        if (state.order.every((other) => state.picks[other])) redraw(state, ctx, emit);
      },
      pass(state, seat, action, ctx, emit) {
        needOpening(state);
        emit('pass', { seat });
        state.bet.queue.shift();
        if (!state.bet.queue.length) settleLance(state, emit, { status: 'passed', amount: 0 });
      },
      bet(state, seat, action, ctx, emit) {
        needOpening(state);
        const amount = amountOf(action, state.options.stones);
        put(state, seat, { pending: amount });
        emit('bet', { seat, amount, total: amount });
      },
      raise(state, seat, action, ctx, emit) {
        needBet(state);
        const amount = amountOf(action, raiseRoom(state));
        put(state, seat, { pending: state.bet.pending + amount });
        emit('bet', { seat, amount, total: state.bet.pending });
      },
      ordago(state, seat, action, ctx, emit) {
        if (!betting(state) || state.bet.ordago) throw illegal('not_now');
        put(state, seat, { ordago: true });
        emit('bet', { seat, ordago: true });
      },
      accept(state, seat, action, ctx, emit) {
        needBet(state);
        emit('accept', { seat });
        if (!state.bet.ordago) return settleLance(state, emit, { status: 'accepted', amount: state.bet.pending });
        const lance = state.phase;
        const best = bestSeat(state, lance);
        state.stones[B.sideOf(state, best)] = state.options.stones;
        state.lances[lance] = { status: 'ordago', talk: state.bet.talk, amount: 0 };
        state.bet = null;
        return endHand(state, emit, B.sideOf(state, best), 'ordago', [{ lance, status: 'ordago', side: B.sideOf(state, best), seat: best, bet: 0, bonus: 0, paid: 0, stones: 0 }], true);
      },
      decline(state, seat, action, ctx, emit) {
        needBet(state);
        emit('decline', { seat });
        state.bet.queue.shift();
        if (state.bet.queue.length) return undefined;
        const { side, committed } = state.bet;
        if (addStones(state, side, committed)) {
          const lance = state.phase;
          state.lances[lance] = { status: 'declined', talk: state.bet.talk, side, amount: committed };
          state.bet = null;
          return endHand(state, emit, side, 'declined', [{ lance, status: 'declined', side, seat: null, bet: 0, bonus: 0, paid: committed, stones: 0 }], false);
        }
        return settleLance(state, emit, { status: 'declined', side, amount: committed });
      },
    },

    legal(state) {
      if (state.phase === 'mus') return [{ type: 'mus' }, { type: 'cut' }];
      if (state.phase === 'discard') return [{ type: 'discard', choose: { min: 1, max: 4 } }];
      if (state.bet.seat === null) return [{ type: 'pass' }, { type: 'bet', amount: { min: 2, max: state.options.stones } }, { type: 'ordago' }];
      const room = raiseRoom(state);
      return [{ type: 'accept' }, { type: 'decline' }]
        .concat(room >= 2 ? [{ type: 'raise', amount: { min: 2, max: room } }] : [])
        .concat(state.bet.ordago ? [] : [{ type: 'ordago' }]);
    },

    auto(state, seat) {
      if (state.phase === 'mus') return { type: 'cut' };
      if (state.phase === 'discard') {
        const ranked = state.hands[seat].slice().sort((a, b) => Math.abs(6 - rankOf(a, state.options.kings)) - Math.abs(6 - rankOf(b, state.options.kings)));
        return { type: 'discard', cards: ranked.slice(0, 1) };
      }
      return { type: state.bet.seat === null ? 'pass' : 'decline' };
    },

    player: (state, seat) => ({
      said: state.said[seat], ready: Boolean(state.picks[seat]), thrown: state.thrown ? state.thrown[seat] : null,
      pares: state.declared.pares ? state.declared.pares[seat] : null,
      juego: state.declared.juego ? state.declared.juego[seat] : null,
    }),

    view: (state, me) => ({
      mano: state.mano, talks: state.talks, stock: state.stock.length, discards: state.discards.length, stones: state.stones, wins: state.wins, goal: state.options.stones,
      lances: state.lances, bet: state.bet, mine: me === null || !state.hands[me].length ? null : { ...evaluated(state, me), picked: state.picks[me] },
    }),
  });
})();
