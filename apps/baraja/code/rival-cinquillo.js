(function () {
  const SUITS = Baraja.SUITS;
  const RANKS = Baraja.RANKS[40];
  const FIVE = 4;
  const LAST = 9;
  const LEVELS = {
    easy: { deals: 0, slip: 0.35 },
    normal: { deals: 100, slip: 0 },
  };

  const suitOf = (card) => SUITS.indexOf(card[0]);
  const placeOf = (card) => RANKS.indexOf(Baraja.rankOf(card));
  const cardOf = (move) => SUITS[move >> 4] + RANKS[move & 15];
  const packed = (cards) => cards.reduce((hand, card) => {
    hand[suitOf(card)] |= 1 << placeOf(card);
    return hand;
  }, [0, 0, 0, 0]);
  const bits = (mask) => {
    let count = 0;
    for (let rest = mask; rest; rest &= rest - 1) count += 1;
    return count;
  };

  const blank = (view) => ({ low: [9, 9, 9, 9], high: [-1, -1, -1, -1], opened: false, lacks: view.players.map(() => [0, 0, 0, 0]) });

  function open(table) {
    return table.low.map((low, suit) => {
      if (table.high[suit] < 0) return table.opened || suit === 0 ? 1 << FIVE : 0;
      return (low > 0 ? 1 << (low - 1) : 0) | (table.high[suit] < LAST ? 1 << (table.high[suit] + 1) : 0);
    });
  }

  function lay(table, suit, place) {
    table.opened = true;
    if (table.high[suit] < 0) {
      table.low[suit] = place;
      table.high[suit] = place;
    } else if (place < FIVE) table.low[suit] = place;
    else table.high[suit] = place;
  }

  function remember(memory, events, view) {
    let table = memory;
    for (const { type, seat, card } of events) {
      if (type === 'round') table = blank(view);
      else if (table && type === 'play') lay(table, suitOf(card), placeOf(card));
      else if (table && type === 'pass') table.lacks[seat] = table.lacks[seat].map((mask, suit) => mask | open(table)[suit]);
    }
    const { lacks } = table || blank(view);
    if (view.lastPlay && !view.lastPlay.card) lacks[view.lastPlay.seat] = lacks[view.lastPlay.seat].map((mask, suit) => mask | open(tableOf(view))[suit]);
    return { ...tableOf(view), lacks };
  }

  const tableOf = (view) => ({
    low: SUITS.map((suit) => (view.rows[suit] ? RANKS.indexOf(view.rows[suit].low) : 9)),
    high: SUITS.map((suit) => (view.rows[suit] ? RANKS.indexOf(view.rows[suit].high) : -1)),
    opened: view.opened,
  });

  function moves(hand, table) {
    const list = [];
    for (let suit = 0; suit < 4; suit += 1) {
      const high = table.high[suit];
      if (high < 0) {
        if ((table.opened || suit === 0) && hand[suit] & (1 << FIVE)) list.push((suit << 4) | FIVE);
        continue;
      }
      const low = table.low[suit];
      if (low > 0 && hand[suit] & (1 << (low - 1))) list.push((suit << 4) | (low - 1));
      if (high < LAST && hand[suit] & (1 << (high + 1))) list.push((suit << 4) | (high + 1));
    }
    return list;
  }

  function appeal(hand, move) {
    const place = move & 15;
    const mask = hand[move >> 4];
    let value = 0;
    if (place <= FIVE && place > 0) {
      const behind = mask & ((1 << place) - 1);
      value += behind ? 4 * bits(behind) + FIVE - place : 0;
      if (!(mask & (1 << (place - 1)))) value -= 3 + place / 2;
    }
    if (place >= FIVE && place < LAST) {
      const behind = mask >> (place + 1);
      value += behind ? 4 * bits(behind) + place - FIVE : 0;
      if (!(behind & 1)) value -= 3 + (LAST - place) / 2;
    }
    return value;
  }

  function favourite(hand, list, random) {
    let best = list[0];
    let top = -Infinity;
    for (const move of list) {
      const value = appeal(hand, move) + (random ? random.int(3) : 0);
      if (value > top) {
        top = value;
        best = move;
      }
    }
    return best;
  }

  function imagine(view, seat, ctx, lacks) {
    const known = packed(view.hand);
    const table = tableOf(view);
    const loose = [];
    for (let suit = 0; suit < 4; suit += 1) for (let place = 0; place <= LAST; place += 1) {
      const played = table.high[suit] >= 0 && place >= table.low[suit] && place <= table.high[suit];
      if (!played && !(known[suit] & (1 << place))) loose.push([suit, place]);
    }
    const others = view.order.filter((other) => other !== seat);
    const allowed = (other, [suit, place]) => !(lacks[other][suit] & (1 << place));
    const hands = view.players.map(() => [0, 0, 0, 0]);
    const room = view.players.map((player) => player.cards);
    hands[seat] = known;
    const cards = ctx.random.shuffle(loose).map((card) => [card, others.filter((other) => allowed(other, card)).length]).sort((a, b) => a[1] - b[1]);
    for (const [card] of cards) {
      const free = others.filter((other) => room[other]);
      const fit = free.filter((other) => allowed(other, card));
      const from = fit.length ? fit : free;
      let ticket = ctx.random.int(from.reduce((total, other) => total + room[other], 0));
      const owner = from.find((other) => (ticket -= room[other]) < 0);
      hands[owner][card[0]] |= 1 << card[1];
      room[owner] -= 1;
    }
    return hands;
  }

  const lapse = (view, hand) => hand.reduce((total, mask, suit) => {
    if (view.options.scoring === 'cards') return total + bits(mask);
    return total + RANKS.reduce((points, rank, place) => points + (mask & (1 << place) ? Math.min(rank, 10) : 0), 0);
  }, 0);

  function follow(view, seat, dealt, first, random) {
    const hands = dealt.map((hand) => hand.slice());
    const count = view.players.map((player) => player.cards);
    const table = tableOf(view);
    const { order } = view;
    let at = order.indexOf(seat);
    let move = first;
    for (;;) {
      const who = order[at];
      if (move !== null) {
        hands[who][move >> 4] ^= 1 << (move & 15);
        count[who] -= 1;
        lay(table, move >> 4, move & 15);
        if (!count[who]) break;
      }
      at = (at + 1) % order.length;
      const list = moves(hands[order[at]], table);
      move = list.length > 1 ? favourite(hands[order[at]], list, random) : list.length ? list[0] : null;
    }
    const added = view.players.map((player) => (order.includes(player.seat) ? lapse(view, hands[player.seat]) : 0));
    const others = order.filter((other) => other !== seat);
    const gap = others.reduce((total, other) => total + added[other], 0) / others.length - added[seat];
    const mine = view.totals[seat] + added[seat];
    const ahead = others.reduce((total, other) => total + Math.sign(view.totals[other] + added[other] - mine), 0) / others.length;
    const late = view.round >= view.hands ? 1 : 0.3;
    return late * ahead * 4 + (1 - late / 2) * gap;
  }

  function ponder(view, seat, ctx, tune, list) {
    const totals = list.map(() => 0);
    for (let deal = 0; deal < tune.deals && ctx.left() > 15; deal += 1) {
      const hands = imagine(view, seat, ctx, ctx.memory.lacks);
      list.forEach((move, index) => {
        totals[index] += follow(view, seat, hands, move, ctx.random);
      });
      if (deal % 10 === 9) ctx.propose({ type: 'play', card: cardOf(list[totals.indexOf(Math.max(...totals))]) });
    }
    return list[totals.indexOf(Math.max(...totals))];
  }

  function careless(hand, ctx, tune, list) {
    const ranked = list.slice().sort((a, b) => appeal(hand, b) - appeal(hand, a));
    return ranked[ctx.random.int(1000) < tune.slip * 1000 ? 1 : 0];
  }

  defineBot('cinquillo', {
    remember,
    decide(view, seat, ctx) {
      const tune = LEVELS[ctx.level];
      if (view.phase === 'between') return { action: { type: 'continue' }, hard: 0 };
      const hand = packed(view.hand);
      const list = moves(hand, tableOf(view));
      if (!list.length) return { action: { type: 'pass' }, hard: 0 };
      const play = (move, nodes) => ({ action: { type: 'play', card: cardOf(move) }, hard: 0, nodes });
      if (list.length === 1) return play(list[0]);
      ctx.propose(play(favourite(hand, list)).action);
      return play(tune.deals ? ponder(view, seat, ctx, tune, list) : careless(hand, ctx, tune, list), tune.deals);
    },
  });
})();
