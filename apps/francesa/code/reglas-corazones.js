{
  const M = Mesa52;
  const SHIFTS = [1, 3, 2, 0];
  const QUEEN = 'p12';
  const JACK = 'd11';
  const OPENER = 't2';
  const PASSED = 3;

  const isHeart = (card) => M.suitOf(card) === 'h';
  const penalty = (card) => (isHeart(card) ? 1 : card === QUEEN ? 13 : 0);
  const shiftOf = (state) => SHIFTS[(state.round - 1) % SHIFTS.length];

  function playable(state, seat) {
    const hand = state.hands[seat];
    const opening = M.sum(state.tricks) === 0;
    if (opening && hand.includes(OPENER)) return [OPENER];
    const follow = Bazas52.following(hand, state.trick);
    if (follow) return follow;
    const clean = hand.filter((card) => (state.trick.length ? !penalty(card) : !isHeart(card)));
    const restricted = state.trick.length ? opening : !state.broken;
    return restricted && clean.length ? clean : hand.slice();
  }

  function openPlay(state, emit) {
    state.phase = 'play';
    state.turn = state.hands.findIndex((hand) => hand.includes(OPENER));
    emit('phase', { phase: 'play', seat: state.turn });
  }

  function swapCards(state, emit) {
    const shift = shiftOf(state);
    const giver = (seat) => (seat + state.seats - shift) % state.seats;
    state.hands = state.hands.map((hand, seat) => M.without(hand, state.passes[seat]).concat(state.passes[giver(seat)]));
    state.swapped = M.each(state.seats, (seat) => ({ gave: state.passes[seat], got: state.passes[giver(seat)] }));
    emit('swap', { shift });
    state.swapped.forEach((cards, seat) => emit('swapped', { seat, ...cards, to: [seat] }));
    openPlay(state, emit);
  }

  function finishHand(state, emit) {
    const points = state.taken.map((cards) => M.sum(cards.map(penalty)));
    const moon = points.indexOf(26);
    const jack = state.options.jack ? state.taken.findIndex((cards) => cards.includes(JACK)) : -1;
    const added = points.map((value, seat) => (moon < 0 ? value : seat === moon ? 0 : 26) - (seat === jack ? 10 : 0));
    added.forEach((value, seat) => {
      state.totals[seat] += value;
    });
    state.history.push(added);
    M.closeHand(state, emit, { points, added, moon: moon < 0 ? null : moon, jack: jack < 0 ? null : jack, totals: state.totals });
    if (Math.max(...state.totals) < state.options.target) return;
    M.finish(state, emit, M.best(M.present(state), state.totals, (a, b) => a < b), state.totals.slice(), 'target');
  }

  M.define('corazones', {
    playsOn: true,
    options: { target: { values: [50, 100], initial: 50 }, jack: { values: [false, true], initial: false } },
    scores: (state) => state.totals.slice(),

    start(state) {
      state.totals = M.each(state.seats, () => 0);
    },

    deal(state, ctx, emit) {
      M.deal(state, emit, ctx.random.shuffle(M.deck()), () => 13);
      Bazas52.reset(state);
      Object.assign(state, { taken: M.each(state.seats, () => []), passes: M.each(state.seats, () => null), swapped: null, last: null });
      if (!shiftOf(state)) {
        openPlay(state, emit);
        return;
      }
      state.phase = 'pass';
      emit('phase', { phase: 'pass', shift: shiftOf(state) });
    },

    waiting: (state) => (state.phase === 'pass' ? M.everyone(state).filter((seat) => !state.passes[seat]) : [state.turn]),

    actions: {
      pass(state, seat, action, ctx, emit) {
        if (state.phase !== 'pass') throw illegal('wrong_phase');
        state.passes[seat] = M.heldCards(state, seat, action.cards, PASSED, PASSED);
        emit('passed', { seat });
        if (state.passes.every(Boolean)) swapCards(state, emit);
      },
      play(state, seat, action, ctx, emit) {
        if (state.phase !== 'play') throw illegal('wrong_phase');
        const card = M.heldCard(state, seat, action.card);
        if (!playable(state, seat).includes(card)) throw illegal(card !== OPENER && state.hands[seat].includes(OPENER) ? 'must_open' : Bazas52.following(state.hands[seat], state.trick) ? 'must_follow' : state.trick.length ? 'no_points_yet' : 'not_broken');
        const trick = Bazas52.lay(state, seat, card, null, emit);
        if (isHeart(card) && !state.broken) {
          state.broken = true;
          emit('broken', { seat });
        }
        if (!trick) return;
        const { winner, cards } = trick;
        const caught = cards.map((played) => played.card).filter((one) => penalty(one) || (state.options.jack && one === JACK));
        state.taken[winner].push(...caught);
        emit('trick', { winner, cards, points: M.sum(caught.map(penalty)), jack: state.options.jack && caught.includes(JACK) });
        if (!state.hands[winner].length) finishHand(state, emit);
      },
    },

    legal: (state, seat) => (state.phase === 'pass' ? [{ type: 'pass', choose: { min: PASSED, max: PASSED } }] : playable(state, seat).map((card) => ({ type: 'play', card }))),

    auto(state, seat) {
      const risk = (card) => (card === QUEEN ? 30 : M.suitOf(card) === 'p' && M.height(card) > 12 ? 20 : 0) + M.height(card) + (isHeart(card) ? 3 : 0);
      if (state.phase === 'pass') return { type: 'pass', cards: state.hands[seat].slice().sort((a, b) => risk(b) - risk(a)).slice(0, PASSED) };
      const cards = playable(state, seat);
      const follows = state.trick.length && M.suitOf(cards[0]) === M.suitOf(state.trick[0].card);
      return { type: 'play', card: cards.sort((a, b) => (state.trick.length && !follows ? risk(b) - risk(a) : M.height(a) - M.height(b)))[0] };
    },

    player: (state, seat) => ({ tricks: state.tricks[seat], points: M.sum(state.taken[seat].map(penalty)), taken: state.taken[seat], total: state.totals[seat], passed: state.phase === 'pass' && Boolean(state.passes[seat]) }),

    view: (state, me) => ({ ...Bazas52.view(state), shift: shiftOf(state), totals: state.totals, myPass: me === null ? null : state.passes[me], swapped: me === null || !state.swapped ? null : state.swapped[me] }),
  });
}
