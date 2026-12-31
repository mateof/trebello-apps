(() => {
  const SPOTS = 24;
  const NOBODY = 24;
  const QUIET_LIMIT = 100;
  const NEIGHBOURS = Array.from({ length: SPOTS }, (_, at) => {
    const ring = at >> 3;
    const spot = at & 7;
    const near = [ring * 8 + ((spot + 1) & 7), ring * 8 + ((spot + 7) & 7)];
    if (spot & 1 && ring > 0) near.push(at - 8);
    if (spot & 1 && ring < 2) near.push(at + 8);
    return near;
  });
  const MILLS = [];
  for (let ring = 0; ring < 3; ring += 1) for (let side = 0; side < 8; side += 2) MILLS.push([ring * 8 + side, ring * 8 + side + 1, ring * 8 + ((side + 2) & 7)]);
  for (let spot = 1; spot < 8; spot += 2) MILLS.push([spot, spot + 8, spot + 16]);
  const PARTNERS = Array.from({ length: SPOTS }, (_, at) => MILLS.filter((mill) => mill.includes(at)).flatMap((mill) => mill.filter((spot) => spot !== at)));
  const LOW = Rival.marks(SPOTS * 2 + 32, 40127);
  const HIGH = Rival.marks(SPOTS * 2 + 32, 662261);
  const moveOf = (from, to, taken) => from | (to << 5) | (taken << 10);

  function board({ board: text, current, hand: inHand, phase, quiet: calmFor }, { options }) {
    const cells = [...text].map((mark) => (mark === '.' ? -1 : Number(mark)));
    const hand = [...inHand];
    const placed = [0, 1].map((who) => cells.filter((mark) => mark === who).length);
    const stack = [];
    let side = current;
    let quiet = calmFor;
    let removing = phase === 'remove';

    const milled = (at, who, from) => {
      const [a, b, c, d] = PARTNERS[at];
      return (cells[a] === who && cells[b] === who && a !== from && b !== from) || (cells[c] === who && cells[d] === who && c !== from && d !== from);
    };

    function takeable() {
      const rival = 1 - side;
      const all = [];
      const loose = [];
      for (let at = 0; at < SPOTS; at += 1) {
        if (cells[at] !== rival) continue;
        all.push(at);
        if (!milled(at, rival, NOBODY)) loose.push(at);
      }
      return loose.length ? loose : all;
    }

    function list() {
      const found = [];
      let victims = null;
      if (removing) return takeable().map((at) => moveOf(NOBODY, NOBODY, at));
      const add = (from, to) => {
        if (milled(to, side, from)) {
          victims ??= takeable();
          for (const at of victims) found.push(moveOf(from, to, at));
        } else found.push(moveOf(from, to, NOBODY));
      };
      if (hand[side]) {
        for (let to = 0; to < SPOTS; to += 1) if (cells[to] < 0) add(NOBODY, to);
        return found;
      }
      const fly = options.fly && placed[side] === 3;
      for (let from = 0; from < SPOTS; from += 1) {
        if (cells[from] !== side) continue;
        if (fly) {
          for (let to = 0; to < SPOTS; to += 1) if (cells[to] < 0) add(from, to);
        } else for (const to of NEIGHBOURS[from]) if (cells[to] < 0) add(from, to);
      }
      return found;
    }

    function sign(at, who) {
      game.low ^= LOW[at * 2 + who];
      game.high ^= HIGH[at * 2 + who];
    }

    function turn() {
      const slot = SPOTS * 2 + hand[0] + 11 * side;
      game.low ^= LOW[slot];
      game.high ^= HIGH[slot];
    }

    const game = {
      low: 0,
      high: 0,
      repeats: true,
      reduces: true,
      idOf: (move) => move & 1023,
      urgent: () => false,
      stuck: (ply) => ply - Rival.MATE,
      ended(ply) {
        if (!removing && placed[side] + hand[side] < 3) return ply - Rival.MATE;
        return quiet >= QUIET_LIMIT ? 0 : null;
      },
      ready: (roots) => roots.flatMap((root) => {
        const from = root.move & 31;
        const to = (root.move >> 5) & 31;
        return to < NOBODY && milled(to, side, from) ? takeable().map((at) => ({ ...root, move: moveOf(from, to, at) })) : [root];
      }),
      moves: list,
      rank(move) {
        const to = (move >> 5) & 31;
        const near = to < NOBODY ? NEIGHBOURS[to].length : 0;
        if (move >> 10 < NOBODY) return Rival.NOISY + NEIGHBOURS[move >> 10].length;
        const [a, b, c, d] = PARTNERS[to];
        const rival = 1 - side;
        const blocks = (cells[a] === rival && cells[b] === rival) || (cells[c] === rival && cells[d] === rival);
        return near * 100 + (blocks ? Rival.NOISY / 4 : 0);
      },
      score() {
        const points = [0, 0];
        const free = [0, 0];
        for (let at = 0; at < SPOTS; at += 1) {
          const who = cells[at];
          if (who < 0) continue;
          const near = NEIGHBOURS[at];
          let open = 0;
          for (let i = 0; i < near.length; i += 1) if (cells[near[i]] < 0) open += 1;
          free[who] += open;
          points[who] += near.length * 3 + (open ? 0 : -8);
        }
        for (let i = 0; i < 16; i += 1) {
          const [a, b, c] = MILLS[i];
          const x = cells[a];
          const y = cells[b];
          const z = cells[c];
          const who = x >= 0 ? x : y >= 0 ? y : z;
          if (who < 0 || (x === 1 - who) || (y === 1 - who) || (z === 1 - who)) continue;
          const many = (x === who ? 1 : 0) + (y === who ? 1 : 0) + (z === who ? 1 : 0);
          if (many === 3) points[who] += 12;
          else if (many === 2) {
            const hole = x < 0 ? a : y < 0 ? b : c;
            points[who] += 14;
            if (!hand[who]) for (const near of NEIGHBOURS[hole]) if (cells[near] === who && near !== a && near !== b && near !== c) points[who] += 40;
          }
        }
        const weight = hand[0] + hand[1] ? 6 : 10;
        const rival = 1 - side;
        const mine = placed[side] + hand[side];
        const theirs = placed[rival] + hand[rival];
        const value = 160 * (mine - theirs) + points[side] - points[rival] + weight * (free[side] - free[rival]) + 4;
        return Math.round(value * (1 - quiet / (2 * QUIET_LIMIT)));
      },
      play(move) {
        const from = move & 31;
        const to = (move >> 5) & 31;
        const taken = move >> 10;
        stack.push(quiet, removing);
        turn();
        if (to < NOBODY) {
          if (from < NOBODY) {
            cells[from] = -1;
            sign(from, side);
            quiet += 1;
          } else {
            hand[side] -= 1;
            placed[side] += 1;
          }
          cells[to] = side;
          sign(to, side);
        }
        if (taken < NOBODY) {
          cells[taken] = -1;
          placed[1 - side] -= 1;
          sign(taken, 1 - side);
          quiet = 0;
        }
        removing = false;
        side = 1 - side;
        turn();
        return true;
      },
      undo(move) {
        const from = move & 31;
        const to = (move >> 5) & 31;
        const taken = move >> 10;
        turn();
        side = 1 - side;
        removing = stack.pop();
        quiet = stack.pop();
        if (taken < NOBODY) {
          cells[taken] = 1 - side;
          placed[1 - side] += 1;
          sign(taken, 1 - side);
        }
        if (to < NOBODY) {
          cells[to] = -1;
          sign(to, side);
          if (from < NOBODY) {
            cells[from] = side;
            sign(from, side);
          } else {
            hand[side] += 1;
            placed[side] -= 1;
          }
        }
        turn();
      },
    };
    cells.forEach((who, at) => who >= 0 && sign(at, who));
    turn();
    return game;
  }

  function roots(view) {
    const { legal, board: text, me } = view;
    if (legal.remove) return legal.remove.map((at) => ({ move: moveOf(NOBODY, NOBODY, at), action: { type: 'remove', at } }));
    const steps = legal.place ? legal.place.map((to) => ({ from: NOBODY, to })) : legal.moves;
    return steps.map(({ from, to }) => ({ move: moveOf(from, to, NOBODY), action: from === NOBODY ? { type: 'place', at: to } : { type: 'move', from, to } }));
  }

  Rival.define('molino', {
    imagine: ({ me, over, last, history, phase, board: text, first, hand, removed, quiet, draw }) => ({ over, last, history, phase, current: me, first, board: text, hand, removed, quiet, keys: [], offer: draw.by }),
    board,
    roots,
    played: (view) => view.history.length,
    fresh: { plies: 6, loss: 12 },
    level: (view) => view.phase === 'move' && view.quiet >= 24 && view.onBoard.every((pieces) => pieces <= 5),
    even: 60,
    hopeless: 420,
    levels: {
      easy: { nodes: 40, whole: 1, slip: 0.4, loss: 60 },
      normal: { nodes: 200, slip: 0.25, loss: 30 },
      hard: { nodes: 1200, slip: 0.1, loss: 15, resigns: true },
      expert: { nodes: 26000, slip: 0, loss: 0, resigns: true },
    },
  });
})();
