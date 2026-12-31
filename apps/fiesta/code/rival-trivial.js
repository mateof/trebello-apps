(() => {
  const KNOWS = {
    easy: [0.72, 0.5, 0.28, 0.14],
    normal: [0.92, 0.76, 0.54, 0.34],
    hard: [0.99, 0.94, 0.8, 0.58],
  };
  const PACE = { easy: [0.32, 0.75], normal: [0.2, 0.55], hard: [0.12, 0.36] };
  const FAVOURITE = 0.12;
  const { questions, THEMES } = Trivial;

  const sameQuestion = ({ text, options }) => questions().find((one) => one.text === text && options.includes(one.answers[0]));
  const chance = (ctx) => ctx.random.int(10000) / 10000;

  function taste(category, seat) {
    const place = (THEMES.all.indexOf(category) + seat * 2) % THEMES.all.length;
    return place < 2 ? FAVOURITE : place > 6 ? -FAVOURITE : 0;
  }

  function reply(view, seat, ctx) {
    const level = KNOWS[ctx.level] ? ctx.level : 'normal';
    const found = sameQuestion(view.question);
    const known = found && chance(ctx) < KNOWS[level][found.level] + taste(found.category, seat);
    const pick = known ? view.question.options.indexOf(found.answers[0]) : ctx.random.int(4);
    const [least, most] = PACE[level];
    const share = Math.min(0.95, least + (most - least) * chance(ctx) + (known ? 0 : 0.15));
    return { type: 'answer', pick, round: view.round, ms: Math.round(share * (view.until - view.from)) };
  }

  defineBot('trivial', {
    options: (view) => view.legal ?? [],
    decide(view, seat, ctx) {
      if (view.phase === 'question') return { action: reply(view, seat, ctx), hard: 0 };
      return { action: { type: view.phase === 'intro' ? 'ready' : 'next' }, hard: 0 };
    },
  });
})();
