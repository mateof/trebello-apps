(() => {
  const { SIZE, cellsOf, scatter } = Flota;
  const CELLS = SIZE * SIZE;
  const LEVELS = { easy: { slip: 0, loss: 0 }, normal: { slip: 1, loss: 0.62 }, hard: { slip: 0, loss: 0 } };
  const LAYOUTS = 6;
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
    const { shots, afloat } = view.boards[1 - seat];
    const free = (cell) => shots[cell] !== 'o' && shots[cell] !== '#' && (view.touch || !around[cell].some((at) => shots[at] === '#'));
    return { shots, afloat, free, touch: view.touch, hits: [...shots].flatMap((mark, cell) => (mark === 'x' ? [cell] : [])) };
  }

  function byEye({ shots, free, hits }, careless) {
    const heat = [...shots].map((mark, cell) => (mark === '.' && (careless || free(cell)) ? 0.2 : 0));
    for (const hit of hits) for (const cell of beside(hit)) if (heat[cell]) heat[cell] = Math.max(heat[cell], beside(hit).includes(2 * hit - cell) && shots[2 * hit - cell] === 'x' ? 1 : 0.6);
    return heat;
  }

  function byShip({ shots, afloat, free, touch, hits }) {
    const heat = new Array(CELLS).fill(0);
    for (const size of afloat) {
      const possible = spotsOf(size).filter(({ cells, halo }) => cells.every(free) && cells.some((cell) => shots[cell] === '.') && (touch || !halo.some((cell) => shots[cell] === 'x')));
      for (const { cells } of possible) {
        const found = cells.filter((cell) => shots[cell] === 'x').length;
        for (const cell of cells) heat[cell] += found ? 100 ** found : 1 / possible.length;
      }
    }
    return hits.length ? heat.map((value, cell) => (beside(cell).some((at) => shots[at] === 'x') ? value : value / 4)) : heat;
  }

  function aim(view, seat, ctx) {
    const { cells, shots: count } = view.legal;
    const known = reading(view, seat);
    const heat = ctx.level === 'easy' ? byEye(known, ctx.random.int(100) < CARELESS) : byShip(known);
    const chosen = [];
    while (chosen.length < count) {
      const left = cells.filter((cell) => !chosen.includes(cell));
      const top = Math.max(...left.map((cell) => heat[cell])) || 1;
      const next = ctx.bots.choose(left.map((action) => ({ action, value: (0.9 * heat[action]) / top })), ctx, LEVELS[ctx.level]);
      chosen.push(next);
      if (!known.hits.length) for (const cell of beside(next)) heat[cell] *= 0.5;
    }
    return { type: 'fire', cells: chosen };
  }

  const fleetOf = (ships) => ({ type: 'place', ships: ships.map(({ cell, dir }) => ({ cell, dir })) });

  function hide(ctx) {
    const layouts = Array.from({ length: ctx.level === 'easy' ? 1 : LAYOUTS }, () => scatter(ctx.options, ctx.random));
    const seen = (ships) => ships.reduce((total, { size, cells }) => total + cells.reduce((sum, cell) => sum + Math.min(cell % SIZE, SIZE - 1 - (cell % SIZE)) + Math.min(Math.floor(cell / SIZE), SIZE - 1 - Math.floor(cell / SIZE)), 0) / size, 0);
    return ctx.random.pick(layouts.sort((one, other) => seen(one) - seen(other)).slice(0, Math.ceil(layouts.length / 2)));
  }

  defineBot('flota', {
    options: (view, seat, ctx) => (view.phase === 'place' ? [fleetOf(scatter(ctx.options, ctx.random))] : [{ type: 'fire', cells: view.legal.cells.slice(0, view.legal.shots) }]),
    decide: (view, seat, ctx) => ({ action: view.phase === 'place' ? fleetOf(hide(ctx)) : aim(view, seat, ctx), hard: 0 }),
  });
})();
