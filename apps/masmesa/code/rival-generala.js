(() => {
  const FACES = 6;
  const DICE = 5;
  const ROLLS = 3;
  const BONUS_FROM = 63;
  const BONUS = 35;
  const SERVED = { straight: 5, long: 5, full: 5, poker: 5, generala: 5 };
  const FIXED = { straight: 20, short: 20, long: 40, full: 30, poker: 40, generala: 50, double: 100 };
  const OPEN_WORTH = { n1: 9, n2: 11, n3: 13.5, n4: 15.7, n5: 18, n6: 21, straight: 16, full: 30, poker: 37, generala: 18, double: 11, trio: 26, short: 24, long: 32, chance: 29 };
  const SCALE = 1000;
  const LEVELS = {
    easy: { slip: 0.6, loss: 0.02, exact: 0, thrifty: false },
    normal: { slip: 0.3, loss: 0.01, exact: 0, thrifty: true },
    hard: { slip: 0, loss: 0, exact: { classic: 6, extended: 3 }, thrifty: true },
  };

  const hands = [];
  const numberOf = new Map();
  for (let size = 0; size <= DICE; size += 1) {
    const grow = (counts, face, left) => {
      if (face === FACES) {
        const all = [...counts, left];
        numberOf.set(all.join(), hands.length);
        hands.push({ counts: all, size });
        return;
      }
      for (let n = left; n >= 0; n -= 1) grow([...counts, n], face + 1, left - n);
    };
    grow([], 1, size);
  }
  const changed = ({ counts }, face, by) => numberOf.get(counts.map((n, i) => (i === face ? n + by : n)).join());
  const MORE = hands.map((hand) => Array.from({ length: FACES }, (_, face) => (hand.size < DICE ? changed(hand, face, 1) : -1)));
  const LESS = hands.map((hand) => hand.counts.flatMap((n, face) => (n ? [changed(hand, face, -1)] : [])));
  const FULL_FROM = hands.findIndex(({ size }) => size === DICE);

  function pointsOf(box, { counts }) {
    const most = Math.max(...counts);
    const sum = counts.reduce((total, n, face) => total + n * (face + 1), 0);
    if (box[0] === 'n') return counts[box[1] - 1] * box[1];
    if (box === 'chance') return sum;
    if (box === 'trio') return most >= 3 ? sum : 0;
    const row = counts.map((n) => (n ? 'x' : '.')).join('');
    const fits = { straight: row.includes('xxxxx'), long: row.includes('xxxxx'), short: row.includes('xxxx'), full: most === 5 || (most === 3 && counts.includes(2)), poker: most >= 4, generala: most === 5, double: most === 5 };
    return fits[box] ? FIXED[box] : 0;
  }

  const tables = new Map();
  const pointsTable = (box) => {
    if (!tables.has(box)) tables.set(box, hands.map((hand, i) => (i < FULL_FROM ? 0 : pointsOf(box, hand))));
    return tables.get(box);
  };

  function expected(finals) {
    const means = new Float64Array(hands.length);
    for (let i = hands.length - 1; i >= 0; i -= 1) {
      if (i >= FULL_FROM) means[i] = finals[i];
      else {
        let sum = 0;
        for (let face = 0; face < FACES; face += 1) sum += means[MORE[i][face]];
        means[i] = sum / FACES;
      }
    }
    return means;
  }

  function choosing(means) {
    const best = Float64Array.from(means);
    for (let i = 1; i < hands.length; i += 1) for (const less of LESS[i]) if (best[less] > best[i]) best[i] = best[less];
    return best;
  }

  function planner({ options, tune }) {
    const wide = options.table === 'extended';
    const served = options.served !== 'none';
    const exactFrom = tune.exact ? tune.exact[options.table] : 0;
    const known = new Map();

    const after = (open, box, points, card) => ({ open: open.filter((other) => other !== box), upper: box[0] === 'n' ? Math.min(BONUS_FROM, card.upper + points) : card.upper, first: box === 'generala' ? points > 0 : card.first });

    function guess({ open, upper, first }) {
      if (!tune.thrifty) return 0;
      let total = 0;
      let reach = upper;
      for (const box of open) {
        if (box === 'double' && !first && !open.includes('generala')) continue;
        total += OPEN_WORTH[box] * (box === 'double' && first ? 1.4 : 1);
        if (box[0] === 'n') reach += box[1] * 2.9;
      }
      if (wide) total += BONUS / (1 + Math.exp((BONUS_FROM - reach) / 5));
      return total;
    }

    function worth(card) {
      const { open, upper, first } = card;
      if (!open.length) return wide && upper >= BONUS_FROM ? BONUS : 0;
      if (open.length > exactFrom) return guess(card);
      const key = `${open.join()}|${wide ? upper : 0}|${first}`;
      if (!known.has(key)) known.set(key, turnWorth(card));
      return known.get(key);
    }

    function finalsOf(card, extra) {
      const finals = new Float64Array(hands.length).fill(-Infinity);
      const { open, first } = card;
      for (const box of open) {
        const points = pointsTable(box);
        const later = new Map();
        const dead = box === 'double' && !first;
        for (let i = FULL_FROM; i < hands.length; i += 1) {
          const got = dead ? 0 : points[i];
          if (!later.has(got)) later.set(got, worth(after(open, box, got, card)));
          const value = got + later.get(got) + (extra && got ? (SERVED[box] ?? 0) : 0);
          if (value > finals[i]) finals[i] = value;
        }
      }
      return finals;
    }

    function stages(card, rolls) {
      let values = finalsOf(card, false);
      for (let left = ROLLS - rolls; left > 1; left -= 1) values = choosing(expected(values));
      return expected(values);
    }

    function turnWorth(card) {
      const means = choosing(stages(card, 1));
      if (served) finalsOf(card, true).forEach((value, i) => (means[i] = Math.max(means[i], value)));
      return expected(means)[0];
    }

    return { stages, worth, after };
  }

  function cardOf({ boxes, upper }) {
    return { open: Object.keys(boxes).filter((box) => boxes[box] === null), upper: Math.min(BONUS_FROM, upper), first: Boolean(boxes.generala) };
  }

  function keepsOf(dice) {
    const seen = new Map();
    for (let mask = 0; mask < (1 << DICE) - 1; mask += 1) {
      const keep = dice.flatMap((_, at) => ((mask >> at) & 1 ? [at] : []));
      const counts = [0, 0, 0, 0, 0, 0];
      for (const at of keep) counts[dice[at] - 1] += 1;
      const hand = numberOf.get(counts.join());
      if (!seen.has(hand)) seen.set(hand, keep);
    }
    return [...seen];
  }

  function decide(view, seat, ctx) {
    const { legal, dice, rolls, players } = view;
    if (!legal.score) return { action: { type: 'roll', keep: [] }, hard: 0 };
    const card = cardOf(players[seat]);
    const plan = planner({ options: ctx.options, tune: LEVELS[ctx.level] });
    const list = Object.entries(legal.score).map(([box, points]) => ({ action: { type: 'score', box }, value: (points + plan.worth(plan.after(card.open, box, points, card))) / SCALE }));
    if (ctx.options.served === 'win' && view.served && legal.score.generala) return { action: { type: 'score', box: 'generala' }, hard: 0 };
    if (legal.roll) {
      const means = plan.stages(card, rolls);
      for (const [hand, keep] of keepsOf(dice)) list.push({ action: { type: 'roll', keep }, value: means[hand] / SCALE });
    }
    return { action: ctx.bots.choose(list, ctx, LEVELS[ctx.level]), hard: 0, nodes: list.length };
  }

  function options({ legal, dice }) {
    const boxes = Object.keys(legal.score ?? {}).map((box) => ({ type: 'score', box }));
    if (!legal.score) return [{ type: 'roll', keep: [] }];
    return legal.roll ? [...boxes, ...keepsOf(dice).map(([, keep]) => ({ type: 'roll', keep }))] : boxes;
  }

  defineBot('generala', { options, decide, planner });
})();
