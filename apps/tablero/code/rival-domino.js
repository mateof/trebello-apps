(() => {
  const TILES = [];
  for (let a = 6; a >= 0; a -= 1) for (let b = a; b >= 0; b -= 1) TILES.push([a, b]);
  const ALL = (1 << TILES.length) - 1;
  const PIPS = TILES.map(([a, b]) => a + b);
  const WITH = Array.from({ length: 7 }, (_, number) => TILES.reduce((mask, tile, id) => (tile.includes(number) ? mask | (1 << id) : mask), 0));
  const idOf = ([a, b]) => TILES.findIndex(([c, d]) => (a === c && b === d) || (a === d && b === c));
  const LEVELS = { easy: { deals: 0 }, normal: { deals: 14 }, hard: { deals: 260, deduces: true } };
  const HISTORY = 60;
  const SPARE_MS = 12;
  const LOST_TO_ONE_OF_MANY = 0.6;

  function countOf(mask) {
    let count = 0;
    for (let rest = mask; rest; rest &= rest - 1) count += 1;
    return count;
  }

  function takeOne(mask, random) {
    let rest = mask;
    for (let skip = random.int(countOf(mask)); skip > 0; skip -= 1) rest &= rest - 1;
    return rest & -rest;
  }

  const lowest = (mask) => 31 - Math.clz32(mask & -mask);

  function pipsOf(mask) {
    let total = 0;
    for (let rest = mask; rest; rest &= rest - 1) total += PIPS[lowest(rest)];
    return total;
  }

  const lacking = (numbers) => WITH.reduce((mask, tiles, number) => (numbers & (1 << number) ? mask | tiles : mask), 0);

  function hear(known, { type, seat, counts, tile, side }) {
    if (type === 'deal') return { ends: null, hands: counts.map((count) => [[count, 0]]) };
    if (!known) return known;
    const hand = known.hands[seat];
    const { ends } = known;
    if (type === 'leave') known.hands[seat] = [];
    if ((type === 'draw' || type === 'pass') && ends) for (const group of hand) group[1] |= (1 << ends[0]) | (1 << ends[1]);
    if (type === 'draw') hand.push([1, 0]);
    if (type === 'place') {
      const numbers = (1 << tile[0]) | (1 << tile[1]);
      const from = hand.findLast((group) => group[0] && !(group[1] & numbers)) ?? hand.at(-1);
      if (from) from[0] -= 1;
      known.ends = [ends && side === 'right' ? ends[0] : tile[0], ends && side === 'left' ? ends[1] : tile[1]];
      known.hands[seat] = hand.filter((group) => group[0] > 0);
    }
    return known;
  }

  function fromHistory({ history, players, line }) {
    const known = { ends: null, hands: players.map(({ count }, seat) => [[count + line.filter((item) => item.seat === seat).length, 0]]) };
    if (history.length >= HISTORY) return known;
    return history.reduce((all, [seat, a, b, side]) => hear(all, a === null ? { type: 'pass', seat } : { type: 'place', seat, tile: [a, b], side: side === 'L' ? 'left' : 'right' }), known);
  }

  function remember(memory, events, view, ctx) {
    const dealt = events.findLastIndex((event) => event.type === 'deal');
    if (view.phase !== 'play') return null;
    if (dealt < 0 && (!memory?.hands || ctx.missed)) return fromHistory(view);
    return events.slice(Math.max(0, dealt)).reduce(hear, memory);
  }

  function hiddenHands(view, seat, known) {
    return view.players.flatMap(({ count, active }, other) => {
      if (other === seat || !active) return [];
      const groups = known?.hands[other] ?? [];
      const fits = groups.reduce((total, group) => total + group[0], 0) === count;
      return (fits ? groups : [[count, 0]]).map(([size, lacks]) => ({ seat: other, size, allowed: ALL & ~lacking(lacks) }));
    });
  }

  function dealHidden(groups, unseen, mine, seat, seats, random) {
    const hands = new Array(seats).fill(0);
    hands[seat] = mine;
    let left = unseen;
    for (const { seat: other, size, allowed } of groups) for (let turn = 0; turn < size; turn += 1) {
      const tile = takeOne(left & allowed || left, random);
      left &= ~tile;
      hands[other] |= tile;
    }
    const stock = [];
    for (let rest = left; rest; rest &= rest - 1) stock.push(rest & -rest);
    return { hands, stock: random.shuffle(stock) };
  }

  const appeal = (id, end, hand) => PIPS[id] + (TILES[id][0] === TILES[id][1] ? 4 : 0) + 2 * countOf(hand & WITH[end]);

  function liked(hand, left, right, random, noise) {
    let best = null;
    let top = -1;
    for (let rest = hand & (WITH[left] | WITH[right]); rest; rest &= rest - 1) {
      const id = lowest(rest);
      const [a, b] = TILES[id];
      for (const side of left === right ? ['right'] : ['left', 'right']) {
        const end = side === 'left' ? left : right;
        if (a !== end && b !== end) continue;
        const next = a === end ? b : a;
        const value = appeal(id, next, hand & ~(1 << id)) + random.int(noise);
        if (value > top) {
          top = value;
          best = { id, side, next };
        }
      }
    }
    return best;
  }

  function playRound(table, { id, side, next }, world, random) {
    const { seat, order, teams, draw } = table;
    const hands = [...world.hands];
    const stock = [...world.stock];
    let [left, right] = table.ends ?? TILES[id];
    if (table.ends) {
      if (side === 'left') left = next;
      else right = next;
    }
    hands[seat] &= ~(1 << id);
    let turn = order.indexOf(seat);
    let passes = 0;
    let winner = hands[seat] ? -1 : seat;
    while (winner < 0 && passes < order.length) {
      turn = (turn + 1) % order.length;
      const who = order[turn];
      while (draw && stock.length && !(hands[who] & (WITH[left] | WITH[right]))) hands[who] |= stock.pop();
      const move = liked(hands[who], left, right, random, 8);
      if (!move) {
        passes += 1;
        continue;
      }
      passes = 0;
      hands[who] &= ~(1 << move.id);
      if (move.side === 'left') left = move.next;
      else right = move.next;
      if (!hands[who]) winner = who;
    }
    const sideOf = (who) => (teams ? who % 2 : who);
    const totals = {};
    for (const who of order) totals[sideOf(who)] = (totals[sideOf(who)] ?? 0) + pipsOf(hands[who]);
    const sides = Object.keys(totals).map(Number);
    if (winner < 0) {
      const low = Math.min(...sides.map((item) => totals[item]));
      const lowestSides = sides.filter((item) => totals[item] === low);
      if (lowestSides.length > 1) return 0;
      [winner] = lowestSides;
    } else winner = sideOf(winner);
    const gained = sides.reduce((total, item) => total + (item === winner ? 0 : totals[item]), 0);
    const { target, scores } = table;
    const worth = !target ? 1 : 0.3 + Math.min(gained, target - scores[winner]) / 60 + (scores[winner] + gained >= target ? 0.7 : 0);
    if (winner === sideOf(seat)) return worth;
    return -worth * (sides.length > 2 ? LOST_TO_ONE_OF_MANY : 1);
  }

  function rootsOf({ legal, line, ends }) {
    if (legal.continue) return [{ action: { type: 'continue' } }];
    if (!legal.plays.length) return [{ action: { type: 'draw' } }];
    return legal.plays.flatMap(({ tile, sides }) => (ends && ends[0] === ends[1] ? sides.slice(-1) : sides).map((side) => {
      const id = idOf(tile);
      const [a, b] = TILES[id];
      const end = side === 'left' ? ends?.[0] : ends?.[1];
      return { action: { type: 'play', tile, side }, id, side, next: line.length && b === end ? a : b };
    }));
  }

  function decide(view, seat, ctx) {
    const roots = rootsOf(view);
    if (roots.length === 1) return { action: roots[0].action, hard: 0 };
    const { deals, deduces } = LEVELS[ctx.level];
    const mine = view.hand.reduce((mask, tile) => mask | (1 << idOf(tile)), 0);
    if (!deals) return { action: ctx.bots.choose(roots.map(({ action, id }) => ({ action, value: PIPS[id] / 13 })), ctx, { slip: 0.5, loss: 0.3 }), hard: 0 };
    const played = view.line.reduce((mask, { tile }) => mask | (1 << idOf(tile)), 0);
    const groups = hiddenHands(view, seat, deduces ? ctx.memory : null).sort((one, other) => countOf(one.allowed) - countOf(other.allowed));
    const table = {
      seat,
      order: view.players.flatMap(({ active }, other) => (active ? [other] : [])),
      teams: view.players[0].team !== null,
      draw: ctx.options.draw,
      ends: view.ends,
      target: view.points,
      scores: view.players.map((player) => player.score),
    };
    let left = roots.map((root) => ({ ...root, total: 0 }));
    let nodes = 0;
    let done = 0;
    while (done < deals && (done & 7 || ctx.left() > SPARE_MS)) {
      const world = dealHidden(groups, ALL & ~mine & ~played, mine, seat, view.players.length, ctx.random);
      for (const root of left) root.total += playRound(table, root, world, ctx.random);
      nodes += left.length;
      done += 1;
      if (done === deals >> 1) left = left.sort((one, other) => other.total - one.total).slice(0, 4);
    }
    const best = left.reduce((top, root) => (root.total > top.total ? root : top));
    return { action: best.action, hard: 0, nodes };
  }

  defineBot('domino', { remember, options: (view) => rootsOf(view).map((root) => root.action), decide });
})();
