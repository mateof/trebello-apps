(() => {
  const LEVELS = {
    easy: { sims: 60, slip: 0.35, loss: 0.12, saves: false },
    normal: { sims: 300, slip: 0.25, loss: 0.08, saves: true },
    hard: { sims: 6000, slip: 0.03, loss: 0.02, saves: true },
    expert: { sims: 50000, slip: 0, loss: 0, saves: true },
  };
  const SPARE_MS = 25;
  const MOST_NODES = 400000;
  const OPENS_AFTER = 6;
  const TRUST = 700;
  const EXPLORE = 0.12;
  const GUESSES = 6;
  const RED = 1;
  const BLUE = 2;

  function layoutOf(size) {
    const wide = size + 2;
    return { wide, ring: [-wide, 1 - wide, 1, wide, wide - 1, -1], cells: Array.from({ length: size * size }, (_, at) => (Math.floor(at / size) + 1) * wide + (at % size) + 1) };
  }

  function drawFrom(random) {
    let state = random.int(0x7fffffff) | 1;
    return (n) => {
      state ^= state << 13;
      state ^= state >>> 17;
      state ^= state << 5;
      return (state >>> 0) % n;
    };
  }

  function think({ board, size, side }, { sims, saves }, ctx) {
    const { wide, ring, cells } = layoutOf(size);
    const start = new Uint8Array(wide * wide);
    for (let i = 0; i < wide; i += 1) {
      start[i] = RED;
      start[(wide - 1) * wide + i] = RED;
      start[i * wide] = BLUE;
      start[i * wide + wide - 1] = BLUE;
    }
    cells.forEach((cell, at) => (start[cell] = board[at] === '.' ? 0 : board[at] === 'r' ? RED : BLUE));
    const goalRow = (wide - 2) * wide;
    const now = new Uint8Array(wide * wide);
    const free = new Int16Array(size * size);
    const where = new Int16Array(wide * wide);
    const stack = new Int16Array(wide * wide);
    const seen = new Int32Array(wide * wide);
    const roots = cells.filter((cell) => !start[cell]);
    const draw = drawFrom(ctx.random);
    const from = new Int32Array(MOST_NODES);
    const kids = new Int16Array(MOST_NODES);
    const move = new Int16Array(MOST_NODES);
    const runs = new Int32Array(MOST_NODES);
    const wins = new Int32Array(MOST_NODES);
    const hints = new Float32Array(MOST_NODES);
    const goods = new Float32Array(MOST_NODES);
    const doubt = new Float64Array(sims + 2);
    const blends = new Float64Array(sims + 2);
    for (let i = 0; i < sims + 2; i += 1) {
      doubt[i] = 1 / Math.sqrt(i + 1);
      blends[i] = Math.sqrt(TRUST / (3 * i + TRUST));
    }
    const path = [];
    let made = 1;
    let mark = 0;
    let open = 0;

    const take = (cell, who) => {
      now[cell] = who;
      open -= 1;
      const spot = where[cell];
      const moved = free[open];
      free[spot] = moved;
      where[moved] = spot;
    };

    const bridgeSaved = (cell, who) => {
      const turn = draw(6);
      for (let i = 0; i < 6; i += 1) {
        const a = (turn + i) % 6;
        const gap = cell + ring[(a + 1) % 6];
        if (!now[gap] && now[cell + ring[a]] === who && now[cell + ring[(a + 2) % 6]] === who) return gap;
      }
      return 0;
    };

    const redJoins = () => {
      mark += 1;
      let deep = 0;
      for (let col = 1; col <= size; col += 1) {
        const cell = wide + col;
        if (now[cell] !== RED) continue;
        stack[deep] = cell;
        deep += 1;
        seen[cell] = mark;
      }
      while (deep) {
        deep -= 1;
        const cell = stack[deep];
        if (cell >= goalRow) return true;
        for (let i = 0; i < 6; i += 1) {
          const near = cell + ring[i];
          if (near < wide || now[near] !== RED || seen[near] === mark || near >= goalRow + wide) continue;
          seen[near] = mark;
          stack[deep] = near;
          deep += 1;
        }
      }
      return false;
    };

    const expand = (node, last, who) => {
      if (made + open > MOST_NODES) return;
      from[node] = made;
      for (let i = 0; i < open; i += 1) {
        const cell = free[i];
        move[made] = cell;
        hints[made] = GUESSES;
        goods[made] = GUESSES / 2;
        made += 1;
      }
      kids[node] = open;
      if (!last || !saves) return;
      for (let i = 0; i < 6; i += 1) {
        const near = last + ring[i];
        const far = near + ring[(i + 1) % 6];
        const gap = now[near] === 0 && now[last + ring[(i + 5) % 6]] === who && now[last + ring[(i + 1) % 6]] === who;
        for (let kid = from[node]; kid < made; kid += 1) if (move[kid] === near) goods[kid] += gap ? 2.6 : 0.6;
          else if (far > 0 && far < wide * wide && !now[far] && move[kid] === far) goods[kid] += 0.6;
      }
    };

    const pick = (node) => {
      let best = 0;
      let top = -1;
      const reach = EXPLORE * Math.sqrt(Math.log(runs[node] + 1));
      const end = from[node] + kids[node];
      for (let kid = from[node]; kid < end; kid += 1) {
        const seenTimes = runs[kid];
        const hint = goods[kid] / hints[kid];
        const value = (seenTimes ? hint + (1 - blends[seenTimes]) * (wins[kid] / seenTimes - hint) : hint) + reach * doubt[seenTimes];
        if (value > top) {
          top = value;
          best = kid;
        }
      }
      return best;
    };

    let done = 0;
    while (done < sims && ((done & 31) || ctx.left() > SPARE_MS)) {
      now.set(start);
      open = roots.length;
      for (let i = 0; i < open; i += 1) {
        free[i] = roots[i];
        where[roots[i]] = i;
      }
      path.length = 0;
      let node = 0;
      let who = side;
      let last = 0;
      while (open && (kids[node] || runs[node] >= OPENS_AFTER || node === 0)) {
        if (!kids[node]) expand(node, last, who);
        if (!kids[node]) break;
        node = pick(node);
        path.push(node);
        last = move[node];
        take(last, who);
        who = 3 - who;
      }
      while (open) {
        const saved = saves && last ? bridgeSaved(last, who) : 0;
        last = saved || free[draw(open)];
        take(last, who);
        who = 3 - who;
      }
      const winner = redJoins() ? RED : BLUE;
      runs[0] += 1;
      let parent = 0;
      let mover = side;
      for (let i = 0; i <= path.length; i += 1) {
        const good = winner === mover ? 1 : 0;
        const end = from[parent] + kids[parent];
        for (let kid = from[parent]; kid < end; kid += 1) if (now[move[kid]] === mover) {
          hints[kid] += 1;
          goods[kid] += good;
        }
        if (i === path.length) break;
        const kid = path[i];
        runs[kid] += 1;
        wins[kid] += good;
        parent = kid;
        mover = 3 - mover;
      }
      done += 1;
    }

    const atOf = (cell) => (Math.floor(cell / wide) - 1) * size + (cell % wide) - 1;
    const list = Array.from({ length: kids[0] }, (_, i) => from[0] + i).filter((kid) => runs[kid]).sort((a, b) => runs[b] - runs[a]).map((kid) => ({ at: atOf(move[kid]), value: wins[kid] / runs[kid], runs: runs[kid] }));
    return { list, sims: done };
  }

  const placed = (at) => ({ type: 'place', at });

  function fairOpening(size, random) {
    const row = random.pick([1, size - 2]);
    const col = row === 1 ? size - 1 - random.int(2) : random.int(2);
    return row * size + col;
  }

  function decide(view, seat, ctx) {
    const { board, size, red } = view;
    const side = red === seat ? RED : BLUE;
    const tune = LEVELS[ctx.level];
    if (!view.history.length) return { action: placed(ctx.options.swap ? fairOpening(size, ctx.random) : (size * size - 1) / 2), hard: 0 };
    const { list, sims } = think({ board, size, side }, tune, ctx);
    const [first] = list;
    if (view.legal.swap && first.value < 0.5) return { action: { type: 'swap' }, hard: 0, nodes: sims };
    const fit = list.filter(({ runs }) => runs * 4 >= first.runs).map(({ at, value }, i) => ({ action: placed(at), value: i ? Math.min(value, first.value - 0.0001) : value }));
    return { action: ctx.bots.choose(fit, ctx, tune), hard: ctx.bots.hardness(fit.map(({ value }) => value)), nodes: sims };
  }

  function options(view) {
    const cells = [...view.board].flatMap((mark, at) => (mark === '.' ? [placed(at)] : []));
    return view.legal.swap ? [...cells, { type: 'swap' }] : cells;
  }

  defineBot('hex', { options, decide });
})();
