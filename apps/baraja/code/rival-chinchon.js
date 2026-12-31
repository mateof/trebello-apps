(function () {
  const JOKER_POINTS = 25;
  const CLEAN = -10;
  const BONUS = { win: -70, minus25: -25, minus50: -50 };
  const KEEP = 4;
  const SHUFFLES = 3;
  const SPARE_MS = 15;
  const LEVELS = {
    easy: { recalls: 0, now: 0.5, samples: 3, guards: 0, slip: 0.5, loss: 5 },
    normal: { recalls: 8, now: 0.4, samples: 8, guards: 0, slip: 0.35, loss: 3 },
    hard: { recalls: 60, now: 0.2, samples: 16, guards: 1, slip: 0, loss: 0 },
  };
  const sheets = {};

  function sheetOf(size) {
    if (sheets[size]) return sheets[size];
    const points = Baraja.RANKS[size].map((rank) => Math.min(rank, 10));
    const width = points.length;
    const all = 1 << width;
    const [sum, top, straight] = [new Uint8Array(all), new Uint8Array(all), new Uint8Array(all)];
    for (let mask = 1; mask < all; mask += 1) {
      for (let place = 0; place < width; place += 1) {
        let end = place;
        while (mask & (1 << end)) end += 1;
        if (end - place >= 7) straight[mask] = 1;
        if (end - place < 3) for (let at = place; at < end; at += 1) {
          sum[mask] += points[at];
          top[mask] = points[at];
        }
        place = end;
      }
    }
    sheets[size] = { points, sum, top, straight };
    return sheets[size];
  }

  const suitOf = (card) => Baraja.SUITS.indexOf(card[0]);

  function packed(cards, size) {
    const masks = [0, 0, 0, 0, 0];
    for (const card of cards) {
      if (Baraja.isJoker(card)) masks[4] += 1;
      else masks[suitOf(card)] |= 1 << Baraja.RANKS[size].indexOf(Baraja.rankOf(card));
    }
    return masks;
  }

  function grouped(one, two, three, four, sheet, spare) {
    const { sum, top } = sheet;
    let best = sum[one] + sum[two] + sum[three] + sum[four];
    if (spare) best -= Math.max(top[one], top[two], top[three], top[four]);
    const threes = (one & two & (three | four)) | (three & four & (one | two));
    for (let rest = threes; rest; rest &= rest - 1) {
      const bit = rest & -rest;
      if (one & two & three & four & bit) {
        best = Math.min(
          best,
          grouped(one & ~bit, two & ~bit, three & ~bit, four & ~bit, sheet, spare),
          grouped(one, two & ~bit, three & ~bit, four & ~bit, sheet, spare),
          grouped(one & ~bit, two, three & ~bit, four & ~bit, sheet, spare),
          grouped(one & ~bit, two & ~bit, three, four & ~bit, sheet, spare),
          grouped(one & ~bit, two & ~bit, three & ~bit, four, sheet, spare),
        );
      } else best = Math.min(best, grouped(one & ~bit, two & ~bit, three & ~bit, four & ~bit, sheet, spare));
    }
    return best;
  }

  function left(masks, sheet, spare, bonus) {
    const [one, two, three, four, jokers] = masks;
    const { straight } = sheet;
    if (!jokers) {
      if (straight[one] || straight[two] || straight[three] || straight[four]) return bonus;
      return grouped(one, two, three, four, sheet, spare) || CLEAN;
    }
    let best = grouped(one, two, three, four, sheet, spare) + jokers * JOKER_POINTS;
    const twos = (one & two) | (three & four) | ((one | two) & (three | four));
    for (let suit = 0; suit < 4; suit += 1) {
      const mask = masks[suit];
      const near = (mask & (mask << 1)) << 1 | (mask & (mask >> 1)) >> 1 | (mask << 1) & (mask >> 1) | (mask & (mask << 2)) << 1 | (mask & (mask >> 2)) >> 1;
      const bridge = jokers > 1 ? (mask & (mask >> 3)) << 1 : 0;
      for (let rest = (near | bridge | twos) & ~mask & (sheet.sum.length - 1); rest; rest &= rest - 1) {
        const next = masks.slice();
        next[suit] |= rest & -rest;
        next[4] -= 1;
        const value = left(next, sheet, spare, Math.max(bonus, BONUS.minus25));
        if (value < best) best = value;
      }
    }
    return best;
  }

  function remember(memory, events, view) {
    const fresh = () => ({ round: view.round, pile: [], takes: 0, held: view.players.map(() => []) });
    let kept = memory && (memory.round === view.round || events.some((event) => event.type === 'round')) ? memory : fresh();
    for (const { type, seat, card, from } of events) {
      if (type === 'round') kept = fresh();
      if (type === 'flip') kept.pile = [card];
      if (type === 'discard') {
        kept.pile.push(card);
        kept.held[seat] = kept.held[seat].filter((other) => other !== card);
      }
      if (type === 'draw' && from === 'discard') kept.held[seat].push(kept.pile.pop());
      if (type === 'draw') kept.takes = from === 'discard' ? kept.takes + 1 : 0;
      if (type === 'shuffle') kept.pile = kept.pile.slice(-1);
    }
    return kept;
  }

  function thinker(view, seat, ctx, tune) {
    const size = view.options.deck;
    const sheet = sheetOf(size);
    const bonus = BONUS[view.options.chinchon];
    const { pile, held } = ctx.memory;
    const next = view.order[(view.order.indexOf(seat) + 1) % view.order.length];
    const others = tune.guards ? held.flatMap((cards, other) => (other === seat ? [] : cards)) : [];
    const known = view.hand.concat(view.top || [], tune.recalls ? pile.slice(-tune.recalls) : [], others);
    const unseen = Baraja.deck(size, view.options.jokers).filter((card) => !known.includes(card));
    const places = unseen.map((card) => (Baraja.isJoker(card) ? { suit: 4, bit: 1 } : { suit: suitOf(card), bit: 1 << Baraja.RANKS[size].indexOf(Baraja.rankOf(card)) }));
    const turns = (view.discards + view.recycled * places.length) / view.order.length;
    const share = Math.min(0.85, tune.now + turns * 0.02);

    const bits = (masks) => {
      const list = [];
      for (let suit = 0; suit < 4; suit += 1) for (let mask = masks[suit]; mask; mask &= mask - 1) list.push({ suit, bit: mask & -mask });
      return list;
    };
    const including = (masks, { suit, bit }, measure) => {
      masks[suit] += bit;
      const value = measure(masks);
      masks[suit] -= bit;
      return value;
    };
    const excluding = (masks, { suit, bit }, measure) => including(masks, { suit, bit: -bit }, measure);
    const soon = (masks) => {
      let total = 0;
      let count = 0;
      for (const place of places) {
        if (place.suit < 4 && masks[place.suit] & place.bit) continue;
        total += including(masks, place, (hand) => left(hand, sheet, true, bonus));
        count += 1;
      }
      return total / count;
    };
    const worth = (masks) => share * left(masks, sheet, false, bonus) + (1 - share) * soon(masks);
    const shed = (masks, barred) => bits(masks).filter((place) => !barred || place.suit !== barred.suit || place.bit !== barred.bit)
      .map((place) => ({ place, value: excluding(masks, place, (hand) => left(hand, sheet, false, bonus)) })).sort((a, b) => a.value - b.value).slice(0, KEEP);
    const best = (masks, barred) => shed(masks, barred).reduce((low, { place }) => Math.min(low, excluding(masks, place, worth)), Infinity);
    const drawn = ctx.random.shuffle(places).slice(0, tune.samples);
    const afterStock = (masks) => {
      let total = 0;
      let count = 0;
      for (const place of drawn) {
        if (count && ctx.left() < SPARE_MS) break;
        total += including(masks, place, (hand) => best(hand));
        count += 1;
      }
      return total / count;
    };

    const nameOf = ({ suit, bit }) => Baraja.SUITS[suit] + Baraja.RANKS[size][31 - Math.clz32(bit)];
    const danger = ({ suit, bit }) => {
      const mine = packed(view.hand, size);
      const chance = (other, at) => {
        const card = nameOf({ suit: other, bit: at });
        if (held[next].includes(card)) return 1;
        return mine[other] & at || !unseen.includes(card) ? 0 : 7 / unseen.length;
      };
      const [a, b, c] = [0, 1, 2, 3].filter((other) => other !== suit).map((other) => chance(other, bit));
      const [far, near, close, beyond] = [chance(suit, bit >> 2), chance(suit, bit >> 1), chance(suit, bit << 1), chance(suit, bit << 2)];
      return Math.min(1, a * b + a * c + b * c + far * near + near * close + close * beyond);
    };
    const loose = (masks, places) => {
      const all = left(masks, sheet, false, bonus);
      const free = places.filter((place) => excluding(masks, place, (hand) => left(hand, sheet, false, bonus)) + sheet.points[31 - Math.clz32(place.bit)] <= all);
      return free.length ? free : places;
    };
    return { masks: packed(view.hand, size), bits, loose, excluding, including, best, shed, afterStock, worth, danger, nameOf };
  }

  function draws(view, seat, ctx, tune) {
    const { masks, including, best, shed, afterStock } = thinker(view, seat, ctx, tune);
    if (!view.top) return 'stock';
    if (Baraja.isJoker(view.top)) return 'discard';
    const [suit, mask] = packed([view.top], view.options.deck).map((bit, at) => [at, bit]).find(([, bit]) => bit);
    const top = { suit, bit: mask };
    const spent = (!view.stock && view.recycled === SHUFFLES) || ctx.memory.takes >= 3 * view.order.length;
    if (spent) return including(masks, top, (hand) => shed(hand, top)[0].value) <= view.options.closeAt ? 'discard' : 'stock';
    return including(masks, top, (hand) => best(hand, top)) + 0.5 < afterStock(masks) ? 'discard' : 'stock';
  }

  function closes(view) {
    const [close] = view.legal.filter((action) => action.type === 'close').sort((a, b) => a.points - b.points || (a.kind === 'chinchon' ? -1 : 0));
    return close && { type: 'close', card: close.card };
  }

  defineBot('chinchon', {
    remember,
    decide(view, seat, ctx) {
      const tune = LEVELS[ctx.level];
      if (view.phase === 'between') return { action: { type: 'continue' }, hard: 0 };
      if (view.step === 'draw') {
        ctx.propose({ type: 'draw', from: 'stock' });
        return { action: { type: 'draw', from: draws(view, seat, ctx, tune) }, hard: 0 };
      }
      const close = closes(view);
      if (close) return { action: close, hard: 0 };
      const { masks, bits, loose, excluding, worth, danger, nameOf } = thinker(view, seat, ctx, tune);
      const taken = view.drawn.from === 'discard' ? view.drawn.card : null;
      const free = bits(masks).filter((place) => nameOf(place) !== taken);
      if (!free.length) return { action: { type: 'discard', card: view.legal[0].card }, hard: 0 };
      ctx.propose({ type: 'discard', card: nameOf(free[0]) });
      const options = loose(masks, free).map((place) => ({
        action: { type: 'discard', card: nameOf(place) },
        value: 0.8 - (excluding(masks, place, worth) + (tune.guards ? (tune.guards * 2.5 * danger(place)) / (view.order.length - 1) : 0)) / 200,
      }));
      return { action: ctx.bots.choose(options, ctx, { slip: tune.slip, loss: tune.loss / 200 }), hard: 0, nodes: tune.samples };
    },
    left: (cards, size, spare) => left(packed(cards, size), sheetOf(size), spare, BONUS.win),
  });
})();
