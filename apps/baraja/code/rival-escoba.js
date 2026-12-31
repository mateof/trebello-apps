(function () {
  const RANKS = Baraja.RANKS[40];
  const GOAL = 15;
  const WIDEST = 24;
  const PRIMIERA = [0.12, 0.02, 0.03, 0.05, 0.08, 0.2, 0.35, 0, 0, 0];
  const LEVELS = {
    easy: { deals: 0, recalls: 0, slip: 0.4, loss: 0.3, caution: 0.3 },
    normal: { deals: 12, recalls: 14, slip: 0.2, loss: 0.08, caution: 1 },
    hard: { deals: 200, recalls: 40, slip: 0, loss: 0, caution: 1 },
  };

  const idOf = (card) => Baraja.SUITS.indexOf(card[0]) * 10 + RANKS.indexOf(Baraja.rankOf(card));
  const valueOf = (id) => (id % 10) + 1;
  const isOro = (id) => id < 10;
  const isSeven = (id) => id % 10 === 6;
  const GUINDIS = 6;

  function remember(memory, events, view) {
    const fresh = () => ({ round: view.round, seen: [] });
    let kept = memory && (memory.round === view.round || events.some((event) => event.type === 'round')) ? memory : fresh();
    for (const event of events) {
      if (event.type === 'round') kept = fresh();
      if (event.type === 'capture') for (const card of event.cards.concat(event.card || [])) kept.seen.push(idOf(card));
    }
    return kept;
  }

  function captures(table, need) {
    const found = [];
    const search = (from, left, mask) => {
      if (!left) {
        found.push(mask);
        return;
      }
      for (let index = from; index < table.length && found.length < WIDEST; index += 1) {
        const value = valueOf(table[index]);
        if (value <= left) search(index + 1, left - value, mask | (1 << index));
      }
    };
    search(0, need, 0);
    return found;
  }

  function prices(view, tune) {
    const sides = view.sides.map((seats) => seats.reduce((total, seat) => {
      const { taken } = view.players[seat];
      return { cards: total.cards + taken.cards, oros: total.oros + taken.oros, sevens: total.sevens + taken.sevens };
    }, { cards: 0, oros: 0, sevens: 0 }));
    const settled = (key, half) => tune.deals && sides.some((side) => side[key] > half);
    const card = settled('cards', 20) ? 0 : 0.045;
    const oro = settled('oros', 5) ? 0 : 0.17;
    const seventy = view.options.seventy;
    const seven = seventy === 'sevens' && settled('sevens', 2) ? 0 : 0.4;
    return Array.from({ length: 40 }, (_, id) => card + (isOro(id) ? oro : 0) + (id === GUINDIS ? 1 : 0) + (seventy === 'primiera' ? PRIMIERA[id % 10] : isSeven(id) ? seven : 0));
  }

  function danger(table, chances) {
    let total = 0;
    for (const id of table) total += valueOf(id);
    return total && total < GOAL && total >= 5 ? chances[GOAL - total] : 0;
  }

  function appeal(card, table, mask, price, chances, caution) {
    let value = 0;
    const left = [];
    table.forEach((id, index) => {
      if (mask & (1 << index)) value += price[id];
      else left.push(id);
    });
    if (mask) value += price[card] + (left.length ? 0 : 1);
    else {
      value -= price[card] * 0.6;
      left.push(card);
    }
    return value - caution * danger(left, chances);
  }

  function favourite(hand, table, price, chances) {
    let best = null;
    for (const card of hand) {
      const found = captures(table, GOAL - valueOf(card));
      for (const mask of found.length ? found : [0]) {
        const value = appeal(card, table, mask, price, chances, 1);
        if (!best || value > best.value) best = { card, mask, value };
      }
    }
    return best;
  }

  function follow(world, first, price, chances) {
    const { order, side, seats, last } = world;
    const hands = world.hands.map((hand) => hand.slice());
    const gains = Array(seats).fill(0);
    let table = world.table;
    let taker = world.taker;
    let at = world.at;
    let move = first;
    for (;;) {
      const who = order[at];
      const { card, mask } = move;
      hands[who].splice(hands[who].indexOf(card), 1);
      if (mask) {
        gains[side[who]] += price[card];
        const left = [];
        table.forEach((id, index) => {
          if (mask & (1 << index)) gains[side[who]] += price[id];
          else left.push(id);
        });
        table = left;
        taker = who;
        if (!table.length) gains[side[who]] += 1;
      } else table = table.concat(card);
      at = (at + 1) % order.length;
      if (!hands[order[at]].length) break;
      move = favourite(hands[order[at]], table, price, chances);
    }
    if (last) for (const id of table) gains[side[taker]] += price[id];
    else gains[side[order[at]]] += danger(table, chances);
    return gains;
  }

  function dealt(view, seat, ctx, unseen) {
    const cards = ctx.random.shuffle(unseen);
    return view.players.map((player) => (player.seat === seat ? view.hand.map(idOf) : cards.splice(0, player.cards)));
  }

  defineBot('escoba', {
    remember,
    decide(view, seat, ctx) {
      const tune = LEVELS[ctx.level];
      if (view.phase === 'between') return { action: { type: 'continue' }, hard: 0 };
      const table = view.table.map(idOf);
      const known = new Set(table.concat(view.hand.map(idOf), tune.recalls ? ctx.memory.seen.slice(-tune.recalls) : []));
      const unseen = Array.from({ length: 40 }, (_, id) => id).filter((id) => !known.has(id));
      const price = prices(view, tune);
      const next = view.players[view.order[(view.order.indexOf(seat) + 1) % view.order.length]];
      const chances = Array(11).fill(0);
      for (const id of unseen) chances[valueOf(id)] += Math.max(1, next.cards) / unseen.length;
      const moves = view.legal.map((action) => {
        const card = idOf(action.card);
        const mask = action.capture.reduce((all, other) => all | (1 << view.table.indexOf(other)), 0);
        return { action: { type: 'play', card: action.card, capture: action.capture }, card, mask, value: appeal(card, table, mask, price, chances, tune.caution) };
      }).sort((a, b) => b.value - a.value);
      const [obvious] = moves;
      ctx.propose(obvious.action);
      if (moves.length === 1) return { action: obvious.action, hard: 0 };
      let tried = moves;
      if (tune.deals) {
        tried = moves.slice(0, 8);
        const side = view.players.map((player) => player.side);
        const { order, lastTaker } = view;
        const base = { order, side, table, seats: view.sides.length, last: !view.stock, taker: lastTaker === null ? view.dealer : lastTaker, at: order.indexOf(seat) };
        const totals = tried.map(() => 0);
        let done = 0;
        for (; done < tune.deals && ctx.left() > 15; done += 1) {
          const world = { ...base, hands: dealt(view, seat, ctx, unseen) };
          tried.forEach((move, index) => {
            const gains = follow(world, move, price, chances);
            const rest = gains.reduce((total, gain) => total + gain, 0) - gains[side[seat]];
            totals[index] += gains[side[seat]] - rest / (gains.length - 1);
          });
        }
        tried.forEach((move, index) => {
          move.value = totals[index] / Math.max(1, done);
        });
      }
      return { action: ctx.bots.choose(tried.map(({ action, value }) => ({ action, value: value / 10 })), ctx, { slip: tune.slip, loss: tune.loss / 10 }), hard: 0, nodes: tune.deals };
    },
  });
})();
