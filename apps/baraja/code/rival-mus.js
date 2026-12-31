(function () {
  const LANCES = ['grande', 'chica', 'pares', 'juego', 'punto'];
  const JUEGO_ORDER = [33, 34, 35, 36, 37, 40, 32, 31];
  const TRIES = 12;
  const PACE = 2.7;
  const SPARE_MS = 20;
  const USUAL = { bets: 0.55, folds: 0.6 };
  const BETS = { daring: 0.2, middle: 0.6, spread: 0.08 };
  const CALLS = { middle: 0.6, slope: 0.4, spread: 0.09 };
  const DOUBT = 12;
  const ALONE = 0.6;
  const HOPE = 0.05;
  const CUT = 0.62;
  const LEVELS = {
    easy: { deals: 60, draws: 8, reads: 0, adapts: false, bluff: 0.04, blind: 0.05, slip: 0.5, loss: 0.03, wobble: 0.22, ordago: 0.1 },
    normal: { deals: 150, draws: 40, reads: 0.25, adapts: false, bluff: 0.2, blind: 0, slip: 0.25, loss: 0.01, wobble: 0.1, ordago: 0.3 },
    hard: { deals: 400, draws: 120, reads: 1, adapts: true, bluff: 0.35, blind: 0, slip: 0.15, loss: 0.003, wobble: 0.05, ordago: 0.4 },
  };
  const tables = {};

  const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
  const rise = (value) => 1 / (1 + Math.exp(-value));

  function rankOf(card, kings) {
    const rank = Baraja.rankOf(card);
    if (kings === 8 && rank === 3) return 12;
    if (kings === 8 && rank === 2) return 1;
    return rank;
  }

  function codeOf(one, two, three, four) {
    let [a, b, c, d] = [one, two, three, four];
    let held;
    if (a < b) { held = a; a = b; b = held; }
    if (c < d) { held = c; c = d; d = held; }
    if (a < c) { held = a; a = c; c = held; }
    if (b < d) { held = b; b = d; d = held; }
    if (b < c) { held = b; b = c; c = held; }
    return (a << 12) | (b << 8) | (c << 4) | d;
  }

  function judge(code) {
    const [a, b, c, d] = [code >> 12, (code >> 8) & 15, (code >> 4) & 15, code & 15];
    const total = Math.min(a, 10) + Math.min(b, 10) + Math.min(c, 10) + Math.min(d, 10);
    const equal = (a === b) + (b === c) + (c === d);
    const pares = !equal ? 0 : equal === 1 ? 1 : equal === 2 && a !== b ? 2 : equal === 2 && c !== d ? 2 : 3;
    const high = a === b ? a : b === c ? b : c;
    const low = pares === 3 ? c : 0;
    return {
      codes: [code, 65536 - ((d << 12) | (c << 8) | (b << 4) | a), pares && (pares << 8) | (high << 4) | low, total < 31 ? 0 : JUEGO_ORDER.indexOf(total) + 1, total],
      pares,
      juego: total < 31 ? 0 : total === 31 ? 3 : 2,
      odds: [0, 0, 0, 0, 0],
    };
  }

  function rate(list, valueOf, keep) {
    const sorted = list.slice().sort((one, other) => valueOf(one) - valueOf(other));
    const all = sorted.reduce((total, item) => total + item.ways, 0);
    let below = 0;
    for (let from = 0; from < sorted.length;) {
      let to = from;
      let same = 0;
      while (to < sorted.length && valueOf(sorted[to]) === valueOf(sorted[from])) same += sorted[to++].ways;
      for (; from < to; from += 1) keep(sorted[from], (below + same / 2) / all);
      below += same;
    }
  }

  function tableOf(kings) {
    if (tables[kings]) return tables[kings];
    const copies = {};
    for (const rank of Baraja.RANKS[40]) copies[rankOf('o' + rank, kings)] = (copies[rankOf('o' + rank, kings)] || 0) + 4;
    const ranks = Object.keys(copies).map(Number).sort((a, b) => b - a);
    const hands = {};
    const list = [];
    const deal = (index, left, cards, ways) => {
      if (!left) {
        const code = codeOf(...cards);
        hands[code] = { ...judge(code), ways };
        list.push(hands[code]);
        return;
      }
      if (index === ranks.length) return;
      let choices = 1;
      for (let count = 0; count <= left; count += 1) {
        deal(index + 1, left - count, cards.concat(Array(count).fill(ranks[index])), ways * choices);
        choices = (choices * (copies[ranks[index]] - count)) / (count + 1);
      }
    };
    deal(0, 4, [], 1);
    LANCES.forEach((_, lance) => rate(list.filter((hand) => lance < 2 || (lance === 4 ? !hand.juego : hand.codes[lance])), (hand) => hand.codes[lance], (hand, share) => {
      hand.odds[lance] = share;
    }));
    for (const hand of list) {
      const [grande, chica, pares, juego, punto] = hand.odds.map((share) => share * share);
      hand.worth = 1.2 * (grande + chica) + (hand.pares && 0.9 * hand.pares + 1.5 * pares) + (hand.juego ? hand.juego + 2 * juego : punto / 2);
    }
    rate(list, (hand) => hand.worth, (hand, share) => {
      hand.place = share;
    });
    tables[kings] = hands;
    return hands;
  }

  function remember(memory, events, view) {
    const kept = memory || { round: view.round, lance: null, acts: [], gone: [], habits: view.players.map(() => ({ open: 0, bets: 0, faced: 0, folds: 0 })) };
    const restart = () => Object.assign(kept, { acts: [], gone: [], lance: null });
    if (kept.round !== view.round && !events.some((event) => event.type === 'round')) restart();
    for (const { type, seat, phase, ordago } of events) {
      const habit = kept.habits[seat];
      const answered = kept.acts.some((act) => act[1] === kept.lance && act[2] === 'bet');
      if (type === 'round') restart();
      else if (type === 'shuffle') kept.gone = [];
      else if (type === 'phase') kept.lance = LANCES.includes(phase) ? LANCES.indexOf(phase) : null;
      else if (kept.lance !== null && ['pass', 'bet', 'accept', 'decline'].includes(type)) {
        if (answered) habit.faced += 1;
        else habit.open += 1;
        if (type === 'bet' && !answered) habit.bets += 1;
        if (type === 'decline') habit.folds += 1;
        kept.acts.push([seat, kept.lance, type, ordago ? 1 : 0]);
      }
    }
    kept.round = view.round;
    return kept;
  }

  function actsOf(view, memory) {
    if (memory.acts.length || !view.bet) return memory.acts;
    const lance = LANCES.indexOf(view.phase);
    if (view.bet.seat !== null) return [[view.bet.seat, lance, 'bet', view.bet.ordago ? 1 : 0]];
    return view.bet.talk.filter((seat) => !view.bet.queue.includes(seat)).map((seat) => [seat, lance, 'pass', 0]);
  }

  function readerOf(habit, tune) {
    const often = (part, all, usual) => (tune.adapts ? (part + usual * DOUBT) / (all + DOUBT) : usual);
    const daring = clamp(BETS.daring + (often(habit.bets, habit.open, USUAL.bets) - USUAL.bets) / (1 - USUAL.bets), 0.02, 0.96);
    const folding = often(habit.folds, habit.faced, USUAL.folds);
    const bets = (share) => daring + (1 - daring) * rise((share - BETS.middle) / BETS.spread);
    const calls = (share, stake, paid = 1) => rise((share - (stake === Infinity ? 0.93 : CALLS.middle - CALLS.slope * paid / stake) - 1.1 * (folding - USUAL.folds)) / CALLS.spread);
    return { bets, calls, folding };
  }

  function weigher(view, seat, acts, reader, tune) {
    const { pares, juego, said, thrown } = view.players[seat];
    const mine = acts.filter((act) => act[0] === seat);
    const cache = {};
    return (hand) => {
      const code = hand.codes[0];
      if (cache[code] !== undefined) return cache[code];
      let weight = 1;
      const possible = (pares === null || pares === Boolean(hand.pares)) && (juego === null || juego === Boolean(hand.juego));
      if (possible && tune.reads) {
        if (said === 'cut') weight *= 0.1 + 0.9 * rise((hand.place - 0.6) / 0.08);
        if (said === 'mus') weight *= 1 - 0.85 * rise((hand.place - 0.68) / 0.08);
        if (thrown && thrown < 4 && !hand.pares && (code >> 12) < 12 && (code & 15) > 1) weight *= 0.4;
        for (const [, lance, type, ordago] of mine) {
          const share = hand.odds[lance];
          if (type === 'bet') weight *= ordago ? reader.bets(share - 0.1) : reader.bets(share);
          else if (type === 'pass') weight *= 1 - 0.75 * reader.bets(share);
          else weight *= type === 'accept' ? reader.calls(share, 2) : 1 - 0.9 * reader.calls(share, 2);
        }
      }
      cache[code] = possible ? Math.pow(weight, tune.reads) : 0;
      return cache[code];
    };
  }

  function unseen(view, memory) {
    const known = view.hand.concat(memory.gone);
    return Baraja.deck().filter((card) => !known.includes(card)).map((card) => rankOf(card, view.options.kings));
  }

  function imagine(view, seat, ctx, tune, memory, readers) {
    const hands = tableOf(view.options.kings);
    const pool = unseen(view, memory);
    const others = view.order.filter((other) => other !== seat);
    const acts = actsOf(view, memory);
    const weighers = others.map((other) => weigher(view, other, acts, readers[other], tune));
    const closeness = view.players.map((_, other) => ctx.seats - ((other - view.mano + ctx.seats) % ctx.seats));
    const own = hands[codeOf(...view.hand.map((card) => rankOf(card, view.options.kings)))];
    const list = [];
    while (list.length < tune.deals && (!list.length || ctx.left() > SPARE_MS)) {
      const held = [];
      held[seat] = own;
      others.forEach((other, index) => {
        const from = index * 4;
        let best = -1;
        let kept = null;
        for (let turn = 0; turn < TRIES; turn += 1) {
          for (let at = from; at < from + 4; at += 1) {
            const to = at + ctx.random.int(pool.length - at);
            const card = pool[at];
            pool[at] = pool[to];
            pool[to] = card;
          }
          const hand = hands[codeOf(pool[from], pool[from + 1], pool[from + 2], pool[from + 3])];
          const weight = weighers[index](hand);
          if (weight > best) {
            best = weight;
            kept = hand;
          }
          if (weight > 0 && ctx.random.int(1000) < weight * 1000) {
            kept = hand;
            break;
          }
        }
        held[other] = kept;
      });
      const winner = LANCES.map((_, lance) => {
        let top = 0;
        let who = null;
        for (const other of view.order) {
          const code = held[other].codes[lance] * 8 + closeness[other];
          if (code > 7 && code > top && (lance < 2 || held[other].codes[lance])) {
            top = code;
            who = other;
          }
        }
        return who;
      });
      const extra = (key) => view.sides.map((side) => side.reduce((total, other) => total + held[other][key], 0));
      list.push({ held, winner, pares: extra('pares'), juego: extra('juego') });
    }
    return list;
  }

  function ledger(view, side) {
    const { goal, stones, players } = view;
    const need = Array.from({ length: goal + 1 }, (_, left) => Math.pow(left, PACE));
    const current = LANCES.indexOf(view.phase);
    const settled = LANCES.map((name) => view.lances[name]);
    const chance = (score) => {
      if (score[side] >= goal) return 1;
      if (score[1 - side] >= goal) return 0;
      const [mine, theirs] = [need[goal - score[side]], need[goal - score[1 - side]]];
      return theirs / (mine + theirs);
    };
    return (deal, status, amount, taker) => {
      const score = stones.slice();
      if (status === 'declined') {
        score[taker] += amount;
        if (score[taker] >= goal) return chance(score);
      }
      for (let lance = 0; lance < 4; lance += 1) {
        const played = lance === 3 && deal.winner[3] === null ? 4 : lance;
        const past = settled[played];
        const how = played === current ? status : past ? past.status : 'passed';
        if (deal.winner[played] === null) continue;
        const winner = how !== 'declined' ? players[deal.winner[played]].side : played === current ? taker : past.side;
        const bonus = played === 2 ? deal.pares[winner] : played === 3 ? deal.juego[winner] : played === 4 || how === 'passed' ? 1 : 0;
        score[winner] += bonus + (how !== 'accepted' ? 0 : played === current ? amount : past.amount);
        if (score[winner] >= goal) break;
      }
      return chance(score);
    };
  }

  function talk(view, seat, ctx, tune, memory) {
    const readers = memory.habits.map((habit) => readerOf(habit, tune));
    const { bet, players, stones, goal } = view;
    const { side } = players[seat];
    const lance = LANCES.indexOf(view.phase);
    const deals = imagine(view, seat, ctx, tune, memory, readers);
    const worth = ledger(view, side);
    const rivals = bet.talk.filter((other) => players[other].side !== side);
    const later = bet.queue.slice(1);
    const mean = (measure) => deals.reduce((total, deal) => total + measure(deal), 0) / deals.length;
    const wins = (deal) => players[deal.winner[lance]].side === side;
    const opening = bet.seat === null;
    const paid = opening ? 1 : bet.pending;
    const refused = (deal, stake) => rivals.reduce((all, other) => all * (1 - readers[other].calls(deal.held[other].odds[lance], stake, paid)), 1);
    const sure = mean((deal) => (wins(deal) ? 1 : 0));
    const options = [];
    const add = (action, value) => options.push({ action, value });

    if (opening) {
      const others = later.filter((other) => players[other].side !== side);
      let [quiet, folded, called] = [0, 0, 0];
      for (const deal of deals) {
        const calm = others.reduce((all, other) => all * (1 - readers[other].bets(deal.held[other].odds[lance])), 1);
        quiet += calm * worth(deal, 'passed', 0);
        if (calm === 1) continue;
        folded += (1 - calm) * worth(deal, 'declined', 1, 1 - side);
        called += (1 - calm) * worth(deal, 'accepted', 2);
      }
      add({ type: 'pass' }, (quiet + Math.max(folded, called)) / deals.length);
    } else {
      const partner = later.find((other) => players[other].side === side);
      const lost = (deal) => worth(deal, 'declined', bet.committed, 1 - side);
      const shown = (deal) => (bet.ordago ? (wins(deal) ? 1 : 0) : worth(deal, 'accepted', bet.pending));
      const stake = bet.ordago ? Infinity : bet.pending;
      if (!bet.ordago || partner === undefined || sure >= ALONE) add({ type: 'accept' }, mean(shown));
      add({ type: 'decline' }, partner === undefined ? mean(lost) : mean((deal) => {
        const helps = readers[partner].calls(deal.held[partner].odds[lance], stake);
        return helps * shown(deal) + (1 - helps) * lost(deal);
      }));
    }

    const raised = [];
    const room = opening ? goal : goal - bet.pending;
    const press = (action, stake) => {
      let [plain, folded, called] = [0, 0, 0];
      for (const deal of deals) {
        const gone = refused(deal, stake);
        const back = rivals.reduce((most, other) => Math.max(most, 0.6 * rise((deal.held[other].odds[lance] - 0.8) / 0.05)), 0) * (1 - gone);
        plain += gone * worth(deal, 'declined', paid, side) + (1 - gone - back) * worth(deal, 'accepted', stake);
        folded += back * worth(deal, 'declined', stake, 1 - side);
        called += back * worth(deal, 'accepted', stake + 4);
      }
      raised.push({ action, value: (plain + Math.max(folded, called)) / deals.length, stake });
    };
    if (!bet.ordago) {
      if (room >= 2) for (const amount of [2, 3, 5, 8].filter((more) => more === 2 || more <= Math.min(room, goal - Math.min(...stones)))) press({ type: opening ? 'bet' : 'raise', amount }, (opening ? 0 : bet.pending) + amount);
      const best = options.concat(raised).reduce((top, option) => Math.max(top, option.value), 0);
      const desperate = best < 0.3 && goal - stones[1 - side] <= 8;
      if (desperate || (sure > 0.7 && ctx.random.int(100) < tune.ordago * 100)) {
        raised.push({ action: { type: 'ordago' }, value: mean((deal) => {
          const gone = refused(deal, Infinity);
          return gone * worth(deal, 'declined', paid, side) + (1 - gone) * (wins(deal) ? 1 : 0);
        }) });
      }
    }
    const behind = stones[1 - side] - stones[side] > goal / 5;
    const yielding = tune.adapts ? rivals.reduce((total, other) => total + readers[other].folding - USUAL.folds, 0) / rivals.length : 0;
    const daring = tune.bluff + (behind ? 0.12 : 0) + 2 * yielding;
    const survives = ({ stake }) => opening || !stake || mean((deal) => worth(deal, 'declined', stake, 1 - side)) > HOPE;
    const firm = sure >= 0.45;
    const honest = firm || ctx.random.int(1000) < daring * 1000;
    if (!honest && raised.length && ctx.random.int(1000) < tune.blind * 1000) return raised[0].action;
    return ctx.bots.choose(honest ? options.concat(firm ? raised : raised.filter(survives)) : options, ctx, { slip: tune.slip, loss: tune.loss });
  }

  function throwing(view, ctx, tune, memory) {
    const hands = tableOf(view.options.kings);
    const pool = unseen(view, memory);
    const draws = Array.from({ length: tune.draws }, () => [0, 1, 2, 3].map(() => ctx.random.pick(pool)));
    const ranks = view.hand.map((card) => rankOf(card, view.options.kings));
    let best = null;
    for (let mask = 0; mask < 15; mask += 1) {
      const kept = ranks.filter((_, index) => mask & (1 << index));
      const value = draws.reduce((total, cards) => total + hands[codeOf(...kept.concat(cards).slice(0, 4))].worth, 0);
      if (!best || value > best.value) best = { value, mask };
    }
    return view.hand.filter((_, index) => !(best.mask & (1 << index)));
  }

  function cuts(view, seat, ctx, tune) {
    const hand = tableOf(view.options.kings)[codeOf(...view.hand.map((card) => rankOf(card, view.options.kings)))];
    const nearness = seat === view.mano ? 0.04 : 0;
    const wobble = ((ctx.random.int(2001) - 1000) / 1000) * tune.wobble;
    return hand.place + nearness + wobble > CUT + (view.talks > 3 ? -0.1 * (view.talks - 3) : 0.04 * (view.talks - 1));
  }

  defineBot('mus', {
    remember,
    decide(view, seat, ctx) {
      const tune = LEVELS[ctx.level];
      const { memory } = ctx;
      if (view.phase === 'between') return { action: { type: 'continue' }, hard: 0 };
      if (view.phase === 'mus') return { action: { type: cuts(view, seat, ctx, tune) ? 'cut' : 'mus' }, hard: 0 };
      if (view.phase === 'discard') {
        const cards = throwing(view, ctx, tune, memory);
        return { action: { type: 'discard', cards }, memory: { ...memory, gone: memory.gone.concat(cards) }, hard: 0 };
      }
      ctx.propose({ type: view.bet.seat === null ? 'pass' : 'decline' });
      return { action: talk(view, seat, ctx, tune, memory), hard: 0, nodes: tune.deals };
    },
    judge: (cards, kings) => judge(codeOf(...cards.map((card) => rankOf(card, kings)))),
  });
})();
