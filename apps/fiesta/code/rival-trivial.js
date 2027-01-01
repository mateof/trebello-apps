(() => {
  const { answer } = SaberTrivial;

  defineBot('trivial', {
    options: (view) => view.legal ?? [],
    decide(view, seat, ctx) {
      if (view.phase === 'question') return { action: { type: 'answer', round: view.round, ...answer(view.question, view.until - view.from, seat, ctx) }, hard: 0 };
      return { action: { type: view.phase === 'intro' ? 'ready' : 'next' }, hard: 0 };
    },
  });
})();
