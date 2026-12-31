(() => {
  const LEVELS = {
    easy: { games: 25, slip: 0.4, loss: 0.35 },
    normal: { games: 180, slip: 0.1, loss: 0.1 },
    hard: { games: 700, slip: 0, loss: 0 },
    expert: { games: 1600, slip: 0, loss: 0 },
  };
  const WIDER = { 9: 1, 13: 0.55 };
  const EQUAL = 3000;
  const GROW = 3;
  const ROOM = 420000;
  const SPARE_MS = 25;
  const FIRM = 0.86;
  const SURE = 0.95;
  const GLANCE = 60;
  const PASS = 0;
  const NEARBY = [0, 24, 22, 8];

  let store = null;
  const room = () => (store ??= { move: new Int16Array(ROOM), first: new Int32Array(ROOM), kids: new Int16Array(ROOM), visits: new Float32Array(ROOM), wins: new Float32Array(ROOM), prior: new Float32Array(ROOM), good: new Float32Array(ROOM), seen: new Float32Array(ROOM), helped: new Float32Array(ROOM) });

  function searcher(board, komi) {
    const tree = room();
    const { move, first, kids, visits, wins, prior, good, seen, helped } = tree;
    const { size, at, color, amaf } = board;
    const row = new Int8Array(color.length);
    const column = new Int8Array(color.length);
    at.forEach((point, i) => {
      row[point] = Math.floor(i / size);
      column[point] = i % size;
    });
    let used = 1;

    function add(point, weight, value) {
      move[used] = point;
      first[used] = 0;
      kids[used] = 0;
      visits[used] = 0;
      wins[used] = 0;
      seen[used] = 0;
      helped[used] = 0;
      prior[used] = weight;
      good[used] = value;
      used += 1;
    }

    function lonely(point) {
      for (const other of at) if (color[other] && Math.abs(row[other] - row[point]) + Math.abs(column[other] - column[point]) < 4) return false;
      return true;
    }

    function grow(node, side, previous, allowed) {
      const start = used;
      for (const point of at) {
        if (color[point] || (allowed && !allowed.has(point)) || board.isEye(point, side) || !board.legal(point, side)) continue;
        let weight = 10;
        let value = 5;
        const like = (amount, share) => {
          weight += amount;
          value += amount * share;
        };
        const prey = board.threatens(point, 3 - side);
        const risk = board.threatens(point, side);
        const trapped = board.selfAtari(point, side);
        if (prey) like(prey > 1 ? 30 : 15, 1);
        if (trapped) like(12, 0);
        else {
          if (risk) like(risk > 1 ? 30 : 15, 1);
          if (board.matches(point)) like(10, 1);
        }
        if (previous) {
          const far = Math.abs(row[previous] - row[point]) + Math.abs(column[previous] - column[point]);
          if (far < NEARBY.length) like(NEARBY[far], trapped ? 0.3 : 1);
        }
        const line = Math.min(row[point], column[point], size - 1 - row[point], size - 1 - column[point]);
        if (line < 3 && lonely(point)) like(10, line === 2 ? 1 : 0);
        add(point, weight, value);
      }
      add(PASS, 10, previous === PASS ? 3 : 1);
      first[node] = start;
      kids[node] = used - start;
    }

    function pick(node) {
      let best = first[node];
      let top = -1;
      for (let kid = first[node], end = kid + kids[node]; kid < end; kid += 1) {
        const weight = visits[kid] + prior[kid];
        const own = (wins[kid] + good[kid]) / weight;
        const share = seen[kid] ? seen[kid] / (seen[kid] + weight + (seen[kid] * weight) / EQUAL) : 0;
        const value = share ? share * (helped[kid] / seen[kid]) + (1 - share) * own : own;
        if (value > top) {
          top = value;
          best = kid;
        }
      }
      return best;
    }

    function run({ side, previous, allowed, games, left }) {
      const held = [0, 1, 2].map(() => new Float64Array(board.total));
      const path = new Int32Array(board.total * 2);
      const sides = new Int8Array(board.total * 2);
      add(PASS, 0, 0);
      const root = used - 1;
      grow(root, side, previous, allowed);
      board.save();
      let done = 0;
      while (done < games) {
        if ((done & 7) === 0 && done && left() < SPARE_MS) break;
        done += 1;
        board.restore();
        amaf.fill(0);
        let node = root;
        let turn = side;
        let before = previous;
        let deep = 0;
        let passes = 0;
        path[deep] = root;
        sides[deep] = 3 - side;
        while (passes < 2 && deep < path.length - 1) {
          if (!kids[node]) {
            if (visits[node] < GROW || used + board.total + 1 >= ROOM) break;
            grow(node, turn, before, null);
          }
          node = pick(node);
          before = move[node];
          if (before === PASS) {
            board.pass();
            passes += 1;
          } else {
            board.play(before, turn);
            if (!amaf[before]) amaf[before] = turn;
            passes = 0;
          }
          deep += 1;
          path[deep] = node;
          sides[deep] = turn;
          turn = 3 - turn;
        }
        if (passes < 2) board.playout(turn, before);
        let margin = -komi;
        for (let i = 0; i < board.total; i += 1) {
          const owner = board.ownerOf(at[i]);
          held[owner][i] += 1;
          margin += owner === 1 ? 1 : owner === 2 ? -1 : 0;
        }
        const dark = 0.95 * (margin > 0 ? 1 : margin < 0 ? 0 : 0.5) + 0.05 * (0.5 + Math.max(-20, Math.min(20, margin)) / 40);
        for (let level = 0; level <= deep; level += 1) {
          const place = path[level];
          visits[place] += 1;
          wins[place] += sides[level] === 1 ? dark : 1 - dark;
          if (!kids[place]) continue;
          const mover = 3 - sides[level];
          const share = mover === 1 ? dark : 1 - dark;
          for (let kid = first[place], end = kid + kids[place]; kid < end; kid += 1) if (move[kid] && amaf[move[kid]] === mover) {
            seen[kid] += 1;
            helped[kid] += share;
          }
        }
      }
      board.restore();
      for (const list of held) for (let i = 0; i < board.total; i += 1) list[i] /= done;
      const list = Array.from({ length: kids[root] }, (_nothing, i) => {
        const kid = first[root] + i;
        return { at: board.index[move[kid]], visits: visits[kid], value: visits[kid] ? wins[kid] / visits[kid] : 0 };
      }).sort((one, other) => other.visits - one.visits || other.value - one.value);
      return { list, held, games: done };
    }

    return run;
  }

  const LETTERS = '.bw';
  const cellsOf = (view) => [...view.board].map((letter) => LETTERS.indexOf(letter));
  const leadOf = ({ black, white }, komi, side) => (side === 1 ? 1 : -1) * (black - white - komi);

  function judge(view, cells, side, ctx) {
    const held = Goban.forecast(cells, view.size, GLANCE, 1 + ctx.random.int(1e9));
    const wronged = cells.some((owner, i) => {
      if (!owner) return false;
      const marked = view.dead.includes(i);
      return owner === side ? marked && held[owner][i] > 0.7 : !marked && held[owner][i] < 0.2;
    });
    return { type: wronged && view.resumes ? 'resume' : 'agree' };
  }

  function contested(cells, size, held) {
    const { owners } = Goban.areas(cells, size, Goban.deadFrom(cells, size, held));
    return cells.flatMap((owner, i) => (!owner && (!owners[i] || Math.max(held[1][i], held[2][i]) < FIRM) ? [i] : []));
  }

  function decide(view, seat, ctx) {
    const side = seat === view.black ? 1 : 2;
    const cells = cellsOf(view);
    if (view.phase === 'mark') return { action: judge(view, cells, side, ctx), hard: 0, nodes: GLANCE, depth: 0 };
    const { points } = view.legal;
    if (!points.length) return { action: { type: 'pass' }, hard: 0, nodes: 0, depth: 0 };
    if (!view.moves && !cells.some(Boolean)) {
      const [x, y] = view.size === 9 ? [4, 4] : ctx.random.pick(Goban.HANDICAPS[view.size].slice(0, 4));
      return { action: { type: 'place', at: y * view.size + x }, hard: 0, nodes: 0, depth: 0 };
    }
    ctx.propose({ type: 'pass' });
    const tune = LEVELS[ctx.level];
    const board = Goban.on(view.size);
    if (view.passes) {
      const dead = Goban.deadOf(cells, view.size, GLANCE, 1 + ctx.random.int(1e9));
      if (leadOf(Goban.areas(cells, view.size, dead), view.komi, side) > 0) return { action: { type: 'pass' }, hard: 0, nodes: GLANCE, depth: 0 };
    }
    board.load(cells);
    board.sow(1 + ctx.random.int(1e9));
    const last = view.last?.at ?? null;
    const { list, held, games } = searcher(board, view.komi)({
      side,
      previous: last === null ? 0 : board.at[last],
      allowed: new Set(points.map((i) => board.at[i])),
      games: Math.round(tune.games * WIDER[view.size]),
      left: () => ctx.left(),
    });
    const late = view.moves > view.size * 2;
    const open = late ? contested(cells, view.size, held) : null;
    const useful = list.filter(({ at }) => at >= 0 && (!late || Math.max(held[1][at], held[2][at]) < SURE || open.includes(at)));
    if ((late && !open.length) || !useful.length) return { action: { type: 'pass' }, hard: 0, nodes: games, depth: 0 };
    const [best, second] = useful;
    const rated = useful.filter(({ visits }) => visits > 0);
    const chosen = tune.slip && rated.length > 1 ? ctx.bots.choose(rated.map((item) => ({ action: item, value: item.visits / best.visits })), ctx, { slip: tune.slip, loss: tune.loss }) : best;
    const close = second && best.visits ? second.visits / best.visits : 0;
    return { action: { type: 'place', at: chosen.at }, hard: Math.min(1, close * 0.7), nodes: games, depth: 0 };
  }

  defineBot('go', {
    options: (view) => (view.phase === 'mark' ? [{ type: 'agree' }] : [...view.legal.points.map((at) => ({ type: 'place', at })), { type: 'pass' }]),
    decide,
  });
})();
