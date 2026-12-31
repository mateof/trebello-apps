var Goban = (() => {
  const EMPTY = 0;
  const WALL = 3;
  const SHAPES = [
    ['XOX', '. .', '???'],
    ['XO.', '. .', '?.?'],
    ['XO?', 'X .', 'x.?'],
    ['.O.', 'X .', '...'],
    ['XO?', 'O o', '?o?'],
    ['XO?', 'O X', '???'],
    ['?X?', 'O O', 'ooo'],
    ['OX?', 'o O', '???'],
    ['X.?', 'O ?', '###'],
    ['OX?', 'X O', '###'],
    ['?X?', 'x O', '###'],
    ['?XO', 'x x', '###'],
    ['?OX', 'X O', '###'],
  ];
  const MEANING = { '.': [0], X: [1], O: [2], '#': [3], x: [0, 2, 3], o: [0, 1, 3], '?': [0, 1, 2, 3] };
  const PLAY_AWAY = 10;
  const HANDICAPS = { 9: [[2, 2], [6, 6], [6, 2], [2, 6], [4, 4]], 13: [[3, 3], [9, 9], [9, 3], [3, 9], [6, 6]] };
  const DEAD = 0.42;
  let halves = null;

  function shapeSigns() {
    const found = new Set();
    const turnRight = (rows) => [0, 1, 2].map((x) => [2, 1, 0].map((y) => rows[y][x]).join(''));
    const mirror = (rows) => rows.map((row) => [...row].reverse().join(''));
    for (const shape of SHAPES) for (const flipped of [shape, mirror(shape)]) {
      let rows = flipped;
      for (let turns = 0; turns < 4; turns += 1) {
        const signs = rows[0] + rows[1][0] + rows[1][2] + rows[2];
        found.add(signs);
        found.add([...signs].map((sign) => ({ X: 'O', O: 'X', x: 'o', o: 'x' })[sign] ?? sign).join(''));
        rows = turnRight(rows);
      }
    }
    return [...found];
  }

  function shapeHalves() {
    if (halves) return halves;
    const signs = shapeSigns();
    const words = Math.ceil(signs.length / 32);
    const fits = new Int32Array(8 * 4 * words);
    signs.forEach((shape, k) => {
      for (let i = 0; i < 8; i += 1) for (const value of MEANING[shape[i]]) fits[(i * 4 + value) * words + (k >> 5)] |= 1 << (k & 31);
    });
    const [low, high] = [0, 4].map((first) => {
      const half = new Int32Array(256 * words);
      for (let key = 0; key < 256; key += 1) for (let word = 0; word < words; word += 1) {
        half[key * words + word] = fits[(first * 4 + (key & 3)) * words + word] & fits[((first + 1) * 4 + ((key >> 2) & 3)) * words + word] & fits[((first + 2) * 4 + ((key >> 4) & 3)) * words + word] & fits[((first + 3) * 4 + (key >> 6)) * words + word];
      }
      return half;
    });
    halves = { low, high, words };
    return halves;
  }

  function make(size) {
    const W = size + 1;
    const LENGTH = W * (size + 2) + 1;
    const total = size * size;
    const at = Array.from({ length: total }, (_nothing, i) => (Math.floor(i / size) + 1) * W + (i % size) + 1);
    const index = new Int16Array(LENGTH).fill(-1);
    at.forEach((point, i) => (index[point] = i));
    const SIDES = [-W, -1, 1, W];
    const CORNERS = [-W - 1, -W + 1, W - 1, W + 1];
    const AROUND = [-W - 1, -W, -W + 1, -1, 1, W - 1, W, W + 1];
    const color = new Int8Array(LENGTH).fill(WALL);
    const head = new Int16Array(LENGTH);
    const next = new Int16Array(LENGTH);
    const count = new Int16Array(LENGTH);
    const libs = new Int32Array(LENGTH);
    const sum = new Int32Array(LENGTH);
    const squares = new Int32Array(LENGTH);
    const free = new Int16Array(LENGTH);
    const spot = new Int16Array(LENGTH);
    const live = [color, head, next, count, libs, sum, squares, free, spot];
    const saved = live.map((list) => list.slice());
    const amaf = new Int8Array(LENGTH);
    let frees = 0;
    let ko = 0;
    let seed = 88172645;
    let savedFrees = 0;
    let savedKo = 0;

    function roll(limit) {
      seed ^= seed << 13;
      seed ^= seed >>> 17;
      seed ^= seed << 5;
      return (seed >>> 0) % limit;
    }

    function clear() {
      frees = 0;
      ko = 0;
      for (const point of at) {
        color[point] = EMPTY;
        spot[point] = frees;
        free[frees++] = point;
      }
    }

    function join(one, other) {
      if (one === other) return;
      const [big, small] = count[one] >= count[other] ? [one, other] : [other, one];
      let stone = small;
      do {
        head[stone] = big;
        stone = next[stone];
      } while (stone !== small);
      const after = next[big];
      next[big] = next[small];
      next[small] = after;
      count[big] += count[small];
      libs[big] += libs[small];
      sum[big] += sum[small];
      squares[big] += squares[small];
    }

    function lift(group) {
      let stone = group;
      let taken = 0;
      do {
        const after = next[stone];
        color[stone] = EMPTY;
        spot[stone] = frees;
        free[frees++] = stone;
        taken += 1;
        for (let way = 0; way < 4; way += 1) {
          const near = stone + SIDES[way];
          if (color[near] !== EMPTY && color[near] !== WALL) {
            const own = head[near];
            libs[own] += 1;
            sum[own] += stone;
            squares[own] += stone * stone;
          }
        }
        stone = after;
      } while (stone !== group);
      return taken;
    }

    function play(point, side) {
      const enemy = 3 - side;
      const last = free[--frees];
      free[spot[point]] = last;
      spot[last] = spot[point];
      color[point] = side;
      head[point] = point;
      next[point] = point;
      count[point] = 1;
      libs[point] = 0;
      sum[point] = 0;
      squares[point] = 0;
      for (let way = 0; way < 4; way += 1) {
        const near = point + SIDES[way];
        if (color[near] === EMPTY) {
          libs[point] += 1;
          sum[point] += near;
          squares[point] += near * near;
        } else if (color[near] !== WALL) {
          const other = head[near];
          libs[other] -= 1;
          sum[other] -= point;
          squares[other] -= point * point;
        }
      }
      for (let way = 0; way < 4; way += 1) if (color[point + SIDES[way]] === side) join(head[point], head[point + SIDES[way]]);
      let taken = 0;
      let hole = 0;
      for (let way = 0; way < 4; way += 1) {
        const near = point + SIDES[way];
        if (color[near] === enemy && libs[head[near]] === 0) {
          hole = near;
          taken += lift(head[near]);
        }
      }
      const own = head[point];
      ko = taken === 1 && count[own] === 1 && libs[own] === 1 ? hole : 0;
      return taken;
    }

    const inAtari = (group) => libs[group] * squares[group] === sum[group] * sum[group];

    function legal(point, side) {
      if (color[point] !== EMPTY || point === ko) return false;
      for (let way = 0; way < 4; way += 1) {
        const near = point + SIDES[way];
        const owner = color[near];
        if (owner === EMPTY) return true;
        if (owner !== WALL && inAtari(head[near]) !== (owner === side)) return true;
      }
      return false;
    }

    function isEye(point, side) {
      for (let way = 0; way < 4; way += 1) {
        const owner = color[point + SIDES[way]];
        if (owner !== side && owner !== WALL) return false;
      }
      let against = 0;
      let edge = 0;
      for (let way = 0; way < 4; way += 1) {
        const owner = color[point + CORNERS[way]];
        if (owner === WALL) edge = 1;
        else if (owner === 3 - side) against += 1;
      }
      return against + edge < 2;
    }

    function selfAtari(point, side) {
      let first = 0;
      for (let way = 0; way < 4; way += 1) {
        const near = point + SIDES[way];
        const owner = color[near];
        if (owner === WALL) continue;
        if (owner === EMPTY || (owner !== side && inAtari(head[near]))) {
          if (owner !== EMPTY && count[head[near]] > 1) return false;
          if (first && first !== near) return false;
          first = near;
        } else if (owner === side) {
          let stone = near;
          do {
            for (let turn = 0; turn < 4; turn += 1) {
              const gap = stone + SIDES[turn];
              if (color[gap] !== EMPTY || gap === point || gap === first) continue;
              if (first) return false;
              first = gap;
            }
            stone = next[stone];
          } while (stone !== near);
        }
      }
      return true;
    }

    function matches(point) {
      let key = 0;
      for (let i = 0; i < 8; i += 1) key |= color[point + AROUND[i]] << (2 * i);
      const { low, high, words } = halves ?? shapeHalves();
      const left = (key & 255) * words;
      const right = (key >> 8) * words;
      for (let word = 0; word < words; word += 1) if (low[left + word] & high[right + word]) return true;
      return false;
    }

    function rescue(group, side) {
      let stone = group;
      do {
        for (let way = 0; way < 4; way += 1) {
          const near = stone + SIDES[way];
          if (color[near] !== 3 - side || !inAtari(head[near])) continue;
          const kill = sum[head[near]] / libs[head[near]];
          if (legal(kill, side)) return kill;
        }
        stone = next[stone];
      } while (stone !== group);
      const exit = sum[group] / libs[group];
      return legal(exit, side) && !selfAtari(exit, side) ? exit : 0;
    }

    function answer(previous, side) {
      if (!previous || color[previous] !== 3 - side) return 0;
      if (roll(PLAY_AWAY)) {
        const group = head[previous];
        if (inAtari(group)) {
          const kill = sum[group] / libs[group];
          if (legal(kill, side)) return kill;
        }
        for (let way = 0; way < 4; way += 1) {
          const near = previous + SIDES[way];
          if (color[near] !== side || !inAtari(head[near])) continue;
          const exit = rescue(head[near], side);
          if (exit) return exit;
        }
      }
      if (roll(PLAY_AWAY)) {
        const offset = roll(8);
        for (let i = 0; i < 8; i += 1) {
          const point = previous + AROUND[(i + offset) & 7];
          if (color[point] === EMPTY && matches(point) && legal(point, side) && !selfAtari(point, side)) return point;
        }
      }
      return 0;
    }

    function wander(side) {
      const offset = frees ? roll(frees) : 0;
      let spare = 0;
      for (let i = 0; i < frees; i += 1) {
        const point = free[(i + offset) % frees];
        if (isEye(point, side) || !legal(point, side)) continue;
        if (!selfAtari(point, side)) return point;
        if (!spare) spare = point;
      }
      return spare && roll(2) ? spare : 0;
    }

    function playout(side, previous) {
      let passes = 0;
      const limit = total * 3;
      let turn = 0;
      for (; turn < limit && passes < 2; turn += 1) {
        const point = answer(previous, side) || wander(side);
        if (point) {
          play(point, side);
          if (!amaf[point]) amaf[point] = side;
          passes = 0;
        } else {
          ko = 0;
          passes += 1;
        }
        previous = point;
        side = 3 - side;
      }
      return turn;
    }

    function ownerOf(point) {
      if (color[point] !== EMPTY) return color[point];
      let owner = EMPTY;
      for (let way = 0; way < 4; way += 1) {
        const near = color[point + SIDES[way]];
        if (near === EMPTY || near === WALL || near === owner) continue;
        if (owner) return EMPTY;
        owner = near;
      }
      return owner;
    }

    return {
      size,
      total,
      at,
      index,
      color,
      amaf,
      play,
      legal,
      isEye,
      selfAtari,
      matches,
      playout,
      ownerOf,
      roll,
      trapped: (point) => inAtari(head[point]),
      threatens: (point, side) => SIDES.reduce((most, way) => (color[point + way] === side && inAtari(head[point + way]) ? Math.max(most, count[head[point + way]]) : most), 0),
      koAt: () => (ko ? index[ko] : -1),
      pass: () => (ko = 0),
      sow: (value) => (seed = (value >>> 0) || 1),
      load(cells, banned = -1) {
        clear();
        cells.forEach((side, i) => side && play(at[i], side));
        ko = banned < 0 ? 0 : at[banned];
      },
      save() {
        live.forEach((list, i) => saved[i].set(list));
        savedFrees = frees;
        savedKo = ko;
      },
      restore() {
        for (let i = 0; i < live.length; i += 1) live[i].set(saved[i]);
        frees = savedFrees;
        ko = savedKo;
      },
      cells: () => at.map((point) => color[point]),
    };
  }

  const boards = {};
  const on = (size) => (boards[size] ??= make(size));

  const nearOf = (size, i) => [i >= size ? i - size : -1, i % size ? i - 1 : -1, (i + 1) % size ? i + 1 : -1, i + size < size * size ? i + size : -1].filter((near) => near >= 0);

  function region(cells, size, start) {
    const side = cells[start];
    const inside = new Set([start]);
    const borders = new Set();
    for (const i of inside) for (const near of nearOf(size, i)) {
      if (cells[near] === side) inside.add(near);
      else borders.add(cells[near]);
    }
    return { points: [...inside], borders };
  }

  function groupsOf(cells, size, side) {
    const seen = new Set();
    return cells.flatMap((owner, i) => {
      if (seen.has(i) || (side === undefined ? !owner : owner !== side)) return [];
      const group = region(cells, size, i);
      for (const point of group.points) seen.add(point);
      return [group];
    });
  }

  function areas(cells, size, dead = []) {
    const clean = [...cells];
    for (const i of dead) clean[i] = EMPTY;
    const owners = [...clean];
    for (const { points, borders } of groupsOf(clean, size, EMPTY)) if (borders.size === 1) for (const i of points) owners[i] = [...borders][0];
    return { owners, black: owners.filter((owner) => owner === 1).length, white: owners.filter((owner) => owner === 2).length };
  }

  function forecast(cells, size, games, seed, moves = Infinity) {
    const board = on(size);
    const held = [0, 1, 2].map(() => new Float64Array(size * size));
    board.sow(seed);
    board.load(cells);
    board.save();
    let game = 0;
    for (let spent = 0; game < games && spent < moves; game += 1) {
      board.restore();
      spent += board.playout(1 + (game & 1), 0);
      for (let i = 0; i < size * size; i += 1) held[board.ownerOf(board.at[i])][i] += 1;
    }
    return held.map((list) => list.map((times) => times / game));
  }

  function deadFrom(cells, size, held) {
    return groupsOf(cells, size).flatMap(({ points }) => {
      const kept = points.reduce((total, i) => total + held[cells[i]][i], 0) / points.length;
      return kept < DEAD ? points : [];
    }).sort((one, other) => one - other);
  }

  const deadOf = (cells, size, games, seed, moves) => deadFrom(cells, size, forecast(cells, size, games, seed, moves));

  return { on, region, groupsOf, areas, forecast, deadFrom, deadOf, nearOf, HANDICAPS };
})();
