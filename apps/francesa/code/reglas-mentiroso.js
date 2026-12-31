{
  const M = Mesa52;
  const MOST = 4;
  const WINDOW_MS = 8000;
  const LONGEST = 400;
  const KEPT_CLAIMS = 24;

  const counts = (state) => state.hands.map((hand, seat) => state.heldOnLeaving[seat] ?? hand.length);
  const top = (state) => state.plays[state.plays.length - 1];
  const others = (state, seat) => {
    const list = [];
    for (let next = M.after(state, seat); next !== seat && !list.includes(next); next = M.after(state, next)) list.push(next);
    return list;
  };
  const claimable = (state) => M.RANKS.filter((rank) => !state.gone.includes(rank));

  function rankNow(state) {
    if (state.options.claim === 'next') return state.rank;
    return state.plays.length ? state.rank : null;
  }

  function rise(state) {
    if (state.options.claim !== 'next' || state.gone.length === M.RANKS.length) return;
    do state.rank = (state.rank % 13) + 1;
    while (state.gone.includes(state.rank));
  }

  function win(state, emit, winners, reason) {
    M.finish(state, emit, winners, counts(state), reason);
  }

  function dropFours(state, seat, emit) {
    if (!state.options.fours) return;
    for (const rank of claimable(state)) {
      const cards = state.hands[seat].filter((card) => M.rankOf(card) === rank);
      if (cards.length < 4) continue;
      state.hands[seat] = M.without(state.hands[seat], cards);
      state.gone.push(rank);
      emit('fours', { seat, rank, cards });
    }
  }

  function openTurn(state, seat, emit) {
    state.phase = 'play';
    state.turn = seat;
    state.until = null;
    state.answers = {};
    if (state.options.claim === 'next' && state.gone.includes(state.rank)) rise(state);
    const empty = M.present(state).find((other) => !state.hands[other].length);
    if (empty !== undefined) win(state, emit, [empty], 'empty');
    else if (state.moves >= LONGEST) win(state, emit, M.best(M.present(state), counts(state), (a, b) => a < b), 'limit');
  }

  function reveal(state, by, emit) {
    const { seat: accused, cards, rank } = top(state);
    const lie = cards.some((card) => M.rankOf(card) !== rank);
    const loser = lie ? accused : by;
    const winner = lie ? by : accused;
    const pile = state.plays.flatMap((play) => play.cards);
    const emptied = !lie && !state.hands[accused].length;
    state.last = { type: 'reveal', seat: accused, by, cards, rank, lie, loser, count: pile.length };
    emit('reveal', { seat: accused, by, cards, rank, lie, loser, count: pile.length });
    state.plays = [];
    state.hands[loser].push(...pile);
    emit('hand', { seat: loser, cards: pile, to: [loser] });
    state.history.push({ seat: accused, by, rank, count: cards.length, lie });
    state.history = state.history.slice(-KEPT_CLAIMS);
    if (emptied) {
      win(state, emit, [accused], 'empty');
      return;
    }
    dropFours(state, loser, emit);
    rise(state);
    openTurn(state, winner, emit);
  }

  function believe(state, emit) {
    const { seat } = top(state);
    if (!state.hands[seat].length) {
      win(state, emit, [seat], 'empty');
      return;
    }
    rise(state);
    openTurn(state, M.after(state, seat), emit);
  }

  function resolve(state, emit) {
    for (const seat of others(state, top(state).seat)) {
      if (state.answers[seat] === undefined) return;
      if (state.answers[seat]) {
        reveal(state, seat, emit);
        return;
      }
    }
    believe(state, emit);
  }

  M.define('mentiroso', {
    options: {
      claim: { values: ['same', 'next'], initial: 'same' },
      doubt: { values: ['next', 'all'], initial: 'next' },
      fours: { values: [true, false], initial: true },
    },
    scores: counts,

    start(state) {
      Object.assign(state, { plays: [], gone: [], rank: 1, moves: 0, answers: {}, until: null, heldOnLeaving: {} });
    },

    deal(state, ctx, emit) {
      const cards = ctx.random.shuffle(M.deck());
      const share = Math.floor(52 / state.seats);
      const extra = 52 % state.seats;
      M.deal(state, emit, cards, (seat) => share + ((seat + state.seats - state.dealer - 1) % state.seats < extra ? 1 : 0));
      for (const seat of M.everyone(state)) dropFours(state, seat, emit);
      openTurn(state, M.after(state, state.dealer), emit);
    },

    waiting(state) {
      if (state.phase !== 'doubt') return [state.turn];
      const { seat } = top(state);
      const asked = state.options.doubt === 'all' ? others(state, seat) : [M.after(state, seat)];
      return asked.filter((other) => state.answers[other] === undefined);
    },

    actions: {
      play(state, seat, action, ctx, emit) {
        if (state.phase !== 'play') throw illegal('wrong_phase');
        const cards = M.heldCards(state, seat, action.cards, 1, MOST);
        const fixed = rankNow(state);
        const rank = fixed ?? action.rank;
        if (!claimable(state).includes(rank)) throw illegal('bad_rank');
        state.hands[seat] = M.without(state.hands[seat], cards);
        state.rank = rank;
        state.moves += 1;
        state.plays.push({ seat, cards, rank });
        state.last = { type: 'claim', seat, count: cards.length, rank };
        emit('claim', { seat, count: cards.length, rank, left: state.hands[seat].length });
        if (state.options.doubt === 'all' || !state.hands[seat].length) {
          state.phase = 'doubt';
          state.answers = {};
          state.until = state.options.doubt === 'all' ? ctx.now + WINDOW_MS : null;
          return;
        }
        rise(state);
        openTurn(state, M.after(state, seat), emit);
      },
      doubt(state, seat, action, ctx, emit) {
        if (state.options.doubt === 'all' && state.phase !== 'doubt') throw illegal('wrong_phase');
        if (!state.plays.length) throw illegal('nothing_to_doubt');
        if (state.options.doubt === 'next') {
          reveal(state, seat, emit);
          return;
        }
        state.answers[seat] = true;
        emit('answer', { seat });
        resolve(state, emit);
      },
      trust(state, seat, action, ctx, emit) {
        if (state.phase !== 'doubt') throw illegal('wrong_phase');
        if (state.options.doubt === 'next') {
          believe(state, emit);
          return;
        }
        state.answers[seat] = false;
        emit('answer', { seat });
        resolve(state, emit);
      },
    },

    legal(state, seat) {
      if (state.phase === 'doubt') return [{ type: 'trust' }, { type: 'doubt' }];
      const fixed = rankNow(state);
      const play = { type: 'play', choose: { min: 1, max: Math.min(MOST, state.hands[seat].length) }, ranks: fixed === null ? claimable(state) : [fixed] };
      return state.plays.length && state.options.doubt === 'next' ? [play, { type: 'doubt' }] : [play];
    },

    auto(state, seat) {
      if (state.phase === 'doubt') return { type: 'trust' };
      const hand = state.hands[seat];
      const rank = rankNow(state) ?? M.rankOf(hand[0]);
      const honest = hand.filter((card) => M.rankOf(card) === rank);
      return { type: 'play', rank, cards: honest.length ? honest : hand.slice(0, 1) };
    },

    leave(state, seat, ctx, emit) {
      const accused = state.plays.length ? top(state).seat : null;
      state.heldOnLeaving[seat] = state.hands[seat].length;
      state.hands[seat] = [];
      if (accused === seat) state.plays = [];
      else if (state.phase === 'doubt') {
        if (state.options.doubt === 'all') resolve(state, emit);
        return;
      }
      if (state.phase === 'doubt' || state.turn === seat) openTurn(state, M.after(state, seat), emit);
    },

    player: () => ({}),

    view: (state, me) => ({
      rank: rankNow(state),
      pile: M.sum(state.plays.map((play) => play.cards.length)),
      plays: state.plays.map(({ seat, cards, rank }) => ({ seat, count: cards.length, rank })),
      myPile: state.plays.filter(({ seat }) => seat === me).flatMap(({ cards }) => cards),
      gone: state.gone,
      answered: state.phase === 'doubt' ? Object.keys(state.answers).map(Number) : [],
      until: state.phase === 'doubt' ? state.until : null,
      moves: state.moves,
      longest: LONGEST,
    }),
  });
}
