(() => {
  const EDGE = 7;
  const TAKEN = 6;
  const AREA = 144;
  const PIECES = { '.': 0, w: 1, W: 2, b: 3, B: 4 };
  const RULES = {
    espanola: { shade: 0, fly: true, back: false, most: true, quality: true, quiet: 50, king: 290 },
    inglesa: { shade: 1, fly: false, back: false, most: false, quality: false, quiet: 80, king: 145 },
    internacional: { shade: 1, fly: true, back: true, most: true, quality: false, quiet: 50, king: 280 },
  };
  const LOW = Rival.marks(5 * AREA + 1, 90533);
  const HIGH = Rival.marks(5 * AREA + 1, 311237);
  const sideOf = (piece) => ((piece + 1) >> 1) - 1;

  function worths(rule, size, squares, width) {
    const table = new Array(5 * AREA).fill(0);
    for (const at of squares) {
      const row = Math.floor(at / width) - 1;
      const col = (at % width) - 1;
      const middle = Math.min(col, size - 1 - col);
      const king = rule.king + 3 * Math.min(middle, row, size - 1 - row) + (rule.fly && (rule.shade ? row + col === size - 1 : row === col) ? 14 : 0);
      for (const side of [0, 1]) {
        const gone = side ? row : size - 1 - row;
        const man = 100 + 2 * gone + (gone >= size - 3 ? 8 * (gone - size + 4) : 0) + 2 * Math.min(middle, 3) + (gone === 0 ? 10 : 0);
        table[(side * 2 + 1) * AREA + at] = side ? -man : man;
        table[(side * 2 + 2) * AREA + at] = side ? -king : king;
      }
    }
    return table;
  }

  function board({ board: text, color, quiet: calmFor }, { options }) {
    const rule = RULES[options.variant];
    const size = text.length === 100 ? 10 : 8;
    const width = size + 2;
    const ways = [-width - 1, -width + 1, width - 1, width + 1];
    const inner = (at) => (Math.floor(at / size) + 1) * width + (at % size) + 1;
    const cells = new Array(width * width).fill(EDGE);
    const squares = [];
    const stack = [];
    let side = color === 'w' ? 0 : 1;
    let quiet = calmFor;
    let total = 0;
    let pieces = 0;
    [...text].forEach((mark, at) => {
      cells[inner(at)] = PIECES[mark];
      if (((Math.floor(at / size) + at % size) & 1) === rule.shade) squares.push(inner(at));
    });
    const worth = worths(rule, size, squares, width);
    const lastRow = (at, who) => (who ? at >= width * size : at < 2 * width);

    function build(from, to, caps, kinds, piece) {
      return { id: from * AREA + to, from, to, caps, kinds, piece, crown: Boolean(piece & 1) && lastRow(to, side) };
    }

    function captures() {
      const caps = [];
      const kinds = [];
      let found = [];
      let most = 0;
      let from = 0;
      let piece = 0;
      let low = 0;
      let high = 4;
      let far = false;
      const leap = (at) => {
        let further = false;
        for (let i = low; i < high; i += 1) {
          const step = ways[i];
          let spot = at + step;
          if (far) while (cells[spot] === 0) spot += step;
          const victim = cells[spot];
          if (victim === 0 || victim >= TAKEN || sideOf(victim) === side) continue;
          let land = spot + step;
          if (cells[land] !== 0) continue;
          cells[spot] = TAKEN;
          caps.push(spot);
          kinds.push(victim);
          further = true;
          do {
            leap(land);
            land += step;
          } while (far && cells[land] === 0);
          cells[spot] = victim;
          caps.pop();
          kinds.pop();
        }
        if (further || !caps.length || (rule.most && caps.length < most)) return;
        if (rule.most && caps.length > most) {
          most = caps.length;
          found = [];
        }
        if (caps.length > 1 && found.some((move) => move.from === from && move.to === at && move.caps.length === caps.length && caps.every((spot) => move.caps.includes(spot)))) return;
        found.push(build(from, at, [...caps], [...kinds], piece));
      };
      for (let i = 0; i < squares.length; i += 1) {
        from = squares[i];
        piece = cells[from];
        if (piece === 0 || sideOf(piece) !== side) continue;
        const man = piece & 1;
        far = !man && rule.fly;
        low = man && !rule.back && side ? 2 : 0;
        high = man && !rule.back && !side ? 2 : 4;
        cells[from] = 0;
        leap(from);
        cells[from] = piece;
      }
      if (!rule.quality || found.length < 2) return found;
      const kings = found.map((move) => move.kinds.filter((kind) => !(kind & 1)).length);
      const top = Math.max(...kings);
      return found.filter((_, index) => kings[index] === top);
    }

    function walks() {
      const found = [];
      for (let i = 0; i < squares.length; i += 1) {
        const from = squares[i];
        const piece = cells[from];
        if (piece === 0 || sideOf(piece) !== side) continue;
        const man = piece & 1;
        for (let way = man && side ? 2 : 0; way < (man && !side ? 2 : 4); way += 1) {
          let to = from + ways[way];
          while (cells[to] === 0) {
            found.push(build(from, to, [], [], piece));
            if (man || !rule.fly) break;
            to += ways[way];
          }
        }
      }
      return found;
    }

    function put(at, piece, step) {
      cells[at] = step > 0 ? piece : 0;
      const slot = piece * AREA + at;
      total += step * worth[slot];
      pieces += step;
      game.low ^= LOW[slot];
      game.high ^= HIGH[slot];
    }

    function turn() {
      side = 1 - side;
      game.low ^= LOW[0];
      game.high ^= HIGH[0];
    }

    const game = {
      low: 0,
      high: 0,
      repeats: true,
      reduces: true,
      mustTake: true,
      idOf: (move) => move.id,
      urgent: () => false,
      stuck: (ply) => ply - Rival.MATE,
      ended: () => (quiet >= rule.quiet ? 0 : null),
      noisy: captures,
      rank: (move) => (move.caps.length ? Rival.NOISY + 10 * move.caps.length : move.crown ? Rival.NOISY / 3 : 0),
      ready: (roots) => roots.map(({ move, action }) => {
        const from = inner(move.path[0]);
        const caps = move.captures.map(inner);
        return { action, move: build(from, inner(move.path.at(-1)), caps, caps.map((at) => cells[at]), cells[from]) };
      }),
      moves() {
        const forced = captures();
        return forced.length ? forced : walks();
      },
      score() {
        const value = ((side ? -total : total) * (70 - pieces)) / 50 + 3;
        return Math.round(value * (1 - quiet / (2 * rule.quiet)));
      },
      play({ from, to, caps, kinds, piece, crown }) {
        stack.push(quiet);
        put(from, piece, -1);
        for (let i = 0; i < caps.length; i += 1) put(caps[i], kinds[i], -1);
        put(to, crown ? piece + 1 : piece, 1);
        quiet = piece & 1 || caps.length ? 0 : quiet + 1;
        turn();
        return true;
      },
      undo({ from, to, caps, kinds, piece, crown }) {
        turn();
        quiet = stack.pop();
        put(to, crown ? piece + 1 : piece, -1);
        for (let i = 0; i < caps.length; i += 1) put(caps[i], kinds[i], 1);
        put(from, piece, 1);
      },
    };
    for (const at of squares) if (cells[at]) put(at, cells[at], 1);
    if (side) {
      game.low ^= LOW[0];
      game.high ^= HIGH[0];
    }
    return game;
  }

  Rival.define('damas', {
    imagine: ({ me, over, last, history, legal, phase, white, board: text, quiet, draw }) => ({ over, last, history, phase, white, current: me, color: me === white ? 'w' : 'b', board: text, moves: legal.moves, quiet, keys: [], offer: draw.by }),
    board,
    roots: (view) => view.legal.moves.map((move) => ({ move, action: { type: 'move', path: move.path } })),
    played: (view) => view.history.length,
    fresh: { plies: 8, loss: 8 },
    level: (view) => view.quiet >= 12 && view.pieces.every(({ men, kings }) => kings > 0 && men + kings <= 4),
    even: 80,
    hopeless: 420,
    levels: {
      easy: { nodes: 30, whole: 1, slip: 0.4, loss: 40 },
      normal: { nodes: 150, slip: 0.2, loss: 20 },
      hard: { nodes: 1500, slip: 0.05, loss: 6, resigns: true },
      expert: { nodes: 26000, slip: 0, loss: 0, resigns: true },
    },
  });
})();
