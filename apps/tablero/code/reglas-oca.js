(() => {
  const GOAL = 63;
  const GEESE = [5, 9, 14, 18, 23, 27, 32, 36, 41, 45, 50, 54, 59, 63];
  const BRIDGES = { 6: 12, 12: 6 };
  const DICE = { 26: 53, 53: 26 };
  const [INN, WELL, MAZE, JAIL, DEATH] = [19, 31, 42, 56, 58];
  const MAZE_EXIT = 30;
  const AUTO_ROLLS = 8;

  function walk(from, value) {
    const path = [];
    let at = from;
    let way = 1;
    for (let step = 0; step < value; step += 1) {
      if (at === GOAL) way = -1;
      at += way;
      path.push(at);
    }
    return path;
  }

  function next(state, emit) {
    const { players } = state;
    for (;;) {
      do state.current = (state.current + 1) % players.length;
      while (!players[state.current].active);
      const player = players[state.current];
      if (player.trapped) emit('pass', { seat: state.current, reason: 'well', left: null });
      else if (player.skip) {
        player.skip -= 1;
        emit('pass', { seat: state.current, reason: 'skip', left: player.skip });
      } else break;
    }
    emit('turn', { seat: state.current });
  }

  function jump(state, seat, kind, dest, emit) {
    const player = state.players[seat];
    const { at } = player;
    emit('jump', { seat, kind, from: at, dest });
    player.at = dest;
    if (at < WELL && dest > WELL) rescue(state, seat, [WELL], emit);
  }

  function rescue(state, seat, path, emit) {
    if (!path.includes(WELL)) return;
    state.players.forEach((player, other) => {
      if (other === seat || !player.trapped) return;
      player.trapped = false;
      emit('rescue', { seat: other, by: seat });
    });
  }

  function rest(state, seat, turns, reason, emit) {
    state.players[seat].skip = turns;
    emit('skip', { seat, turns, reason });
  }

  function land(state, seat, options, emit) {
    const player = state.players[seat];
    const { at } = player;
    if (at === GOAL) return false;
    if (GEESE.includes(at)) {
      jump(state, seat, 'goose', GEESE[GEESE.indexOf(at) + 1], emit);
      return player.at !== GOAL;
    }
    if (Mesa.own(BRIDGES, at)) {
      jump(state, seat, 'bridge', BRIDGES[at], emit);
      return true;
    }
    if (Mesa.own(DICE, at)) {
      jump(state, seat, 'dice', DICE[at], emit);
      return true;
    }
    if (at === INN) rest(state, seat, 1, 'inn', emit);
    if (at === JAIL) rest(state, seat, options.jail, 'jail', emit);
    if (at === MAZE) jump(state, seat, 'maze', MAZE_EXIT, emit);
    if (at === DEATH) jump(state, seat, 'death', 1, emit);
    if (at === WELL && options.well === 'turns') rest(state, seat, 2, 'well', emit);
    if (at === WELL && options.well === 'rescue') {
      player.trapped = true;
      emit('skip', { seat, turns: null, reason: 'well' });
    }
    return false;
  }

  const places = (state) => state.players.map((player) => player.at);

  function roll(state, action, ctx, emit) {
    const { seat } = ctx;
    const player = state.players[seat];
    const dice = Array.from({ length: ctx.options.dice }, () => ctx.random.dice(6));
    const from = player.at;
    const path = walk(from, dice.reduce((total, value) => total + value, 0));
    emit('roll', { seat, dice });
    player.at = path.at(-1);
    emit('move', { seat, from, dest: player.at, path, bounce: path.slice(0, -1).includes(GOAL) });
    rescue(state, seat, path, emit);
    const again = land(state, seat, ctx.options, emit);
    state.last = { seat, dice, from, landed: path.at(-1), to: player.at };
    Mesa.record(state, [seat, dice, from, path.at(-1), player.at], 80);
    if (player.at === GOAL) {
      emit('home', { seat });
      Mesa.finish(state, emit, [seat], 'goal', places(state));
    } else if (again) emit('roll-again', { seat });
    else next(state, emit);
  }

  Mesa.define('oca', {
    options: (input) => ({ dice: Mesa.choice(input, 'dice', [1, 2], 1), well: Mesa.choice(input, 'well', ['turns', 'rescue'], 'turns'), jail: Mesa.choice(input, 'jail', [2, 3], 2) }),
    setup(ctx, emit) {
      const current = ctx.random.int(ctx.seats);
      emit('start', { seat: current });
      return Mesa.base({ phase: 'roll', current, players: Array.from({ length: ctx.seats }, () => ({ at: 0, skip: 0, trapped: false, active: true })) });
    },
    actions: { roll },
    legal: () => ({ roll: true }),
    view: (state) => ({ phase: state.phase, players: state.players, goal: GOAL }),
    timeout(state, seat, ctx, emit) {
      for (let step = 0; step < AUTO_ROLLS && !state.over && state.current === seat; step += 1) roll(state, null, ctx, emit);
    },
    leave(state, seat, ctx, emit) {
      const player = state.players[seat];
      if (!player.active) return;
      Object.assign(player, { active: false, trapped: false, skip: 0 });
      emit('leave', { seat });
      const left = state.players.flatMap((item, other) => (item.active ? [other] : []));
      if (left.length === 1) Mesa.finish(state, emit, left, 'abandon', places(state));
      else if (state.current === seat) next(state, emit);
    },
  });
})();
