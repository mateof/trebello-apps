(() => {
  const { CELLS, RACK, BLANK, EMPTY, alphabet, tilesOf, rackValue, resolve, known } = Cruzadas;
  const IDLE_ROUNDS = 3;
  const VOTE_MS = 30000;
  const HISTORY = 40;
  const own = (value, key) => Object.prototype.hasOwnProperty.call(value, key);
  const isRecord = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
  const actives = (state) => state.active.flatMap((active, seat) => (active ? [seat] : []));

  function need(condition, code = 'bad_action') {
    if (!condition) throw illegal(code);
  }

  function follow(state, seat) {
    let next = seat;
    do next = (next + 1) % state.active.length;
    while (!state.active[next]);
    return next;
  }

  function finish(state, emit, winners, reason) {
    state.phase = 'over';
    state.vote = null;
    state.over = { winners, draw: winners.length === 0, scores: [...state.scores], reason };
    emit('end', { winners, draw: winners.length === 0, reason });
  }

  function settle(state, emit, out) {
    const playing = actives(state);
    const rest = state.racks.map(rackValue);
    for (const seat of playing) state.scores[seat] -= rest[seat];
    if (out !== null) state.scores[out] += rest.reduce((total, points) => total + points, 0);
    state.rest = rest;
    const top = Math.max(...playing.map((seat) => state.scores[seat]));
    const winners = playing.filter((seat) => state.scores[seat] === top);
    finish(state, emit, winners.length === playing.length ? [] : winners, out === null ? 'blocked' : 'out');
  }

  function advance(state, emit) {
    state.proposed = false;
    if (state.idle >= IDLE_ROUNDS * actives(state).length) settle(state, emit, null);
    else state.current = follow(state, state.current);
  }

  function record(state, entry) {
    state.last = entry;
    state.history = [...state.history, entry].slice(-HISTORY);
  }

  function readTiles(state, seat, list) {
    need(Array.isArray(list) && list.length >= 1 && list.length <= RACK);
    const left = [...state.racks[seat]];
    return list.map((tile) => {
      need(isRecord(tile) && Number.isInteger(tile.at) && tile.at >= 0 && tile.at < CELLS && alphabet.includes(tile.letter));
      const blank = tile.blank === true;
      const index = left.indexOf(blank ? BLANK : tile.letter);
      need(index >= 0, 'not_your_tile');
      left.splice(index, 1);
      return { at: tile.at, letter: tile.letter, blank };
    });
  }

  function refill(state, seat, emit) {
    const drawn = state.bag.splice(0, RACK - state.racks[seat].length);
    state.racks[seat].push(...drawn);
    if (!drawn.length) return;
    emit('draw', { seat, count: drawn.length, bag: state.bag.length });
    emit('drawn', { seat, tiles: drawn }, [seat]);
  }

  function lay(state, seat, tiles, move, emit) {
    for (const { letter, blank } of tiles) state.racks[seat].splice(state.racks[seat].indexOf(blank ? BLANK : letter), 1);
    state.board = move.board;
    state.scores[seat] += move.points;
    state.idle = 0;
    const words = move.words.map(({ word, points }) => ({ word, points }));
    record(state, { type: 'play', seat, cells: tiles.map(({ at }) => at), words, points: move.points, bonus: move.bonus });
    emit('play', { seat, tiles, words, points: move.points, bonus: move.bonus });
    refill(state, seat, emit);
    if (state.racks[seat].length) advance(state, emit);
    else settle(state, emit, seat);
  }

  function idle(state, seat, entry, emit) {
    state.idle += 1;
    record(state, { ...entry, seat });
    emit(entry.type, { ...entry, seat });
    advance(state, emit);
  }

  function count(state, emit) {
    const { seat, tiles, words, votes } = state.vote;
    const yes = votes.filter((vote) => vote === 'yes').length;
    const no = votes.filter((vote) => vote === 'no').length;
    const accepted = yes > no;
    emit('verdict', { seat, words, accepted, yes, no });
    state.vote = null;
    state.phase = 'play';
    state.verdict = { seat, words, accepted, yes, no };
    if (!accepted) return;
    state.extra.push(...words);
    lay(state, seat, tiles, resolve(state.board, tiles), emit);
  }

  function cast(state, seat, choice, emit) {
    state.vote.votes[seat] = choice;
    emit('voted', { seat });
    if (!waiting(state).length) count(state, emit);
  }

  const waiting = (state) => actives(state).filter((seat) => seat !== state.vote.seat && state.vote.votes[seat] === null);

  const actions = {
    play(state, action, ctx, emit) {
      need(state.phase === 'play', 'wrong_phase');
      const tiles = readTiles(state, ctx.seat, action.tiles);
      const move = resolve(state.board, tiles);
      need(!move.error, move.error);
      const unknown = [...new Set(move.words.map(({ word }) => word))].filter((word) => !state.extra.includes(word) && !known(word));
      state.verdict = null;
      if (!unknown.length) {
        lay(state, ctx.seat, tiles, move, emit);
        return;
      }
      need(action.propose === true, 'unknown_word');
      need(ctx.options.vote, 'no_votes');
      need(!state.proposed, 'already_proposed');
      state.proposed = true;
      state.phase = 'vote';
      state.vote = { seat: ctx.seat, tiles, words: unknown, points: move.points, votes: state.active.map(() => null), until: ctx.now + VOTE_MS };
      emit('propose', { seat: ctx.seat, tiles, words: unknown });
    },
    vote(state, action, ctx, emit) {
      need(state.phase === 'vote', 'wrong_phase');
      need(['yes', 'no', 'pass'].includes(action.choice));
      cast(state, ctx.seat, action.choice, emit);
    },
    exchange(state, action, ctx, emit) {
      need(state.phase === 'play', 'wrong_phase');
      need(Array.isArray(action.tiles) && action.tiles.length >= 1 && action.tiles.length <= RACK);
      need(state.bag.length >= RACK, 'small_bag');
      const left = [...state.racks[ctx.seat]];
      for (const tile of action.tiles) {
        const index = left.indexOf(tile);
        need(index >= 0, 'not_your_tile');
        left.splice(index, 1);
      }
      const drawn = state.bag.splice(0, action.tiles.length);
      state.racks[ctx.seat] = [...left, ...drawn];
      state.bag = ctx.random.shuffle([...state.bag, ...action.tiles]);
      emit('drawn', { seat: ctx.seat, tiles: drawn }, [ctx.seat]);
      idle(state, ctx.seat, { type: 'exchange', count: drawn.length }, emit);
    },
    pass(state, action, ctx, emit) {
      need(state.phase === 'play', 'wrong_phase');
      idle(state, ctx.seat, { type: 'pass' }, emit);
    },
  };

  const turnOf = (state) => (state.over ? [] : state.phase === 'vote' ? waiting(state) : [state.current]);

  function run(state, work) {
    const events = [];
    work((type, data, to) => events.push(to ? { type, ...data, to } : { type, ...data }));
    return { state, events };
  }

  defineGame('cruzadas', {
    options: (input) => ({ length: input?.length === 'short' ? 'short' : 'full', vote: input?.vote !== false }),
    setup(ctx) {
      const bag = ctx.random.shuffle(tilesOf(ctx.options.length));
      const seats = Array.from({ length: ctx.seats });
      const state = {
        phase: 'play',
        current: ctx.random.int(ctx.seats),
        board: EMPTY.repeat(CELLS),
        racks: seats.map(() => bag.splice(0, RACK)),
        bag,
        scores: seats.map(() => 0),
        active: seats.map(() => true),
        idle: 0,
        proposed: false,
        extra: [],
        vote: null,
        verdict: null,
        rest: null,
        last: null,
        history: [],
        over: null,
      };
      return { state, events: [{ type: 'start', seat: state.current }] };
    },
    act(state, action, ctx) {
      need(!state.over, 'game_over');
      need(isRecord(action) && typeof action.type === 'string');
      need(own(actions, action.type), 'unknown_action');
      need(turnOf(state).includes(ctx.seat), 'not_your_turn');
      return run(state, (emit) => actions[action.type](state, action, ctx, emit));
    },
    view(state, seat, ctx) {
      const turn = turnOf(state);
      const mine = seat !== null && turn.includes(seat);
      const { vote } = state;
      return {
        me: seat,
        turn,
        phase: state.phase,
        legal: !mine ? null : state.phase === 'vote' ? { vote: true } : { play: true, pass: true, exchange: state.bag.length >= RACK, propose: ctx.options.vote && !state.proposed },
        board: state.board,
        rack: seat === null ? null : state.racks[seat],
        players: state.racks.map((rack, at) => ({ score: state.scores[at], count: rack.length, active: state.active[at] })),
        bag: state.bag.length,
        extra: state.extra,
        vote: vote && { seat: vote.seat, tiles: vote.tiles, words: vote.words, points: vote.points, voted: vote.votes.flatMap((choice, at) => (choice === null ? [] : [at])), until: vote.until },
        verdict: state.verdict,
        idle: state.idle,
        rest: state.over ? state.rest : null,
        last: state.last,
        history: state.history,
        over: state.over,
      };
    },
    turn: turnOf,
    result: (state) => state.over,
    timer: (state, ctx) => (state.over ? null : state.phase === 'vote' ? Math.max(0, state.vote.until - ctx.now) : undefined),
    timeout: (state, seat, ctx) => run(state, (emit) => {
      if (!turnOf(state).includes(seat)) return;
      if (state.phase === 'vote') cast(state, seat, 'pass', emit);
      else actions.pass(state, null, { ...ctx, seat }, emit);
    }),
    leave: (state, seat, ctx) => run(state, (emit) => {
      if (state.over || !state.active[seat]) return;
      state.active[seat] = false;
      state.bag = ctx.random.shuffle([...state.bag, ...state.racks[seat]]);
      state.racks[seat] = [];
      emit('leave', { seat });
      const left = actives(state);
      if (left.length < 2) {
        finish(state, emit, left, 'abandon');
        return;
      }
      if (state.vote?.seat === seat) {
        state.vote = null;
        state.phase = 'play';
      }
      if (state.vote && !waiting(state).length) count(state, emit);
      if (!state.over && state.current === seat) advance(state, emit);
    }),
  });
})();
