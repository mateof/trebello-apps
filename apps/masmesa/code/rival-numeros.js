(() => {
  const { TOP, COLORS, isJoker, numberOf, colorOf } = Fichas;
  const LEVELS = {
    easy: { reach: 0, slip: 0.3 },
    normal: { reach: 1, slip: 0 },
    hard: { reach: Infinity, slip: 0, thrifty: true },
  };
  const SPARE_MS = 25;
  const LONG = 3;
  const PER_TILE = 100;
  const JOKER_WORTH = -170;
  const DANGER = 4;
  const NEVER = -1e9;
  const PAIRS = [];
  for (let long = 0; long <= LONG; long += 1) for (let short = 0; short <= long; short += 1) PAIRS.push([long, short]);
  const PAIR_AT = (long, short) => (long * (long + 1)) / 2 + short;
  const STEPS = [1, 10, 100, 1000];
  const PER_JOKER = 10000;
  const STATES = PER_JOKER * 3;
  const best = Array.from({ length: TOP + 1 }, () => new Float64Array(STATES));
  const stamps = Array.from({ length: TOP + 1 }, () => new Int32Array(STATES));
  const parents = Array.from({ length: TOP + 1 }, () => new Int32Array(STATES));
  const choices = Array.from({ length: TOP + 1 }, () => new Int32Array(STATES));
  let stamp = 0;
  let nodes = 0;

  function grow([long, short], units) {
    const open = [long, short].filter(Boolean);
    const urgent = open.filter((length) => length < LONG).length;
    if (units < urgent) return -1;
    const next = open.sort((one, other) => one - other).slice(0, units).map((length) => Math.min(LONG, length + 1));
    while (next.length < units) next.push(1);
    next.sort((one, other) => other - one);
    return PAIR_AT(next[0] ?? 0, next[1] ?? 0);
  }

  const GROWN = PAIRS.map((pair) => [0, 1, 2].map((units) => grow(pair, units)));

  function countTiles(ids) {
    const counts = Array.from({ length: COLORS }, () => new Array(TOP + 1).fill(0));
    let jokers = 0;
    for (const id of ids) {
      if (isJoker(id)) jokers += 1;
      else counts[colorOf(id)][numberOf(id)] += 1;
    }
    return { counts, jokers };
  }

  function waysAt(fixed, loose, value, jokers) {
    const ways = [];
    const all = fixed + loose;
    for (let units = 0; units <= 2; units += 1) for (let wild = 0; wild <= Math.min(units, jokers); wild += 1) {
      const real = units - wild;
      for (let apart = 0; real + apart <= all; apart += 1) {
        const used = real + apart;
        if (used < fixed || (wild && used < all)) continue;
        ways.push({ units, wild, apart, gain: (used - fixed) * value, code: units * 9 + wild * 3 + apart });
      }
    }
    return ways;
  }

  function setsFit(tiles, wild, most) {
    const total = tiles + wild;
    if (!tiles) return !wild;
    return (total >= 3 && total <= 4 && most < 2) || (total >= 6 && total <= 8);
  }

  function solve(fixed, loose, { worth, joker, wildWorth = () => 0 }) {
    const must = countTiles(fixed);
    const may = countTiles(loose);
    const jokers = must.jokers + may.jokers;
    stamp += 1;
    best[0][0] = 0;
    stamps[0][0] = stamp;
    let alive = [0];
    for (let number = 1; number <= TOP; number += 1) {
      const ways = must.counts.map((counts, color) => waysAt(counts[number], may.counts[color][number], worth(number), jokers));
      const [scores, marks, from, how] = [best[number], stamps[number], parents[number], choices[number]];
      const wildGain = wildWorth(number);
      const next = [];
      for (const state of alive) {
        const base = best[number - 1][state];
        const spent = Math.floor(state / PER_JOKER);
        const walk = (color, key, wild, tiles, most, gain, code) => {
          if (color === COLORS) {
            nodes += 1;
            for (let extra = 0; spent + wild + extra <= jokers; extra += 1) {
              if (!setsFit(tiles, extra, most)) continue;
              const total = spent + wild + extra;
              const to = key + total * PER_JOKER;
              const score = base + gain + (wild + extra) * wildGain;
              if (marks[to] !== stamp) {
                marks[to] = stamp;
                next.push(to);
              } else if (scores[to] >= score) continue;
              scores[to] = score;
              from[to] = state;
              how[to] = code * 3 + extra;
            }
            return;
          }
          const pair = Math.floor(state / STEPS[color]) % 10;
          for (const way of ways[color]) {
            const grown = GROWN[pair][way.units];
            if (grown < 0 || spent + wild + way.wild > jokers) continue;
            walk(color + 1, key + grown * STEPS[color], wild + way.wild, tiles + way.apart, Math.max(most, way.apart), gain + way.gain, code * 27 + way.code);
          }
        };
        walk(0, 0, 0, 0, 0, 0, 0);
      }
      alive = next;
    }
    let value = NEVER;
    let end = -1;
    for (const state of alive) {
      const spent = Math.floor(state / PER_JOKER);
      if (spent < must.jokers || STEPS.some((step) => ![0, PAIR_AT(LONG, 0), PAIR_AT(LONG, LONG)].includes(Math.floor(state / step) % 10))) continue;
      const total = best[TOP][state] + (spent - must.jokers) * joker;
      if (total > value) {
        value = total;
        end = state;
      }
    }
    return end < 0 ? null : { value, groups: () => rebuild(end, fixed, loose) };
  }

  function rebuild(end, fixed, loose) {
    const steps = [];
    for (let number = TOP, state = end; number > 0; number -= 1) {
      steps[number] = choices[number][state];
      state = parents[number][state];
    }
    const pool = [...fixed, ...loose];
    const take = (fits) => pool.splice(pool.findIndex(fits), 1)[0];
    const groups = [];
    const open = Array.from({ length: COLORS }, () => []);
    for (let number = 1; number <= TOP; number += 1) {
      const extra = steps[number] % 3;
      let code = Math.floor(steps[number] / 3);
      const ways = [];
      for (let color = COLORS - 1; color >= 0; color -= 1) {
        ways[color] = code % 27;
        code = Math.floor(code / 27);
      }
      const apart = [];
      ways.forEach((way, color) => {
        const units = Math.floor(way / 9);
        const wild = Math.floor(way / 3) % 3;
        const real = (id) => !isJoker(id) && colorOf(id) === color && numberOf(id) === number;
        const pieces = Array.from({ length: units }, (_nothing, i) => take(i < units - wild ? real : isJoker));
        apart.push(Array.from({ length: way % 3 }, () => take(real)));
        const runs = open[color].sort((one, other) => one.length - other.length);
        groups.push(...runs.splice(units));
        pieces.forEach((id, i) => (runs[i] ? runs[i].push(id) : runs.push([id])));
      });
      const wilds = Array.from({ length: extra }, () => take(isJoker));
      const size = apart.flat().length + extra;
      if (!size) continue;
      const sets = size > COLORS ? [[], []] : [[]];
      for (const ids of apart.sort((one, other) => other.length - one.length)) {
        const order = [...sets].sort((one, other) => one.length - other.length);
        ids.forEach((id, i) => order[i].push(id));
      }
      for (const id of wilds) sets.reduce((short, set) => (set.length < short.length ? set : short)).push(id);
      groups.push(...sets);
    }
    return [...groups, ...open.flat()];
  }

  const usual = (joker) => ({ worth: (number) => PER_TILE + number, joker });
  const pointed = { worth: (number) => number, joker: 0, wildWorth: (number) => number };

  function tryPlay(table, free, hand, aims) {
    const found = solve(free.flatMap((index) => table[index]), hand, aims);
    return found && { value: found.value, free, groups: found.groups() };
  }

  function applied({ free, groups }, table) {
    const left = [...groups];
    const kept = table.map((group, index) => {
      if (!free.includes(index)) return group;
      const own = new Set(group);
      const shared = left.map((item) => item.filter((id) => own.has(id)).length);
      const at = shared.indexOf(Math.max(...shared));
      return shared[at] > 0 ? left.splice(at, 1)[0] : null;
    });
    return [...kept.filter(Boolean), ...left];
  }

  const placedBy = (groups, table) => {
    const before = new Set(table.flat());
    return groups.flat().filter((id) => !before.has(id));
  };

  function addToEnds(table, hand) {
    const next = table.map((group) => [...group]);
    for (const id of hand) {
      const at = next.findIndex((group) => Fichas.arrange([...group, id]));
      if (at >= 0) next[at].push(id);
    }
    return next;
  }

  function withoutMoving(table, hand, aims) {
    const own = tryPlay(table, [], hand, aims);
    const next = [...table, ...own.groups];
    const placed = new Set(own.groups.flat());
    return addToEnds(next, hand.filter((id) => !placed.has(id) && !isJoker(id)));
  }

  function movingOne(table, hand, aims, ctx) {
    let next = table;
    let left = hand;
    while (left.length && ctx.left() > SPARE_MS) {
      const start = tryPlay(next, [], left, aims);
      const found = next.map((_group, index) => tryPlay(next, [index], left, aims)).reduce((top, item) => (item && item.value > top.value ? item : top), start);
      if (found.value <= 0) break;
      const groups = applied(found, next);
      const placed = new Set(placedBy(groups, next));
      left = left.filter((id) => !placed.has(id));
      next = groups;
    }
    return next;
  }

  function movingAll(table, hand, aims, ctx) {
    const every = table.map((_group, index) => index);
    let found = tryPlay(table, every, hand, aims);
    if (!found || found.value <= 0) return table;
    for (const index of every) {
      if (ctx.left() < SPARE_MS * 2) break;
      const lighter = tryPlay(table, found.free.filter((item) => item !== index), hand, aims);
      if (lighter && lighter.value >= found.value) found = lighter;
    }
    return applied(found, table);
  }

  function opening(view) {
    const { hand, table } = view;
    const wide = tryPlay(table, [], hand, usual(PER_TILE));
    const pointsOf = (groups) => groups.reduce((total, group) => total + Fichas.arrange(group).points, 0);
    if (pointsOf(wide.groups) >= view.opening) {
      const saving = tryPlay(table, [], hand, usual(JOKER_WORTH));
      return [...table, ...(pointsOf(saving.groups) >= view.opening ? saving : wide).groups];
    }
    const high = tryPlay(table, [], hand, pointed);
    return pointsOf(high.groups) >= view.opening ? [...table, ...high.groups] : table;
  }

  function chooseTable(view, seat, ctx) {
    const { hand, table } = view;
    const { reach, slip, thrifty } = LEVELS[ctx.level];
    if (!view.players[seat].opened) return opening(view);
    if (slip && ctx.random.int(100) < slip * 100) return [...table, ...tryPlay(table, [], hand, usual(PER_TILE)).groups];
    const spend = usual(PER_TILE);
    if (!reach) return withoutMoving(table, hand, spend);
    const move = reach === 1 ? movingOne : movingAll;
    const everything = move(table, hand, spend, ctx);
    if (!thrifty || !hand.some(isJoker)) return everything;
    const placed = placedBy(everything, table);
    const rivals = view.players.filter(({ active }, other) => active && other !== seat).map(({ count }) => count);
    if (placed.length === hand.length || Math.min(...rivals) <= DANGER || !placed.some(isJoker)) return everything;
    return move(table, hand, usual(JOKER_WORTH), ctx);
  }

  const standing = ({ legal }) => (legal.continue ? { type: 'continue' } : { type: legal.draw ? 'draw' : 'pass' });

  function decide(view, seat, ctx) {
    const still = standing(view);
    if (view.phase !== 'play') return { action: still, hard: 0 };
    ctx.propose(still);
    nodes = 0;
    const groups = chooseTable(view, seat, ctx);
    const action = placedBy(groups, view.table).length ? { type: 'play', groups } : still;
    return { action, hard: 0, nodes };
  }

  defineBot('numeros', { options: (view) => [standing(view)], decide });
})();
