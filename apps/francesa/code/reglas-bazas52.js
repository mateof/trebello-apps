var Bazas52 = (function () {
  const { suitOf, height, without } = Mesa52;

  function winning(trick, trump) {
    return trick.reduce((top, played) => {
      if (!top) return played;
      if (suitOf(played.card) === suitOf(top.card)) return height(played.card) > height(top.card) ? played : top;
      return suitOf(played.card) === trump ? played : top;
    }, null);
  }

  function following(hand, trick) {
    const led = hand.filter((card) => trick.length && suitOf(card) === suitOf(trick[0].card));
    return led.length ? led : null;
  }

  function reset(state) {
    Object.assign(state, { trick: [], lastTrick: null, tricks: Mesa52.each(state.seats, () => 0), broken: false });
  }

  function lay(state, seat, card, trump, emit) {
    state.hands[seat] = without(state.hands[seat], [card]);
    state.trick.push({ seat, card });
    state.last = { seat, card };
    emit('play', { seat, card });
    if (state.trick.length < state.seats) {
      state.turn = (seat + 1) % state.seats;
      return null;
    }
    const cards = state.trick;
    const { seat: winner } = winning(cards, trump);
    state.lastTrick = { winner, cards };
    state.tricks[winner] += 1;
    state.trick = [];
    state.turn = winner;
    return state.lastTrick;
  }

  const view = ({ trick, lastTrick, broken }) => ({ trick, lastTrick, broken });

  return { winning, following, reset, lay, view };
})();
