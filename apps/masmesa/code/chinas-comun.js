var Estrella = (() => {
  const RADIUS = 4;
  const DEEP = 8;
  const DIRECTIONS = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]];
  const AXES = [([, r]) => r, ([q]) => -q, ([q, r]) => -q - r, ([, r]) => -r, ([q]) => q, ([q, r]) => q + r];
  const CELLS = [];
  for (let r = -DEEP; r <= DEEP; r += 1) for (let q = -DEEP; q <= DEEP; q += 1) {
    const far = AXES.filter((axis) => axis([q, r]) > RADIUS).length;
    if (far < 2 && AXES.every((axis) => axis([q, r]) <= DEEP)) CELLS.push([q, r]);
  }
  const indexOf = new Map(CELLS.map(([q, r], i) => [`${q},${r}`, i]));
  const at = (q, r) => indexOf.get(`${q},${r}`) ?? -1;
  const NEXT = CELLS.map(([q, r]) => DIRECTIONS.map(([dq, dr]) => at(q + dq, r + dr)));
  const inHexagon = (cell) => AXES.every((axis) => axis(cell) <= RADIUS);
  const SEATS = { 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 6: [0, 1, 2, 3, 4, 5] };
  const opposite = (tip) => (tip + 3) % 6;
  const distance = ([q1, r1], [q2, r2]) => Math.max(Math.abs(q1 - q2), Math.abs(r1 - r2), Math.abs(q1 + r1 - q2 - r2));
  const APEX = AXES.map((axis) => CELLS.findIndex((cell) => axis(cell) === DEEP));

  const zone = (tip, pieces) => CELLS.flatMap((cell, i) => (AXES[tip](cell) > RADIUS || (pieces === 15 && AXES[tip](cell) === RADIUS && inHexagon(cell)) ? [i] : []));
  const tipOf = CELLS.map((cell) => AXES.findIndex((axis) => axis(cell) > RADIUS));

  function plan(seats, pieces) {
    return SEATS[seats].map((tip) => {
      const goal = opposite(tip);
      const home = zone(tip, pieces);
      const target = zone(goal, pieces);
      const inside = new Set(target);
      return { tip, goal, home, target, inside, outside: new Set(home), rests: CELLS.map((_cell, i) => tipOf[i] < 0 || tipOf[i] === tip || tipOf[i] === goal), left: CELLS.map((cell) => distance(cell, CELLS[APEX[goal]])) };
    });
  }

  function reach(board, from) {
    const before = new Map();
    const queue = [from];
    before.set(from, -1);
    for (const cell of queue) for (let way = 0; way < 6; way += 1) {
      const over = NEXT[cell][way];
      const to = over < 0 ? -1 : NEXT[over][way];
      if (to < 0 || over === from || board[over] === '.' || (board[to] !== '.' && to !== from) || before.has(to)) continue;
      before.set(to, cell);
      queue.push(to);
    }
    for (const to of NEXT[from]) if (to >= 0 && board[to] === '.' && !before.has(to)) before.set(to, from);
    before.delete(from);
    return before;
  }

  function pathTo(before, from, to) {
    const path = [to];
    while (path[0] !== from) path.unshift(before.get(path[0]));
    return path;
  }

  function addSwaps(before, board, from, inside, owner) {
    const landings = [...before].filter(([cell, last]) => last !== from || !NEXT[from].includes(cell)).map(([cell]) => cell);
    const near = (cell) => NEXT[cell].map((over, way) => (over >= 0 && over !== from && board[over] !== '.' ? NEXT[over][way] : -1));
    for (const [last, list] of [[from, NEXT[from]], ...[from, ...landings].map((cell) => [cell, near(cell)])]) {
      for (const to of list) if (to >= 0 && board[to] === owner && inside.has(to) && !before.has(to)) before.set(to, last);
    }
  }

  function movesOf(board, side, seat, stayer) {
    const all = [];
    [...board].forEach((owner, from) => {
      if (owner !== String(seat)) return;
      const before = reach(board, from);
      if (stayer !== null) addSwaps(before, board, from, side.inside, String(stayer));
      for (const to of before.keys()) {
        if (!side.rests[to] || (side.inside.has(from) && !side.inside.has(to))) continue;
        all.push({ from, to, path: pathTo(before, from, to), ...(board[to] === '.' ? {} : { swap: true }) });
      }
    });
    return all;
  }

  return { CELLS, NEXT, APEX, tipOf, plan, zone, movesOf };
})();
