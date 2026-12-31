var Fichas = (() => {
  const TOTAL = 106;
  const JOKER = 104;
  const TOP = 13;
  const COLORS = 4;
  const SHORTEST = 3;
  const JOKER_COST = 30;
  const isJoker = (id) => id >= JOKER;
  const numberOf = (id) => (isJoker(id) ? 0 : (id % TOP) + 1);
  const colorOf = (id) => (isJoker(id) ? -1 : Math.floor(id / TOP) % COLORS);
  const costOf = (id) => (isJoker(id) ? JOKER_COST : numberOf(id));
  const cost = (ids) => ids.reduce((total, id) => total + costOf(id), 0);
  const byNumber = (one, other) => numberOf(one) - numberOf(other) || colorOf(one) - colorOf(other);
  const allSame = (list) => list.every((item) => item === list[0]);
  const allDistinct = (list) => new Set(list).size === list.length;

  function asSet(reals, jokers) {
    if (reals.length + jokers.length > COLORS || !allSame(reals.map(numberOf)) || !allDistinct(reals.map(colorOf))) return null;
    return { kind: 'set', tiles: [...reals, ...jokers], points: numberOf(reals[0]) * (reals.length + jokers.length) };
  }

  function asRun(reals, jokers) {
    const numbers = reals.map(numberOf);
    if (!allSame(reals.map(colorOf)) || !allDistinct(numbers)) return null;
    const spare = [...jokers];
    const tiles = [];
    let next = numbers[0];
    for (const id of reals) {
      for (; next < numberOf(id); next += 1) {
        if (!spare.length) return null;
        tiles.push(spare.shift());
      }
      tiles.push(id);
      next += 1;
    }
    let first = numbers[0];
    for (const joker of spare) {
      if (next <= TOP) {
        tiles.push(joker);
        next += 1;
      } else if (first > 1) {
        tiles.unshift(joker);
        first -= 1;
      } else return null;
    }
    return { kind: 'run', tiles, points: ((first + next - 1) * tiles.length) / 2 };
  }

  function arrange(ids) {
    const reals = ids.filter((id) => !isJoker(id)).sort(byNumber);
    const jokers = ids.filter(isJoker);
    if (ids.length < SHORTEST || !reals.length) return null;
    const set = asSet(reals, jokers);
    const run = asRun(reals, jokers);
    return set && run ? (run.points > set.points ? run : set) : set ?? run;
  }

  function bestPair(pairs) {
    let best = null;
    for (const [one, other] of pairs) {
      const first = arrange(one);
      const second = first && arrange(other);
      if (second && (!best || Math.min(one.length, other.length) > Math.min(...best.map((group) => group.tiles.length)))) best = [first, second];
    }
    return best;
  }

  function divide(ids) {
    if (ids.length < SHORTEST * 2) return null;
    const reals = ids.filter((id) => !isJoker(id)).sort(byNumber);
    const jokers = ids.filter(isJoker);
    if (allSame(reals.map(colorOf))) {
      return bestPair(reals.flatMap((_id, cut) => Array.from({ length: jokers.length + 1 }, (_nothing, given) => [[...reals.slice(0, cut), ...jokers.slice(0, given)], [...reals.slice(cut), ...jokers.slice(given)]])));
    }
    if (ids.length > COLORS * 2 || !allSame(reals.map(numberOf))) return null;
    const halves = Array.from({ length: 1 << (ids.length - 1) }, (_nothing, mask) => [ids.filter((_id, i) => mask & (1 << i)), ids.filter((_id, i) => !(mask & (1 << i)))]);
    return bestPair(halves);
  }

  function pieces(ids) {
    const whole = arrange(ids);
    if (whole) return [whole.tiles];
    const pair = divide(ids);
    if (pair) return pair.map((group) => group.tiles);
    const reals = ids.filter((id) => !isJoker(id)).sort(byNumber);
    if (reals.length < 2 || !allSame(reals.map(colorOf))) return [ids];
    const parts = [];
    for (const id of reals) {
      if (parts.length && numberOf(id) - numberOf(parts.at(-1).at(-1)) <= 1) parts.at(-1).push(id);
      else parts.push([id]);
    }
    for (const joker of ids.filter(isJoker)) parts.reduce((short, part) => (part.length < short.length ? part : short)).push(joker);
    return parts;
  }

  const tidy = (ids) => arrange(ids)?.tiles ?? [...ids].sort((one, other) => (isJoker(one) ? 1 : 0) - (isJoker(other) ? 1 : 0) || byNumber(one, other));

  return { TOTAL, JOKER, TOP, COLORS, isJoker, numberOf, colorOf, cost, byNumber, arrange, divide, pieces, tidy };
})();
