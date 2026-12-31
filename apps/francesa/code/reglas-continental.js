(function () {
  const R = Ronda;
  const C = Contrato;
  const ASK_MS = 8000;
  const RECYCLES = 2;
  const JOKERS = 2;
  const STRAIGHT_OUT = -10;
  const MELDS_AT_MOST = 3;

  const contractOf = (state) => C.CONTRACTS[state.round - 1];
  const scores = (state) => state.totals.slice();
  const topOf = (state) => state.discards[state.discards.length - 1] || null;

  function endHand(state, emit, seat) {
    const rows = state.order.map((other) => {
      const loose = state.hands[other].slice().sort(R.bySuit);
      const added = other === seat && state.laidNow ? STRAIGHT_OUT : R.sum(loose.map(C.value));
      return { seat: other, loose, added };
    });
    for (const row of rows) {
      state.totals[row.seat] += row.added;
      if (row.seat !== seat) emit('reveal', { seat: row.seat, cards: row.loose });
    }
    if (seat !== null) state.wins[seat] += 1;
    state.revealed = true;
    R.closeHand(state, emit, { closer: seat, kind: seat === null ? 'exhausted' : state.laidNow ? 'straight' : 'normal', rows, totals: state.totals });
    if (state.round < state.options.hands) return;
    const rest = R.present(state);
    const best = Math.min(...rest.map((other) => state.totals[other]));
    R.finish(state, emit, rest.filter((other) => state.totals[other] === best), scores(state), 'finished');
  }

  function fromStock(state, ctx, emit) {
    if (!state.stock.length) {
      if (state.recycled === RECYCLES || state.discards.length < 2) return null;
      state.recycled += 1;
      const top = state.discards.pop();
      state.stock = ctx.random.shuffle(state.discards);
      state.discards = [top];
      emit('shuffle', { count: state.stock.length });
    }
    return state.stock.pop();
  }

  function receive(state, emit, seat, card, from) {
    state.hands[seat].push(card);
    emit('draw', { seat, from, count: 1, ...(from === 'discard' ? { card } : {}) });
    emit('hand', { seat, cards: [card], to: [seat] });
  }

  function startPlay(state, emit, seat, card, from) {
    receive(state, emit, seat, card, from);
    state.step = 'play';
    state.drawn = { card, from };
    state.laidNow = false;
  }

  function endTurn(state, seat) {
    state.turn = R.after(state.order, seat);
    state.step = 'draw';
    state.drawn = null;
    state.offer = null;
  }

  function candidates(state) {
    if (state.options.buy === 'none' || !topOf(state)) return [];
    const next = R.after(state.order, state.turn);
    return R.from(state.order, next).filter((seat) => seat !== state.turn && seat !== state.thrower && !state.down[seat] && !state.quiet[seat]);
  }

  function pending({ asked, answers }) {
    const buyer = asked.findIndex((seat) => answers[seat] === 'buy');
    return asked.slice(0, buyer < 0 ? asked.length : buyer).filter((seat) => !answers[seat]);
  }

  function resolve(state, ctx, emit) {
    if (state.offer && pending(state.offer).length) return;
    const buyer = state.offer ? state.offer.asked.find((seat) => state.offer.answers[seat] === 'buy') : undefined;
    state.offer = null;
    if (buyer !== undefined) {
      const card = state.discards.pop();
      state.thrower = null;
      emit('buy', { seat: buyer, card, penalty: state.options.buy === 'penalty' ? 1 : 0 });
      receive(state, emit, buyer, card, 'discard');
      state.bought[buyer] += 1;
      if (state.options.buy === 'penalty') {
        const extra = fromStock(state, ctx, emit);
        if (extra) receive(state, emit, buyer, extra, 'stock');
      }
    }
    const card = fromStock(state, ctx, emit);
    if (card) {
      startPlay(state, emit, state.turn, card, 'stock');
      return;
    }
    emit('exhausted', { seat: state.turn });
    endHand(state, emit, null);
  }

  function playing(state) {
    if (state.step !== 'play') throw illegal('draw_first');
  }

  function meldAt(state, seat, action) {
    playing(state);
    if (!state.down[seat]) throw illegal('lay_first');
    if (!Number.isInteger(action.meld) || !state.melds[action.meld]) throw illegal('bad_meld');
    return state.melds[action.meld];
  }

  function reply(state, seat, answer, ctx, emit) {
    if (state.step !== 'offer') throw illegal('not_now');
    state.offer.answers[seat] = answer;
    resolve(state, ctx, emit);
  }

  function additions(state, seat) {
    if (state.hands[seat].length < 2) return [];
    return state.hands[seat].flatMap((card) => state.melds.flatMap((meld, index) => {
      const adds = C.ends(meld, card).map((end) => ({ type: 'add', card, meld: index, end }));
      return state.options.rescue && C.covered(meld, card) >= 0 ? adds.concat({ type: 'swap', card, meld: index }) : adds;
    }));
  }

  R.define('continental', {
    options: {
      hands: { values: [3, 5, 7], initial: 7 },
      buy: { values: ['penalty', 'free', 'none'], initial: 'penalty' },
      rescue: { values: [true, false], initial: true },
    },
    scores,

    start(state) {
      state.totals = R.each(state.seats, () => 0);
      state.wins = R.each(state.seats, () => 0);
    },

    deal(state, ctx, emit) {
      const nobody = () => R.each(state.seats, () => false);
      Object.assign(state, { revealed: false, recycled: 0, melds: [], down: nobody(), quiet: nobody(), bought: R.each(state.seats, () => 0), laidNow: false, thrower: null });
      state.stock = R.dealHands(state, emit, C.cardsIn(contractOf(state)) + 1, ctx.random.shuffle(R.deck(state.seats > 4 ? 3 : 2, JOKERS)));
      state.discards = [state.stock.pop()];
      emit('flip', { card: state.discards[0] });
      endTurn(state, state.dealer);
    },

    waiting: (state) => (state.step === 'offer' ? pending(state.offer) : [state.turn]),

    timer: (state, ctx) => (state.step === 'offer' ? Math.max(0, state.offer.until - ctx.now) : undefined),

    actions: {
      draw(state, seat, action, ctx, emit) {
        if (state.step !== 'draw') throw illegal('already_drawn');
        if (action.from === 'discard') {
          if (!topOf(state)) throw illegal('empty_pile');
          startPlay(state, emit, seat, state.discards.pop(), 'discard');
          return;
        }
        if (action.from !== 'stock') throw illegal('bad_source');
        const asked = candidates(state);
        if (asked.length) {
          state.step = 'offer';
          state.offer = { asked, answers: {}, until: ctx.now + ASK_MS };
          emit('ask', { seat, card: topOf(state), seats: asked });
        } else resolve(state, ctx, emit);
      },
      buy(state, seat, action, ctx, emit) {
        reply(state, seat, 'buy', ctx, emit);
      },
      pass(state, seat, action, ctx, emit) {
        if (state.step === 'offer' && action.rest === true) state.quiet[seat] = true;
        reply(state, seat, 'pass', ctx, emit);
      },
      lay(state, seat, action, ctx, emit) {
        playing(state);
        if (state.down[seat]) throw illegal('already_down');
        const { melds } = action;
        if (!Array.isArray(melds) || melds.length > MELDS_AT_MOST || melds.some((cards) => !Array.isArray(cards) || !cards.length)) throw illegal('bad_melds');
        const cards = melds.flat();
        if (new Set(cards).size !== cards.length) throw illegal('bad_melds');
        for (const card of cards) R.heldCard(state, seat, card);
        const arranged = melds.map((list) => C.arrange(list.slice()));
        if (arranged.some((meld) => !meld)) throw illegal('bad_melds');
        if (!C.meets(arranged, contractOf(state))) throw illegal('not_the_contract');
        if (cards.length >= state.hands[seat].length) throw illegal('keep_one');
        state.hands[seat] = R.without(state.hands[seat], cards);
        state.down[seat] = true;
        state.laidNow = true;
        const first = state.melds.length;
        state.melds = state.melds.concat(arranged.map((meld) => ({ ...meld, seat })));
        emit('lay', { seat, first, melds: arranged.map((meld) => meld.cards) });
      },
      add(state, seat, action, ctx, emit) {
        const meld = meldAt(state, seat, action);
        const card = R.heldCard(state, seat, action.card);
        if (state.hands[seat].length < 2) throw illegal('keep_one');
        const list = C.ends(meld, card);
        const end = action.end === undefined ? list[0] : list.find((option) => option === action.end);
        if (!end) throw illegal('does_not_fit');
        state.melds[action.meld] = C.extend(meld, card, end);
        state.hands[seat] = R.without(state.hands[seat], [card]);
        emit('add', { seat, card, meld: action.meld, end });
      },
      swap(state, seat, action, ctx, emit) {
        if (!state.options.rescue) throw illegal('not_allowed');
        const meld = meldAt(state, seat, action);
        const card = R.heldCard(state, seat, action.card);
        const index = C.covered(meld, card);
        if (index < 0) throw illegal('does_not_fit');
        const joker = meld.cards[index];
        meld.cards[index] = card;
        state.hands[seat] = R.without(state.hands[seat], [card]).concat(joker);
        emit('swap', { seat, card, joker, meld: action.meld });
      },
      discard(state, seat, action, ctx, emit) {
        playing(state);
        const card = R.heldCard(state, seat, action.card);
        if (state.drawn.from === 'discard' && state.drawn.card === card && state.hands[seat].length > 1) throw illegal('just_taken');
        state.hands[seat] = R.without(state.hands[seat], [card]);
        state.discards.push(card);
        state.thrower = seat;
        emit('discard', { seat, card, count: 1 });
        if (state.hands[seat].length) {
          endTurn(state, seat);
          return;
        }
        emit('close', { seat, kind: state.laidNow ? 'straight' : 'normal' });
        endHand(state, emit, seat);
      },
    },

    legal(state, seat) {
      if (state.step === 'offer') return [{ type: 'buy' }, { type: 'pass' }];
      if (state.step === 'draw') return [{ type: 'draw', from: 'stock' }].concat(topOf(state) ? { type: 'draw', from: 'discard' } : []);
      const hand = state.hands[seat];
      const discards = hand.filter((card) => hand.length === 1 || state.drawn.from !== 'discard' || state.drawn.card !== card).map((card) => ({ type: 'discard', card }));
      if (state.down[seat]) return discards.concat(additions(state, seat));
      const plan = C.plan(hand, contractOf(state));
      return plan.ready ? discards.concat({ type: 'lay', melds: plan.melds }) : discards;
    },

    auto(state, seat) {
      if (state.step === 'offer') return { type: 'pass' };
      if (state.step === 'draw') return { type: 'draw', from: 'stock' };
      const kept = state.down[seat] ? [] : C.plan(state.hands[seat], contractOf(state)).groups.flat();
      const free = state.hands[seat].filter((card) => state.hands[seat].length === 1 || state.drawn.from !== 'discard' || card !== state.drawn.card);
      const loose = free.filter((card) => !kept.includes(card) && !R.isJoker(card));
      return { type: 'discard', card: (loose.length ? loose : free).slice().sort((a, b) => C.value(b) - C.value(a))[0] };
    },

    leave(state, seat, ctx, emit) {
      const count = state.hands[seat].length;
      state.stock = state.hands[seat].concat(state.stock);
      state.hands[seat] = [];
      const wasTurn = state.turn === seat;
      state.order = state.order.filter((other) => other !== seat);
      if (state.thrower === seat) state.thrower = null;
      emit('fold', { seat, count });
      if (wasTurn) endTurn(state, seat);
      else if (state.offer) {
        state.offer.asked = state.offer.asked.filter((other) => other !== seat);
        resolve(state, ctx, emit);
      }
    },

    player: (state, seat) => ({ total: state.totals[seat], down: state.down[seat], bought: state.bought[seat], wins: state.wins[seat] }),

    view(state, me) {
      const contract = contractOf(state);
      const asked = state.offer ? state.offer.asked : [];
      return {
        step: state.step, active: state.turn, contract, contracts: C.CONTRACTS.slice(0, state.options.hands), stock: state.stock.length, recycled: state.recycled, discards: state.discards.length, top: topOf(state), thrower: state.thrower,
        melds: state.melds, totals: state.totals, asked, drawn: me !== null && state.turn === me && state.drawn ? state.drawn : null, quiet: me !== null && state.quiet[me],
        plan: me === null || !state.hands[me].length || state.down[me] ? null : C.plan(state.hands[me], contract),
      };
    },
  });
})();
