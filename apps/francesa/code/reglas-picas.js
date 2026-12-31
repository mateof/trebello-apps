{
  const M = Mesa52;
  const TRUMP = 'p';
  const NIL = 100;
  const BAG_LIMIT = 10;
  const FLOOR = -200;

  const isTrump = (card) => M.suitOf(card) === TRUMP;
  const bySide = (state, values) => [0, 1].map((side) => values[side] + values[side + 2]);
  const scores = (state) => M.each(state.seats, (seat) => state.score[seat % 2]);

  function playable(state, seat) {
    const hand = state.hands[seat];
    const follow = Bazas52.following(hand, state.trick);
    if (follow) return follow;
    const plain = hand.filter((card) => !isTrump(card));
    return !state.trick.length && !state.broken && plain.length ? plain : hand.slice();
  }

  function sideRow(state, side) {
    const seats = [side, side + 2];
    const bid = M.sum(seats.map((seat) => state.bids[seat]));
    const tricks = M.sum(seats.map((seat) => state.tricks[seat]));
    const nils = seats.filter((seat) => state.bids[seat] === 0).map((seat) => ({ seat, made: state.tricks[seat] === 0 }));
    const made = tricks >= bid;
    const extra = made ? tricks - bid : 0;
    const bags = state.bags[side] + extra;
    const fines = Math.floor(bags / BAG_LIMIT);
    const fine = fines ? fines * -NIL : 0;
    const contract = made ? bid * 10 + extra : bid * -10;
    const nil = M.sum(nils.map(({ made: kept }) => (kept ? NIL : -NIL)));
    return { side, bid, tricks, made, extra, contract, nil, nils, fine, bags: bags % BAG_LIMIT, added: contract + nil + fine };
  }

  function finishHand(state, emit) {
    const rows = [0, 1].map((side) => sideRow(state, side));
    for (const { side, bags, added } of rows) {
      state.bags[side] = bags;
      state.score[side] += added;
    }
    state.history.push(rows.map(({ bid, tricks, added }) => ({ bid, tricks, added })));
    M.closeHand(state, emit, { rows, score: state.score, bags: state.bags });
    const [one, two] = state.score;
    if (one === two || (Math.max(one, two) < state.options.target && Math.min(one, two) > FLOOR)) return;
    M.finish(state, emit, one > two ? [0, 2] : [1, 3], scores(state), Math.max(one, two) >= state.options.target ? 'target' : 'floor');
  }

  M.define('picas', {
    teams: true,
    options: { target: { values: [250, 500], initial: 250 } },
    scores,

    start(state) {
      Object.assign(state, { score: [0, 0], bags: [0, 0] });
    },

    deal(state, ctx, emit) {
      M.deal(state, emit, ctx.random.shuffle(M.deck()), () => 13);
      Bazas52.reset(state);
      Object.assign(state, { bids: M.each(state.seats, () => null), phase: 'bid', turn: (state.dealer + 1) % state.seats, last: null });
      emit('phase', { phase: 'bid', seat: state.turn });
    },

    waiting: (state) => [state.turn],

    actions: {
      bid(state, seat, action, ctx, emit) {
        if (state.phase !== 'bid') throw illegal('wrong_phase');
        if (!Number.isInteger(action.tricks) || action.tricks < 0 || action.tricks > 13) throw illegal('bad_bid');
        state.bids[seat] = action.tricks;
        emit('bid', { seat, tricks: action.tricks });
        state.turn = (seat + 1) % state.seats;
        if (state.bids.includes(null)) return;
        state.phase = 'play';
        emit('phase', { phase: 'play', seat: state.turn });
      },
      play(state, seat, action, ctx, emit) {
        if (state.phase !== 'play') throw illegal('wrong_phase');
        const card = M.heldCard(state, seat, action.card);
        if (!playable(state, seat).includes(card)) throw illegal(Bazas52.following(state.hands[seat], state.trick) ? 'must_follow' : 'not_broken');
        const trick = Bazas52.lay(state, seat, card, TRUMP, emit);
        if (isTrump(card) && !state.broken) {
          state.broken = true;
          emit('broken', { seat });
        }
        if (!trick) return;
        emit('trick', trick);
        if (!state.hands[seat].length) finishHand(state, emit);
      },
    },

    legal: (state, seat) => (state.phase === 'bid' ? M.each(14, (tricks) => ({ type: 'bid', tricks })) : playable(state, seat).map((card) => ({ type: 'play', card }))),

    auto(state, seat) {
      if (state.phase === 'bid') {
        const sure = state.hands[seat].filter((card) => M.height(card) > 12 || (isTrump(card) && M.height(card) > 10)).length;
        return { type: 'bid', tricks: Math.max(1, sure) };
      }
      return { type: 'play', card: playable(state, seat).sort((a, b) => Number(isTrump(a)) - Number(isTrump(b)) || M.height(a) - M.height(b))[0] };
    },

    player: (state, seat) => ({ side: seat % 2, partner: (seat + 2) % 4, bid: state.bids[seat], tricks: state.tricks[seat] }),

    view: (state) => ({ ...Bazas52.view(state), trump: TRUMP, bids: state.bids, score: state.score, bags: state.bags, contract: bySide(state, state.bids.map((bid) => bid ?? 0)), won: bySide(state, state.tricks) }),
  });
}
