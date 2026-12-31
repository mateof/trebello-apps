Bazas.define('brisca', {
  levels: {
    easy: { sims: 300, habit: 0.03, recall: 0, slip: 0.8, loss: 0.14 },
    normal: { sims: 400, habit: 0.02, recall: Bazas.HUGE, slip: 0.25, loss: 0.04 },
    hard: { sims: 4000, recall: Bazas.ALL, slip: 0, loss: 0 },
  },

  prepare({ view, seat }) {
    const { side } = view.players[seat];
    const worth = ({ points }) => {
      let rest = 0;
      for (let other = 0; other < points.length; other += 1) if (other !== side && points[other] > rest) rest = points[other];
      const gap = points[side] - rest;
      return (gap > 0 ? 0.85 : gap ? 0 : 0.425) + (0.15 * points[side]) / 120;
    };
    return { worth };
  },
});
