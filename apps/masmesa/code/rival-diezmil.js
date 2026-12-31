(() => {
  const DICE = 6;
  const STEP = 50;
  const AHEAD = 60;
  const USUAL_TURN = 480;
  const SPREAD = 700;
  const LEVELS = {
    easy: { slip: 0.6, loss: 0.02, race: false },
    hard: { slip: 0, loss: 0, race: true },
  };
  const SINGLE = [0, 100, 0, 0, 0, 50, 0];
  const LINEAR = 20000;

  function pointsOf(counts, size) {
    let whole = 0;
    if (size === DICE) {
      if (counts.every((n) => n === 1)) whole = 1500;
      else if (counts.every((n) => n % 2 === 0)) whole = 1000;
    }
    let sum = 0;
    for (let face = 1; face <= 6; face += 1) {
      const n = counts[face - 1];
      const points = n >= 3 ? (face === 1 ? 1000 : face * 100) * 2 ** (n - 3) : n * SINGLE[face];
      if (n && !points) return whole;
      sum += points;
    }
    return Math.max(whole, sum);
  }

  function choicesOf(counts) {
    const best = new Array(DICE + 1).fill(0);
    const chosen = [0, 0, 0, 0, 0, 0];
    const walk = (face, size) => {
      if (face === 6) {
        if (size) best[size] = Math.max(best[size], pointsOf(chosen, size));
        return;
      }
      for (let n = 0; n <= counts[face]; n += 1) {
        chosen[face] = n;
        walk(face + 1, size + n);
      }
      chosen[face] = 0;
    };
    walk(0, 0);
    const list = [];
    best.forEach((points, used) => {
      if (points && list.every((other) => other.points < points)) list.push({ used, points });
    });
    return list;
  }

  const FACTORIAL = [1, 1, 2, 6, 24, 120, 720];

  function outcomesOf(dice) {
    const kinds = new Map();
    const counts = [0, 0, 0, 0, 0, 0];
    const walk = (face, left) => {
      if (face === 5) {
        counts[5] = left;
        const chance = counts.reduce((ways, n) => ways / FACTORIAL[n], FACTORIAL[dice]) / 6 ** dice;
        const choices = choicesOf(counts);
        const key = choices.map(({ used, points }) => `${used}:${points}`).join();
        const kind = kinds.get(key) ?? { choices, chance: 0 };
        kind.chance += chance;
        kinds.set(key, kind);
        return;
      }
      for (let n = 0; n <= left; n += 1) {
        counts[face] = n;
        walk(face + 1, left - n);
      }
      counts[face] = 0;
    };
    walk(0, dice);
    return [...kinds.values()];
  }

  const OUTCOMES = Array.from({ length: DICE + 1 }, (_, dice) => (dice ? outcomesOf(dice) : []));

  function chanceToWin(score, rivals, goal, closed) {
    let chance = 1;
    for (const { score: theirs, last } of rivals) {
      if (closed || score >= goal) chance *= last ? (score > theirs ? 1 : score === theirs ? 0.5 : 0) : theirs > score ? 0.35 * Math.exp((score - theirs) / 900) : 1 - 0.62 * Math.exp((theirs - score) / 750);
      else {
        const turns = Math.max(1, (goal - Math.max(score, theirs)) / USUAL_TURN);
        chance *= 1 / (1 + Math.exp((theirs - score + USUAL_TURN / 2) / (SPREAD * Math.sqrt(turns)) * 1.7));
      }
    }
    return chance;
  }

  function planOf({ start, entry, points: first, value }) {
    const steps = first / STEP + AHEAD;
    const banks = Float64Array.from({ length: steps + 1 }, (_, i) => (start || i * STEP >= entry ? value(start + i * STEP) : -1));
    const rolls = Array.from({ length: DICE + 1 }, () => new Float64Array(steps + 1).fill(-1));
    const lost = value(start);
    const stepOf = (points) => Math.min(steps, points / STEP);
    for (let at = steps - 1; at * STEP >= first; at -= 1) for (let dice = 1; dice <= DICE; dice += 1) {
      let mean = 0;
      for (const { choices, chance } of OUTCOMES[dice]) {
        let best = choices.length ? -1 : lost;
        for (let i = 0; i < choices.length; i += 1) {
          const { used, points } = choices[i];
          const then = Math.min(steps, at + points / STEP);
          const bank = banks[then];
          const roll = rolls[dice === used ? DICE : dice - used][then];
          if (bank > best) best = bank;
          if (roll > best) best = roll;
        }
        mean += chance * best;
      }
      rolls[dice][at] = mean;
    }
    return { bankOf: (points) => banks[stepOf(points)], rollOf: (dice, points) => rolls[dice || DICE][stepOf(points)] };
  }

  function decide(view, seat, ctx) {
    const { dice, points, players, legal, closer } = view;
    if (!dice.length) return { action: { type: 'roll' }, hard: 0 };
    const tune = LEVELS[ctx.level];
    const { goal, entry } = ctx.options;
    const start = players[seat].score;
    const rivals = players.filter((player, other) => other !== seat && player.active);
    const value = tune.race ? (score) => chanceToWin(score, rivals, goal, closer !== null) : (score) => score / LINEAR;
    const { bankOf, rollOf } = planOf({ start, entry, points, value });
    const list = legal.picks.flatMap((pick) => {
      const total = points + pick.points;
      const kept = [{ action: { type: 'roll', keep: pick.dice }, value: rollOf(dice.length - pick.dice.length, total) }];
      if (pick.points >= legal.need) kept.push({ action: { type: 'bank', keep: pick.dice }, value: bankOf(total) });
      return kept;
    });
    return { action: ctx.bots.choose(list, ctx, tune), hard: 0, nodes: list.length };
  }

  function options({ dice, legal }) {
    if (!dice.length) return [{ type: 'roll' }];
    return legal.picks.flatMap(({ dice: keep, points }) => [{ type: 'roll', keep }, ...(points >= legal.need ? [{ type: 'bank', keep }] : [])]);
  }

  defineBot('diezmil', { options, decide });
})();
