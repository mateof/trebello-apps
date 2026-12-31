(() => {
  const DICE = 6;
  const STEP = 50;
  const USUAL_TURN = 480;
  const SPREAD = 700;
  const LEVELS = {
    easy: { slip: 0.6, loss: 0.02, race: false, ahead: 26 },
    hard: { slip: 0, loss: 0, race: true, ahead: 60 },
  };
  const SINGLE = [0, 100, 0, 0, 0, 50, 0];
  const LINEAR = 20000;

  function wholeOf(counts) {
    if (counts.every((n) => n === 1)) return 1500;
    return counts.every((n) => n % 2 === 0) ? 1000 : 0;
  }

  function choicesOf(counts, size) {
    let sums = [[0, 0]];
    counts.forEach((many, face) => {
      const next = [...sums];
      for (let n = SINGLE[face + 1] ? 1 : 3; n <= many; n += 1) {
        const worth = n >= 3 ? (face ? (face + 1) * 100 : 1000) * 2 ** (n - 3) : n * SINGLE[face + 1];
        for (const [used, points] of sums) next.push([used + n, points + worth]);
      }
      sums = next;
    });
    if (size === DICE) sums.push([DICE, wholeOf(counts)]);
    const best = new Array(DICE + 1).fill(0);
    for (const [used, points] of sums) if (points > best[used]) best[used] = points;
    let top = 0;
    return best.flatMap((points, used) => {
      if (points <= top) return [];
      top = points;
      return [{ used, points }];
    });
  }

  const FACTORIAL = [1, 1, 2, 6, 24, 120, 720];

  function outcomesOf(dice) {
    const kinds = new Map();
    const counts = [0, 0, 0, 0, 0, 0];
    const walk = (face, left) => {
      if (face === 5) {
        counts[5] = left;
        const chance = counts.reduce((ways, n) => ways / FACTORIAL[n], FACTORIAL[dice]) / 6 ** dice;
        const choices = choicesOf(counts, dice);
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

  function planOf({ start, entry, points: first, ahead, value }) {
    const steps = first / STEP + ahead;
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
    const { bankOf, rollOf } = planOf({ start, entry, points, ahead: tune.ahead, value });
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
