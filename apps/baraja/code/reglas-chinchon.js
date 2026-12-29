(function () {
  const B = Baraja;
  const HAND = 7;
  const JOKER_POINTS = 25;
  const RECYCLES = 3;
  const MOST_HANDS = 40;
  const BONUS = { win: -25, minus25: -25, minus50: -50 };

  const value = (card) => (B.isJoker(card) ? JOKER_POINTS : Math.min(B.rankOf(card), 10));

  function isRun(cards, size) {
    const natural = cards.filter((card) => !B.isJoker(card));
    if (cards.length < 3 || cards.length > B.RANKS[size].length || natural.length < 2) return false;
    if (natural.some((card) => B.suitOf(card) !== B.suitOf(natural[0]))) return false;
    const places = natural.map((card) => B.RANKS[size].indexOf(B.rankOf(card)));
    return Math.max(...places) - Math.min(...places) < cards.length;
  }

  function isSet(cards) {
    const natural = cards.filter((card) => !B.isJoker(card));
    return cards.length >= 3 && cards.length <= 4 && natural.length >= 2 && natural.every((card) => B.rankOf(card) === B.rankOf(natural[0]));
  }

  const isMeld = (cards, size) => isSet(cards) || isRun(cards, size);

  function inOrder(cards, size) {
    const jokers = cards.filter(B.isJoker);
    const natural = cards.filter((card) => !B.isJoker(card)).sort(B.bySuit);
    if (isSet(cards)) return natural.concat(jokers);
    const ranks = B.RANKS[size];
    const out = [];
    for (const card of natural) {
      const last = out.length ? out.reduce((place, other) => (B.isJoker(other) ? place + 1 : ranks.indexOf(B.rankOf(other))), 0) : null;
      if (last !== null) for (let gap = last + 1; gap < ranks.indexOf(B.rankOf(card)); gap += 1) out.push(jokers.shift());
      out.push(card);
    }
    const room = ranks.length - 1 - ranks.indexOf(B.rankOf(natural[natural.length - 1]));
    return jokers.slice(room).concat(out, jokers.slice(0, room));
  }

  const pick = (cards, mask) => cards.filter((_, index) => mask & (1 << index));

  function planner(cards, size) {
    const melds = [];
    for (let mask = 7; mask < 1 << cards.length; mask += 1) if (isMeld(pick(cards, mask), size)) melds.push(mask);
    const memo = { 0: { points: 0, melds: [] } };
    const solve = (mask) => {
      if (memo[mask]) return memo[mask];
      const low = mask & -mask;
      const alone = solve(mask ^ low);
      let best = { points: alone.points + value(pick(cards, low)[0]), melds: alone.melds };
      for (const meld of melds) {
        if (!(meld & low) || (meld & mask) !== meld) continue;
        const rest = solve(mask ^ meld);
        if (rest.points < best.points) best = { points: rest.points, melds: rest.melds.concat(meld) };
      }
      memo[mask] = best;
      return best;
    };
    return (mask = (1 << cards.length) - 1) => {
      const { points, melds: chosen } = solve(mask);
      const used = chosen.reduce((all, meld) => all | meld, 0);
      return { points, melds: chosen.map((meld) => inOrder(pick(cards, meld), size)), loose: pick(cards, mask & ~used) };
    };
  }

  function layOff(cards, table, size) {
    const plan = planner(cards, size);
    const full = (1 << cards.length) - 1;
    const fits = table.map((meld) => B.each(full + 1, (mask) => mask).filter((mask) => mask === 0 || isMeld(meld.concat(pick(cards, mask)), size)));
    let best = { plan: plan(full), masks: table.map(() => 0) };
    const search = (index, left, masks) => {
      if (index === table.length) {
        const option = plan(left);
        if (option.points < best.plan.points) best = { plan: option, masks };
        return;
      }
      for (const mask of fits[index]) if ((mask & left) === mask) search(index + 1, left ^ mask, masks.concat(mask));
    };
    search(0, full, []);
    return { ...best.plan, laid: best.masks.map((mask) => pick(cards, mask)) };
  }

  function closing(state, seat) {
    const cards = state.hands[seat];
    const plan = planner(cards, state.options.deck);
    const full = (1 << cards.length) - 1;
    return cards.map((card, index) => {
      const rest = B.without(cards, [card]);
      const result = plan(full ^ (1 << index));
      const straight = isRun(rest, state.options.deck);
      const kind = straight ? (rest.some(B.isJoker) ? 'chinchon_joker' : 'chinchon') : result.points === 0 ? 'minus10' : 'normal';
      const melds = straight ? [inOrder(rest, state.options.deck)] : result.melds;
      const points = straight ? BONUS[state.options.chinchon] : result.points === 0 ? -10 : result.points;
      return { card, kind, melds, loose: result.loose, points, allowed: result.points <= state.options.closeAt };
    });
  }

  const scores = (state) => state.totals.slice();

  function endHand(state, emit, seat, plan) {
    const size = state.options.deck;
    const closed = plan.kind !== 'exhausted';
    const table = closed ? plan.melds.map((meld) => meld.slice()) : [];
    const rows = [];
    if (closed) {
      rows.push({ seat, melds: plan.melds, loose: plan.loose, laid: [], added: plan.points, closer: true });
      emit('reveal', { seat, melds: plan.melds, loose: plan.loose, laid: [] });
    }
    const canLay = closed && state.options.layOff && !plan.kind.startsWith('chinchon');
    for (const other of B.from(state.order, seat).slice(closed ? 1 : 0)) {
      const result = layOff(state.hands[other], canLay ? table : [], size);
      const laid = result.laid.flatMap((cards, meld) => (cards.length ? [{ meld, cards }] : []));
      for (const { meld, cards } of laid) table[meld] = inOrder(table[meld].concat(cards), size);
      rows.push({ seat: other, melds: result.melds, loose: result.loose, laid, added: result.points, closer: false });
      emit('reveal', { seat: other, melds: result.melds, loose: result.loose, laid });
    }
    for (const row of rows) state.totals[row.seat] += row.added;
    state.revealed = true;
    const wins = plan.kind === 'chinchon' && state.options.chinchon === 'win';
    const over = wins ? [] : B.present(state).filter((other) => state.totals[other] >= state.options.limit);
    const safe = B.present(state).filter((other) => !over.includes(other));
    const back = state.options.reentry && safe.length >= 2 ? over.filter((other) => !state.reentered[other]) : [];
    const level = Math.max(...safe.map((other) => state.totals[other]));
    for (const other of back) {
      state.totals[other] = level;
      state.reentered[other] = true;
    }
    const eliminated = over.filter((other) => !back.includes(other));
    B.closeHand(state, emit, { closer: closed ? seat : null, kind: plan.kind, card: plan.card || null, rows, table, totals: state.totals, eliminated, reentered: back });
    if (wins) return B.finish(state, emit, [seat], scores(state), 'chinchon');
    if (!safe.length) return B.finish(state, emit, B.leaders(B.present(state), state.totals, (a, b) => a < b), scores(state), 'finished');
    for (const other of back) emit('reenter', { seat: other, total: level });
    for (const other of eliminated) {
      state.out[other] = true;
      emit('out', { seat: other });
    }
    const rest = B.present(state);
    if (rest.length === 1) B.finish(state, emit, rest, scores(state), 'finished');
    else if (state.round >= MOST_HANDS) B.finish(state, emit, B.leaders(rest, state.totals, (a, b) => a < b), scores(state), 'hand_limit');
    return undefined;
  }

  function endTurn(state, seat) {
    state.turn = B.after(state.order, seat);
    state.step = 'draw';
    state.drawn = null;
  }

  B.define('chinchon', {
    options: {
      deck: { values: [40, 48], initial: 40 },
      jokers: { values: [0, 1, 2], initial: 0 },
      closeAt: { values: [0, 3, 5], initial: 5 },
      limit: { values: [50, 100], initial: 100 },
      reentry: { values: [true, false], initial: true },
      layOff: { values: [true, false], initial: true },
      chinchon: { values: ['win', 'minus25', 'minus50'], initial: 'win' },
    },
    adjust: (options, seats) => ({ ...options, deck: seats > 4 ? 48 : options.deck }),
    scores,

    start(state) {
      state.totals = B.perSide(state);
      state.reentered = B.each(state.seats, () => false);
    },

    deal(state, ctx, emit) {
      state.revealed = false;
      state.recycled = 0;
      state.stock = B.dealHands(state, emit, HAND, ctx.random.shuffle(B.deck(state.options.deck, state.options.jokers)));
      state.discards = [state.stock.pop()];
      emit('flip', { card: state.discards[0] });
      endTurn(state, state.dealer);
    },

    waiting: (state) => [state.turn],

    actions: {
      draw(state, seat, action, ctx, emit) {
        if (state.step !== 'draw') throw illegal('already_drawn');
        if (action.from !== 'stock' && action.from !== 'discard') throw illegal('bad_source');
        const open = action.from === 'discard';
        if (!open && !state.stock.length && state.recycled === RECYCLES) {
          emit('exhausted', { seat });
          endHand(state, emit, seat, { kind: 'exhausted' });
          return;
        }
        if (!open && !state.stock.length) {
          state.recycled += 1;
          const top = state.discards.pop();
          state.stock = ctx.random.shuffle(state.discards);
          state.discards = [top];
          emit('shuffle', { count: state.stock.length });
        }
        const card = open ? state.discards.pop() : state.stock.pop();
        state.hands[seat].push(card);
        state.step = 'discard';
        state.drawn = { card, from: action.from };
        emit('draw', { seat, from: action.from, count: 1, ...(open ? { card } : {}) });
        emit('hand', { seat, cards: [card], to: [seat] });
      },
      discard(state, seat, action, ctx, emit) {
        if (state.step !== 'discard') throw illegal('draw_first');
        const card = B.heldCard(state, seat, action);
        if (state.drawn.from === 'discard' && state.drawn.card === card) throw illegal('just_taken');
        state.hands[seat] = B.without(state.hands[seat], [card]);
        state.discards.push(card);
        emit('discard', { seat, card, count: 1 });
        endTurn(state, seat);
      },
      close(state, seat, action, ctx, emit) {
        if (state.step !== 'discard') throw illegal('draw_first');
        const card = B.heldCard(state, seat, action);
        const plan = closing(state, seat).find((option) => option.card === card);
        if (!plan.allowed) throw illegal('cannot_close');
        state.hands[seat] = B.without(state.hands[seat], [card]);
        state.discards.push(card);
        emit('close', { seat, kind: plan.kind, card });
        endHand(state, emit, seat, plan);
      },
    },

    legal(state, seat) {
      if (state.step === 'draw') return [{ type: 'draw', from: 'stock' }, { type: 'draw', from: 'discard' }];
      const discards = state.hands[seat].filter((card) => state.drawn.from !== 'discard' || state.drawn.card !== card).map((card) => ({ type: 'discard', card }));
      const closes = closing(state, seat).filter((option) => option.allowed).map(({ card, kind, points }) => ({ type: 'close', card, kind, points }));
      return discards.concat(closes);
    },

    auto(state, seat) {
      if (state.step === 'draw') return { type: 'draw', from: 'stock' };
      const options = closing(state, seat).filter((option) => state.drawn.from !== 'discard' || option.card !== state.drawn.card)
        .map((option) => ({ ...option, left: B.sum(option.loose.map(value)) }))
        .sort((a, b) => a.left - b.left || value(b.card) - value(a.card));
      return { type: options[0].allowed ? 'close' : 'discard', card: options[0].card };
    },

    leave(state, seat, ctx, emit) {
      const count = state.hands[seat].length;
      state.stock = state.hands[seat].concat(state.stock);
      state.hands[seat] = [];
      state.order = state.order.filter((other) => other !== seat);
      emit('fold', { seat, count });
      if (state.turn === seat) endTurn(state, seat);
    },

    player: (state, seat) => ({ total: state.totals[seat], reentered: state.reentered[seat] }),

    view(state, me) {
      const plan = me === null || !state.hands[me].length ? null : planner(state.hands[me], state.options.deck)();
      return {
        step: state.step, recycled: state.recycled, stock: state.stock.length, discards: state.discards.length, top: state.discards[state.discards.length - 1] || null,
        totals: state.totals, limit: state.options.limit, drawn: me !== null && state.turn === me && state.drawn ? state.drawn : null, plan,
      };
    },
  });
})();
