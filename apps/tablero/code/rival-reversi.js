(() => {
  const PASS = 64;
  const FINAL = Rival.SURE + 500;
  const RANKS = [
    900, -200, 60, 40, 40, 60, -200, 900,
    -200, -400, -20, -10, -10, -20, -400, -200,
    60, -20, 20, 5, 5, 20, -20, 60,
    40, -10, 5, 0, 0, 5, -10, 40,
    40, -10, 5, 0, 0, 5, -10, 40,
    60, -20, 20, 5, 5, 20, -20, 60,
    -200, -400, -20, -10, -10, -20, -400, -200,
    900, -200, 60, 40, 40, 60, -200, 900,
  ];
  const CORNERS = [[1, 0x302, 0x200], [0x80, 0xc040, 0x4000], [0x1000000, 0x30000 | 0x2000000, 0x20000], [0x80000000 | 0, 0xc00000 | 0x40000000, 0x400000]];
  let reachTop = 0;
  let reachBottom = 0;
  let flipTop = 0;
  let flipBottom = 0;

  function bits(word) {
    let x = word - ((word >>> 1) & 0x55555555);
    x = (x & 0x33333333) + ((x >>> 2) & 0x33333333);
    return Math.imul((x + (x >>> 4)) & 0x0f0f0f0f, 0x01010101) >>> 24;
  }

  function reach(mineTop, mineBottom, otherTop, otherBottom) {
    let foundTop = 0;
    let foundBottom = 0;
    const insideTop = otherTop & 0x7e7e7e7e;
    const insideBottom = otherBottom & 0x7e7e7e7e;
    let x = (mineTop << 1) & insideTop;
    let y = (mineBottom << 1) & insideBottom;
    while (x | y) {
      x <<= 1;
      y <<= 1;
      foundTop |= x;
      foundBottom |= y;
      x &= insideTop;
      y &= insideBottom;
    }
    x = (mineTop >>> 1) & insideTop;
    y = (mineBottom >>> 1) & insideBottom;
    while (x | y) {
      x >>>= 1;
      y >>>= 1;
      foundTop |= x;
      foundBottom |= y;
      x &= insideTop;
      y &= insideBottom;
    }
    for (let turn = 7; turn < 10; turn += 1) {
      const passTop = turn === 8 ? otherTop : insideTop;
      const passBottom = turn === 8 ? otherBottom : insideBottom;
      const back = 32 - turn;
      x = (mineTop << turn) & passTop;
      y = ((mineBottom << turn) | (mineTop >>> back)) & passBottom;
      while (x | y) {
        y = (y << turn) | (x >>> back);
        x <<= turn;
        foundTop |= x;
        foundBottom |= y;
        x &= passTop;
        y &= passBottom;
      }
      x = ((mineTop >>> turn) | (mineBottom << back)) & passTop;
      y = (mineBottom >>> turn) & passBottom;
      while (x | y) {
        x = (x >>> turn) | (y << back);
        y >>>= turn;
        foundTop |= x;
        foundBottom |= y;
        x &= passTop;
        y &= passBottom;
      }
    }
    const empty = ~(mineTop | otherTop);
    reachTop = foundTop & empty;
    reachBottom = foundBottom & ~(mineBottom | otherBottom);
  }

  function flip(cell, mineTop, mineBottom, otherTop, otherBottom) {
    const top = cell < 32 ? 1 << cell : 0;
    const bottom = cell < 32 ? 0 : 1 << (cell - 32);
    flipTop = 0;
    flipBottom = 0;
    for (let turn = 1; turn < 10; turn = turn === 1 ? 7 : turn + 1) {
      const passTop = turn === 8 ? otherTop : otherTop & 0x7e7e7e7e;
      const passBottom = turn === 8 ? otherBottom : otherBottom & 0x7e7e7e7e;
      const back = 32 - turn;
      let runTop = 0;
      let runBottom = 0;
      let x = top << turn;
      let y = (bottom << turn) | (top >>> back);
      while ((x & passTop) | (y & passBottom)) {
        runTop |= x;
        runBottom |= y;
        y = (y << turn) | (x >>> back);
        x <<= turn;
      }
      if ((x & mineTop) | (y & mineBottom)) {
        flipTop |= runTop;
        flipBottom |= runBottom;
      }
      runTop = 0;
      runBottom = 0;
      x = (top >>> turn) | (bottom << back);
      y = bottom >>> turn;
      while ((x & passTop) | (y & passBottom)) {
        runTop |= x;
        runBottom |= y;
        x = (x >>> turn) | (y << back);
        y >>>= turn;
      }
      if ((x & mineTop) | (y & mineBottom)) {
        flipTop |= runTop;
        flipBottom |= runBottom;
      }
    }
  }

  function exposed(top, bottom, emptyTop, emptyBottom) {
    const nearTop = (emptyTop << 8) | (emptyTop >>> 8) | (emptyBottom << 24) | ((emptyTop & 0x7f7f7f7f) << 1) | ((emptyTop >>> 1) & 0x7f7f7f7f);
    const nearBottom = (emptyBottom << 8) | (emptyBottom >>> 8) | (emptyTop >>> 24) | ((emptyBottom & 0x7f7f7f7f) << 1) | ((emptyBottom >>> 1) & 0x7f7f7f7f);
    return bits(nearTop & top) + bits(nearBottom & bottom);
  }

  function corners(mineTop, mineBottom, empty) {
    let total = 0;
    for (let i = 0; i < 4; i += 1) {
      const [corner, near, diagonal] = CORNERS[i];
      const mine = i < 2 ? mineTop : mineBottom;
      if (mine & corner) total += 150 + 12 * bits(mine & near);
      else if (empty[i >> 1] & corner) total -= 12 * bits(mine & near) + (mine & diagonal ? 40 : 0);
    }
    return total;
  }

  function board({ board: text, current }) {
    const top = [0, 0];
    const bottom = [0, 0];
    const stack = [];
    let side = current;
    let empties = 0;
    const game = {
      low: current,
      high: 0,
      idOf: (cell) => cell,
      urgent: () => false,
      longest: () => empties + 6,
      ended: () => null,
      rank: (cell) => (cell === PASS ? 0 : 1000 + RANKS[cell]),
      final() {
        const gap = bits(top[side]) + bits(bottom[side]) - bits(top[1 - side]) - bits(bottom[1 - side]);
        return gap > 0 ? FINAL + gap : gap < 0 ? gap - FINAL : 0;
      },
      stuck: () => game.final(),
      score() {
        const rival = 1 - side;
        reach(top[side], bottom[side], top[rival], bottom[rival]);
        const mine = bits(reachTop) + bits(reachBottom);
        reach(top[rival], bottom[rival], top[side], bottom[side]);
        const theirs = bits(reachTop) + bits(reachBottom);
        if (!mine && !theirs) return game.final();
        const empty = [~(top[0] | top[1]), ~(bottom[0] | bottom[1])];
        const discs = bits(top[side]) + bits(bottom[side]) - bits(top[rival]) - bits(bottom[rival]);
        const weight = empties > 40 ? -2 : empties > 20 ? -1 : empties > 10 ? 1 : 4;
        const open = exposed(top[rival], bottom[rival], empty[0], empty[1]) - exposed(top[side], bottom[side], empty[0], empty[1]);
        return Math.round((120 * (mine - theirs)) / (mine + theirs + 2)) + 4 * (mine - theirs) + corners(top[side], bottom[side], empty) - corners(top[rival], bottom[rival], empty) + 10 * open + weight * discs;
      },
      moves() {
        const rival = 1 - side;
        reach(top[side], bottom[side], top[rival], bottom[rival]);
        const list = [];
        for (let word = reachTop; word; word &= word - 1) list.push(31 - Math.clz32(word & -word));
        for (let word = reachBottom; word; word &= word - 1) list.push(63 - Math.clz32(word & -word));
        if (list.length) return list;
        reach(top[rival], bottom[rival], top[side], bottom[side]);
        return reachTop | reachBottom ? [PASS] : list;
      },
      play(cell) {
        const rival = 1 - side;
        stack.push(top[0], bottom[0], top[1], bottom[1], game.low, game.high);
        if (cell !== PASS) {
          flip(cell, top[side], bottom[side], top[rival], bottom[rival]);
          top[side] |= flipTop | (cell < 32 ? 1 << cell : 0);
          bottom[side] |= flipBottom | (cell < 32 ? 0 : 1 << (cell - 32));
          top[rival] &= ~flipTop;
          bottom[rival] &= ~flipBottom;
          empties -= 1;
        }
        side = rival;
        sign();
        return true;
      },
      undo(cell) {
        game.high = stack.pop();
        game.low = stack.pop();
        bottom[1] = stack.pop();
        top[1] = stack.pop();
        bottom[0] = stack.pop();
        top[0] = stack.pop();
        side = 1 - side;
        if (cell !== PASS) empties += 1;
      },
    };

    function mix(seed, word) {
      const mixed = Math.imul(seed ^ word, 0x9e3779b1 | 0);
      return mixed ^ (mixed >>> 15);
    }

    function sign() {
      game.low = mix(mix(mix(mix(side + 1, top[0]), bottom[0]), top[1]), bottom[1]);
      game.high = mix(mix(mix(mix(side + 77, bottom[1]), top[0]), bottom[0]), top[1]);
    }

    [...text].forEach((mark, cell) => {
      if (mark === '.') empties += 1;
      else if (cell < 32) top[mark] |= 1 << cell;
      else bottom[mark] |= 1 << (cell - 32);
    });
    sign();
    return game;
  }

  Rival.define('reversi', {
    imagine: ({ me, over, last, history, legal, phase, black, board: text }) => ({ over, last, history, phase, current: me, black, board: text, moves: legal.moves }),
    board,
    roots: (view) => view.legal.moves.map(({ at }) => ({ move: at, action: { type: 'place', at } })),
    played: (view) => view.history.length,
    fresh: { plies: 8, loss: 15 },
    levels: {
      easy: { nodes: 20, whole: 1, slip: 0.5, loss: 60 },
      normal: { nodes: 80, slip: 0.2, loss: 25 },
      hard: { nodes: 1000, slip: 0.05, loss: 10 },
      expert: { nodes: 30000, slip: 0, loss: 0 },
    },
  });
})();
