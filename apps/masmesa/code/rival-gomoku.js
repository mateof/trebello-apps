(() => {
  const [FIVE, OPEN_FOUR, FOUR, OPEN_THREE, THREE, OPEN_TWO, TWO, ONE] = [8, 7, 6, 5, 4, 3, 2, 1];
  const WEIGHTS = [0, 1, 3, 9, 13, 42, 46, 130, 400];
  const MIXED_WIN = 900;
  const PASS = 400;
  const TAKE_BLACK = 401;
  const TAKE_WHITE = 402;
  const OWED_MARK = 1023;
  const MARGIN = 5;
  const NEAR = 2;
  const MOST_CHASES = 60;
  const LOW = Rival.marks(1024, 50341);
  const HIGH = Rival.marks(1024, 81817);
  const PATTERNS = { 4: new Int8Array(1 << 16).fill(-1), 5: new Int8Array(1 << 20).fill(-1) };
  const LAYOUTS = new Map();

  const swapped = (key) => ((key & 0x55555) << 1) | ((key >> 1) & 0x55555);

  function classOf(key, reach) {
    const line = [];
    for (let i = 0; i < 2 * reach; i += 1) line.push((key >> (2 * i)) & 3);
    line.splice(reach, 0, 1);
    const exact = reach === 5;
    const holesOf = () => {
      const holes = new Set();
      for (let from = reach - 4; from <= reach; from += 1) {
        if (exact && (line[from - 1] === 1 || line[from + 5] === 1)) continue;
        const window = line.slice(from, from + 5);
        if (window.some((mark) => mark > 1)) continue;
        const empty = window.indexOf(0);
        if (empty < 0) return null;
        if (window.lastIndexOf(0) === empty) holes.add(from + empty);
      }
      return holes.size;
    };
    const now = holesOf();
    if (now === null) return FIVE;
    if (now) return now > 1 ? OPEN_FOUR : FOUR;
    let best = 0;
    for (let at = reach - 4; at <= reach + 4; at += 1) {
      if (line[at]) continue;
      line[at] = 1;
      best = Math.max(best, holesOf() ?? 0);
      line[at] = 0;
    }
    if (best) return best > 1 ? OPEN_THREE : THREE;
    let pairs = 0;
    let singles = 0;
    for (let from = reach - 4; from <= reach; from += 1) {
      const window = line.slice(from, from + 5);
      if (window.some((mark) => mark > 1)) continue;
      const own = window.filter((mark) => mark === 1).length;
      if (own === 2) pairs += 1;
      else singles += 1;
    }
    if (pairs) return pairs > 2 ? OPEN_TWO : TWO;
    return singles > 3 ? ONE : 0;
  }

  function layoutOf(size) {
    if (LAYOUTS.has(size)) return LAYOUTS.get(size);
    const wide = size + 2 * MARGIN;
    const cellAt = (at) => (Math.floor(at / size) + MARGIN) * wide + (at % size) + MARGIN;
    const cells = Array.from({ length: size * size }, (_, at) => cellAt(at));
    const back = new Int16Array(wide * wide).fill(-1);
    cells.forEach((cell, at) => (back[cell] = at));
    const around = [];
    for (let down = -NEAR; down <= NEAR; down += 1) for (let right = -NEAR; right <= NEAR; right += 1) if (down || right) around.push(down * wide + right);
    const layout = { wide, cells, back, around, steps: [1, wide, wide + 1, wide - 1] };
    LAYOUTS.set(size, layout);
    return layout;
  }

  function board({ board: text, next, phase, options: { size, exact }, level }) {
    const reach = exact ? 5 : 4;
    const known = PATTERNS[reach];
    const { wide, cells, back, around, steps } = layoutOf(size);
    const stones = new Int8Array(wide * wide).fill(3);
    const keys = new Int32Array(wide * wide * 4);
    const classes = [new Int8Array(wide * wide * 4), new Int8Array(wide * wide * 4)];
    const values = [new Int32Array(wide * wide), new Int32Array(wide * wide)];
    const near = new Int16Array(wide * wide);
    const fives = [0, 0];
    const opens = [0, 0];
    const sums = [0, 0];
    const ranks = new Float64Array(wide * wide);
    const wideList = LEVELS[level]?.width ?? 14;
    let side = next === 'b' ? 0 : 1;
    let owed = false;
    let placed = 0;
    let chases = 0;

    const lookUp = (key) => {
      let found = known[key];
      if (found < 0) {
        found = classOf(key, reach);
        known[key] = found;
      }
      return found;
    };

    function weigh(cell, way, who, found) {
      const slot = cell * 4 + way;
      const before = classes[who][slot];
      if (before === found) return;
      classes[who][slot] = found;
      if (before === FIVE) fives[who] -= 1;
      else if (before === OPEN_FOUR) opens[who] -= 1;
      if (found === FIVE) fives[who] += 1;
      else if (found === OPEN_FOUR) opens[who] += 1;
      const change = WEIGHTS[found] - WEIGHTS[before];
      values[who][cell] += change;
      sums[who] += change;
    }

    function look(cell, way) {
      const key = keys[cell * 4 + way];
      weigh(cell, way, 0, lookUp(key));
      weigh(cell, way, 1, lookUp(swapped(key)));
    }

    function spread(cell, bits) {
      for (let way = 0; way < 4; way += 1) {
        const step = steps[way];
        for (let far = 1; far <= reach; far += 1) {
          const ahead = cell + step * far;
          if (stones[ahead] !== 3) {
            keys[ahead * 4 + way] ^= bits << (2 * (reach - far));
            if (!stones[ahead]) look(ahead, way);
          }
          const behind = cell - step * far;
          if (stones[behind] !== 3) {
            keys[behind * 4 + way] ^= bits << (2 * (reach + far - 1));
            if (!stones[behind]) look(behind, way);
          }
        }
      }
    }

    function put(cell, who) {
      for (let way = 0; way < 4; way += 1) {
        weigh(cell, way, 0, 0);
        weigh(cell, way, 1, 0);
      }
      stones[cell] = who + 1;
      placed += 1;
      for (const step of around) near[cell + step] += 1;
      spread(cell, who + 1);
      game.low ^= LOW[back[cell] + who * 512];
      game.high ^= HIGH[back[cell] + who * 512];
    }

    function lift(cell, who) {
      game.low ^= LOW[back[cell] + who * 512];
      game.high ^= HIGH[back[cell] + who * 512];
      spread(cell, who + 1);
      for (const step of around) near[cell + step] -= 1;
      placed -= 1;
      stones[cell] = 0;
      for (let way = 0; way < 4; way += 1) look(cell, way);
    }

    function owe(now) {
      if (now === owed) return;
      owed = now;
      game.low ^= LOW[OWED_MARK];
      game.high ^= HIGH[OWED_MARK];
    }

    const best = (cell, who) => {
      const slot = cell * 4;
      const mine = classes[who];
      return Math.max(mine[slot], mine[slot + 1], mine[slot + 2], mine[slot + 3]);
    };

    function mixed(cell, who) {
      const slot = cell * 4;
      let fours = 0;
      let threes = 0;
      for (let way = 0; way < 4; way += 1) {
        const found = classes[who][slot + way];
        if (found >= FOUR) fours += 1;
        else if (found === OPEN_THREE) threes += 1;
      }
      return fours > 1 ? 3 : fours && threes ? 2 : threes > 1 ? 1 : 0;
    }

    function fiveCells(who) {
      const list = [];
      const worth = values[who];
      for (const cell of cells) if (worth[cell] >= WEIGHTS[FIVE] && best(cell, who) === FIVE) list.push(cell);
      return list;
    }

    function settled(ply) {
      if (fives[side]) return Rival.MATE - ply - 1;
      if (fives[1 - side] > 1 && fiveCells(1 - side).length > 1) return ply + 2 - Rival.MATE;
      if (opens[side] && !fives[1 - side]) return Rival.MATE - ply - 3;
      return null;
    }

    function scoreNow(ply) {
      const sure = settled(ply);
      if (sure !== null) return sure;
      return Math.round((sums[side] * 1.25 - sums[1 - side]) / 2) + (opens[1 - side] ? -60 : 12);
    }

    function rankOf(cell) {
      const mine = values[side][cell];
      const theirs = values[1 - side][cell];
      let rank = (mine * 1.15 + theirs) * 1000;
      if (mine >= 2 * WEIGHTS[OPEN_THREE] || mine >= WEIGHTS[OPEN_FOUR]) rank += best(cell, side) >= OPEN_FOUR ? 9e6 : [0, 2e6, 4e6, 6e6][mixed(cell, side)];
      if (theirs >= 2 * WEIGHTS[OPEN_THREE] || theirs >= WEIGHTS[OPEN_FOUR]) rank += best(cell, 1 - side) >= OPEN_FOUR ? 5e6 : [0, 1e6, 2e6, 3e6][mixed(cell, 1 - side)];
      return rank;
    }

    function shortlist(width) {
      const theirs = 1 - side;
      if (fives[theirs]) return fiveCells(theirs).slice(0, 1);
      const list = [];
      const pressed = opens[theirs] > 0;
      for (const cell of cells) {
        if (stones[cell] || !near[cell]) continue;
        if (pressed && (values[side][cell] < WEIGHTS[FOUR] || best(cell, side) < FOUR) && (values[theirs][cell] < WEIGHTS[FOUR] || best(cell, theirs) < FOUR)) continue;
        ranks[cell] = rankOf(cell);
        list.push(cell);
      }
      if (list.length <= width) return list;
      return list.sort((a, b) => ranks[b] - ranks[a]).slice(0, width);
    }

    const game = {
      low: 0,
      high: 0,
      reduces: true,
      urgent: () => false,
      longest: () => size * size - placed,
      idOf: (cell) => (cell < 0 ? 0 : cell + side * 1024),
      rank: (cell) => ranks[cell] ?? 0,
      stuck: () => 0,
      get mustTake() {
        return !owed && fives[1 - side] > 0 && !fives[side];
      },
      score: (ply) => (owed ? -scoreNow(ply) : scoreNow(ply)),
      ended(ply) {
        chases = 0;
        if (owed) return null;
        if (placed === size * size) return 0;
        return settled(ply);
      },
      moves: () => (owed ? [-PASS] : shortlist(wideList)),
      noisy() {
        if (owed || fives[side]) return [];
        const theirs = 1 - side;
        if (fives[theirs]) return fiveCells(theirs).slice(0, 1);
        chases += 1;
        if (chases > MOST_CHASES) return [];
        const list = [];
        for (const cell of cells) {
          if (values[side][cell] < WEIGHTS[FOUR] + WEIGHTS[OPEN_TWO] || best(cell, side) < FOUR) continue;
          ranks[cell] = rankOf(cell);
          list.push(cell);
        }
        return list;
      },
      ready(roots) {
        if (phase === 'choose') return roots;
        const chosen = new Set(shortlist(Math.max(20, wideList)));
        const list = roots.map((root) => ({ ...root, move: cells[root.move] })).filter((root) => chosen.has(root.move));
        const winning = fives[side] ? fiveCells(side) : [];
        if (winning.length) return roots.map((root) => ({ ...root, move: cells[root.move] })).filter((root) => root.move === winning[0]);
        return list.sort((a, b) => ranks[b.move] - ranks[a.move]);
      },
      play(cell) {
        if (cell < 0) {
          owe(cell === -TAKE_WHITE);
          return true;
        }
        put(cell, side);
        side = 1 - side;
        return true;
      },
      undo(cell) {
        if (cell < 0) {
          owe(cell === -PASS);
          return;
        }
        side = 1 - side;
        lift(cell, side);
      },
      worthOf: (at) => values[side][cells[at]] * 1.15 + values[1 - side][cells[at]] + (rankOf(cells[at]) >= 1e6 ? MIXED_WIN : 0),
      urgentFor: (at) => (best(cells[at], side) === FIVE ? 2 : best(cells[at], 1 - side) === FIVE ? 1 : 0),
    };

    for (const cell of cells) stones[cell] = 0;
    for (const cell of cells) for (let way = 0; way < 4; way += 1) {
      let key = 0;
      for (let far = 1; far <= reach; far += 1) {
        if (stones[cell - steps[way] * far] === 3) key |= 3 << (2 * (reach - far));
        if (stones[cell + steps[way] * far] === 3) key |= 3 << (2 * (reach + far - 1));
      }
      keys[cell * 4 + way] = key;
      look(cell, way);
    }
    [...text].forEach((mark, at) => {
      if (mark !== '.') put(cells[at], mark === 'b' ? 0 : 1);
    });
    return game;
  }

  const LEVELS = {
    easy: { nodes: 1, slip: 0.5, loss: 0, width: 8 },
    normal: { nodes: 150, slip: 0.25, loss: 16, width: 10 },
    hard: { nodes: 3000, slip: 0.06, loss: 8, width: 14 },
    expert: { nodes: 20000, slip: 0, loss: 0, width: 18 },
  };

  const FAIR_STONE = [2, 1];
  const SAFE_RIM = 3;
  const FAIR_THREE = [[0, 5], [1, 6], [11, 5]];

  function turned([row, col], size, spin) {
    let spot = spin & 4 ? [col, row] : [row, col];
    for (let i = 0; i < (spin & 3); i += 1) spot = [spot[1], size - 1 - spot[0]];
    return spot[0] * size + spot[1];
  }

  function openingStone(view, ctx, roots) {
    const { size, history } = view;
    const free = new Map(roots.map((root) => [root.move, root]));
    if (ctx.options.opening === 'swap') return free.get(turned(FAIR_STONE, size, ctx.random.int(8)));
    const fitting = Array.from({ length: 8 }, (_, spin) => FAIR_THREE.map((spot) => turned(spot, size, spin))).filter((stones) => history.every((at, i) => stones[i] === at));
    return free.get(fitting.length ? ctx.random.pick(fitting)[history.length] : -1) ?? ctx.random.pick(roots);
  }

  function colourFor({ size, history }, roots) {
    if (history.length !== 1) return null;
    const [at] = history;
    const [row, col] = [Math.floor(at / size), at % size].map((line) => Math.min(line, size - 1 - line));
    return roots.find(({ move }) => move === (row + col > SAFE_RIM && Math.min(row, col) ? -TAKE_BLACK : -TAKE_WHITE));
  }

  function centred(view, ctx, roots) {
    const middle = (view.size - 1) / 2;
    const [first] = view.history;
    if (first === undefined) return roots.find((root) => root.move === middle * view.size + middle);
    const far = Math.max(Math.abs(Math.floor(first / view.size) - middle), Math.abs((first % view.size) - middle));
    if (far < middle - 3) return null;
    return ctx.random.pick(roots.filter(({ move }) => Math.max(Math.abs(Math.floor(move / view.size) - middle), Math.abs((move % view.size) - middle)) <= 1));
  }

  function guess(state, ctx, roots) {
    const game = board(state);
    const worth = roots.map((root) => ({ root, value: game.worthOf(root.move) * (0.55 + ctx.random.int(46) / 100), urgent: game.urgentFor(root.move) }));
    const five = worth.find(({ urgent }) => urgent === 2);
    if (five) return five.root;
    const block = worth.find(({ urgent }) => urgent === 1);
    if (block && ctx.random.int(100) < 85) return block.root;
    return worth.reduce((top, item) => (item.value > top.value ? item : top)).root;
  }

  const imagine = ({ me, over, last, history, phase, board: text, next, black }, seat, { options, level }) => ({ over, last, history, phase, current: me, board: text, next, black, options, level });

  Rival.define('gomoku', {
    imagine,
    board,
    roots(view) {
      if (view.legal.choose) return [{ move: -TAKE_BLACK, action: { type: 'choose', take: 'black' } }, { move: -TAKE_WHITE, action: { type: 'choose', take: 'white' } }];
      return [...view.board].flatMap((mark, at) => (mark === '.' ? [{ move: at, action: { type: 'place', at } }] : []));
    },
    played: (view) => view.history.length,
    fresh: { plies: 6, loss: 3 },
    levels: LEVELS,
    book(view, ctx) {
      const roots = this.roots(view);
      const root = view.phase === 'choose' ? colourFor(view, roots) : (view.phase === 'open' && openingStone(view, ctx, roots)) || (view.history.length < 2 && centred(view, ctx, roots)) || (ctx.level === 'easy' && guess(imagine(view, null, ctx), ctx, roots));
      if (!root) return null;
      return { ...root, move: -PASS };
    },
  });
})();
