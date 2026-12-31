(() => {
  const { BAR, canStep, step } = Backgammon;
  const LEVELS = { easy: { slip: 0.6, loss: 0.07 }, normal: { slip: 0.4, loss: 0.03 }, hard: { slip: 0, loss: 0, replies: 7 } };
  const DOUBLE_FROM = 0.68;
  const SPARE_MS = 25;
  const CLOSE = 0.08;
  const WEIGHTS = {
    race: [-0.58, 1.42, -0.65, 0.58, 0, 0, 0.45, 0.35, 0, 0, 0.08, -0.01, -0.02, 0, -0.26, -0.73, -0.67, 0.89, 0, 0, 0.39, 0.18, 0, 0.03, 0.25, 0.07, -0.22, 0, -0.19, -0.71],
    contact: [-0.55, 1.1, 6.89, 0.38, -0.22, -0.36, 0.13, 0.17, 0.07, 0.03, 0.26, 0.12, -0.45, -0.2, -0.13, -0.41, 6.54, 0.28, -0.18, -0.07, 0.1, 0.16, 0.04, 0.05, 0.17, 0.09, -0.33, -0.27, -0.16, -0.41],
  };
  const REACH = [0, 11, 12, 14, 15, 15, 17, 6, 6, 5, 3, 2, 3, 0, 0, 1, 1, 0, 1, 0, 1, 0, 0, 0, 1].map((ways) => ways / 36);

  function playsOf(mine, theirs, dice) {
    const found = new Map();
    let most = 0;
    let highest = 0;
    const walk = (men, foes, left, steps, from) => {
      let moved = false;
      for (let at = 0; at < left.length; at += 1) {
        if (at && left[at] === left[at - 1]) continue;
        const die = left[at];
        for (let pip = men[BAR] ? BAR : from; pip > 0; pip -= 1) {
          if (!men[pip] || !canStep(men, foes, pip, die)) continue;
          moved = true;
          const after = step(men, foes, pip, die);
          walk(after.mine, after.theirs, left.filter((_, index) => index !== at), [...steps, [pip, die]], left.length > 1 && left[0] === left[1] ? pip : 24);
          if (men[BAR]) break;
        }
      }
      if (moved || steps.length < most || !steps.length) return;
      const used = steps.length === 1 && dice[0] !== dice[1] ? steps[0][1] : 0;
      if (steps.length > most || used > highest) found.clear();
      else if (used < highest) return;
      most = steps.length;
      highest = used;
      const key = String.fromCharCode(...men, ...foes);
      if (!found.has(key)) found.set(key, { mine: men, theirs: foes, steps });
    };
    walk(mine, theirs, dice[0] === dice[1] ? [dice[0], dice[0], dice[0], dice[0]] : dice, [], 24);
    return [...found.values()];
  }

  function traits(mine, theirs, sign, at, out) {
    let pips = 0;
    let risk = 0;
    let blots = 0;
    let home = 0;
    let run = 0;
    let prime = 0;
    let stacked = 0;
    let back = 0;
    let held = 0;
    let key = 0;
    let anchor = 0;
    let low = 0;
    for (let pip = 1; pip <= BAR; pip += 1) {
      const men = mine[pip];
      if (men > 1 && pip < BAR) {
        run += 1;
        if (run > prime) prime = run;
        if (pip < 7) home += 1;
        if (pip > 3 && pip < 8) key += 1;
        if (pip > 17 && pip < 23) anchor = 1;
      } else run = 0;
      if (!men) continue;
      pips += men * pip;
      if (men > 3) stacked += men - 3;
      if (pip < 3) low += men;
      if (pip > 18) {
        back += men;
        let wall = 0;
        for (let ahead = pip - 1; ahead >= pip - 6; ahead -= 1) if (theirs[25 - ahead] > 1) wall += 1;
        held += men * wall * wall;
      }
      if (men === 1 && pip < BAR) {
        let ways = 0;
        for (let foe = 26 - pip; foe <= BAR; foe += 1) if (theirs[foe]) ways += REACH[foe + pip - 25] * (theirs[foe] > 1 ? 1 : 0.9);
        blots += 1;
        risk += Math.min(1, ways) * (30 - pip);
      }
    }
    const list = [pips / 100, mine[0] / 5, mine[BAR], risk / 20, blots / 4, home / 3, (home * theirs[BAR]) / 3, key / 2, prime > 2 ? (prime * prime) / 16 : 0, anchor, back / 3, held / 20, stacked / 4, low / 4];
    for (let i = 0; i < list.length; i += 1) out[at + i] = sign * list[i];
    return pips;
  }

  function touching(mine, theirs) {
    let far = BAR;
    while (far > 0 && !mine[far]) far -= 1;
    let foe = BAR;
    while (foe > 0 && !theirs[foe]) foe -= 1;
    return far + foe > 25;
  }

  function features(mine, theirs) {
    const out = new Array(30).fill(0);
    const own = traits(mine, theirs, 1, 2, out);
    const other = traits(theirs, mine, -1, 16, out);
    out[0] = 1;
    out[1] = (other - own) / Math.sqrt(other + own + 4);
    return out;
  }

  let nodes = 0;

  function chanceOf(mine, theirs) {
    nodes += 1;
    if (mine[0] === 15) return 1;
    const weights = touching(mine, theirs) ? WEIGHTS.contact : WEIGHTS.race;
    return 1 / (1 + Math.exp(-features(mine, theirs).reduce((total, value, index) => total + value * weights[index], 0)));
  }

  function afterReply(mine, theirs) {
    let total = 0;
    for (let high = 1; high <= 6; high += 1) for (let low = 1; low <= high; low += 1) {
      const plays = playsOf(theirs, mine, [high, low]);
      const best = plays.length ? plays.reduce((top, play) => Math.max(top, chanceOf(play.mine, play.theirs)), 0) : chanceOf(theirs, mine);
      total += (high === low ? 1 : 2) * (1 - best);
    }
    return total / 36;
  }

  function menOf({ board, bar, off }, seat) {
    const men = new Array(26).fill(0);
    for (let pip = 1; pip < BAR; pip += 1) men[pip] = Math.max(0, seat === 0 ? board[pip - 1] : -board[24 - pip]);
    men[0] = off[seat];
    men[BAR] = bar[seat];
    return men;
  }

  function planTurn(view, seat, ctx) {
    const mine = menOf(view, seat);
    const theirs = menOf(view, 1 - seat);
    const { replies = 0, slip, loss } = LEVELS[ctx.level];
    let list = playsOf(mine, theirs, [...view.dice].sort((one, other) => other - one)).map((play) => ({ action: play, value: chanceOf(play.mine, play.theirs) }));
    list.sort((one, other) => other.value - one.value);
    ctx.propose(actionOf(seat, list[0].action.steps[0]));
    const deeper = [];
    for (const { action, value } of list.filter(({ value }) => value > list[0].value - CLOSE).slice(0, replies)) {
      if (list.length === 1 || value === 1 || ctx.left() < replies * SPARE_MS) break;
      deeper.push({ action, value: afterReply(action.mine, action.theirs) });
    }
    if (deeper.length) list = deeper;
    return ctx.bots.choose(list, ctx, { slip, loss }).steps;
  }

  const pointOf = (seat, pip) => (pip === BAR ? 'bar' : seat === 0 ? pip : 25 - pip);
  const actionOf = (seat, [pip, die]) => ({ type: 'move', from: pointOf(seat, pip), die });
  const fits = ({ legal }, action) => legal.moves.some(({ from, die }) => from === action.from && die === action.die);

  function move(view, seat, ctx) {
    const kept = ctx.memory?.steps ?? [];
    if (kept.length === view.dice.length && fits(view, actionOf(seat, kept[0]))) return { action: actionOf(seat, kept[0]), memory: { steps: kept.slice(1) } };
    nodes = 0;
    const steps = planTurn(view, seat, ctx);
    return { action: actionOf(seat, steps[0]), memory: { steps: steps.slice(1) }, nodes };
  }

  function matchChance(need, their) {
    if (need <= 0) return 1;
    if (their <= 0) return 0;
    return (3 * matchChance(need - 1, their) + matchChance(need - 2, their) + 3 * matchChance(need, their - 1) + matchChance(need, their - 2)) / 8;
  }

  function cubeOf({ points, score, cube }, seat, chance) {
    const need = points - score[seat];
    const their = points - score[1 - seat];
    const { value } = cube;
    const playing = (stake) => chance * matchChance(need - stake, their) + (1 - chance) * matchChance(need, their - stake);
    return { now: playing(value), doubled: playing(value * 2), dropped: matchChance(need - value, their), lastChance: their <= value };
  }

  function beforeRoll(view, seat, ctx) {
    if (!view.legal.double || ctx.level === 'easy') return { type: 'roll' };
    const chance = 1 - chanceOf(menOf(view, 1 - seat), menOf(view, seat));
    const { now, doubled, dropped, lastChance } = cubeOf(view, seat, chance);
    const gain = Math.min(doubled, dropped) - now;
    return { type: gain > 0 && (chance >= DOUBLE_FROM || lastChance) ? 'double' : 'roll' };
  }

  function answerCube(view, seat) {
    const { doubled, dropped } = cubeOf(view, 1 - seat, 1 - chanceOf(menOf(view, seat), menOf(view, 1 - seat)));
    return { type: doubled <= dropped ? 'take' : 'drop' };
  }

  function options({ legal }) {
    if (legal.moves) return legal.moves.map(({ from, die }) => ({ type: 'move', from, die }));
    return ['roll', 'double', 'take', 'drop', 'continue'].filter((type) => legal[type]).map((type) => ({ type }));
  }

  function decide(view, seat, ctx) {
    const { legal } = view;
    if (legal.moves) return { hard: 0, ...move(view, seat, ctx) };
    return { action: legal.continue ? { type: 'continue' } : legal.take ? answerCube(view, seat) : beforeRoll(view, seat, ctx), memory: null, hard: 0 };
  }

  defineBot('backgammon', { options, decide });
})();
