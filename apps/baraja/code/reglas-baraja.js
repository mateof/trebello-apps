var Baraja = (function () {
  const SUITS = ['o', 'c', 'e', 'b'];
  const RANKS = { 40: [1, 2, 3, 4, 5, 6, 7, 10, 11, 12], 48: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] };
  const TRICK_ORDER = [2, 4, 5, 6, 7, 10, 11, 12, 3, 1];
  const TRICK_POINTS = { 1: 11, 3: 10, 12: 4, 11: 3, 10: 2 };
  const PAUSE_MS = 20000;
  const SAME_EXPIRY_MS = 5000;

  const own = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
  const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
  const suitOf = (card) => card[0];
  const rankOf = (card) => Number(card.slice(1));
  const isJoker = (card) => card[0] === 'j';
  const sum = (list) => list.reduce((total, value) => total + value, 0);
  const power = (card) => TRICK_ORDER.indexOf(rankOf(card));
  const points = (card) => TRICK_POINTS[rankOf(card)] || 0;
  const each = (count, make) => Array.from({ length: count }, (_, index) => make(index));

  function deck(size = 40, jokers = 0) {
    const cards = SUITS.flatMap((suit) => RANKS[size].map((rank) => suit + rank));
    return cards.concat(['j1', 'j2'].slice(0, jokers));
  }

  function bySuit(a, b) {
    const suits = SUITS.concat('j');
    return suits.indexOf(suitOf(a)) - suits.indexOf(suitOf(b)) || rankOf(a) - rankOf(b);
  }

  function after(list, seat) {
    const next = list.find((other) => other > seat);
    return next === undefined ? list[0] : next;
  }

  function from(list, first) {
    const sorted = list.slice().sort((a, b) => a - b);
    return sorted.filter((seat) => seat >= first).concat(sorted.filter((seat) => seat < first));
  }

  function normalize(schema, input) {
    const given = isObject(input) ? input : {};
    const out = {};
    for (const key of Object.keys(schema)) {
      const { values, initial } = schema[key];
      out[key] = own(given, key) && values.includes(given[key]) ? given[key] : initial;
    }
    return out;
  }

  const present = (state) => each(state.seats, (seat) => seat).filter((seat) => !state.left[seat] && !state.out[seat]);
  const sideOf = (state, seat) => (state.teams ? seat % 2 : seat);
  const seatsOf = (state, side) => each(state.seats, (seat) => seat).filter((seat) => sideOf(state, seat) === side);
  const sidesIn = (state, seats = state.order) => [...new Set(seats.map((seat) => sideOf(state, seat)))].sort((a, b) => a - b);
  const perSide = (state, value = 0) => each(state.teams ? 2 : state.seats, () => value);
  const bySeat = (state, sideValues) => each(state.seats, (seat) => sideValues[sideOf(state, seat)]);

  function finish(state, emit, sides, scores, reason) {
    const winners = sides.flatMap((side) => seatsOf(state, side)).sort((a, b) => a - b);
    state.result = { winners, draw: sides.length > 1, scores, reason };
    state.phase = 'over';
    emit('gameover', { winners, draw: state.result.draw, scores, reason });
  }

  function leaders(sides, values, better = (a, b) => a > b) {
    const best = sides.reduce((top, side) => (top === null || better(values[side], top) ? values[side] : top), null);
    return sides.filter((side) => values[side] === best);
  }

  function closeHand(state, emit, summary) {
    state.last = { round: state.round, ...summary };
    state.phase = 'between';
    emit('score', summary);
  }

  function heldCard(state, seat, action) {
    if (typeof action.card !== 'string' || !state.hands[seat].includes(action.card)) throw illegal('not_your_card');
    return action.card;
  }

  function without(list, cards) {
    return list.filter((card) => !cards.includes(card));
  }

  function dealHands(state, emit, count, cards) {
    state.hands = each(state.seats, () => []);
    const order = from(state.order, after(state.order, state.dealer));
    for (const seat of order) state.hands[seat] = cards.splice(-(typeof count === 'number' ? count : count(order.indexOf(seat))));
    emit('deal', { dealer: state.dealer, counts: state.hands.map((hand) => hand.length) });
    for (const seat of order) emit('hand', { seat, cards: state.hands[seat].slice(), to: [seat] });
    return cards;
  }

  function winning(trick, trump) {
    return trick.reduce((best, played) => {
      if (!best) return played;
      const same = suitOf(played.card) === suitOf(best.card);
      if (same) return power(played.card) > power(best.card) ? played : best;
      return suitOf(played.card) === trump ? played : best;
    }, null);
  }

  function playable(hand, trick, trump, strict) {
    if (!trick.length) return hand.slice();
    const led = suitOf(trick[0].card);
    const best = winning(trick, trump).card;
    const over = (cards, fallback) => {
      const higher = cards.filter((card) => power(card) > power(best));
      return higher.length ? higher : fallback;
    };
    const follow = hand.filter((card) => suitOf(card) === led);
    if (follow.length) return strict && suitOf(best) === led ? over(follow, follow) : follow;
    const trumps = hand.filter((card) => suitOf(card) === trump);
    if (!strict || !trumps.length) return hand.slice();
    return suitOf(best) === trump ? over(trumps, hand.slice()) : trumps;
  }

  function cheapest(cards, trump) {
    const cost = (card) => points(card) * 10 + (suitOf(card) === trump ? 25 : 0) + power(card) / 10;
    return cards.slice().sort((a, b) => cost(a) - cost(b))[0];
  }

  function layTrick(state, seat, card, emit) {
    state.hands[seat] = without(state.hands[seat], [card]);
    state.trick.push({ seat, card });
    emit('play', { seat, card });
    if (state.trick.length < state.order.length) {
      state.turn = after(state.order, seat);
      return null;
    }
    const cards = state.trick;
    const { seat: winner } = winning(cards, state.trump.suit);
    const value = sum(cards.map((played) => points(played.card)));
    state.lastTrick = { winner, cards, points: value };
    state.piles[winner] = state.piles[winner].concat(cards.map((played) => played.card));
    state.tricks[winner] += 1;
    state.trick = [];
    state.turn = winner;
    emit('trick', { winner, cards, points: value });
    return state.lastTrick;
  }

  function resetTricks(state) {
    state.trick = [];
    state.lastTrick = null;
    state.piles = each(state.seats, () => []);
    state.tricks = each(state.seats, () => 0);
  }

  function drawAround(state, first, emit) {
    for (const seat of from(state.order, first)) {
      const card = state.stock.pop();
      const open = card === state.trump.card;
      state.hands[seat].push(card);
      if (open) state.trump.seat = seat;
      emit('draw', { seat, from: 'stock', count: 1, ...(open ? { card } : {}) });
      emit('hand', { seat, cards: [card], to: [seat] });
    }
  }

  function pairMelds(state, seat) {
    const holds = (card) => state.hands[seat].includes(card);
    return SUITS.filter((suit) => holds(suit + 12) && holds(suit + 11) && !state.melds.some((meld) => meld.meld === suit))
      .map((suit) => ({ meld: suit, value: suit === state.trump.suit ? 40 : 20 }));
  }

  function swapCard(state, seat, mode) {
    if (mode === 'none' || !state.stock.length || state.trick.length || !state.lastTrick || state.turn !== seat) return null;
    const { suit, card } = state.trump;
    const above = power(card) > power(suit + 7);
    const needed = above ? suit + 7 : mode === 'seven_two' && rankOf(card) !== 2 ? suit + 2 : null;
    return needed && state.hands[seat].includes(needed) ? needed : null;
  }

  function doSwap(state, seat, mode, emit) {
    const gave = swapCard(state, seat, mode);
    if (!gave) throw illegal('cannot_swap');
    const took = state.trump.card;
    state.hands[seat] = without(state.hands[seat], [gave]).concat(took);
    state.stock[0] = gave;
    state.trump.card = gave;
    emit('swap', { seat, gave, took });
  }

  function trickView(state) {
    return { trump: state.trump, trick: state.trick, lastTrick: state.lastTrick, tricks: state.tricks };
  }

  function define(id, spec) {
    const ready = (state) => (state.phase === 'between' && state.pause ? present(state).filter((seat) => state.pause.ready.includes(seat)) : []);

    const waiting = (state) => {
      if (state.result) return [];
      return state.phase === 'between' ? present(state).filter((seat) => !ready(state).includes(seat)) : spec.waiting(state);
    };

    const collector = () => {
      const events = [];
      return { events, emit: (type, data) => events.push(JSON.parse(JSON.stringify({ type, ...data }))) };
    };

    function nextHand(state, ctx, emit) {
      state.pause = null;
      state.expired = null;
      state.order = present(state);
      state.round += 1;
      state.dealer = after(state.order, state.dealer);
      if (spec.dealer) state.dealer = spec.dealer(state);
      state.phase = 'play';
      emit('round', { round: state.round, dealer: state.dealer, order: state.order });
      spec.deal(state, ctx, emit);
    }

    function perform(state, seat, action, ctx, emit) {
      if (!own(spec.actions, action.type)) throw illegal('unknown_action');
      spec.actions[action.type](state, seat, action, ctx, emit, nextHand);
    }

    function playAbsent(state, ctx, emit) {
      while (!state.result && state.phase !== 'between') {
        const absent = waiting(state).find((seat) => state.left[seat]);
        if (absent === undefined) return;
        perform(state, absent, spec.auto(state, absent), ctx, emit);
      }
    }

    function settle(state, ctx, emit) {
      playAbsent(state, ctx, emit);
      if (state.result || state.phase !== 'between') return;
      if (!state.pause) state.pause = { until: ctx.now + PAUSE_MS, ready: [] };
      if (waiting(state).length) return;
      nextHand(state, ctx, emit);
      settle(state, ctx, emit);
    }

    defineGame(id, {
      options(input, info) {
        const options = normalize(spec.options, input);
        return spec.adjust ? spec.adjust(options, info.seats) : options;
      },

      setup(ctx) {
        const { events, emit } = collector();
        const state = {
          game: id,
          seats: ctx.seats,
          options: ctx.options,
          teams: Boolean(spec.teams && spec.teams(ctx.options, ctx.seats)),
          phase: 'play',
          round: 0,
          dealer: ctx.random.int(ctx.seats),
          left: each(ctx.seats, () => false),
          out: each(ctx.seats, () => false),
          order: [],
          last: null,
          result: null,
          pause: null,
          expired: null,
        };
        spec.start(state, ctx);
        nextHand(state, ctx, emit);
        return { state, events };
      },

      act(state, action, ctx) {
        if (!isObject(action) || !own(action, 'type') || typeof action.type !== 'string') throw illegal('bad_action');
        if (state.result) throw illegal('game_over');
        if (!waiting(state).includes(ctx.seat)) throw illegal('not_your_turn');
        const { events, emit } = collector();
        if (state.phase === 'between') {
          if (action.type !== 'continue') throw illegal('not_now');
          state.pause.ready.push(ctx.seat);
        } else {
          if (action.type === 'continue') throw illegal('not_now');
          perform(state, ctx.seat, action, ctx, emit);
        }
        settle(state, ctx, emit);
        return { state, events };
      },

      timeout(state, seat, ctx) {
        const { events, emit } = collector();
        if (!waiting(state).includes(seat)) return { state, events };
        if (state.expired && ctx.now - state.expired.at < SAME_EXPIRY_MS && state.expired.seats.includes(seat)) {
          state.expired.seats = without(state.expired.seats, [seat]);
          return { state, events };
        }
        if (state.phase === 'between') {
          const seats = without(waiting(state), [seat]);
          nextHand(state, ctx, emit);
          state.expired = { at: ctx.now, seats };
        } else perform(state, seat, spec.auto(state, seat), ctx, emit);
        settle(state, ctx, emit);
        return { state, events };
      },

      leave(state, seat, ctx) {
        const { events, emit } = collector();
        if (state.result || !Number.isInteger(seat) || seat < 0 || seat >= state.seats || state.left[seat]) return { state, events };
        state.left[seat] = true;
        emit('left', { seat });
        if (state.out[seat]) return { state, events };
        const rest = present(state);
        if (state.teams || rest.length <= 1) {
          const sides = sidesIn(state, rest).filter((side) => !state.teams || side !== sideOf(state, seat));
          finish(state, emit, sides, spec.scores(state), 'abandoned');
          return { state, events };
        }
        const leaving = state.phase === 'between' ? spec.leaveBetween : spec.leave;
        if (leaving) leaving(state, seat, ctx, emit);
        settle(state, ctx, emit);
        return { state, events };
      },

      turn: waiting,

      result: (state) => state.result,

      timer: (state, ctx) => (state.phase === 'between' ? Math.max(0, state.pause.until - ctx.now) : undefined),

      view(state, seat) {
        const me = Number.isInteger(seat) && seat >= 0 && seat < state.seats ? seat : null;
        const turn = waiting(state);
        const mine = me !== null && turn.includes(me);
        return {
          game: id,
          phase: state.phase,
          round: state.round,
          dealer: state.dealer,
          order: state.order,
          me,
          turn,
          teams: state.teams,
          sides: perSide(state).map((_, side) => seatsOf(state, side)),
          options: state.options,
          players: each(state.seats, (other) => ({
            seat: other,
            side: sideOf(state, other),
            partner: state.teams ? (other + 2) % 4 : null,
            cards: state.hands[other].length,
            left: state.left[other],
            out: state.out[other],
            ...(spec.player ? spec.player(state, other, me) : {}),
          })),
          hand: me === null ? [] : state.hands[me].slice().sort(bySuit),
          legal: !mine ? [] : state.phase === 'between' ? [{ type: 'continue' }] : spec.legal(state, me),
          ...spec.view(state, me),
          ready: ready(state),
          last: state.last,
          result: state.result,
        };
      },
    });
  }

  return {
    SUITS, RANKS, own, isObject, suitOf, rankOf, isJoker, sum, power, points, each, deck, bySuit, after, from, present, sideOf, seatsOf, sidesIn, perSide, bySeat,
    finish, leaders, closeHand, heldCard, without, dealHands, winning, playable, cheapest, layTrick, resetTricks, drawAround, pairMelds, swapCard, doSwap, trickView, define,
  };
})();
