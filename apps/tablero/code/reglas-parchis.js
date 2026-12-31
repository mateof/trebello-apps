var Parchis = (() => {
  const TRACK = 68;
  const LAST_TRACK = 63;
  const GOAL = 71;
  const EXITS = [5, 22, 39, 56];
  const COLORS = ['yellow', 'blue', 'red', 'green'];
  const SEATS = { 2: [0, 2], 3: [0, 1, 2], 4: [0, 1, 2, 3] };
  const SAFE = [5, 12, 17, 22, 29, 34, 39, 46, 51, 56, 63, 68];
  const AUTO_STEPS = 12;

  const onTrack = (progress) => progress >= 0 && progress <= LAST_TRACK;
  const squareOf = (color, progress) => ((EXITS[color] - 1 + progress) % TRACK) + 1;
  const teamOf = (state, seat) => (state.teams ? seat % 2 : seat);

  function codeOf(color, progress) {
    if (progress < 0) return 0;
    return onTrack(progress) ? squareOf(color, progress) : progress + 5;
  }

  function occupants(state, square) {
    const found = [];
    state.pieces.forEach((list, seat) => list.forEach((progress, piece) => {
      if (onTrack(progress) && squareOf(state.colors[seat], progress) === square) found.push({ seat, piece, since: state.arrivals[seat][piece] });
    }));
    return found.sort((a, b) => a.since - b.since);
  }

  const isBarrier = (state, list) => list.length === 2 && teamOf(state, list[0].seat) === teamOf(state, list[1].seat);
  const done = (state, seat) => state.pieces[seat].every((progress) => progress === GOAL);

  const mates = (state, seat) => state.active.flatMap((active, other) => (active && teamOf(state, other) === teamOf(state, seat) ? [other] : []));

  function moverOf(state, seat) {
    const partner = (seat + 2) % 4;
    return state.teams && done(state, seat) && state.active[partner] ? partner : seat;
  }

  function exitMove(state, owner, piece, value, kind) {
    const square = EXITS[state.colors[owner]];
    const there = occupants(state, square);
    if (isBarrier(state, there) && teamOf(state, there[0].seat) === teamOf(state, owner)) return null;
    const rivals = there.filter((item) => teamOf(state, item.seat) !== teamOf(state, owner));
    const hit = there.length === 2 ? rivals.at(-1) : null;
    return { owner, piece, value, kind, from: 0, to: square, path: [square], hit: hit && [hit.seat, hit.piece], exit: true, steps: 0 };
  }

  function advance(state, owner, piece, value, kind) {
    const from = state.pieces[owner][piece];
    const to = from + value;
    if (from < 0 || to > GOAL) return null;
    const color = state.colors[owner];
    const path = [];
    for (let progress = from + 1; progress <= to; progress += 1) {
      path.push(codeOf(color, progress));
      if (onTrack(progress) && isBarrier(state, occupants(state, squareOf(color, progress)))) return null;
    }
    let hit = null;
    if (onTrack(to)) {
      const square = squareOf(color, to);
      const there = occupants(state, square);
      if (there.length === 2) return null;
      if (there.length === 1 && teamOf(state, there[0].seat) !== teamOf(state, owner) && !SAFE.includes(square)) hit = [there[0].seat, there[0].piece];
    } else if (to < GOAL && state.pieces[owner].filter((progress) => progress === to).length === 2) return null;
    return { owner, piece, value, kind, from: codeOf(color, from), to: path.at(-1), path, hit, exit: false, steps: value };
  }

  function movesFor(state, value, kind) {
    const owner = moverOf(state, state.current);
    return [0, 1, 2, 3].map((piece) => advance(state, owner, piece, value, kind)).filter(Boolean);
  }

  function exits(state) {
    const owner = moverOf(state, state.current);
    const piece = state.pieces[owner].indexOf(-1);
    if (piece < 0) return [];
    const kind = state.dice.includes(5) ? 'die' : state.dice.length === 2 && state.dice[0] + state.dice[1] === 5 ? 'sum' : null;
    return kind ? [exitMove(state, owner, piece, 5, kind)].filter(Boolean) : [];
  }

  function opensBarrier(state, move) {
    const progress = state.pieces[move.owner][move.piece];
    return onTrack(progress) && state.pieces[move.owner].filter((other) => other === progress).length === 2;
  }

  function legalMoves(state) {
    if (state.bonus.length) return movesFor(state, state.bonus[0], 'bonus');
    const out = exits(state);
    if (out.length) return out;
    const moves = [...new Set(state.dice)].flatMap((value) => movesFor(state, value, 'die'));
    if (!state.mustOpen) return moves;
    const opening = moves.filter((move) => opensBarrier(state, move));
    return opening.length ? opening : moves;
  }

  function next(state, emit) {
    state.streak = 0;
    state.again = false;
    state.moved = null;
    state.dice = [];
    state.bonus = [];
    state.moves = [];
    state.phase = 'roll';
    do state.current = (state.current + 1) % state.pieces.length;
    while (!state.active[state.current]);
    emit('turn', { seat: state.current });
  }

  function resume(state, emit) {
    for (;;) {
      state.moves = legalMoves(state);
      if (state.moves.length) {
        state.phase = 'move';
        return;
      }
      if (state.bonus.length) emit('bonus-lost', { seat: state.current, value: state.bonus.shift() });
      else {
        if (state.dice.length) emit('pass', { seat: state.current, reason: 'no_move', dice: state.dice });
        state.dice = [];
        break;
      }
    }
    if (state.again) {
      state.phase = 'roll';
      state.moves = [];
      emit('roll-again', { seat: state.current });
    } else next(state, emit);
  }

  function roll(state, action, ctx, emit) {
    if (state.phase !== 'roll') Mesa.fail('wrong_phase');
    const dice = Array.from({ length: ctx.options.dice }, () => ctx.random.dice(6));
    const repeat = dice.length === 1 ? dice[0] === 6 : dice[0] === dice[1];
    state.streak = repeat ? state.streak + 1 : 0;
    state.roll = { seat: ctx.seat, dice };
    emit('roll', { seat: ctx.seat, dice, streak: state.streak });
    Mesa.record(state, [ctx.seat, ...dice], 80);
    if (state.streak === 3) {
      const moved = state.moved;
      const progress = moved ? state.pieces[moved[0]][moved[1]] : -1;
      if (onTrack(progress)) {
        state.pieces[moved[0]][moved[1]] = -1;
        emit('penalty', { seat: ctx.seat, owner: moved[0], piece: moved[1], from: codeOf(state.colors[moved[0]], progress), dest: 0 });
      } else emit('penalty', { seat: ctx.seat, owner: null, piece: null, from: null, dest: null });
      next(state, emit);
      return;
    }
    state.again = repeat;
    state.mustOpen = repeat;
    const owner = moverOf(state, ctx.seat);
    const allOut = state.pieces[owner].every((progress) => progress >= 0);
    state.dice = dice.length === 1 && dice[0] === 6 && allOut ? [7] : [...dice];
    resume(state, emit);
  }

  function apply(state, move, ctx, emit) {
    const { owner, piece } = move;
    if (opensBarrier(state, move)) state.mustOpen = false;
    if (move.kind === 'bonus') state.bonus.shift();
    else if (move.kind === 'sum') state.dice = [];
    else state.dice.splice(state.dice.indexOf(move.value), 1);
    state.clock += 1;
    state.arrivals[owner][piece] = state.clock;
    state.pieces[owner][piece] = move.exit ? 0 : state.pieces[owner][piece] + move.value;
    state.moved = [owner, piece];
    state.last = { seat: ctx.seat, owner, piece, from: move.from, to: move.to, value: move.value, kind: move.kind };
    emit(move.exit ? 'enter' : 'move', { seat: ctx.seat, owner, piece, from: move.from, dest: move.to, path: move.path, value: move.value, kind: move.kind });
    if (move.hit) {
      state.pieces[move.hit[0]][move.hit[1]] = -1;
      state.captures[ctx.seat] += 1;
      state.bonus.push(20);
      emit('capture', { seat: ctx.seat, owner: move.hit[0], piece: move.hit[1], at: move.to, bonus: 20 });
    }
    if (state.pieces[owner][piece] === GOAL) {
      state.bonus.push(10);
      emit('home', { seat: ctx.seat, owner, piece, bonus: 10 });
    }
    const team = mates(state, ctx.seat);
    if (team.every((seat) => done(state, seat))) {
      Mesa.finish(state, emit, team, 'all_home', homes(state));
      return;
    }
    resume(state, emit);
  }

  const homes = (state) => state.pieces.map((list) => list.filter((progress) => progress === GOAL).length);

  function move(state, action, ctx, emit) {
    if (state.phase !== 'move') Mesa.fail('wrong_phase');
    const piece = Mesa.int(action, 'piece', 0, 3);
    const value = Mesa.optionalInt(action, 'value', 1, 20);
    const found = state.moves.filter((item) => item.piece === piece && (value === null || item.value === value));
    if (!found.length) Mesa.fail('illegal_move');
    if (found.length > 1) Mesa.fail('value_required');
    apply(state, found[0], ctx, emit);
  }

  function prudence(move) {
    return (move.to === 76 ? 400 : 0) + (move.hit ? 300 : 0) + (move.exit ? 200 : 0) + (move.to > TRACK ? 100 : 0) + (SAFE.includes(move.to) ? 50 : 0) - (SAFE.includes(move.from) ? 40 : 0) + move.piece;
  }

  Mesa.define('parchis', {
    options: (input, { seats }) => ({ dice: Mesa.choice(input, 'dice', [1, 2], 1), teams: seats === 4 && Mesa.flag(input, 'teams', false) }),
    setup(ctx, emit) {
      const current = ctx.random.int(ctx.seats);
      const each = (value) => Array.from({ length: ctx.seats }, () => (typeof value === 'function' ? value() : value));
      emit('start', { seat: current });
      return Mesa.base({
        phase: 'roll',
        current,
        teams: ctx.options.teams,
        colors: SEATS[ctx.seats],
        pieces: each(() => [-1, -1, -1, -1]),
        arrivals: each(() => [0, 0, 0, 0]),
        active: each(true),
        captures: each(0),
        clock: 0,
        dice: [],
        bonus: [],
        moves: [],
        roll: null,
        streak: 0,
        again: false,
        mustOpen: false,
        moved: null,
      });
    },
    actions: { roll, move },
    legal: (state) => (state.phase === 'roll' ? { roll: true } : { moves: state.moves.map(({ owner, piece, value, kind, from, to, path, hit, exit }) => ({ owner, piece, value, kind, from, to, path, hit, exit })) }),
    view: (state) => ({
      phase: state.phase,
      roll: state.roll,
      dice: state.dice,
      bonus: state.bonus,
      streak: state.streak,
      players: state.pieces.map((list, seat) => ({
        color: COLORS[state.colors[seat]],
        team: state.teams ? seat % 2 : null,
        active: state.active[seat],
        pieces: list.map((progress) => codeOf(state.colors[seat], progress)),
        progress: list.map((progress) => progress + 1),
        home: list.filter((progress) => progress === GOAL).length,
        captures: state.captures[seat],
      })),
      barriers: [...new Set(state.pieces.flatMap((list, seat) => list.filter(onTrack).map((progress) => squareOf(state.colors[seat], progress))))].filter((square) => isBarrier(state, occupants(state, square))),
      safe: SAFE,
    }),
    timeout(state, seat, ctx, emit) {
      for (let step = 0; step < AUTO_STEPS && !state.over && state.current === seat; step += 1) {
        if (state.phase === 'roll') roll(state, null, ctx, emit);
        else apply(state, state.moves.reduce((best, item) => (prudence(item) > prudence(best) ? item : best)), ctx, emit);
      }
    },
    leave(state, seat, ctx, emit) {
      if (!state.active[seat]) return;
      state.active[seat] = false;
      state.pieces[seat] = [-1, -1, -1, -1];
      emit('leave', { seat });
      const left = state.active.flatMap((active, item) => (active ? [item] : []));
      const complete = left.filter((item) => mates(state, item).every((other) => done(state, other)));
      if (new Set(left.map((item) => teamOf(state, item))).size === 1) Mesa.finish(state, emit, left, 'abandon', homes(state));
      else if (complete.length) Mesa.finish(state, emit, complete, 'all_home', homes(state));
      else if (state.current === seat) next(state, emit);
      else if (state.phase === 'move') resume(state, emit);
    },
  });

  return { TRACK, LAST_TRACK, GOAL, EXITS, COLORS, SAFE, squareOf };
})();
