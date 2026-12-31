(function () {
  const R = Ronda;
  const LEVELS = {
    easy: { slip: 0.45, guards: 0, patient: false },
    normal: { slip: 0, guards: 0, patient: false },
    hard: { slip: 0, guards: 4, patient: true },
  };
  const FULL_STOCK = 31;
  const PATIENCE = 9;
  const WIDTH = 13;

  const POINTS = R.each(WIDTH, (rank) => Math.min(rank + 1, 10));
  const LOOSE = new Uint8Array(1 << WIDTH);
  for (let mask = 1; mask < 1 << WIDTH; mask += 1) {
    for (let rank = 0; rank < WIDTH; rank += 1) {
      let end = rank;
      while (mask & (1 << end)) end += 1;
      for (let at = rank; at < end && end - rank < 3; at += 1) LOOSE[mask] += POINTS[at];
      rank = end;
    }
  }

  const numberOf = (card) => R.SUITS.indexOf(card[0]) * WIDTH + R.rankOf(card) - 1;
  const cardOf = (number) => R.SUITS[(number / WIDTH) | 0] + ((number % WIDTH) + 1);
  const rankIn = (bit) => 31 - Math.clz32(bit);

  function packed(numbers) {
    const masks = [0, 0, 0, 0];
    for (const number of numbers) masks[(number / WIDTH) | 0] |= 1 << number % WIDTH;
    return masks;
  }

  function left(a, b, c, d) {
    let best = LOOSE[a] + LOOSE[b] + LOOSE[c] + LOOSE[d];
    for (let rest = (a & b & (c | d)) | (c & d & (a | b)); rest && best; rest &= rest - 1) {
      const bit = rest & -rest;
      const off = ~bit;
      const higher = -(bit << 1);
      const value = tail(a & off, b & off, c & off, d & off, higher);
      if (value < best) best = value;
      if (a & b & c & d & bit) best = Math.min(best, tail(a, b & off, c & off, d & off, higher), tail(a & off, b, c & off, d & off, higher), tail(a & off, b & off, c, d & off, higher), tail(a & off, b & off, c & off, d, higher));
    }
    return best;
  }

  function tail(a, b, c, d, allowed) {
    let best = LOOSE[a] + LOOSE[b] + LOOSE[c] + LOOSE[d];
    for (let rest = ((a & b & (c | d)) | (c & d & (a | b))) & allowed; rest && best; rest &= rest - 1) {
      const bit = rest & -rest;
      const off = ~bit;
      const higher = -(bit << 1);
      best = Math.min(best, tail(a & off, b & off, c & off, d & off, higher));
      if (a & b & c & d & bit) best = Math.min(best, tail(a, b & off, c & off, d & off, higher), tail(a & off, b, c & off, d & off, higher), tail(a & off, b & off, c, d & off, higher), tail(a & off, b & off, c & off, d, higher));
    }
    return best;
  }

  const deadwood = (hand) => left(hand[0], hand[1], hand[2], hand[3]);

  function neighbours(hand, number) {
    const suit = (number / WIDTH) | 0;
    const rank = number % WIDTH;
    const line = (hand[suit] << 2) >> rank;
    let count = ((line >> 1) & 1) + ((line >> 3) & 1) + (((line & 1) + ((line >> 4) & 1)) * 0.5);
    for (let other = 0; other < 4; other += 1) if (other !== suit && hand[other] & (1 << rank)) count += 1;
    return count;
  }

  function shed(hand, barred, hopes) {
    let best = -1;
    let score = Infinity;
    let points = 0;
    for (let suit = 0; suit < 4; suit += 1) {
      for (let rest = hand[suit]; rest; rest &= rest - 1) {
        const bit = rest & -rest;
        const number = suit * WIDTH + rankIn(bit);
        if (number === barred) continue;
        hand[suit] ^= bit;
        const now = deadwood(hand);
        const value = now + hopes * neighbours(hand, number) - POINTS[number % WIDTH] * 0.05;
        hand[suit] ^= bit;
        if (value < score) {
          score = value;
          best = number;
          points = now;
        }
      }
    }
    return { number: best, points, score };
  }

  function remember(memory, events, view) {
    const fresh = () => ({ round: view.round, pile: [], held: [[], []] });
    let kept = memory && memory.pile ? memory : fresh();
    if (kept.round !== view.round && !events.some((event) => event.type === 'round')) kept = fresh();
    for (const { type, seat, card, from, round } of events) {
      if (type === 'round') kept = { ...fresh(), round };
      if (type === 'flip') kept.pile = [card];
      if (type === 'draw' && from === 'discard') {
        kept.pile = kept.pile.filter((other) => other !== card);
        kept.held[seat].push(card);
      }
      if (type === 'discard') {
        kept.pile.push(card);
        kept.held[seat] = kept.held[seat].filter((other) => other !== card);
      }
    }
    return kept;
  }

  function dangers(view, seat, memory) {
    const held = memory ? memory.held[1 - seat].map(numberOf) : [];
    const known = new Set(view.hand.concat(memory ? memory.pile.concat(memory.held[1 - seat]) : [], view.top || []).map(numberOf));
    const chance = (suit, rank) => {
      const number = suit * WIDTH + rank;
      if (rank < 0 || rank >= WIDTH) return 0;
      if (held.includes(number)) return 1;
      return known.has(number) ? 0 : (10 - held.length) / (52 - known.size);
    };
    return (number) => {
      const [suit, rank] = [(number / WIDTH) | 0, number % WIDTH];
      const [a, b, c] = [0, 1, 2, 3].filter((other) => other !== suit).map((other) => chance(other, rank));
      const line = [-2, -1, 1, 2].map((step) => chance(suit, rank + step));
      return Math.min(1, a * b + a * c + b * c + line[0] * line[1] + line[1] * line[2] + line[2] * line[3]);
    };
  }

  function decide(view, seat, ctx) {
    if (view.phase === 'between') return { action: { type: 'continue' }, hard: 0 };
    const tune = LEVELS[ctx.level] || LEVELS.hard;
    const hand = packed(view.hand.map(numberOf));
    const top = view.top ? numberOf(view.top) : -1;

    if (view.step !== 'discard') {
      const refuse = view.step === 'offer' ? { type: 'pass' } : { type: 'draw', from: 'stock' };
      ctx.propose(refuse);
      if (!view.legal.some((option) => option.from === 'discard')) return { action: refuse, hard: 0 };
      const taken = hand.slice();
      taken[(top / WIDTH) | 0] |= 1 << top % WIDTH;
      const { points } = shed(taken, top, 0);
      const now = deadwood(hand);
      const melds = points < now - 3 && deadwood(taken) < now + POINTS[top % WIDTH];
      return { action: melds || points <= Math.min(view.knock, now - 1) ? { type: 'draw', from: 'discard' } : refuse, hard: 0 };
    }

    const free = view.legal.filter((option) => option.type === 'discard').map((option) => numberOf(option.card));
    ctx.propose({ type: 'discard', card: cardOf(free[0]) });
    const danger = tune.guards ? dangers(view, seat, ctx.memory) : () => 0;
    const options = free.map((number) => {
      const rest = hand.slice();
      rest[(number / WIDTH) | 0] ^= 1 << number % WIDTH;
      const points = deadwood(rest);
      return { number, points, value: points + 1.4 * neighbours(rest, number) + tune.guards * danger(number) - POINTS[number % WIDTH] * 0.05 };
    }).sort((one, other) => one.value - other.value);
    const knock = options.filter((option) => option.points <= view.knock).sort((one, other) => one.points - other.points || other.number % WIDTH - (one.number % WIDTH))[0];
    const early = FULL_STOCK - view.stock <= PATIENCE;
    if (knock && (!knock.points || !tune.patient || early)) return { action: { type: 'knock', card: cardOf(knock.number) }, hard: 0 };
    const slip = ctx.random.int(100) < tune.slip * 100 ? 1 + ctx.random.int(2) : 0;
    return { action: { type: 'discard', card: cardOf(options[Math.min(slip, options.length - 1)].number) }, hard: 0 };
  }

  defineBot('gin', { remember, decide });
})();
