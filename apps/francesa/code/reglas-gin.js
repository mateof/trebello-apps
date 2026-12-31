(function () {
  const R = Ronda;
  const HAND = 10;
  const KNOCK = 10;
  const LAST_CARDS = 2;
  const MOST_HANDS = 40;
  const BONUS = { modern: { gin: 25, undercut: 25, box: 25, game: 100 }, classic: { gin: 20, undercut: 10, box: 20, game: 100 } };

  const value = (card) => Math.min(R.rankOf(card), 10);

  function isMeld(cards) {
    if (cards.length < 3) return false;
    if (cards.every((card) => R.rankOf(card) === R.rankOf(cards[0]))) return true;
    const ranks = cards.map(R.rankOf);
    return cards.every((card) => R.suitOf(card) === R.suitOf(cards[0])) && Math.max(...ranks) - Math.min(...ranks) === cards.length - 1;
  }

  const pick = (cards, mask) => cards.filter((_, index) => mask & (1 << index));

  function planner(cards) {
    const melds = [];
    const at = (card) => cards.indexOf(card);
    for (const suit of R.SUITS) {
      for (let low = 1; low <= 11; low += 1) {
        let mask = 0;
        for (let rank = low; rank <= 13 && at(suit + rank) >= 0; rank += 1) {
          mask |= 1 << at(suit + rank);
          if (rank - low >= 2) melds.push(mask);
        }
      }
    }
    for (let rank = 1; rank <= 13; rank += 1) {
      const same = R.SUITS.map((suit) => at(suit + rank)).filter((index) => index >= 0);
      const all = same.reduce((mask, index) => mask | (1 << index), 0);
      if (same.length >= 3) melds.push(all);
      if (same.length === 4) for (const index of same) melds.push(all ^ (1 << index));
    }
    const memo = { 0: { points: 0, melds: [] } };
    const solve = (mask) => {
      if (memo[mask]) return memo[mask];
      const low = mask & -mask;
      const alone = solve(mask ^ low);
      let best = { points: alone.points + value(cards[31 - Math.clz32(low)]), melds: alone.melds };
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
      return { points, melds: chosen.map((meld) => pick(cards, meld).sort(R.bySuit)), loose: pick(cards, mask & ~used).sort(R.bySuit) };
    };
  }

  function layOff(cards, table) {
    const plan = planner(cards);
    const full = (1 << cards.length) - 1;
    const fits = table.map((meld) => R.each(full + 1, (mask) => mask).filter((mask) => mask === 0 || isMeld(meld.concat(pick(cards, mask)))));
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
    const plan = planner(cards);
    const full = (1 << cards.length) - 1;
    return cards.map((card, index) => ({ card, ...plan(full ^ (1 << index)) })).map((option) => ({ ...option, kind: option.points ? 'knock' : 'gin', allowed: option.points <= state.knock && !isTaken(state, option.card) }));
  }

  const isTaken = (state, card) => Boolean(state.drawn) && state.drawn.from === 'discard' && state.drawn.card === card;
  const scores = (state) => state.totals.slice();

  function endHand(state, emit, seat, plan) {
    const bonus = BONUS[state.options.bonus];
    const rival = 1 - seat;
    const table = plan.melds.map((meld) => meld.slice());
    const answer = layOff(state.hands[rival], plan.kind === 'gin' ? [] : table);
    const laid = answer.laid.flatMap((cards, meld) => (cards.length ? [{ meld, cards }] : []));
    for (const { meld, cards } of laid) table[meld] = table[meld].concat(cards).sort(R.bySuit);
    const undercut = plan.kind === 'knock' && answer.points <= plan.points;
    const kind = undercut ? 'undercut' : plan.kind;
    const winner = undercut ? rival : seat;
    const extra = kind === 'gin' ? bonus.gin : undercut ? bonus.undercut : 0;
    const added = (Math.abs(answer.points - plan.points) + extra) * (state.doubled ? 2 : 1);
    const rows = [
      { seat, melds: plan.melds, loose: plan.loose, laid: [], points: plan.points, closer: true },
      { seat: rival, melds: answer.melds, loose: answer.loose, laid, points: answer.points, closer: false },
    ];
    for (const row of rows) emit('reveal', { seat: row.seat, melds: row.melds, loose: row.loose, laid: row.laid });
    state.totals[winner] += added;
    state.boxes[winner] += 1;
    state.nextDealer = winner;
    state.revealed = true;
    const reached = state.totals[winner] >= state.options.target;
    const final = reached ? state.boxes.map((boxes, other) => ({ boxes: boxes * bonus.box, game: other === winner ? bonus.game : 0 })) : null;
    R.closeHand(state, emit, { closer: seat, winner, kind, card: plan.card, rows, table, added, extra, doubled: state.doubled, totals: state.totals, boxes: state.boxes, final });
    if (reached) {
      state.totals = state.totals.map((total, other) => total + final[other].boxes + final[other].game);
      R.finish(state, emit, [winner], scores(state), 'finished');
    } else limitHands(state, emit);
  }

  function limitHands(state, emit) {
    if (state.round < MOST_HANDS) return;
    const best = Math.max(...state.totals);
    R.finish(state, emit, [0, 1].filter((seat) => state.totals[seat] === best), scores(state), 'hand_limit');
  }

  function endTurn(state, seat) {
    state.turn = 1 - seat;
    state.step = 'draw';
    state.drawn = null;
  }

  function take(state, seat, from, emit) {
    const open = from === 'discard';
    const card = open ? state.discards.pop() : state.stock.pop();
    state.hands[seat].push(card);
    state.step = 'discard';
    state.drawn = { card, from };
    emit('draw', { seat, from, count: 1, ...(open ? { card } : {}) });
    emit('hand', { seat, cards: [card], to: [seat] });
  }

  R.define('gin', {
    options: {
      target: { values: [50, 100, 200], initial: 100 },
      oklahoma: { values: ['none', 'card', 'spades'], initial: 'none' },
      bonus: { values: ['modern', 'classic'], initial: 'modern' },
    },
    scores,

    start(state) {
      state.totals = [0, 0];
      state.boxes = [0, 0];
      state.nextDealer = state.dealer;
    },

    dealer: (state) => state.nextDealer,

    deal(state, ctx, emit) {
      state.revealed = false;
      state.stock = R.dealHands(state, emit, HAND, ctx.random.shuffle(R.deck()));
      const card = state.stock.pop();
      state.discards = [card];
      state.upcard = card;
      state.knock = state.options.oklahoma === 'none' ? KNOCK : value(card);
      state.doubled = state.options.oklahoma === 'spades' && R.suitOf(card) === 'p';
      state.turn = 1 - state.dealer;
      state.step = 'offer';
      state.refused = 0;
      state.drawn = null;
      emit('flip', { card, knock: state.knock, doubled: state.doubled });
    },

    waiting: (state) => [state.turn],

    actions: {
      pass(state, seat, action, ctx, emit) {
        if (state.step !== 'offer') throw illegal('not_now');
        state.refused += 1;
        emit('pass', { seat });
        state.turn = 1 - seat;
        if (state.refused === 2) state.step = 'draw';
      },
      draw(state, seat, action, ctx, emit) {
        if (state.step === 'discard') throw illegal('already_drawn');
        if (action.from !== 'stock' && action.from !== 'discard') throw illegal('bad_source');
        if (action.from === 'stock' && state.step === 'offer') throw illegal('offer_first');
        if (action.from === 'discard' && state.refused === 2 && state.discards.length === 1 && state.discards[0] === state.upcard) throw illegal('refused');
        take(state, seat, action.from, emit);
      },
      discard(state, seat, action, ctx, emit) {
        if (state.step !== 'discard') throw illegal('draw_first');
        const card = R.heldCard(state, seat, action.card);
        if (isTaken(state, card)) throw illegal('just_taken');
        state.hands[seat] = R.without(state.hands[seat], [card]);
        state.discards.push(card);
        emit('discard', { seat, card, count: 1 });
        endTurn(state, seat);
        if (state.stock.length > LAST_CARDS) return;
        state.nextDealer = state.dealer;
        emit('exhausted', { seat });
        R.closeHand(state, emit, { closer: null, winner: null, kind: 'void', card: null, rows: [], table: [], added: 0, extra: 0, doubled: false, totals: state.totals, boxes: state.boxes, final: null });
        limitHands(state, emit);
      },
      knock(state, seat, action, ctx, emit) {
        if (state.step !== 'discard') throw illegal('draw_first');
        const card = R.heldCard(state, seat, action.card);
        const plan = closing(state, seat).find((option) => option.card === card);
        if (isTaken(state, card)) throw illegal('just_taken');
        if (!plan.allowed) throw illegal('cannot_knock');
        state.hands[seat] = R.without(state.hands[seat], [card]);
        state.discards.push(card);
        emit('knock', { seat, kind: plan.kind, card, points: plan.points });
        endHand(state, emit, seat, plan);
      },
    },

    legal(state, seat) {
      if (state.step === 'offer') return [{ type: 'pass' }, { type: 'draw', from: 'discard' }];
      if (state.step === 'draw') {
        const barred = state.refused === 2 && state.discards.length === 1 && state.discards[0] === state.upcard;
        return [{ type: 'draw', from: 'stock' }].concat(barred ? [] : { type: 'draw', from: 'discard' });
      }
      const discards = state.hands[seat].filter((card) => !isTaken(state, card)).map((card) => ({ type: 'discard', card }));
      return discards.concat(closing(state, seat).filter((option) => option.allowed).map(({ card, kind, points }) => ({ type: 'knock', card, kind, points })));
    },

    auto(state, seat) {
      if (state.step === 'offer') return { type: 'pass' };
      if (state.step === 'draw') return { type: 'draw', from: 'stock' };
      const [best] = closing(state, seat).filter((option) => !isTaken(state, option.card)).sort((a, b) => a.points - b.points || value(b.card) - value(a.card));
      return { type: best.allowed ? 'knock' : 'discard', card: best.card };
    },

    leave() {},

    player: (state, seat) => ({ total: state.totals[seat], boxes: state.boxes[seat] }),

    view(state, me) {
      const plan = me === null || !state.hands[me].length ? null : planner(state.hands[me])();
      return {
        step: state.step, stock: state.stock.length, discards: state.discards.length, top: state.discards[state.discards.length - 1] || null, refused: state.refused,
        knock: state.knock, doubled: state.doubled, target: state.options.target, totals: state.totals, boxes: state.boxes, drawn: me !== null && state.turn === me && state.drawn ? state.drawn : null, plan,
      };
    },
  });
})();
