Bazas.define('tute', {
  levels: {
    easy: { sims: 300, habit: 0.03, recall: 0, slip: 0.8, loss: 0.15 },
    normal: { sims: 400, habit: 0.02, recall: Bazas.HUGE, slip: 0.25, loss: 0.04 },
    hard: { sims: 3000, recall: Bazas.ALL, slip: 0, loss: 0 },
  },

  prepare({ view, seat, spec: { game } }) {
    const { side } = view.players[seat];
    Object.assign(game, { last: 10, goal: view.goal ?? 0, points: view.goal ? view.totals.slice() : view.points.slice(), fours: view.options.tute !== 'off' });
    game.melder.fill(true);
    const worth = ({ points, champion, closer }) => {
      if (champion >= 0) return champion === side ? 1 : 0;
      const mine = points[side];
      const rest = points[1 - side];
      if (game.goal) return Bazas.race(mine, rest, game.goal);
      return (mine > rest || (mine === rest && closer === side) ? 0.85 : 0) + (0.15 * mine) / (mine + rest + 1);
    };
    return { worth };
  },
});
