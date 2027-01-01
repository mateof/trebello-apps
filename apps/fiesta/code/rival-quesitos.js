(() => {
  const { CLASSIC } = Trivial;
  const { ORDEN, CASILLAS, tipo, categoria, destinos } = QuesitosTablero;
  const { taste, answer, chance } = SaberTrivial;
  const STRAYS = { easy: 0.5, normal: 0.15, hard: 0 };
  const HITS = 0.65;
  const PASSES = 30;
  const DIE = [1, 2, 3, 4, 5, 6];
  const READ_MS = 2500;
  const DOUBT_MS = 2000;
  const CATEGORIES = [...ORDEN];
  const squares = Array.from({ length: CASILLAS }, (_, square) => square);
  const least = (list, costOf) => Math.min(...list.map(costOf));
  const mean = (list) => list.reduce((total, value) => total + value, 0) / list.length;

  function isGoal(square, wedges, length) {
    if (wedges.length === CATEGORIES.length) return tipo(square) === 'centro';
    return (tipo(square) === 'quesito' || (tipo(square) === 'color' && length === 'short')) && !wedges.includes(categoria(square));
  }

  function lostTurnsFrom(wedges, length) {
    const reach = squares.map((square) => DIE.map((n) => destinos(square, n)));
    let ahead = squares.map(() => 0);
    const costOf = (square) => {
      if (isGoal(square, wedges, length)) return (1 - HITS) * (1 + ahead[square]);
      return tipo(square) === 'dado' ? ahead[square] : 1 - HITS + ahead[square];
    };
    for (let pass = 0; pass < PASSES; pass += 1) ahead = squares.map((square) => mean(reach[square].map((targets) => least(targets, costOf))));
    return costOf;
  }

  function move({ players, targets }, seat, ctx) {
    if (chance(ctx) < STRAYS[ctx.level]) return ctx.random.pick(targets);
    const costOf = lostTurnsFrom(players[seat].wedges, ctx.options.length);
    const best = least(targets, costOf);
    return targets.find((square) => costOf(square) === best);
  }

  function favourite(seat) {
    const liking = (category) => mean(Object.keys(CLASSIC).filter((theme) => CLASSIC[theme] === category).map((theme) => taste(theme, seat)));
    return CATEGORIES.reduce((best, category) => (liking(category) > liking(best) ? category : best));
  }

  function hardest({ players, current }, ctx) {
    if (ctx.level === 'easy') return ctx.random.pick(CATEGORIES);
    const { misses } = players[current];
    return ctx.random.pick(CATEGORIES.filter((_category, at) => misses[at] === Math.max(...misses)));
  }

  const plays = {
    intro: () => ({ type: 'ready' }),
    roll: () => ({ type: 'roll' }),
    move: (view, seat, ctx) => ({ type: 'move', to: move(view, seat, ctx) }),
    pick: (_view, seat) => ({ type: 'pick', category: favourite(seat) }),
    vote: (view, _seat, ctx) => ({ type: 'vote', category: hardest(view, ctx) }),
    question(view, seat, ctx) {
      const { pick, ms } = answer(view.question, DOUBT_MS, seat, ctx);
      return { type: 'answer', n: view.n, pick, ms: READ_MS + ms };
    },
    reveal: () => ({ type: 'next' }),
  };

  defineBot('quesitos', {
    options: (view) => view.legal ?? [],
    decide: (view, seat, ctx) => ({ action: plays[view.phase](view, seat, ctx), hard: 0 }),
  });
})();
