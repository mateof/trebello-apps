(() => {
  const STORES = [6, 13];
  const SPOTS = 14;
  const PASS = 15;
  const MOST_SEEDS = 73;
  const STORE_WORTH = 100;
  const LOW = Rival.marks(SPOTS * MOST_SEEDS + 2, 61553);
  const HIGH = Rival.marks(SPOTS * MOST_SEEDS + 2, 40129);
  const TURN = SPOTS * MOST_SEEDS;

  function board({ board: seeds, current, options: { capture, rest } }) {
    const cells = [...seeds];
    const total = cells.reduce((sum, pit) => sum + pit, 0);
    const past = [];
    let side = current;
    let owed = false;
    let done = false;

    const sideSum = (seat) => {
      let sum = 0;
      for (let at = seat * 7; at < seat * 7 + 6; at += 1) sum += cells[at];
      return sum;
    };
    const mix = () => {
      let low = side ? LOW[TURN] : 0;
      let high = side ? HIGH[TURN] : 0;
      if (owed) {
        low ^= LOW[TURN + 1];
        high ^= HIGH[TURN + 1];
      }
      for (let at = 0; at < SPOTS; at += 1) {
        low ^= LOW[at * MOST_SEEDS + cells[at]];
        high ^= HIGH[at * MOST_SEEDS + cells[at]];
      }
      game.low = low;
      game.high = high;
    };

    function finish() {
      const mine = sideSum(0);
      const theirs = sideSum(1);
      if (mine && theirs) return;
      const emptied = mine ? 1 : 0;
      for (let at = 0; at < SPOTS; at += 1) if (at !== STORES[0] && at !== STORES[1]) cells[at] = 0;
      cells[STORES[rest === 'owner' ? 1 - emptied : emptied]] += mine + theirs;
      done = true;
    }

    const lead = () => cells[STORES[side]] - cells[STORES[1 - side]];

    const game = {
      low: 0,
      high: 0,
      idOf: (pit) => pit,
      urgent: () => owed,
      longest: () => 40,
      rank(pit) {
        if (pit === PASS) return 0;
        const count = cells[pit];
        const end = pit + count;
        if (end === STORES[side]) return Rival.NOISY + pit;
        if (capture && end < STORES[side] && !cells[end] && cells[12 - end]) return Rival.NOISY / 2 + cells[12 - end] * 1000;
        return 0;
      },
      score(ply) {
        const ahead = lead();
        if (2 * cells[STORES[side]] > total) return 20000 + ahead * STORE_WORTH - ply;
        if (2 * cells[STORES[1 - side]] > total) return ahead * STORE_WORTH - 20000 + ply;
        return ahead * STORE_WORTH + (sideSum(side) - sideSum(1 - side)) * (rest === 'owner' ? 18 : -12) + (owed ? -40 : 40);
      },
      stuck: () => 0,
      ended(ply) {
        if (!done) return null;
        const ahead = lead();
        return ahead ? Math.sign(ahead) * (20000 - ply) + ahead * STORE_WORTH : 0;
      },
      moves() {
        if (owed) return [PASS];
        const list = [];
        for (let at = side * 7 + 5; at >= side * 7; at -= 1) if (cells[at]) list.push(at);
        return list;
      },
      play(pit) {
        past.push([cells.slice(), side, owed, game.low, game.high]);
        if (pit === PASS) {
          owed = false;
          side = 1 - side;
          mix();
          return true;
        }
        const own = STORES[side];
        const skipped = STORES[1 - side];
        let left = cells[pit];
        let at = pit;
        cells[pit] = 0;
        while (left) {
          at = at === SPOTS - 1 ? 0 : at + 1;
          if (at === skipped) continue;
          cells[at] += 1;
          left -= 1;
        }
        const from = side * 7;
        if (capture && at >= from && at < from + 6 && cells[at] === 1 && cells[12 - at]) {
          cells[own] += 1 + cells[12 - at];
          cells[at] = 0;
          cells[12 - at] = 0;
        }
        finish();
        owed = !done && at === own;
        side = 1 - side;
        mix();
        return true;
      },
      undo() {
        const [before, who, waiting, low, high] = past.pop();
        for (let at = 0; at < SPOTS; at += 1) cells[at] = before[at];
        side = who;
        owed = waiting;
        done = false;
        game.low = low;
        game.high = high;
      },
    };
    mix();
    return game;
  }

  Rival.define('mancala', {
    imagine: ({ me, over, last, history, phase, board: seeds, first }, seat, { options }) => ({ over, last, history, phase, current: me, first, board: seeds, options }),
    board,
    roots: (view) => view.legal.pits.map((pit) => ({ move: pit, action: { type: 'sow', pit } })),
    played: (view) => view.history.length,
    fresh: { plies: 2, loss: 30 },
    levels: {
      easy: { nodes: 12, whole: 1, slip: 0.5, loss: 260 },
      normal: { nodes: 120, slip: 0.25, loss: 120 },
      hard: { nodes: 1500, slip: 0.08, loss: 50 },
      expert: { nodes: 40000, slip: 0, loss: 0 },
    },
  });
})();
