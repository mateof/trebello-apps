(() => {
  const EMPTY = -1;
  const SIZE = Estrella.CELLS.length;
  const NEXT = new Int16Array(SIZE * 6);
  Estrella.NEXT.forEach((list, i) => list.forEach((to, way) => (NEXT[i * 6 + way] = to)));
  const LEVELS = {
    easy: { nodes: 0, depth: 1, plan: 1, slip: 0.45, loss: 0.12 },
    normal: { nodes: 2500, depth: 2, plan: 2, width: 9, wide: 9, slip: 0.12, loss: 0.02 },
    hard: { nodes: 26000, depth: 6, plan: 4, width: 12, wide: 10, slip: 0, loss: 0 },
  };
  const WON = 1000;
  const SURE = 900;
  const LAGGING = 0.07;
  const FADE = 0.6;
  const WARY = 0.1;
  const UNLOCK = 1;
  const NARROW = 3;
  const SPARE_MS = 15;
  const SCALE = 24;
  const STOP = {};
  const seen = new Int32Array(SIZE);
  const queue = new Int16Array(SIZE);
  let stamp = 0;

  function tableFrom(view, options) {
    const sides = Estrella.plan(view.players.length, options.pieces);
    const cells = new Int8Array(SIZE).fill(EMPTY);
    const pieces = sides.map(() => []);
    [...view.board].forEach((owner, i) => {
      if (owner === '.') return;
      cells[i] = Number(owner);
      pieces[Number(owner)].push(i);
    });
    const worth = sides.map(({ left }) => left.map((steps) => -steps - LAGGING * steps * steps));
    const inside = sides.map((side) => Uint8Array.from(side.left, (_steps, i) => (side.inside.has(i) ? 1 : 0)));
    const rests = sides.map((side) => Uint8Array.from(side.rests, Number));
    const total = pieces.map((list, seat) => list.reduce((sum, i) => sum + worth[seat][i], 0));
    const arrived = pieces.map((list, seat) => list.filter((i) => inside[seat][i]).length);
    const full = sides[0].target.length;
    const active = view.players.map((player, seat) => player.active && !view.order.includes(seat));

    function gather(seat, least) {
      const list = [];
      const values = worth[seat];
      for (let k = 0; k < pieces[seat].length; k += 1) {
        const from = pieces[seat][k];
        const kept = inside[seat][from];
        const base = values[from];
        const add = (to) => {
          if (!rests[seat][to] || (kept && !inside[seat][to])) return;
          const gain = values[to] - base;
          if (gain > least) list.push({ from, to, k, gain });
        };
        stamp += 1;
        seen[from] = stamp;
        cells[from] = EMPTY;
        let tail = 0;
        for (let way = 0; way < 6; way += 1) {
          const to = NEXT[from * 6 + way];
          if (to >= 0 && cells[to] === EMPTY) add(to);
        }
        queue[tail++] = from;
        for (let head = 0; head < tail; head += 1) for (let way = 0; way < 6; way += 1) {
          const over = NEXT[queue[head] * 6 + way];
          if (over < 0 || cells[over] === EMPTY) continue;
          const to = NEXT[over * 6 + way];
          if (to < 0 || cells[to] !== EMPTY || seen[to] === stamp) continue;
          seen[to] = stamp;
          queue[tail++] = to;
          add(to);
        }
        cells[from] = seat;
      }
      return list;
    }

    function shift(seat, k, from, to, left = EMPTY) {
      cells[from] = left;
      cells[to] = seat;
      pieces[seat][k] = to;
      total[seat] += worth[seat][to] - worth[seat][from];
      arrived[seat] += inside[seat][to] - inside[seat][from];
    }

    return {
      pieces,
      total,
      active,
      gather,
      gainOf: (seat, from, to) => worth[seat][to] - worth[seat][from],
      play(seat, { k, from, to, guest = null }) {
        shift(seat, k, from, to);
        if (guest) shift(guest.seat, guest.k, to, from, seat);
      },
      undo(seat, { k, from, to, guest = null }) {
        shift(seat, k, to, from);
        if (guest) shift(guest.seat, guest.k, from, to, seat);
      },
      done: (seat) => arrived[seat] === full,
      apart: (seat, rival) => {
        const behind = Math.max(...pieces[seat].map((i) => sides[seat].left[i]));
        const ahead = Math.max(...pieces[rival].map((i) => sides[rival].left[i]));
        return behind + ahead < 2 * 8;
      },
    };
  }

  const byGain = (one, other) => other.gain - one.gain;

  function duel(table, seat, rival, roots, { nodes: most, depth: deepest, width }, ctx, spent) {
    const walk = (side, other, depth, low, high) => {
      spent.nodes += 1;
      if (spent.nodes > most && spent.round > 2) throw STOP;
      if ((spent.nodes & 63) === 0 && ctx.left() < SPARE_MS) throw STOP;
      if (table.done(other)) return -WON - depth;
      if (table.done(side)) return WON + depth;
      if (!depth) return table.total[side] - table.total[other];
      const list = table.gather(side, -1.2).sort(byGain).slice(0, width);
      if (!list.length) return table.total[side] - table.total[other];
      let best = -Infinity;
      let floor = low;
      for (const move of list) {
        table.play(side, move);
        const value = -walk(other, side, depth - 1, -high, -floor);
        table.undo(side, move);
        if (value > best) best = value;
        if (value > floor) floor = value;
        if (floor >= high) break;
      }
      return best;
    };
    let list = roots;
    let next = [];
    const settle = () => [...next].sort((one, other) => other.value - one.value);
    try {
      for (spent.round = 1; spent.round <= deepest; spent.round += 1) {
        next = [];
        let top = -Infinity;
        for (const root of list) {
          table.play(seat, root);
          const relief = root.guest ? table.gainOf(rival, root.to, root.from) + UNLOCK : 0;
          const value = relief - walk(rival, seat, spent.round - 1, -Infinity, relief - (top - 0.01));
          table.undo(seat, root);
          next.push({ ...root, value });
          top = Math.max(top, value);
        }
        list = settle();
        spent.depth = spent.round;
        if (top > SURE) break;
      }
    } catch (error) {
      if (error !== STOP) throw error;
      if (next.length) list = settle();
    }
    return list;
  }

  function plan(table, seat, roots, { plan: depth, wide }, ctx, spent) {
    const others = table.active.flatMap((active, other) => (active && other !== seat ? [other] : []));
    const chance = (other) => table.gather(other, 0).reduce((top, move) => Math.max(top, move.gain), 0);
    const usual = others.map(chance);
    const ahead = (left, weight, fan) => {
      spent.nodes += 1;
      if (table.done(seat)) return WON * weight;
      if (!left) return 0;
      let best = 0;
      for (const move of table.gather(seat, -1.2).sort(byGain).slice(0, fan)) {
        table.play(seat, move);
        const value = move.gain * weight + ahead(left - 1, weight * FADE, Math.max(NARROW, fan - 2));
        table.undo(seat, move);
        if (value > best) best = value;
      }
      return best;
    };
    const weigh = (list, steps) => {
      const done = [];
      for (const root of list) {
        if (ctx.left() < SPARE_MS * 2 && done.length) break;
        table.play(seat, root);
        const helped = depth > 1 && !root.guest ? others.reduce((sum, other, i) => sum + Math.max(-3, chance(other) - usual[i]), 0) : 0;
        const gift = root.guest && table.done(root.guest.seat) && !table.done(seat) ? WON : 0;
        done.push({ ...root, value: root.gain + ahead(steps - 1, FADE, wide) - WARY * helped - gift });
        table.undo(seat, root);
      }
      return done.sort((one, other) => other.value - one.value);
    };
    const first = weigh([...roots].sort(byGain), Math.min(depth, 2));
    spent.depth = depth;
    return depth > 2 ? weigh(first.slice(0, wide), depth) : first;
  }

  const share = (value) => (value > SURE ? 1 : value < -SURE ? 0 : 0.5 + Math.atan(value / SCALE) / Math.PI);

  function decide(view, seat, ctx) {
    const { moves } = view.legal;
    const actionOf = ({ from, to }) => ({ type: 'move', from, to });
    if (moves.length === 1) return { action: actionOf(moves[0]), hard: 0, nodes: 0, depth: 0 };
    const table = tableFrom(view, ctx.options);
    const { left } = Estrella.plan(view.players.length, ctx.options.pieces)[seat];
    const gainOf = (from, to) => left[from] - left[to] + LAGGING * (left[from] ** 2 - left[to] ** 2);
    const guestAt = (to) => {
      const owner = Number(view.board[to]);
      return { seat: owner, k: table.pieces[owner].indexOf(to) };
    };
    const roots = moves.map(({ from, to, swap }) => ({ from, to, k: table.pieces[seat].indexOf(from), gain: gainOf(from, to), guest: swap ? guestAt(to) : null })).sort(byGain);
    ctx.propose(actionOf(roots[0]));
    const tune = LEVELS[ctx.level];
    const spent = { nodes: 0, depth: 0, round: 0 };
    const rival = 1 - seat;
    const racing = view.players.length > 2 || table.apart(seat, rival) || tune.depth === 1;
    const list = racing ? plan(table, seat, roots, tune, ctx, spent) : duel(table, seat, rival, roots, tune, ctx, spent);
    const best = tune.slip ? ctx.bots.choose(list.map((move) => ({ action: move, value: share(move.value) })), ctx, { slip: tune.slip, loss: tune.loss }) : list[0];
    const close = list.length > 1 ? Math.max(0, 1 - Math.abs(list[0].value - list[1].value)) : 0;
    return { action: actionOf(best), hard: close * 0.6, nodes: spent.nodes, depth: spent.depth };
  }

  defineBot('chinas', { options: (view) => view.legal.moves.map(({ from, to }) => ({ type: 'move', from, to })), decide });
})();
