var Backgammon = (() => {
  const BAR = 25;
  const MAX_CUBE = 64;
  const START = { 24: 2, 13: 5, 8: 3, 6: 5 };
  const opening = () => Array.from({ length: 26 }, (_, pip) => START[pip] ?? 0);
  const pipCount = (mine) => mine.reduce((total, count, pip) => total + count * pip, 0);

  function canStep(mine, theirs, pip, die) {
    if (!mine[pip] || (mine[BAR] && pip !== BAR)) return false;
    const dest = pip - die;
    if (dest > 0) return theirs[25 - dest] < 2;
    for (let other = BAR; other > 6; other -= 1) if (mine[other]) return false;
    if (dest < 0) for (let other = pip + 1; other <= 6; other += 1) if (mine[other]) return false;
    return true;
  }

  function step(mine, theirs, pip, die) {
    const dest = Math.max(0, pip - die);
    const nextMine = [...mine];
    nextMine[pip] -= 1;
    nextMine[dest] += 1;
    if (!dest || theirs[25 - dest] !== 1) return { mine: nextMine, theirs, dest, hit: false };
    const nextTheirs = [...theirs];
    nextTheirs[25 - dest] = 0;
    nextTheirs[BAR] += 1;
    return { mine: nextMine, theirs: nextTheirs, dest, hit: true };
  }

  function without(dice, die) {
    const at = dice.indexOf(die);
    return dice.filter((_, index) => index !== at);
  }

  function reach(mine, theirs, dice, seen) {
    if (!dice.length) return 0;
    const key = `${mine}|${theirs}|${dice}`;
    if (seen.has(key)) return seen.get(key);
    let best = 0;
    for (const die of dice[0] === dice[1] ? [dice[0]] : dice) {
      for (let pip = BAR; pip > 0 && best < dice.length; pip -= 1) {
        if (!canStep(mine, theirs, pip, die)) continue;
        const after = step(mine, theirs, pip, die);
        best = Math.max(best, 1 + reach(after.mine, after.theirs, without(dice, die), seen));
      }
    }
    seen.set(key, best);
    return best;
  }

  function legalSteps(mine, theirs, dice) {
    const seen = new Map();
    const found = [];
    for (const die of [...new Set(dice)]) {
      for (let pip = BAR; pip > 0; pip -= 1) {
        if (!canStep(mine, theirs, pip, die)) continue;
        const after = step(mine, theirs, pip, die);
        found.push({ pip, dest: after.dest, die, hit: after.hit, uses: 1 + reach(after.mine, after.theirs, without(dice, die), seen) });
      }
    }
    const most = Math.max(0, ...found.map((move) => move.uses));
    const best = found.filter((move) => move.uses === most);
    if (most !== 1 || dice.length !== 2 || dice[0] === dice[1]) return best;
    const high = Math.max(...best.map((move) => move.die));
    return best.filter((move) => move.die === high);
  }

  const pointOf = (seat, pip) => (pip === BAR ? 'bar' : pip === 0 ? 'off' : seat === 0 ? pip : 25 - pip);

  function pipOf(seat, point) {
    if (point === 'bar') return BAR;
    if (!Number.isInteger(point) || point < 1 || point > 24) return Mesa.fail('bad_action');
    return seat === 0 ? point : 25 - point;
  }

  function newTurn(state, seat, dice, emit) {
    state.current = seat;
    state.dice = dice[0] === dice[1] ? [dice[0], dice[0], dice[0], dice[0]] : [...dice];
    state.roll = { seat, dice };
    state.notes = [];
    state.moves = legalSteps(state.men[seat], state.men[1 - seat], state.dice);
    state.phase = 'move';
    if (!state.moves.length) endTurn(state, emit);
  }

  function endTurn(state, emit) {
    const seat = state.current;
    if (state.dice.length) emit('pass', { seat, reason: 'no_move', dice: state.dice });
    Mesa.record(state, { seat, dice: state.roll.dice, moves: state.notes.join(' ') }, 150);
    state.current = 1 - seat;
    state.phase = 'roll';
    state.dice = [];
    state.moves = [];
    emit('turn', { seat: state.current });
  }

  function newGame(state, ctx, emit) {
    state.round += 1;
    state.men = [opening(), opening()];
    state.cube = { value: 1, owner: null };
    state.summary = null;
    state.waiting = [];
    state.last = null;
    state.history = [];
    const target = ctx.options.points;
    const near = state.score.some((score) => score === target - 1);
    state.crawford = target > 1 && near && !state.crawfordDone;
    if (state.crawford) state.crawfordDone = true;
    let dice;
    do dice = [ctx.random.dice(6), ctx.random.dice(6)];
    while (dice[0] === dice[1]);
    const seat = dice[0] > dice[1] ? 0 : 1;
    emit('deal', { round: state.round });
    emit('roll', { seat, dice, opening: true });
    newTurn(state, seat, dice, emit);
  }

  function winRound(state, seat, kind, ctx, emit) {
    const factor = { drop: 1, single: 1, gammon: 2, backgammon: 3 }[kind];
    const gained = factor * state.cube.value;
    state.score[seat] += gained;
    state.phase = 'summary';
    state.dice = [];
    state.moves = [];
    state.summary = { round: state.round, reason: kind, winners: [seat], gained, cube: state.cube.value, score: [...state.score] };
    emit('round', { round: state.round, reason: kind, winners: [seat], gained });
    emit('score', { score: [...state.score] });
    if (state.score[seat] >= ctx.options.points) Mesa.finish(state, emit, [seat], ctx.options.points === 1 ? kind : 'points', [...state.score]);
    else Mesa.rest(state, [0, 1], ctx);
  }

  function winKind(theirs) {
    if (theirs[0]) return 'single';
    return theirs.some((count, pip) => pip >= 19 && count) ? 'backgammon' : 'gammon';
  }

  function apply(state, move, ctx, emit) {
    const { seat } = ctx;
    const rival = 1 - seat;
    const after = step(state.men[seat], state.men[rival], move.pip, move.die);
    state.men[seat] = after.mine;
    state.men[rival] = after.theirs;
    state.dice = without(state.dice, move.die);
    const from = pointOf(seat, move.pip);
    const dest = pointOf(seat, move.dest);
    state.last = { seat, from, to: dest, die: move.die, hit: move.hit };
    state.notes.push(`${move.pip === BAR ? 'bar' : move.pip}/${move.dest || 'off'}${move.hit ? '*' : ''}`);
    emit(move.pip === BAR ? 'enter' : 'move', { seat, from, dest, die: move.die });
    if (move.hit) emit('capture', { seat, owner: rival, at: dest, dest: 'bar' });
    if (!move.dest) emit('home', { seat, count: after.mine[0] });
    if (after.mine[0] === 15) {
      Mesa.record(state, { seat, dice: state.roll.dice, moves: state.notes.join(' ') }, 150);
      winRound(state, seat, winKind(after.theirs), ctx, emit);
      return;
    }
    state.moves = state.dice.length ? legalSteps(after.mine, after.theirs, state.dice) : [];
    if (!state.moves.length) endTurn(state, emit);
  }

  function needPhase(state, phase) {
    if (state.phase !== phase) Mesa.fail('wrong_phase');
  }

  function mayDouble(state, seat, options) {
    return options.cube && !state.crawford && state.cube.value < MAX_CUBE && (state.cube.owner === null || state.cube.owner === seat);
  }

  function roll(state, action, ctx, emit) {
    needPhase(state, 'roll');
    const dice = [ctx.random.dice(6), ctx.random.dice(6)];
    emit('roll', { seat: ctx.seat, dice, opening: false });
    newTurn(state, ctx.seat, dice, emit);
  }

  function move(state, action, ctx, emit) {
    needPhase(state, 'move');
    const pip = pipOf(ctx.seat, Mesa.own(action, 'from') ? action.from : null);
    const die = Mesa.int(action, 'die', 1, 6);
    if (!state.dice.includes(die)) Mesa.fail('die_not_available');
    if (!state.men[ctx.seat][pip]) Mesa.fail('not_your_piece');
    const chosen = state.moves.find((item) => item.pip === pip && item.die === die);
    if (chosen) return apply(state, chosen, ctx, emit);
    if (state.men[ctx.seat][BAR] && pip !== BAR) Mesa.fail('must_enter');
    return Mesa.fail(canStep(state.men[ctx.seat], state.men[1 - ctx.seat], pip, die) ? 'must_use_dice' : 'illegal_move');
  }

  function drop(state, ctx, emit) {
    emit('cube-dropped', { seat: ctx.seat });
    winRound(state, 1 - ctx.seat, 'drop', ctx, emit);
  }

  function proceed(state, seat, ctx, emit) {
    emit('continue', { seat });
    if (Mesa.wake(state, seat)) newGame(state, ctx, emit);
  }

  function risk(state, seat, item) {
    const after = step(state.men[seat], state.men[1 - seat], item.pip, item.die);
    let blots = 0;
    for (let pip = 1; pip < BAR; pip += 1) if (after.mine[pip] === 1) blots += 25 - pip;
    return blots - (item.dest === 0 ? 30 : 0) - item.pip / 100;
  }

  Mesa.define('backgammon', {
    options: (input) => ({ points: Mesa.choice(input, 'points', [1, 3, 5, 7], 1), cube: Mesa.flag(input, 'cube', false) }),
    setup(ctx, emit) {
      const state = Mesa.base({ phase: 'roll', current: 0, round: 0, score: [0, 0], crawford: false, crawfordDone: false });
      newGame(state, ctx, emit);
      return state;
    },
    actions: {
      roll,
      move,
      double(state, action, ctx, emit) {
        needPhase(state, 'roll');
        if (!mayDouble(state, ctx.seat, ctx.options)) Mesa.fail('cannot_double');
        state.phase = 'double';
        state.current = 1 - ctx.seat;
        emit('cube-offered', { seat: ctx.seat, value: state.cube.value * 2 });
      },
      take(state, action, ctx, emit) {
        needPhase(state, 'double');
        state.cube = { value: state.cube.value * 2, owner: ctx.seat };
        state.phase = 'roll';
        state.current = 1 - ctx.seat;
        emit('cube-taken', { seat: ctx.seat, value: state.cube.value });
      },
      drop(state, action, ctx, emit) {
        needPhase(state, 'double');
        drop(state, ctx, emit);
      },
      continue(state, action, ctx, emit) {
        needPhase(state, 'summary');
        proceed(state, ctx.seat, ctx, emit);
      },
      ...Mesa.resign,
    },
    turn: (state) => (state.phase === 'summary' ? state.waiting : [state.current]),
    legal(state, seat, ctx) {
      if (state.phase === 'summary') return { continue: true };
      if (state.phase === 'double') return { take: true, drop: true };
      if (state.phase === 'roll') return { roll: true, double: mayDouble(state, seat, ctx.options) };
      return { moves: state.moves.map((item) => ({ from: pointOf(seat, item.pip), to: pointOf(seat, item.dest), die: item.die, hit: item.hit })) };
    },
    view: (state, seat, ctx) => ({
      phase: state.phase,
      round: state.round,
      points: ctx.options.points,
      board: Array.from({ length: 24 }, (_, index) => state.men[0][index + 1] - state.men[1][24 - index]),
      bar: state.men.map((mine) => mine[BAR]),
      off: state.men.map((mine) => mine[0]),
      pips: state.men.map(pipCount),
      roll: state.roll,
      dice: state.dice,
      score: state.score,
      cube: ctx.options.cube ? { ...state.cube, crawford: state.crawford } : null,
      summary: state.summary,
      restUntil: state.phase === 'summary' && !state.over ? state.restUntil : null,
    }),
    timer: Mesa.restTimer,
    timeout(state, seat, ctx, emit) {
      if (state.phase === 'summary') proceed(state, seat, ctx, emit);
      else if (state.phase === 'double') drop(state, ctx, emit);
      else {
        if (state.phase === 'roll') roll(state, null, ctx, emit);
        while (state.phase === 'move' && state.current === seat) apply(state, state.moves.reduce((best, item) => (risk(state, seat, item) < risk(state, seat, best) ? item : best)), ctx, emit);
      }
    },
  });

  return { BAR, canStep, step, legalSteps };
})();
