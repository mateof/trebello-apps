(function () {
  const R = Ronda;
  const C = Contrato;
  const LEVELS = {
    easy: { looks: 0, recalls: false, buys: 10, slip: 0.65, weight: 0.03, alarm: 0 },
    normal: { looks: 1, recalls: false, buys: 50, slip: 0.22, weight: 0.08, alarm: 0 },
    hard: { looks: 7, recalls: true, buys: 100, slip: 0, weight: 0.08, alarm: 0.3 },
  };
  const CHANCE = 45;
  const SPARE_MS = 30;

  const typeOf = (card) => (R.isJoker(card) ? 'j' : card[0] + R.rankOf(card));
  const TYPES = R.SUITS.flatMap((suit) => R.each(13, (rank) => suit + (rank + 1))).concat('j');

  function shift(grid, card, by) {
    if (R.isJoker(card)) grid.jokers += by;
    else grid.suits[R.SUITS.indexOf(card[0])][R.rankOf(card)] += by;
  }

  function changed(grid, card, by, measure) {
    shift(grid, card, by);
    const value = measure(grid);
    shift(grid, card, -by);
    return value;
  }

  function remember(memory, events, view) {
    const fresh = (round) => ({ round, pile: [], held: view.players.map(() => []) });
    let kept = memory && memory.held ? memory : fresh(view.round);
    if (kept.round !== view.round && !events.some((event) => event.type === 'round')) kept = fresh(view.round);
    const drop = (seat, cards) => {
      kept.held[seat] = R.without(kept.held[seat], cards);
    };
    for (const { type, seat, card, from, round, melds, joker } of events) {
      if (type === 'round') kept = fresh(round);
      if (type === 'flip') kept.pile = [card];
      if (type === 'shuffle') kept.pile = kept.pile.slice(-1);
      if (type === 'draw' && from === 'discard') {
        kept.pile = R.without(kept.pile, [card]);
        kept.held[seat].push(card);
      }
      if (type === 'lay') drop(seat, melds.flat());
      if (type === 'add' || type === 'swap') drop(seat, [card]);
      if (type === 'swap') kept.held[seat].push(joker);
      if (type === 'discard') {
        drop(seat, [card]);
        kept.pile.push(card);
      }
    }
    return kept;
  }

  function countUnseen(view, seat, ctx, tune) {
    const decks = view.players.length > 4 ? 3 : 2;
    const left = Object.fromEntries(TYPES.map((type) => [type, type === 'j' ? decks * 2 : decks]));
    const { pile, held } = tune.recalls && ctx.memory ? ctx.memory : { pile: [], held: [] };
    const known = view.hand.concat(view.melds.flatMap((meld) => meld.cards), pile, view.top && !pile.includes(view.top) ? view.top : [], held.flatMap((cards, other) => (other === seat ? [] : cards)));
    for (const card of known) left[typeOf(card)] -= 1;
    return left;
  }

  const closest = (view, seat) => Math.min(...view.order.filter((other) => other !== seat && view.players[other].down).map((other) => view.players[other].cards), 99);

  function fits(view, card) {
    return view.melds.some((meld) => C.ends(meld, card).length > 0);
  }

  function wants(view, seat, card) {
    if (view.players[seat].down) return fits(view, card);
    if (R.isJoker(card)) return true;
    const grid = C.gridOf(view.hand);
    return changed(grid, card, 1, (next) => C.missing(next, view.contract)) < C.missing(grid, view.contract);
  }

  function growth(view, moves) {
    const adds = moves.filter((move) => move.type === 'add');
    const plain = adds.filter((move) => !R.isJoker(move.card)).sort((one, other) => C.value(other.card) - C.value(one.card))[0];
    if (plain) return plain;
    const swap = moves.find((move) => move.type === 'swap');
    if (swap && view.melds.some((meld) => meld.kind === 'set')) return swap;
    return adds[0] || null;
  }

  function throwing(view, seat, ctx, tune) {
    const free = view.legal.filter((move) => move.type === 'discard').map((move) => move.card);
    if (free.length === 1) return free[0];
    if (view.players[seat].down) return free.slice().sort((one, other) => C.value(other) - C.value(one))[0];
    const plain = free.filter((card) => !R.isJoker(card));
    const grid = C.gridOf(view.hand);
    const near = closest(view, seat);
    const weight = tune.weight + (tune.alarm && near < 9 ? tune.alarm * (1 - near / 12) : 0);
    const next = R.after(view.order, seat);
    const held = tune.recalls && ctx.memory ? ctx.memory.held[next] : [];
    const seen = new Set();
    const list = [];
    for (const card of plain.length ? plain : free) {
      if (seen.has(typeOf(card))) continue;
      seen.add(typeOf(card));
      const missing = changed(grid, card, -1, (rest) => C.missing(rest, view.contract));
      const gift = tune.recalls && (view.players[next].down ? fits(view, card) : held.some((other) => !R.isJoker(other) && (R.rankOf(other) === R.rankOf(card) || (other[0] === card[0] && Math.abs(R.rankOf(other) - R.rankOf(card)) < 3))));
      const friends = view.hand.filter((other) => other !== card && !R.isJoker(other) && (R.rankOf(other) === R.rankOf(card) || (view.contract.runs && other[0] === card[0] && Math.abs(R.rankOf(other) - R.rankOf(card)) < 3))).length;
      list.push({ card, missing, friends, value: -friends * 0.8 + C.value(card) * weight - (gift ? 1.5 : 0) });
    }
    list.sort((one, other) => one.missing - other.missing || other.value - one.value);
    const unseen = tune.looks ? countUnseen(view, seat, ctx, tune) : null;
    const total = unseen && TYPES.reduce((sum, type) => sum + Math.max(0, unseen[type]), 0);
    const nearest = Math.min(...list.map((option) => option.missing));
    const looked = list.filter((option) => option.missing === nearest).slice(0, Math.max(1, tune.looks)).map((option) => {
      if (!unseen || !nearest || ctx.left() < SPARE_MS) return option;
      const outs = changed(grid, option.card, -1, (rest) => TYPES.reduce((sum, type) => (unseen[type] > 0 && changed(rest, type === 'j' ? 'j1' : type, 1, (more) => C.missing(more, view.contract)) < option.missing ? sum + unseen[type] : sum), 0));
      return { ...option, value: option.value + (outs / total) * CHANCE };
    }).sort((one, other) => other.value - one.value);
    const slips = ctx.random.int(100) < tune.slip * 100;
    const pool = slips ? list.slice(1, 4) : [];
    return (pool.length ? ctx.random.pick(pool) : looked[0]).card;
  }

  function decide(view, seat, ctx) {
    if (view.phase === 'between') return { action: { type: 'continue' }, hard: 0 };
    const tune = LEVELS[ctx.level] || LEVELS.hard;
    if (view.step === 'offer') {
      ctx.propose({ type: 'pass' });
      const late = tune.alarm && closest(view, seat) < 3;
      return { action: { type: !late && ctx.random.int(100) < tune.buys && wants(view, seat, view.top) ? 'buy' : 'pass' }, hard: 0 };
    }
    if (view.step === 'draw') {
      ctx.propose({ type: 'draw', from: 'stock' });
      return { action: { type: 'draw', from: view.top && wants(view, seat, view.top) ? 'discard' : 'stock' }, hard: 0 };
    }
    const discard = view.legal.find((move) => move.type === 'discard');
    ctx.propose({ type: 'discard', card: discard.card });
    const lay = view.legal.find((move) => move.type === 'lay');
    if (lay) return { action: { type: 'lay', melds: lay.melds }, hard: 0 };
    const more = growth(view, view.legal);
    if (more) return { action: more, hard: 0 };
    return { action: { type: 'discard', card: throwing(view, seat, ctx, tune) }, hard: 0, nodes: tune.looks };
  }

  defineBot('continental', { remember, decide });
})();
