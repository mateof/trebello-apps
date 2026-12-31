(() => {
  const COLS = 7;
  const CELLS = 42;
  const ORDER = [3, 2, 4, 1, 5, 0, 6];
  const WEIGHTS = [0, 2, 8];
  const LINES = [];
  for (let cell = 0; cell < CELLS; cell += 1) {
    for (const [down, right] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
      const row = Math.floor(cell / COLS) + 3 * down;
      const col = (cell % COLS) + 3 * right;
      if (row < 6 && col >= 0 && col < COLS) LINES.push([0, 1, 2, 3].map((step) => cell + step * (down * COLS + right)));
    }
  }
  const THROUGH = Array.from({ length: CELLS }, (_, cell) => LINES.flatMap((line, index) => (line.includes(cell) ? [index] : [])));
  const LOW = Rival.marks(CELLS * 2, 77231);
  const HIGH = Rival.marks(CELLS * 2, 991817);

  function board({ board: text, current, first }) {
    const cells = new Array(CELLS).fill(-1);
    const land = ORDER.map((_, col) => {
      let cell = col - COLS;
      while (cell + COLS < CELLS && text[cell + COLS] === '.') cell += COLS;
      return cell;
    });
    const counts = [new Array(LINES.length).fill(0), new Array(LINES.length).fill(0)];
    const threats = [new Array(CELLS).fill(0), new Array(CELLS).fill(0)];
    const sums = [0, 0];
    let side = current;
    let placed = 0;
    let won = false;

    const worth = (who, cell) => (((5 - Math.floor(cell / COLS)) & 1) === (who === first ? 0 : 1) ? 45 : 12);
    const holeOf = (line) => LINES[line].find((cell) => cells[cell] < 0);

    function count(cell, who, step) {
      const mine = counts[who];
      const other = counts[1 - who];
      for (const line of THROUGH[cell]) {
        const before = step > 0 ? mine[line] : mine[line] - 1;
        mine[line] += step;
        if (!other[line]) {
          if (before === 3) won = step > 0;
          else if (before === 2) {
            const hole = holeOf(line);
            threats[who][hole] += step;
            sums[who] += step * (worth(who, hole) - WEIGHTS[2]);
          } else sums[who] += step * (WEIGHTS[before + 1] - WEIGHTS[before]);
        } else if (!before) sums[1 - who] -= step * (other[line] === 3 ? worth(1 - who, cell) : WEIGHTS[other[line]]);
      }
    }

    const game = {
      low: 0,
      high: 0,
      idOf: (col) => col,
      rank: () => 0,
      urgent: () => false,
      longest: () => CELLS - placed,
      score(ply) {
        const mine = threats[side];
        for (let col = 0; col < COLS; col += 1) if (land[col] >= 0 && mine[land[col]]) return Rival.MATE - ply - 1;
        return sums[side] - sums[1 - side] + 6;
      },
      stuck: () => 0,
      ended(ply) {
        if (won) return ply - Rival.MATE;
        return placed === CELLS ? 0 : null;
      },
      moves() {
        const mine = threats[side];
        const theirs = threats[1 - side];
        const open = [];
        let forced = -1;
        for (const col of ORDER) {
          const cell = land[col];
          if (cell < 0) continue;
          if (mine[cell]) return [col];
          if (theirs[cell]) forced = col;
          else open.push(col);
        }
        if (forced >= 0) return [forced];
        const safe = open.filter((col) => land[col] < COLS || !theirs[land[col] - COLS]);
        return safe.length ? safe : open;
      },
      play(col) {
        const cell = land[col];
        cells[cell] = side;
        count(cell, side, 1);
        land[col] = cell - COLS;
        game.low ^= LOW[cell * 2 + side];
        game.high ^= HIGH[cell * 2 + side];
        placed += 1;
        side = 1 - side;
        return true;
      },
      undo(col) {
        const cell = land[col] + COLS;
        side = 1 - side;
        placed -= 1;
        land[col] = cell;
        game.low ^= LOW[cell * 2 + side];
        game.high ^= HIGH[cell * 2 + side];
        count(cell, side, -1);
        cells[cell] = -1;
        won = false;
      },
    };
    for (let cell = 0; cell < CELLS; cell += 1) {
      if (text[cell] === '.') continue;
      const who = Number(text[cell]);
      cells[cell] = who;
      count(cell, who, 1);
      placed += 1;
      game.low ^= LOW[cell * 2 + who];
      game.high ^= HIGH[cell * 2 + who];
    }
    return game;
  }

  Rival.define('cuatro', {
    imagine: ({ me, over, last, history, phase, board: text, first, lines }) => ({ over, last, history, phase, current: me, first, board: text, lines }),
    board,
    roots: (view) => view.legal.cols.map((col) => ({ move: col, action: { type: 'drop', col } })),
    played: (view) => view.history.length,
    fresh: { plies: 4, loss: 8 },
    levels: {
      easy: { nodes: 25, whole: 1, slip: 0.5, loss: 40 },
      normal: { nodes: 150, slip: 0.25, loss: 18 },
      hard: { nodes: 1600, slip: 0.08, loss: 8 },
      expert: { nodes: 80000, slip: 0, loss: 0 },
    },
  });
})();
