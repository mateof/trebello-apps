{
  const M = Mesa52;
  const HAND = 7;
  const FORGOT = 2;
  const WILD = 8;

  const isWild = (card) => M.rankOf(card) === WILD;
  const special = (options, card) => ({ 2: options.two, 11: options.jack, 1: options.ace })[M.rankOf(card)] === true;
  const topOf = (state) => state.discard[state.discard.length - 1];

  function valueOf(options, card) {
    if (isWild(card)) return 50;
    if (special(options, card)) return 20;
    return Math.min(10, M.rankOf(card));
  }

  function fits(state, card) {
    if (state.pending) return M.rankOf(card) === 2;
    return isWild(card) || M.suitOf(card) === state.suit || M.rankOf(card) === M.rankOf(topOf(state));
  }

  const playable = (state, seat) => (state.drawn ? [state.drawn] : state.hands[seat]).filter((card) => fits(state, card));

  function take(state, seat, count, ctx, emit, why) {
    const cards = [];
    while (cards.length < count) {
      if (!state.stock.length) {
        if (state.discard.length < 2) break;
        state.stock = ctx.random.shuffle(state.discard.slice(0, -1));
        state.discard = state.discard.slice(-1);
        emit('reshuffle', { count: state.stock.length });
      }
      cards.push(state.stock.pop());
    }
    state.hands[seat].push(...cards);
    emit('draw', { seat, count: cards.length, why });
    if (cards.length) emit('hand', { seat, cards, to: [seat] });
    return cards;
  }

  const advance = (state, times = 1) => {
    state.drawn = null;
    for (let step = 0; step < times; step += 1) state.turn = M.after(state, state.turn, state.direction);
  };

  function finishHand(state, emit, winner, blocked) {
    const points = state.hands.map((hand) => M.sum(hand.map((card) => valueOf(state.options, card))));
    const won = M.sum(points) - points[winner];
    state.totals[winner] += won;
    state.history.push({ winner, won });
    M.closeHand(state, emit, { winner, won, points, hands: state.hands.map((hand) => hand.slice().sort(M.bySuit)), blocked, totals: state.totals });
    if (state.totals[winner] < state.options.target) return;
    M.finish(state, emit, [winner], state.totals.slice(), blocked ? 'blocked' : state.options.target ? 'target' : 'empty');
  }

  function skipTurn(state, seat, emit) {
    emit('pass', { seat });
    state.passes += 1;
    if (state.passes >= M.present(state).length && !state.stock.length && state.discard.length < 2) {
      const points = state.hands.map((hand) => M.sum(hand.map((card) => valueOf(state.options, card))));
      finishHand(state, emit, M.best(M.present(state), points, (a, b) => a < b)[0], true);
      return;
    }
    advance(state);
  }

  M.define('ocholoco', {
    options: {
      target: { values: [0, 100, 200], initial: 0 },
      two: { values: [true, false], initial: true },
      jack: { values: [true, false], initial: true },
      ace: { values: [true, false], initial: true },
      draw: { values: ['one', 'until'], initial: 'one' },
      call: { values: [true, false], initial: true },
    },
    scores: (state) => state.totals.slice(),

    start(state) {
      state.decks = state.seats > 4 ? 2 : 1;
      state.totals = M.each(state.seats, () => 0);
    },

    deal(state, ctx, emit) {
      const stock = M.deal(state, emit, ctx.random.shuffle(M.deck(state.decks)), () => HAND);
      const first = stock.findIndex((card) => !isWild(card) && !special(state.options, card));
      const [open] = stock.splice(first, 1);
      Object.assign(state, { stock, discard: [open], suit: M.suitOf(open), direction: 1, pending: 0, drawn: null, passes: 0, turn: M.after(state, state.dealer), last: null });
      emit('open', { card: open });
    },

    waiting: (state) => [state.turn],

    actions: {
      play(state, seat, action, ctx, emit) {
        const card = M.heldCard(state, seat, action.card);
        if (state.drawn && card !== state.drawn) throw illegal('only_drawn');
        if (!fits(state, card)) throw illegal(state.pending ? 'must_answer_two' : 'no_match');
        if (isWild(card) && !M.SUITS.includes(action.suit)) throw illegal('choose_suit');
        const { options } = state;
        state.hands[seat] = M.without(state.hands[seat], [card]);
        state.discard.push(card);
        state.suit = isWild(card) ? action.suit : M.suitOf(card);
        state.passes = 0;
        state.last = { seat, card, suit: state.suit };
        const left = state.hands[seat].length;
        const called = options.call && left === 1 && action.call === true;
        emit('play', { seat, card, suit: state.suit, wild: isWild(card), left, called });
        if (options.call && left === 1 && !called) take(state, seat, FORGOT, ctx, emit, 'forgot');
        let steps = 1;
        if (special(options, card)) {
          const rank = M.rankOf(card);
          if (rank === 2) state.pending += 2;
          if (rank === 1) {
            state.direction = -state.direction;
            emit('reverse', { direction: state.direction });
          }
          if (rank === 11 || (rank === 1 && M.present(state).length === 2)) {
            emit('skip', { seat: M.after(state, seat, state.direction) });
            steps = 2;
          }
        }
        if (!left) {
          if (state.pending) take(state, M.after(state, seat, state.direction), state.pending, ctx, emit, 'two');
          finishHand(state, emit, seat, false);
          return;
        }
        advance(state, steps);
      },
      draw(state, seat, action, ctx, emit) {
        if (state.drawn) throw illegal('already_drew');
        if (state.pending) {
          take(state, seat, state.pending, ctx, emit, 'two');
          state.pending = 0;
          state.passes = 0;
          advance(state);
          return;
        }
        const stuck = !playable(state, seat).length;
        let found = null;
        for (;;) {
          const [card] = take(state, seat, 1, ctx, emit, 'turn');
          found = card ?? null;
          if (!card || fits(state, card) || state.options.draw === 'one' || !stuck) break;
        }
        if (found) state.passes = 0;
        if (found && fits(state, found) && action.end !== true) {
          state.drawn = found;
          return;
        }
        skipTurn(state, seat, emit);
      },
      pass(state, seat, action, ctx, emit) {
        if (!state.drawn) throw illegal('draw_first');
        skipTurn(state, seat, emit);
      },
    },

    legal(state, seat) {
      const plays = playable(state, seat).map((card) => ({ type: 'play', card, ...(isWild(card) ? { suits: M.SUITS } : {}) }));
      return plays.concat(state.drawn ? { type: 'pass' } : { type: 'draw', count: state.pending || 1 });
    },

    auto(state, seat) {
      if (state.drawn) return { type: 'pass' };
      return { type: 'draw', end: true };
    },

    leave(state, seat) {
      const goes = state.turn === seat;
      state.discard.unshift(...state.hands[seat]);
      state.hands[seat] = [];
      if (goes) advance(state);
    },

    player: (state, seat) => ({ total: state.totals[seat] }),

    view: (state, me) => ({ top: topOf(state), suit: state.suit, direction: state.direction, pending: state.pending, stock: state.stock.length, discarded: state.discard.length, decks: state.decks, drawn: me !== null && state.turn === me ? state.drawn : null, totals: state.totals }),
  });
}
