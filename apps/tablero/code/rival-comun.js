var Rival = (() => {
  const MATE = 30000;
  const SURE = 29000;
  const TOP = 32000;
  const NOISY = 1000000;
  const SPARE_MS = 12;
  const SLOTS = 1 << 15;
  const DEEPEST = 40;
  const LONGEST = 60;
  const REMEMBERED = 100;
  const HOPELESS_TURNS = 4;
  const STOP = {};

  function marks(count, seed) {
    const list = new Array(count);
    let mark = seed;
    for (let i = 0; i < count; i += 1) {
      mark ^= mark << 13;
      mark ^= mark >>> 17;
      mark ^= mark << 5;
      list[i] = mark;
    }
    return list;
  }

  const keyOf = (game) => game.high * 0x200000 + (game.low & 0x1fffff);

  function search(game, moves, ctx, { nodes: most, depth: deepest, whole, width, seen }) {
    const checks = new Int32Array(SLOTS);
    const values = new Int32Array(SLOTS);
    const notes = new Int32Array(SLOTS);
    const history = new Int32Array(1 << 15);
    const killers = [];
    const path = [keyOf(game)];
    let nodes = 0;
    let round = 0;

    const count = () => {
      nodes += 1;
      if ((nodes > most && round > whole) || ((nodes & 31) === 0 && ctx.left() < SPARE_MS)) throw STOP;
    };

    const calm = (low, high, ply) => {
      const still = game.score(ply);
      if (!game.noisy || ply > LONGEST) return still;
      if (!game.mustTake && still >= high) return still;
      const list = game.noisy(low - still);
      if (!list.length) return still;
      let best = game.mustTake ? -TOP : still;
      let a = Math.max(low, best);
      const ranks = list.map(game.rank);
      for (let i = 0; i < list.length; i += 1) {
        bring(list, ranks, i);
        if (!game.play(list[i])) continue;
        count();
        const value = -calm(-high, -a, ply + 1);
        game.undo(list[i]);
        if (value > best) best = value;
        if (value > a) a = value;
        if (a >= high) break;
      }
      return best;
    };

    const walk = (left, low, high, ply, skipped) => {
      count();
      const ended = game.ended(ply);
      if (ended !== null) return ended;
      if (game.repeats) {
        const key = keyOf(game);
        if (seen.has(key)) return 0;
        for (let i = ply - 2; i >= 0; i -= 2) if (path[i] === key) return 0;
        path[ply] = key;
      }
      const urgent = game.urgent();
      let depth = urgent && ply < LONGEST ? left + 1 : left;
      if (depth <= 0) return calm(low, high, ply);
      const slot = game.low & (SLOTS - 1);
      const { high: check } = game;
      let first = -1;
      if (checks[slot] === check && notes[slot]) {
        const note = notes[slot];
        first = (note & 255) - 1;
        if (note >> 10 >= depth) {
          const bound = (note >> 8) & 3;
          const kept = values[slot];
          const value = kept > SURE ? kept - ply : kept < -SURE ? kept + ply : kept;
          if (bound === 0 || (bound === 1 && value >= high) || (bound === 2 && value <= low)) return value;
        }
      }
      if (game.skip && !skipped && !urgent && depth >= 3 && high < SURE && game.sturdy() && game.score(ply) >= high) {
        game.skip();
        const value = -walk(depth - 3, -high, 1 - high, ply + 1, true);
        game.unskip();
        if (value >= high) return high;
      }
      const list = game.moves(depth);
      if (!list.length) return game.stuck(ply);
      if (list.length === 1 && ply < DEEPEST) depth += 1;
      const ranks = list.map(game.rank);
      const order = list.map((_, index) => index);
      const killer = killers[ply];
      for (let i = 0; i < list.length; i += 1) {
        const id = game.idOf(list[i]);
        if (i === first) ranks[i] += 1e9;
        else if (ranks[i] < NOISY) ranks[i] += id === killer ? NOISY / 2 : history[id];
      }
      let best = -TOP;
      let pick = 0;
      let tried = 0;
      let a = low;
      for (let i = 0; i < list.length; i += 1) {
        bring(list, ranks, i, order);
        const move = list[i];
        if (!game.play(move)) continue;
        tried += 1;
        const slow = game.reduces && tried > 3 && depth >= 3 && !urgent && ranks[i] < NOISY ? (tried > 10 && depth >= 5 ? 2 : 1) : 0;
        let value;
        if (tried === 1) value = -walk(depth - 1, -high, -a, ply + 1, false);
        else {
          value = -walk(depth - 1 - slow, -a - 1, -a, ply + 1, false);
          if (value > a && (slow || value < high)) value = -walk(depth - 1, -high, -a, ply + 1, false);
        }
        game.undo(move);
        if (value > best) {
          best = value;
          pick = order[i];
        }
        if (value > a) a = value;
        if (a >= high) {
          if (ranks[i] < NOISY || i === 0) {
            const id = game.idOf(move);
            killers[ply] = id;
            history[id] = Math.min(history[id] + depth * depth, NOISY / 4);
          }
          break;
        }
      }
      if (!tried) return game.stuck(ply);
      checks[slot] = check;
      values[slot] = best > SURE ? best + ply : best < -SURE ? best - ply : best;
      notes[slot] = (Math.min(depth, 60) << 10) | ((best >= high ? 1 : best <= low ? 2 : 0) << 8) | (pick < 254 ? pick + 1 : 0);
      return best;
    };

    let list = moves.map((move) => ({ move, value: 0 }));
    let done = [];
    let depth = 0;
    let doubts = 0;
    try {
      while (round < deepest) {
        round += 1;
        done = [];
        let top = -TOP;
        for (const { move } of list) {
          game.play(move);
          const floor = top - width - 1;
          let value;
          if (width || top === -TOP) value = -walk(round - 1, -TOP, -Math.max(floor, -TOP), 1, false);
          else {
            value = -walk(round - 1, -top - 1, -top, 1, false);
            if (value > top) value = -walk(round - 1, -TOP, -top, 1, false);
            else value = Math.min(value, top - 1);
          }
          game.undo(move);
          done.push({ move, value });
          top = Math.max(top, value);
        }
        done.sort((one, other) => other.value - one.value);
        doubts = done[0].move === list[0].move ? doubts / 2 : 1;
        list = done;
        depth = round;
        if (Math.abs(top) > SURE && MATE - Math.abs(top) <= round) break;
      }
    } catch (error) {
      if (error !== STOP) throw error;
      const better = done.reduce((top, item) => (item.value > top.value ? item : top), { value: -TOP });
      if (done.length && (!depth || better.move !== list[0].move)) list = done;
    }
    return { list, depth, nodes, hard: doubts };
  }

  function bring(list, ranks, from, order) {
    let best = from;
    for (let i = from + 1; i < list.length; i += 1) if (ranks[i] > ranks[best]) best = i;
    if (best === from) return;
    for (const items of order ? [list, ranks, order] : [list, ranks]) {
      const held = items[from];
      items[from] = items[best];
      items[best] = held;
    }
  }

  const bestOf = (list) => list.reduce((top, item) => Math.max(top, item.value), -TOP);
  const share = (value) => 0.5 + value / (2 * MATE);

  function define(id, rival) {
    const decide = (view, seat, ctx) => {
      const state = rival.imagine(view, seat, ctx);
      const game = rival.board(state, ctx);
      const roots = game.ready ? game.ready(rival.roots(view)) : rival.roots(view);
      const old = ctx.memory ?? { seen: [], lost: 0, offered: false };
      const seen = new Set([...old.seen, keyOf(game)]);
      const after = (root) => {
        const next = rival.board(state, ctx);
        next.play(root.move);
        seen.add(keyOf(next));
        return rival.note?.(next);
      };
      const kept = (changes, extra) => ({ ...old, seen: [...seen].slice(-REMEMBERED), ...changes, ...extra });
      const draw = view.draw ?? {};
      const booked = rival.book?.(view, ctx, roots);
      if (booked || (roots.length === 1 && !draw.canAnswer)) {
        const root = booked ?? roots[0];
        return { action: root.action, memory: kept({}, after(root)), hard: 0, depth: 0, nodes: 0 };
      }
      const tune = rival.levels[ctx.level];
      const early = rival.played(view) < rival.fresh.plies;
      const loss = early ? Math.max(tune.loss, rival.fresh.loss) : tune.loss;
      const found = search(game, roots.map((root) => root.move), ctx, { nodes: tune.nodes, depth: Math.min(tune.depth ?? DEEPEST, game.longest?.() ?? DEEPEST), whole: tune.whole ?? 2, width: loss, seen });
      const { hard, depth, nodes } = found;
      const value = bestOf(found.list);
      const told = { hard, depth, nodes, value };
      const level = Boolean(rival.level?.(view)) && Math.abs(value) <= rival.even;
      if (draw.canAnswer && (level || value < -rival.even)) return { action: { type: 'accept_draw' }, memory: kept({}), ...told };
      const lost = value <= -rival.hopeless ? old.lost + 1 : 0;
      if (tune.resigns && lost >= HOPELESS_TURNS) return { action: { type: 'resign' }, memory: kept({ lost }), ...told };
      if (level && draw.canOffer && !old.offered) return { action: { type: 'offer_draw' }, memory: kept({ offered: true }), ...told };
      const move = ctx.bots.choose(found.list.map((item) => ({ action: item.move, value: share(item.value) })), ctx, { slip: early ? 1 : tune.slip, loss: loss / (2 * MATE) });
      const root = roots.find((item) => item.move === move);
      return { action: root.action, memory: kept({ lost }, after(root)), ...told };
    };
    defineBot(id, { imagine: rival.imagine, options: (view) => rival.roots(view).map((root) => root.action), decide, board: rival.board });
  }

  return { MATE, SURE, NOISY, marks, define };
})();
