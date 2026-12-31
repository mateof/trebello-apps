var Holdem = (function () {
  const R = Ronda;
  const STREETS = ['preflop', 'flop', 'turn', 'river'];
  const KINDS = ['high', 'pair', 'two_pair', 'trips', 'straight', 'flush', 'full', 'quads', 'straight_flush'];
  const LEVELS = [10, 15, 25, 50, 75, 100, 150, 200, 300, 400, 600, 800, 1200, 1600, 2500, 4000, 6000, 10000];
  const HANDS_PER_LEVEL = { fast: 4, normal: 7, slow: 12 };
  const DEALT = { preflop: 0, flop: 3, turn: 4, river: 5 };
  const TOP = 28;
  const PLACE = 4;

  const number = (card) => 'phdt'.indexOf(card[0]) * 13 + ((R.rankOf(card) + 11) % 13);

  const straights = new Int8Array(8192).fill(-1);
  for (let mask = 0; mask < 8192; mask += 1) {
    if ((mask & 0x100f) === 0x100f) straights[mask] = 3;
    for (let low = 0; low <= 8; low += 1) if (((mask >> low) & 31) === 31) straights[mask] = low + 4;
  }

  const highest = (mask) => 31 - Math.clz32(mask);

  function bits(mask) {
    let count = 0;
    for (let rest = mask; rest; rest &= rest - 1) count += 1;
    return count;
  }

  function kickers(mask, count, place) {
    let value = 0;
    let rest = mask;
    for (let shift = place; count > 0 && rest; count -= 1, shift -= PLACE) {
      const top = highest(rest);
      value |= top << shift;
      rest ^= 1 << top;
    }
    return value;
  }

  function rate(cards) {
    const suits = [0, 0, 0, 0];
    for (const card of cards) suits[(card / 13) | 0] |= 1 << card % 13;
    const [a, b, c, d] = suits;
    const any = a | b | c | d;
    const four = a & b & c & d;
    const three = (a & b & (c | d)) | (c & d & (a | b));
    const two = (a & b) | (c & d) | ((a | b) & (c | d));
    let flush = 0;
    for (const suit of suits) if (bits(suit) > 4) flush = suit;
    if (flush && straights[flush] >= 0) return (8 << TOP - 4) | (straights[flush] << 16);
    if (four) {
      const top = highest(four);
      return (7 << TOP - 4) | (top << 16) | kickers(any & ~(1 << top), 1, 12);
    }
    if (three) {
      const top = highest(three);
      const pair = two & ~(1 << top);
      if (pair) return (6 << TOP - 4) | (top << 16) | (highest(pair) << 12);
    }
    if (flush) return (5 << TOP - 4) | kickers(flush, 5, 16);
    if (straights[any] >= 0) return (4 << TOP - 4) | (straights[any] << 16);
    if (three) {
      const top = highest(three);
      return (3 << TOP - 4) | (top << 16) | kickers(any & ~(1 << top), 2, 12);
    }
    if (two) {
      const top = highest(two);
      const rest = two & ~(1 << top);
      if (!rest) return (1 << TOP - 4) | (top << 16) | kickers(any & ~(1 << top), 3, 12);
      const low = highest(rest);
      return (2 << TOP - 4) | (top << 16) | (low << 12) | kickers(any & ~(1 << top) & ~(1 << low), 1, 8);
    }
    return kickers(any, 5, 16);
  }

  const kindOf = (value) => KINDS[value >> TOP - 4];

  function choices(list, count) {
    if (!count) return [[]];
    return list.flatMap((item, index) => choices(list.slice(index + 1), count - 1).map((rest) => [item].concat(rest)));
  }

  function bestHand(cards) {
    const value = rate(cards.map(number));
    const best = cards.length <= 5 ? cards : choices(cards, 5).find((five) => rate(five.map(number)) === value);
    return { kind: kindOf(value), value, cards: best };
  }

  const inHand = (state) => state.order.filter((seat) => !state.folded[seat]);
  const withChips = (state) => inHand(state).filter((seat) => state.chips[seat] > 0);

  function blindsAt(state, round) {
    const level = Math.min(LEVELS.length - 1, Math.floor((round - 1) / HANDS_PER_LEVEL[state.options.pace]));
    return { level: level + 1, small: LEVELS[level], big: LEVELS[level] * 2, left: level === LEVELS.length - 1 ? null : HANDS_PER_LEVEL[state.options.pace] - ((round - 1) % HANDS_PER_LEVEL[state.options.pace]) };
  }

  function pay(state, seat, amount) {
    const paid = Math.min(amount, state.chips[seat]);
    state.chips[seat] -= paid;
    state.bets[seat] += paid;
    state.put[seat] += paid;
    return paid;
  }

  function waitingSeats(state) {
    const active = withChips(state);
    if (active.length === 1) {
      const [seat] = active;
      const others = Math.max(0, ...inHand(state).filter((other) => other !== seat).map((other) => state.bets[other]));
      return state.bets[seat] < others ? active : [];
    }
    return active.filter((seat) => state.seen[seat] === null || state.bets[seat] < state.high);
  }

  function pots(state) {
    const live = inHand(state);
    const levels = [...new Set(live.map((seat) => state.put[seat]))].sort((a, b) => a - b);
    let covered = 0;
    const list = levels.map((level, index) => {
      const top = index === levels.length - 1 ? Infinity : level;
      const amount = R.sum(state.put.map((put) => Math.max(0, Math.min(put, top) - covered)));
      covered = level;
      return { amount, seats: live.filter((seat) => state.put[seat] >= level) };
    }).filter((pot) => pot.amount > 0);
    return list.reduce((merged, pot) => {
      const last = merged[merged.length - 1];
      if (last && last.seats.length === pot.seats.length) last.amount += pot.amount;
      else merged.push(pot);
      return merged;
    }, []);
  }

  function giveBack(state, emit) {
    const live = inHand(state);
    const top = live.reduce((best, seat) => (state.put[seat] > state.put[best] ? seat : best), live[0]);
    const second = Math.max(0, ...state.put.filter((_, seat) => seat !== top));
    const amount = state.put[top] - second;
    if (amount <= 0) return null;
    state.put[top] -= amount;
    state.chips[top] += amount;
    state.bets[top] = Math.max(0, state.bets[top] - amount);
    emit('return', { seat: top, amount });
    return { seat: top, amount };
  }

  function share(state, pot, winners) {
    const order = R.from(winners, R.after(winners.slice().sort((a, b) => a - b), state.dealer));
    const each = Math.floor(pot.amount / winners.length);
    let odd = pot.amount - each * winners.length;
    return order.map((seat) => {
      const amount = each + (odd > 0 ? 1 : 0);
      odd -= 1;
      state.chips[seat] += amount;
      return { seat, amount };
    });
  }

  const scores = (state) => state.place.map((place) => place || 1);

  function rankBy(state, seats, first, valueOf) {
    for (const seat of seats) state.place[seat] = first + seats.filter((other) => valueOf(other) > valueOf(seat)).length;
  }

  function endHand(state, emit, summary) {
    const busted = state.order.filter((seat) => state.chips[seat] === 0 && !state.left[seat]);
    const alive = R.present(state).filter((seat) => !busted.includes(seat));
    rankBy(state, busted, alive.length + 1, (seat) => state.began[seat]);
    state.bets = state.bets.map(() => 0);
    state.revealed = true;
    R.closeHand(state, emit, { ...summary, busted, chips: state.chips });
    for (const seat of busted) {
      state.out[seat] = true;
      emit('out', { seat, place: state.place[seat] });
    }
    const limit = state.options.hands;
    if (alive.length === 1) {
      state.place[alive[0]] = 1;
      R.finish(state, emit, alive, scores(state), 'finished');
    } else if (limit && state.round >= limit) {
      rankBy(state, alive, 1, (seat) => state.chips[seat]);
      R.finish(state, emit, alive.filter((seat) => state.place[seat] === 1), scores(state), 'hand_limit');
    }
  }

  function showdown(state, emit, back) {
    const live = inHand(state);
    const rated = {};
    for (const seat of live) rated[seat] = bestHand(state.hands[seat].concat(state.board));
    const first = state.street === 'river' && live.includes(state.aggressor) ? state.aggressor : R.after(live, state.dealer);
    const list = pots(state);
    const open = live.some((seat) => state.chips[seat] === 0);
    const beaten = (seat, shown) => list.every((pot) => !pot.seats.includes(seat) || shown.some((other) => pot.seats.includes(other) && rated[other].value > rated[seat].value));
    for (const seat of R.from(live, first)) {
      const shown = live.filter((other) => state.shown[other]);
      if (!open && beaten(seat, shown)) {
        emit('muck', { seat });
        continue;
      }
      state.shown[seat] = true;
      emit('show', { seat, cards: state.hands[seat], kind: rated[seat].kind, best: rated[seat].cards });
    }
    const paid = list.map((pot) => {
      const best = Math.max(...pot.seats.map((seat) => rated[seat].value));
      const wins = share(state, pot, pot.seats.filter((seat) => rated[seat].value === best));
      return { ...pot, wins };
    });
    for (const [index, pot] of paid.entries()) emit('win', { pot: index, amount: pot.amount, wins: pot.wins });
    const hands = live.filter((seat) => state.shown[seat]).map((seat) => ({ seat, cards: state.hands[seat], kind: rated[seat].kind, best: rated[seat].cards }));
    endHand(state, emit, { kind: 'showdown', board: state.board, pots: paid, hands, back });
  }

  function winUncontested(state, emit) {
    const back = giveBack(state, emit);
    const [seat] = inHand(state);
    const amount = R.sum(state.put);
    state.chips[seat] += amount;
    const wins = [{ seat, amount }];
    emit('win', { pot: 0, amount, wins });
    endHand(state, emit, { kind: 'fold', board: state.board, pots: [{ amount, seats: [seat], wins }], hands: [], back });
  }

  function openStreet(state, emit, street) {
    state.street = street;
    state.bets = state.bets.map(() => 0);
    state.seen = state.seen.map(() => null);
    state.high = 0;
    state.raise = state.blinds.big;
    state.aggressor = null;
    const cards = state.stock.splice(-(DEALT[street] - state.board.length));
    state.board = state.board.concat(cards);
    emit('street', { street, cards, board: state.board });
  }

  function advance(state, seat, emit) {
    if (inHand(state).length === 1) return winUncontested(state, emit);
    let last = seat;
    let back = null;
    while (!waitingSeats(state).length) {
      back = giveBack(state, emit) || back;
      if (state.street === 'river') return showdown(state, emit, back);
      openStreet(state, emit, STREETS[STREETS.indexOf(state.street) + 1]);
      last = state.dealer;
    }
    state.turn = R.after(waitingSeats(state), last);
    return undefined;
  }

  function limits(state, seat) {
    const call = Math.min(state.high - state.bets[seat], state.chips[seat]);
    const max = state.bets[seat] + state.chips[seat];
    const reopened = state.seen[seat] === null || state.high - state.seen[seat] >= state.raise;
    const rivals = withChips(state).some((other) => other !== seat);
    const can = reopened && rivals && max > state.high;
    return { call: Math.max(0, call), can, min: Math.min(max, state.high + state.raise), max };
  }

  function record(state, seat, type, emit, call) {
    const allIn = state.chips[seat] === 0;
    state.history.push({ street: state.street, seat, type, total: state.bets[seat], call, pot: R.sum(state.put), allIn });
    emit('move', { seat, move: type, total: state.bets[seat], call, street: state.street, allIn });
  }

  R.define('holdem', {
    pauseMs: 15000,
    options: {
      stack: { values: [1000, 2000, 4000], initial: 2000 },
      pace: { values: ['fast', 'normal', 'slow'], initial: 'normal' },
      hands: { values: [0, 10, 20, 40], initial: 0 },
    },
    scores,

    start(state) {
      state.chips = R.each(state.seats, () => state.options.stack);
      state.place = R.each(state.seats, () => null);
      state.bigSeat = null;
    },

    dealer(state) {
      const { order } = state;
      const big = state.bigSeat === null ? R.after(order, order.length === 2 ? state.dealer : R.after(order, state.dealer)) : R.after(order, state.bigSeat);
      const before = (seat) => order[(order.indexOf(seat) + order.length - 1) % order.length];
      state.bigSeat = big;
      state.smallSeat = before(big);
      return order.length === 2 ? state.smallSeat : before(state.smallSeat);
    },

    deal(state, ctx, emit) {
      const empty = (value) => R.each(state.seats, () => value);
      Object.assign(state, {
        street: 'preflop', board: [], bets: empty(0), put: empty(0), seen: empty(null), shown: empty(false), revealed: false, history: [], began: state.chips.slice(), aggressor: null,
        folded: R.each(state.seats, (seat) => !state.order.includes(seat)), blinds: blindsAt(state, state.round),
      });
      state.stock = R.dealHands(state, emit, 2, ctx.random.shuffle(R.deck()));
      const small = pay(state, state.smallSeat, state.blinds.small);
      const big = pay(state, state.bigSeat, state.blinds.big);
      state.high = state.blinds.big;
      state.raise = state.blinds.big;
      emit('blinds', { ...state.blinds, smallSeat: state.smallSeat, bigSeat: state.bigSeat, paid: [small, big] });
      advance(state, state.bigSeat, emit);
    },

    waiting: (state) => [state.turn],

    actions: {
      fold(state, seat, action, ctx, emit) {
        const { call } = limits(state, seat);
        if (!call) throw illegal('can_check');
        state.folded[seat] = true;
        record(state, seat, 'fold', emit, call);
        advance(state, seat, emit);
      },
      check(state, seat, action, ctx, emit) {
        if (limits(state, seat).call) throw illegal('must_call');
        state.seen[seat] = state.high;
        record(state, seat, 'check', emit, 0);
        advance(state, seat, emit);
      },
      call(state, seat, action, ctx, emit) {
        const { call } = limits(state, seat);
        if (!call) throw illegal('nothing_to_call');
        pay(state, seat, call);
        state.seen[seat] = state.high;
        record(state, seat, 'call', emit, call);
        advance(state, seat, emit);
      },
      raise(state, seat, action, ctx, emit) {
        const { can, min, max, call } = limits(state, seat);
        if (!can) throw illegal('cannot_raise');
        if (!Number.isInteger(action.amount) || action.amount < min || action.amount > max) throw illegal('bad_amount');
        const type = state.high ? 'raise' : 'bet';
        const more = action.amount - state.high;
        pay(state, seat, action.amount - state.bets[seat]);
        if (more >= state.raise) state.raise = more;
        state.high = action.amount;
        state.seen[seat] = state.high;
        state.aggressor = seat;
        record(state, seat, type, emit, call);
        advance(state, seat, emit);
      },
    },

    meanwhile: {
      show(state, seat, emit) {
        if (state.shown[seat] || !state.hands[seat].length) throw illegal('already_shown');
        state.shown[seat] = true;
        emit('show', { seat, cards: state.hands[seat], kind: null, best: [] });
      },
    },

    idle: (state, seat) => (state.shown[seat] || !state.hands[seat].length ? [] : [{ type: 'show' }]),

    legal(state, seat) {
      const { call, can, min, max } = limits(state, seat);
      const list = call ? [{ type: 'fold' }, { type: 'call', call }] : [{ type: 'check' }];
      return can ? list.concat({ type: 'raise', amount: { min, max } }) : list;
    },

    auto: (state, seat) => ({ type: limits(state, seat).call ? 'fold' : 'check' }),

    leaving(state, seat) {
      const rest = R.present(state);
      state.place[seat] = rest.length + 1;
      if (rest.length > 1 || state.phase === 'between') return;
      state.chips[rest[0]] += R.sum(state.put);
      state.put = state.put.map(() => 0);
      state.bets = state.put.slice();
    },

    leave(state, seat, ctx, emit) {
      if (state.folded[seat]) return;
      state.folded[seat] = true;
      emit('fold', { seat });
      if (inHand(state).length === 1 || state.turn === seat || !waitingSeats(state).length) advance(state, seat, emit);
    },

    player: (state, seat, me) => ({
      chips: state.chips[seat],
      bet: state.bets[seat],
      put: state.put[seat],
      folded: state.folded[seat],
      allIn: !state.folded[seat] && state.phase === 'play' && state.chips[seat] === 0,
      place: state.place[seat],
      shown: state.shown[seat] || (seat === me && state.hands[seat].length > 0) ? state.hands[seat] : null,
    }),

    view(state, me) {
      const mine = me !== null && state.hands[me].length && !state.folded[me];
      return {
        street: state.street, board: state.board, blinds: state.blinds, small: state.smallSeat, big: state.bigSeat, high: state.high, raise: state.raise, put: R.sum(state.put), pots: state.phase === 'play' ? pots(state) : [],
        made: mine ? (({ kind, cards }) => ({ kind, cards }))(bestHand(state.hands[me].concat(state.board))) : null,
        began: state.began, history: state.history,
      };
    },
  });

  return { rate, number, kindOf, straights, KINDS, bestHand };
})();
