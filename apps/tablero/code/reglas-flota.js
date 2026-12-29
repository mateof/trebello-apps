(() => {
  const SIZE = 10;
  const CELLS = SIZE * SIZE;
  const FLEETS = { clasica: [5, 4, 3, 3, 2], espanola: [4, 3, 3, 2, 2, 2, 1, 1, 1, 1] };
  const put = (text, at, mark) => text.slice(0, at) + mark + text.slice(at + 1);
  const unshot = (shots) => [...shots].flatMap((mark, at) => (mark === '.' ? [at] : []));

  function cellsOf(size, cell, dir) {
    const row = Math.floor(cell / SIZE);
    const col = cell % SIZE;
    if ((dir === 'h' ? col : row) + size > SIZE) return null;
    return Array.from({ length: size }, (_, i) => cell + i * (dir === 'h' ? 1 : SIZE));
  }

  function conflict(taken, cells, touch) {
    for (const cell of cells) {
      if (taken.has(cell)) return 'ship_overlap';
      if (touch) continue;
      const row = Math.floor(cell / SIZE);
      const col = cell % SIZE;
      for (let r = Math.max(0, row - 1); r <= Math.min(SIZE - 1, row + 1); r += 1) for (let c = Math.max(0, col - 1); c <= Math.min(SIZE - 1, col + 1); c += 1) if (taken.has(r * SIZE + c)) return 'ship_touch';
    }
    return null;
  }

  function scatter(options, random) {
    for (;;) {
      const taken = new Set();
      const ships = [];
      for (const size of FLEETS[options.fleet]) {
        const spots = [];
        for (const dir of ['h', 'v']) for (let cell = 0; cell < CELLS; cell += 1) {
          const cells = cellsOf(size, cell, dir);
          if (cells && !conflict(taken, cells, options.touch)) spots.push({ size, cell, dir, cells });
        }
        if (!spots.length) break;
        const ship = random.pick(spots);
        ship.cells.forEach((cell) => taken.add(cell));
        ships.push(ship);
      }
      if (ships.length === FLEETS[options.fleet].length) return ships;
    }
  }

  function readFleet(action, options) {
    const sizes = FLEETS[options.fleet];
    const taken = new Set();
    return Mesa.list(action, 'ships', sizes.length, sizes.length).map((item, index) => {
      if (!Mesa.isRecord(item)) Mesa.fail('bad_action');
      const cell = Mesa.int(item, 'cell', 0, CELLS - 1);
      const dir = Mesa.word(item, 'dir', ['h', 'v']);
      const cells = cellsOf(sizes[index], cell, dir) ?? Mesa.fail('ship_out');
      const problem = conflict(taken, cells, options.touch);
      if (problem) Mesa.fail(problem);
      cells.forEach((at) => taken.add(at));
      return { size: sizes[index], cell, dir, cells };
    });
  }

  const sunk = (state, seat, ship) => state.shots[seat][ship.cells[0]] === '#';
  const afloat = (state, seat) => state.fleets[seat].filter((ship) => !sunk(state, seat, ship));
  const shotsFor = (state, seat, options) => (options.salvo ? Math.min(afloat(state, seat).length, unshot(state.shots[1 - seat]).length) : 1);

  function confirm(state, seat, ctx, emit) {
    state.ready[seat] = true;
    emit('ready', { seat });
    if (!state.ready.every(Boolean)) return;
    state.phase = 'fire';
    emit('start', { seat: state.current });
  }

  function needPlacing(state) {
    if (state.phase !== 'place') Mesa.fail('wrong_phase');
  }

  function shoot(state, cell, ctx, emit) {
    const target = 1 - ctx.seat;
    const ship = state.fleets[target].find((item) => item.cells.includes(cell));
    state.shots[target] = put(state.shots[target], cell, ship ? 'x' : 'o');
    emit(ship ? 'hit' : 'miss', { seat: ctx.seat, target, at: cell });
    if (!ship) return 'miss';
    if (ship.cells.some((at) => state.shots[target][at] !== 'x')) return 'hit';
    for (const at of ship.cells) state.shots[target] = put(state.shots[target], at, '#');
    emit('sunk', { seat: ctx.seat, target, cells: ship.cells, size: ship.size });
    return 'sunk';
  }

  function volley(state, cells, ctx, emit) {
    const target = 1 - ctx.seat;
    const results = cells.map((cell) => shoot(state, cell, ctx, emit));
    state.last = { seat: ctx.seat, target, shots: cells.map((at, index) => ({ at, result: results[index] })) };
    cells.forEach((cell, index) => Mesa.record(state, [ctx.seat, cell, results[index][0]], 200));
    if (!afloat(state, target).length) Mesa.finish(state, emit, [ctx.seat], 'fleet_sunk', [0, 1].map((seat) => FLEETS[ctx.options.fleet].length - afloat(state, 1 - seat).length));
    else if (!ctx.options.again || results[0] === 'miss') state.current = target;
  }

  function board(state, seat, viewer) {
    const placed = state.fleets[seat];
    const open = viewer === seat || state.over;
    return {
      seat,
      ready: state.ready[seat],
      shots: state.shots[seat],
      sunk: placed && state.phase === 'fire' ? placed.filter((ship) => sunk(state, seat, ship)).map(({ size, cells }) => ({ size, cells })) : [],
      afloat: placed && state.phase === 'fire' ? afloat(state, seat).map((ship) => ship.size) : null,
      ships: open ? placed : null,
    };
  }

  Mesa.define('flota', {
    options(input) {
      const salvo = Mesa.flag(input, 'salvo', false);
      return {
        fleet: Mesa.choice(input, 'fleet', Object.keys(FLEETS), 'clasica'),
        salvo,
        again: !salvo && Mesa.flag(input, 'again', true),
        touch: Mesa.flag(input, 'touch', false),
        starts: Mesa.starts(input),
      };
    },
    setup: (ctx) => Mesa.base({ phase: 'place', current: Mesa.starter(ctx.options, ctx.random), fleets: [null, null], ready: [false, false], shots: ['.'.repeat(CELLS), '.'.repeat(CELLS)] }),
    actions: {
      place(state, action, ctx, emit) {
        needPlacing(state);
        state.fleets[ctx.seat] = readFleet(action, ctx.options);
        confirm(state, ctx.seat, ctx, emit);
      },
      auto(state, action, ctx, emit) {
        needPlacing(state);
        state.fleets[ctx.seat] = scatter(ctx.options, ctx.random);
        emit('draft', { seat: ctx.seat }, [ctx.seat]);
      },
      ready(state, action, ctx, emit) {
        needPlacing(state);
        if (!state.fleets[ctx.seat]) Mesa.fail('no_fleet');
        confirm(state, ctx.seat, ctx, emit);
      },
      fire(state, action, ctx, emit) {
        if (state.phase !== 'fire') Mesa.fail('wrong_phase');
        const count = shotsFor(state, ctx.seat, ctx.options);
        const cells = Mesa.list(action, 'cells', count, count, 'wrong_shots');
        if (!cells.every((cell) => Number.isInteger(cell) && cell >= 0 && cell < CELLS)) Mesa.fail('bad_action');
        if (new Set(cells).size !== cells.length || cells.some((cell) => state.shots[1 - ctx.seat][cell] !== '.')) Mesa.fail('already_shot');
        volley(state, cells, ctx, emit);
      },
      ...Mesa.resign,
    },
    turn: (state) => (state.phase === 'place' ? [0, 1].filter((seat) => !state.ready[seat]) : [state.current]),
    legal: (state, seat, ctx) => (state.phase === 'place' ? { place: true, ready: Boolean(state.fleets[seat]) } : { cells: unshot(state.shots[1 - seat]), shots: shotsFor(state, seat, ctx.options) }),
    view: (state, seat, ctx) => ({
      phase: state.phase,
      size: SIZE,
      fleet: FLEETS[ctx.options.fleet],
      touch: ctx.options.touch,
      again: ctx.options.again,
      salvo: ctx.options.salvo,
      boards: [0, 1].map((item) => board(state, item, seat)),
    }),
    timeout(state, seat, ctx, emit) {
      if (state.phase === 'place') {
        state.fleets[seat] ??= scatter(ctx.options, ctx.random);
        confirm(state, seat, ctx, emit);
        return;
      }
      const cells = ctx.random.shuffle(unshot(state.shots[1 - seat])).slice(0, shotsFor(state, seat, ctx.options));
      volley(state, cells, ctx, emit);
    },
  });
})();
