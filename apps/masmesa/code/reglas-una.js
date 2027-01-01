(() => {
  const { COLORS, SKIP, REVERSE, DRAW_TWO, DRAW_FOUR, colorOf, faceOf, isWild, isNumber, without, handPoints } = Una;
  const RULES = {
    stack: { values: [true, false], classic: false, house: true },
    draw: { values: ['one', 'until'], classic: 'one', house: 'until' },
    wild: { values: [true, false], classic: true, house: false },
    call: { values: ['auto', 'catch', 'off'], classic: 'auto', house: 'auto' },
    jump: { values: [true, false], classic: false, house: false },
    hands: { values: [true, false], classic: false, house: true },
    same: { values: [true, false], classic: false, house: false },
    end: { values: [true, false], classic: true, house: true },
    cards: { values: [5, 7, 10], classic: 7, house: 7 },
    final: { values: ['one', 200, 500, 'last'], classic: 'one', house: 'one' },
  };
  const PRESET_CALLS = ['auto', 'catch'];
  const TWO_DECKS_FROM = 8;
  const FORGOT = 2;
  const WRONG_CHALLENGE = 2;
  const CHALLENGE_MS = 20000;
  const SUMMARY_MS = 12000;
  const CATCH_MS = 5000;
  const CATCH_GRACE_MS = 1000;
  const SHORTEST_LIMIT = 600;
  const TURNS_EACH = 60;
  const LAST_ROUND = 60;
  const sum = (list) => list.reduce((total, value) => total + value, 0);
  const seatsOf = (flags) => flags.flatMap((flag, seat) => (flag ? [seat] : []));
  const present = (state) => state.left.map((left) => !left);
  const inPlay = (state) => state.left.map((left, seat) => !left && state.place[seat] === null);
  const follow = (state, seat, steps = 1) => Una.follow(inPlay(state), seat, state.direction, steps);
  const topOf = (state) => state.discard[state.discard.length - 1];
  const limitOf = (state) => Math.max(SHORTEST_LIMIT, TURNS_EACH * seatsOf(inPlay(state)).length);
  const stillAlone = (state, { seat }) => inPlay(state)[seat] && state.hands[seat].length === 1;
  const catchable = (state, ctx) => state.alone.filter(({ until }) => ctx.now < until + CATCH_GRACE_MS);
  const identical = (one, other) => !isWild(one) && colorOf(one) === colorOf(other) && faceOf(one) === faceOf(other);
  const byPoints = (options) => options.final === 200 || options.final === 500;

  function readOptions(input) {
    const known = Object.keys(RULES).some((rule) => Mesa.own(input, rule) && RULES[rule].values.includes(input[rule]));
    const mode = Mesa.choice(input, 'mode', ['classic', 'house', 'custom'], known ? 'custom' : 'classic');
    const preset = mode === 'house' ? 'house' : 'classic';
    const rules = Object.entries(RULES).map(([rule, { values, [preset]: value }]) => [rule, mode === 'custom' ? Mesa.choice(input, rule, values, value) : value]);
    const chosen = { mode, ...Object.fromEntries(rules) };
    if (mode !== 'custom') chosen.call = Mesa.choice(input, 'presetCall', PRESET_CALLS, Mesa.choice(input, 'call', PRESET_CALLS, chosen.call));
    return chosen;
  }

  function fits(state, card, options) {
    const face = faceOf(card);
    if (state.debt) return options.stack && (face === DRAW_FOUR || (face === DRAW_TWO && state.debtKind === DRAW_TWO));
    return isWild(card) || colorOf(card) === state.color || face === faceOf(topOf(state));
  }

  const endsOnSpecial = (hand, cards, options) => !options.end && cards.length === hand.length && !isNumber(cards[0]);
  const canPlay = (state, seat, card, options) => fits(state, card, options) && !endsOnSpecial(state.hands[seat], [card], options);
  const swapsHands = (hand, cards, options) => options.hands && faceOf(cards[0]) === '7' && cards.length < hand.length;

  function keepAlone(state) {
    state.alone = state.alone.filter((item) => stillAlone(state, item));
  }

  function drawCards(state, seat, count, why, ctx, emit, enough = () => false) {
    const cards = [];
    while (cards.length < count) {
      if (!state.stock.length) {
        if (state.discard.length < 2) break;
        state.stock = ctx.random.shuffle(state.discard.slice(0, -1));
        state.discard = state.discard.slice(-1);
        emit('reshuffle', { count: state.stock.length });
      }
      const card = state.stock.pop();
      cards.push(card);
      state.hands[seat].push(card);
      if (enough(card)) break;
    }
    if (!cards.length) return cards;
    keepAlone(state);
    emit('draw', { seat, count: cards.length, why });
    emit('hand', { seat, cards }, [seat]);
    return cards;
  }

  function dropDebt(state) {
    Object.assign(state, { phase: 'play', debt: 0, debtKind: null, claim: null });
  }

  function payDebt(state, seat, extra, why, ctx, emit) {
    const { debt } = state;
    dropDebt(state);
    drawCards(state, seat, debt + extra, why, ctx, emit);
  }

  function deal(state, ctx, emit) {
    const seats = present(state);
    const stock = ctx.random.shuffle(Una.deck(state.decks));
    state.dealer = state.round ? Una.follow(seats, state.dealer, 1) : ctx.random.int(ctx.seats);
    state.round += 1;
    state.hands = seats.map((seated) => (seated ? stock.splice(-ctx.options.cards) : []));
    const [open] = stock.splice(stock.findIndex(isNumber), 1);
    dropDebt(state);
    Object.assign(state, { stock, discard: [open], color: colorOf(open), direction: 1, place: seats.map(() => null), drawn: null, chance: null, alone: [], passes: 0, turns: 0, last: null, summary: null, waiting: [] });
    state.current = follow(state, state.dealer);
    emit('deal', { round: state.round, seat: state.dealer });
    state.hands.forEach((cards, seat) => cards.length && emit('hand', { seat, cards: [...cards] }, [seat]));
    emit('open', { card: open });
  }

  function summarize(state, reason, winner, points, won, emit) {
    state.summary = { round: state.round, reason, winner, won, points, counts: state.hands.map((hand) => hand.length), place: [...state.place], totals: [...state.totals] };
    Object.assign(state, { drawn: null, chance: null, alone: [] });
    emit('score', state.summary);
  }

  function closeHand(state, winner, reason, ctx, emit) {
    const points = state.hands.map(handPoints);
    const won = sum(points) - points[winner];
    const { final } = ctx.options;
    dropDebt(state);
    state.totals[winner] += won;
    Mesa.record(state, { winner, won });
    summarize(state, reason, winner, points, won, emit);
    const seats = seatsOf(present(state));
    const reached = byPoints(ctx.options) && state.totals[winner] >= final;
    if (!byPoints(ctx.options) || reached) {
      state.phase = 'summary';
      Mesa.finish(state, emit, [winner], reached ? 'target' : reason, [...state.totals]);
    } else if (state.round >= LAST_ROUND) {
      const top = Math.max(...seats.map((seat) => state.totals[seat]));
      state.phase = 'summary';
      Mesa.finish(state, emit, seats.filter((seat) => state.totals[seat] === top), 'limit', [...state.totals]);
    } else {
      Mesa.rest(state, seats, ctx);
      state.restUntil = ctx.now + SUMMARY_MS;
    }
  }

  function goOut(state, seat, emit) {
    state.place[seat] = 1 + state.place.filter((place) => place !== null).length;
    emit('out', { seat, place: state.place[seat] });
  }

  function closePlaces(state, rest, reason, emit) {
    const points = state.hands.map(handPoints);
    for (const seat of rest) goOut(state, seat, emit);
    dropDebt(state);
    summarize(state, reason, state.place.indexOf(1), points, 0, emit);
    state.phase = 'summary';
    Mesa.finish(state, emit, [state.place.indexOf(1)], reason, state.place.map((place) => (place === null ? 0 : state.place.length - place)));
  }

  function fromLightest(state) {
    const points = state.hands.map(handPoints);
    const fromDealer = (seat) => (seat - state.dealer - 1 + state.hands.length) % state.hands.length;
    return seatsOf(inPlay(state)).sort((one, other) => points[one] - points[other] || state.hands[one].length - state.hands[other].length || fromDealer(one) - fromDealer(other));
  }

  function closeEarly(state, reason, ctx, emit) {
    const order = fromLightest(state);
    if (ctx.options.final === 'last') closePlaces(state, order, reason, emit);
    else closeHand(state, order[0], reason, ctx, emit);
  }

  function advance(state, seat, steps) {
    state.current = follow(state, seat, steps);
    state.drawn = null;
    state.turns += 1;
  }

  function checkLimit(state, ctx, emit) {
    if (state.turns >= limitOf(state)) closeEarly(state, 'limit', ctx, emit);
  }

  function endTurn(state, seat, ctx, emit) {
    advance(state, seat, 1);
    checkLimit(state, ctx, emit);
  }

  function askForDebt(state, ctx, emit) {
    if (state.claim) {
      state.phase = 'challenge';
      state.answerUntil = ctx.now + CHALLENGE_MS;
    } else {
      state.phase = 'play';
      if (state.debt && !ctx.options.stack) {
        const { current } = state;
        payDebt(state, current, 0, 'debt', ctx, emit);
        advance(state, current, 1);
      }
    }
  }

  function readPlay(state, action, ctx) {
    const { seat, options } = ctx;
    const hand = state.hands[seat];
    const cards = Mesa.list(action, 'cards', 1, hand.length, 'bad_cards');
    if (new Set(cards).size !== cards.length) Mesa.fail('bad_cards');
    if (cards.some((card) => !hand.includes(card))) Mesa.fail('not_your_card');
    if (state.drawn && (cards.length > 1 || cards[0] !== state.drawn)) Mesa.fail('only_drawn');
    if (cards.length > 1 && (!options.same || cards.some((card) => faceOf(card) !== faceOf(cards[0])))) Mesa.fail('not_same');
    if (!fits(state, cards[0], options)) Mesa.fail(state.debt ? 'must_answer' : 'no_match');
    if (endsOnSpecial(hand, cards, options)) Mesa.fail('no_special_end');
    const color = isWild(cards[0]) ? Mesa.word(action, 'color', COLORS, 'choose_color') : colorOf(cards[cards.length - 1]);
    const partner = swapsHands(hand, cards, options) ? Mesa.int(action, 'with', 0, ctx.seats - 1, 'choose_player') : null;
    if (partner !== null && (partner === seat || !inPlay(state)[partner])) Mesa.fail('choose_player');
    return { cards, color, partner };
  }

  function addDebt(state, seat, face, cards, before, options) {
    const fresh = !state.debt;
    state.debt += (face === DRAW_FOUR ? 4 : 2) * cards.length;
    state.debtKind = face;
    const count = state.hands[seat].length;
    if (face === DRAW_FOUR && fresh && options.wild && count) state.claim = { seat, color: before, count, guilty: Una.countColor(state.hands[seat], before) > 0 };
  }

  function turnSteps(state, seat, face, count, emit) {
    const pair = seatsOf(inPlay(state)).length === 2;
    if (face === SKIP || (face === REVERSE && pair)) return 1 + count;
    if (face === REVERSE && count % 2) {
      state.direction = -state.direction;
      emit('reverse', { direction: state.direction });
    }
    return 1;
  }

  function moveHands(state, seat, face, partner, emit) {
    const hands = [...state.hands];
    if (partner !== null) {
      state.hands[seat] = hands[partner];
      state.hands[partner] = hands[seat];
      emit('swap', { seat, with: partner });
    } else if (face === '0') {
      for (const from of seatsOf(inPlay(state))) state.hands[follow(state, from)] = hands[from];
      emit('rotate', { direction: state.direction });
    }
    keepAlone(state);
  }

  function openWindows(state, seat, card, { alone, called }, ctx) {
    const { options } = ctx;
    const movesHands = options.hands && ['7', '0'].includes(faceOf(card));
    if (options.jump && isNumber(card) && !movesHands && seatsOf(inPlay(state)).filter((other) => other !== seat).length > 1) state.chance = { seat };
    if (options.call === 'catch' && alone && state.hands[seat].length === 1) state.alone.push({ seat, until: ctx.now + CATCH_MS, called });
  }

  function putDown(state, { cards, color, partner, calls, jumped }, ctx, emit) {
    const { seat, options } = ctx;
    const face = faceOf(cards[0]);
    const before = state.color;
    state.hands[seat] = without(state.hands[seat], cards);
    state.discard.push(...cards);
    state.alone = state.alone.filter((item) => item.seat !== seat);
    Object.assign(state, { color, claim: null, passes: 0, last: { seat, type: 'play', cards } });
    const left = state.hands[seat].length;
    const called = options.call !== 'off' && left === 1 && calls;
    emit('play', { seat, cards, color, left, called, ...(jumped && { jumped }) });
    if (face === DRAW_TWO || face === DRAW_FOUR) addDebt(state, seat, face, cards, before, options);
    const steps = turnSteps(state, seat, face, cards.length, emit);
    if (!left) {
      if (options.final !== 'last') {
        if (state.debt) payDebt(state, follow(state, seat), 0, 'debt', ctx, emit);
        closeHand(state, seat, 'empty', ctx, emit);
        return;
      }
      goOut(state, seat, emit);
      const rest = seatsOf(inPlay(state));
      if (rest.length === 1) {
        closePlaces(state, rest, 'last', emit);
        return;
      }
    } else if (options.hands) moveHands(state, seat, face, partner, emit);
    if (options.call === 'auto' && left === 1 && !called) drawCards(state, seat, FORGOT, 'forgot', ctx, emit);
    openWindows(state, seat, cards[cards.length - 1], { alone: left === 1, called }, ctx);
    if (steps > 1) emit('skip', { seats: Array.from({ length: steps - 1 }, (_nothing, index) => follow(state, seat, index + 1)) });
    advance(state, seat, steps);
    askForDebt(state, ctx, emit);
    if (!left) state.turns = 0;
    checkLimit(state, ctx, emit);
  }

  function play(state, action, ctx, emit) {
    putDown(state, { ...readPlay(state, action, ctx), calls: action.call === true }, ctx, emit);
  }

  function jump(state, action, ctx, emit) {
    if (!ctx.options.jump) Mesa.fail('unknown_action');
    if (!state.chance) Mesa.fail('too_late');
    if (state.chance.seat === ctx.seat) Mesa.fail('not_your_turn');
    const card = Mesa.word(action, 'card', state.hands[ctx.seat], 'not_your_card');
    if (!identical(card, topOf(state))) Mesa.fail('no_match');
    state.chance = null;
    putDown(state, { cards: [card], color: colorOf(card), partner: null, calls: action.call === true, jumped: true }, ctx, emit);
  }

  function catchForgetful(state, action, ctx, emit) {
    const { seat: by, options } = ctx;
    if (options.call !== 'catch') Mesa.fail('unknown_action');
    const seat = Mesa.int(action, 'seat', 0, ctx.seats - 1, 'choose_player');
    if (seat === by) Mesa.fail('choose_player');
    const found = catchable(state, ctx).find((item) => item.seat === seat);
    if (!found) Mesa.fail('too_late');
    if (found.called) Mesa.fail('did_call');
    state.alone = state.alone.filter((item) => item !== found);
    emit('catch', { seat, by });
    drawCards(state, seat, FORGOT, 'caught', ctx, emit);
  }

  function callLate(state, action, ctx, emit) {
    const { seat, options } = ctx;
    if (options.call !== 'catch') Mesa.fail('unknown_action');
    const mine = catchable(state, ctx).find((item) => item.seat === seat);
    if (!mine) Mesa.fail('too_late');
    if (mine.called) Mesa.fail('already_called');
    mine.called = true;
    emit('call', { seat });
  }

  function seatsOutOfTurn(state, ctx) {
    const open = catchable(state, ctx).length > 0;
    return open || state.chance ? seatsOf(inPlay(state)).filter((seat) => open || seat !== state.chance.seat) : [];
  }

  function jumpsOf(state, seat) {
    if (!state.chance || seat === null || seat === state.current || seat === state.chance.seat) return null;
    const cards = state.hands[seat].filter((card) => identical(card, topOf(state)));
    return cards.length ? cards : null;
  }

  function endDraw(state, seat, drawn, ctx, emit) {
    state.passes = drawn.length ? 0 : state.passes + 1;
    emit('pass', { seat });
    if (state.passes >= seatsOf(inPlay(state)).length) closeEarly(state, 'blocked', ctx, emit);
    else endTurn(state, seat, ctx, emit);
  }

  function draw(state, action, ctx, emit) {
    const { seat, options } = ctx;
    if (state.drawn) Mesa.fail('already_drew');
    if (state.debt) {
      state.last = { seat, type: 'draw', count: state.debt };
      payDebt(state, seat, 0, 'debt', ctx, emit);
      endTurn(state, seat, ctx, emit);
      return;
    }
    const playable = (card) => canPlay(state, seat, card, options);
    const count = options.draw === 'until' && !state.hands[seat].some(playable) ? Infinity : 1;
    const drawn = drawCards(state, seat, count, 'turn', ctx, emit, playable);
    const found = drawn[drawn.length - 1];
    state.last = { seat, type: 'draw', count: drawn.length };
    if (found && playable(found)) {
      state.drawn = found;
      state.passes = 0;
    } else endDraw(state, seat, drawn, ctx, emit);
  }

  function pass(state, action, ctx, emit) {
    const { seat } = ctx;
    if (!state.drawn) Mesa.fail('draw_first');
    state.last = { seat, type: 'pass' };
    emit('pass', { seat });
    endTurn(state, seat, ctx, emit);
  }

  function challenge(state, action, ctx, emit) {
    const { seat } = ctx;
    if (!state.claim) Mesa.fail('no_challenge');
    const { seat: against, guilty: won } = state.claim;
    state.last = { seat, type: 'challenge', against, won };
    emit('challenge', { seat, against, won });
    payDebt(state, won ? against : seat, won ? 0 : WRONG_CHALLENGE, 'challenge', ctx, emit);
    if (!won) endTurn(state, seat, ctx, emit);
  }

  function proceed(state, seat, ctx, emit) {
    emit('continue', { seat });
    if (Mesa.wake(state, seat)) deal(state, ctx, emit);
  }

  const whilePlaying = (work) => (state, action, ctx, emit) => {
    if (state.phase === 'summary') Mesa.fail('wrong_phase');
    state.chance = null;
    work(state, action, ctx, emit);
  };

  function timeout(state, seat, ctx, emit) {
    state.chance = null;
    if (state.phase === 'summary') proceed(state, seat, ctx, emit);
    else if (state.drawn) pass(state, null, ctx, emit);
    else if (state.debt) draw(state, null, ctx, emit);
    else {
      const drawn = drawCards(state, seat, 1, 'turn', ctx, emit);
      state.last = { seat, type: 'draw', count: drawn.length };
      endDraw(state, seat, drawn, ctx, emit);
    }
  }

  function leave(state, seat, ctx, emit) {
    if (state.left[seat]) return;
    const wasPlaying = state.place[seat] === null;
    state.left[seat] = true;
    emit('leave', { seat });
    if (state.phase === 'summary') {
      const rest = seatsOf(present(state));
      if (rest.length === 1) Mesa.finish(state, emit, rest, 'abandon', [...state.totals]);
      else if (Mesa.wake(state, seat)) deal(state, ctx, emit);
      return;
    }
    if (!wasPlaying) return;
    state.discard.unshift(...state.hands[seat]);
    state.hands[seat] = [];
    Object.assign(state, { turns: 0, passes: 0, chance: null });
    keepAlone(state);
    const rest = seatsOf(inPlay(state));
    if (rest.length === 1) {
      if (ctx.options.final === 'last') closePlaces(state, rest, 'abandon', emit);
      else {
        dropDebt(state);
        state.alone = [];
        Mesa.finish(state, emit, rest, 'abandon', [...state.totals]);
      }
    } else if (state.current === seat) {
      dropDebt(state);
      state.drawn = null;
      state.current = follow(state, seat);
    } else if (state.claim && state.claim.seat === seat) {
      state.claim = null;
      askForDebt(state, ctx, emit);
    }
  }

  function waysToPlay(state, seat, cards, options) {
    if (isWild(cards[0])) return COLORS.map((color) => ({ type: 'play', cards, color }));
    if (!swapsHands(state.hands[seat], cards, options)) return [{ type: 'play', cards }];
    return seatsOf(inPlay(state)).filter((other) => other !== seat).map((other) => ({ type: 'play', cards, with: other }));
  }

  function legal(state, seat, ctx) {
    const { options } = ctx;
    if (state.phase === 'summary') return [{ type: 'continue' }];
    const hand = state.hands[seat];
    const firsts = (state.drawn ? [state.drawn] : hand).filter((card) => canPlay(state, seat, card, options));
    const groups = options.same && !state.drawn ? firsts.map((card) => [card, ...hand.filter((other) => other !== card && faceOf(other) === faceOf(card))]).filter((cards) => cards.length > 1 && !endsOnSpecial(hand, cards, options)) : [];
    return [...firsts.map((card) => [card]), ...groups].flatMap((cards) => waysToPlay(state, seat, cards, options)).concat({ type: state.drawn ? 'pass' : 'draw' }, state.claim ? { type: 'challenge' } : []);
  }

  Mesa.define('una', {
    options: readOptions,
    setup(ctx, emit) {
      const each = (value) => Array(ctx.seats).fill(value);
      const state = Mesa.base({ round: 0, decks: ctx.seats >= TWO_DECKS_FROM ? 2 : 1, left: each(false), totals: each(0) });
      deal(state, ctx, emit);
      return state;
    },
    actions: {
      play: whilePlaying(play),
      draw: whilePlaying(draw),
      pass: whilePlaying(pass),
      challenge: whilePlaying(challenge),
      jump,
      catch: catchForgetful,
      call: callLate,
      continue(state, action, ctx, emit) {
        if (state.phase !== 'summary') Mesa.fail('wrong_phase');
        proceed(state, ctx.seat, ctx, emit);
      },
    },
    turn: (state) => (state.phase === 'summary' ? state.waiting : [state.current]),
    outOfTurn: { actions: ['jump', 'catch', 'call'], seats: seatsOutOfTurn },
    legal,
    view: (state, seat, ctx) => ({
      phase: state.phase,
      round: state.round,
      decks: state.decks,
      dealer: state.dealer,
      top: topOf(state),
      color: state.color,
      direction: state.direction,
      debt: state.debt,
      debtKind: state.debtKind,
      claim: state.claim && { seat: state.claim.seat, color: state.claim.color, count: state.claim.count },
      next: state.phase === 'summary' || state.over ? null : follow(state, state.current),
      stock: state.stock.length,
      turnsLeft: limitOf(state) - state.turns,
      players: state.hands.map((hand, item) => ({ count: hand.length, total: state.totals[item], place: state.place[item], active: !state.left[item] })),
      hand: seat === null ? null : [...state.hands[seat]].sort(Una.byColor),
      drawn: seat === state.current ? state.drawn : null,
      jump: jumpsOf(state, seat),
      alone: state.alone.filter(({ until }) => ctx.now < until),
      summary: state.summary,
      restUntil: state.phase === 'summary' && !state.over ? state.restUntil : null,
    }),
    timer: (state, ctx) => (state.phase === 'challenge' ? Math.max(0, state.answerUntil - ctx.now) : Mesa.restTimer(state, ctx)),
    timeout,
    leave,
  });
})();
