(() => {
  const { SIZE, cellsOf, scatter } = Flota;
  const CELLS = SIZE * SIZE;
  const LEVELS = { easy: { slip: 0, loss: 0 }, normal: { slip: 1, loss: 0.62 }, hard: { slip: 0, loss: 0 } };
  const CARELESS = 30;

  const around = Array.from({ length: CELLS }, (_, cell) => {
    const row = Math.floor(cell / SIZE);
    const col = cell % SIZE;
    const near = [];
    for (let r = Math.max(0, row - 1); r <= Math.min(SIZE - 1, row + 1); r += 1) for (let c = Math.max(0, col - 1); c <= Math.min(SIZE - 1, col + 1); c += 1) if (r !== row || c !== col) near.push(r * SIZE + c);
    return near;
  });
  const beside = (cell) => around[cell].filter((at) => at % SIZE === cell % SIZE || Math.floor(at / SIZE) === Math.floor(cell / SIZE));
  const spots = {};
  function spotsOf(size) {
    spots[size] ??= (size === 1 ? ['h'] : ['h', 'v']).flatMap((dir) => Array.from({ length: CELLS }, (_, cell) => cellsOf(size, cell, dir)).filter(Boolean)).map((cells) => ({ cells, halo: [...new Set(cells.flatMap((cell) => around[cell]))].filter((cell) => !cells.includes(cell)) }));
    return spots[size];
  }

  function reading(view, seat) {
    const { afloat } = view.boards[1 - seat];
    const shots = [...view.boards[1 - seat].shots];
    const free = (cell) => '.x'.includes(shots[cell]) && (view.touch || !around[cell].some((at) => shots[at] === '#'));
    return { shots, afloat, free, touch: view.touch, hits: shots.flatMap((mark, cell) => (mark === 'x' ? [cell] : [])) };
  }

  function byEye({ shots, free, hits }, careless) {
    const heat = shots.map((mark, cell) => (mark === '.' && (careless || free(cell)) ? 0.2 : 0));
    for (const hit of hits) for (const cell of beside(hit)) if (heat[cell]) heat[cell] = Math.max(heat[cell], beside(hit).includes(2 * hit - cell) && shots[2 * hit - cell] === 'x' ? 1 : 0.6);
    return heat;
  }

  function byShip({ shots, afloat, free, touch, hits }, level) {
    const heat = new Array(CELLS).fill(0);
    const wounded = [];
    for (const size of afloat) {
      const possible = spotsOf(size).filter(({ cells, halo }) => cells.every(free) && cells.some((cell) => shots[cell] === '.') && (touch || !halo.some((cell) => shots[cell] === 'x')));
      for (const { cells } of possible) {
        const found = cells.filter((cell) => shots[cell] === 'x').length;
        if (found) wounded.push({ cells, found, weight: 30 ** found / possible.length });
        else for (const cell of cells) heat[cell] += 1 / possible.length;
      }
    }
    for (const hit of hits) {
      const over = wounded.filter(({ cells }) => cells.includes(hit));
      const total = over.reduce((sum, { weight }) => sum + weight, 0);
      for (const { cells, found, weight } of over) for (const cell of cells) heat[cell] += weight / total / found;
    }
    return (level === 'normal' || !touch) && hits.length ? heat.map((value, cell) => (beside(cell).some((at) => shots[at] === 'x') ? value : value / 4)) : heat;
  }

  function aim(view, seat, ctx) {
    const { cells, shots: count } = view.legal;
    const known = reading(view, seat);
    let heat = ctx.level === 'easy' ? byEye(known, ctx.random.int(100) < CARELESS) : byShip(known, ctx.level);
    const chosen = [];
    while (chosen.length < count) {
      const left = cells.filter((cell) => !chosen.includes(cell));
      const top = Math.max(...left.map((cell) => heat[cell])) || 1;
      const next = ctx.bots.choose(left.map((action) => ({ action, value: (0.9 * heat[action]) / top })), ctx, LEVELS[ctx.level]);
      chosen.push(next);
      if (ctx.level === 'easy') {
        if (!known.hits.length) for (const cell of beside(next)) heat[cell] *= 0.5;
      } else if (chosen.length < count) {
        known.shots[next] = 'o';
        heat = byShip(known, ctx.level);
      }
    }
    return { type: 'fire', cells: chosen };
  }

  const place = (ctx) => ({ type: 'place', ships: scatter(ctx.options, ctx.random).map(({ cell, dir }) => ({ cell, dir })) });

  defineBot('flota', {
    options: (view, seat, ctx) => (view.phase === 'place' ? [place(ctx)] : [{ type: 'fire', cells: view.legal.cells.slice(0, view.legal.shots) }]),
    decide: (view, seat, ctx) => ({ action: view.phase === 'place' ? place(ctx) : aim(view, seat, ctx), hard: 0 }),
  });
})();
