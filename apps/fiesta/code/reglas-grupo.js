var Grupo = (() => {
  const EARLY_MS = 500;
  const MAX_EVENTS = 50;
  const ARTICLES = ['el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas', 'o', 'a', 'os', 'as', 'unha', 'uns', 'unhas', 'the', 'an'];
  const LINKS = ['de', 'del', 'do', 'da', 'dos', 'das', 'of', 'al', 'ao', 'en', 'no', 'na', 'para', 'con', 'and', 'y', 'e'];
  const ENDINGS = [['s', ''], ['es', ''], ['ces', 'z'], ['ies', 'y'], ['ves', 'f'], ['is', 'l'], ['ns', 'n']];
  const own = (value, key) => Object.prototype.hasOwnProperty.call(value, key);
  const isRecord = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

  function fail(code) {
    throw illegal(code);
  }

  function choice(input, key, allowed, fallback) {
    return own(input, key) && allowed.includes(input[key]) ? input[key] : fallback;
  }

  function int(action, key, min, max) {
    const value = own(action, key) ? action[key] : undefined;
    if (!Number.isInteger(value) || value < min || value > max) fail('bad_action');
    return value;
  }

  function line(action, key, max, empty = 'empty') {
    const value = own(action, key) ? action[key] : undefined;
    if (typeof value !== 'string' || value.length > max * 4) fail('bad_action');
    const text = value.normalize('NFC').replace(/\p{C}/gu, '').replace(/\s+/gu, ' ').trim();
    if (!text) fail(empty);
    if ([...text].length > max) fail('too_long');
    return text;
  }

  function oneWord(action, key, max = 24) {
    const text = line(action, key, max);
    if (!/^[\p{L}\p{N}][\p{L}\p{N}'’·-]*$/u.test(text)) fail('one_word');
    return text;
  }

  const plain = (text) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

  function parts(text) {
    const words = plain(text).split(' ').filter(Boolean);
    const loose = words.filter((word, i) => !(words.length - i > 1 && (ARTICLES.includes(word) || LINKS.includes(word))));
    return loose.length ? loose : words;
  }

  function roots(word) {
    const found = [word];
    if (word.length > 3) for (const [ending, instead] of ENDINGS) if (word.endsWith(ending)) found.push(word.slice(0, -ending.length) + instead);
    return found;
  }

  const joined = (text) => plain(text).replaceAll(' ', '');
  const kin = (a, b) => roots(a).some((root) => roots(b).includes(root));

  function same(guess, word) {
    const [a, b] = [parts(guess), parts(word)];
    if (!a.length || !b.length) return false;
    return (a.length === b.length && a.every((part, i) => kin(part, b[i]))) || kin(a.join(''), b.join('')) || kin(joined(guess), joined(word));
  }

  function distance(a, b) {
    let before = Array.from({ length: b.length + 1 }, (_nothing, i) => i);
    for (let i = 1; i <= a.length; i += 1) {
      const row = [i];
      for (let j = 1; j <= b.length; j += 1) row.push(Math.min(before[j] + 1, row[j - 1] + 1, before[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)));
      before = row;
    }
    return before[b.length];
  }

  function near(guess, word) {
    const [a, b] = [parts(guess), parts(word)];
    const [left, right] = [a.join(''), b.join('')];
    if (right.length > 3 && distance(left, right) <= (right.length > 7 ? 2 : 1)) return true;
    return b.some((part) => part.length > 2 && a.some((other) => kin(other, part)));
  }

  function leaks(guess, word) {
    const [text, full] = [joined(guess), joined(word)];
    if (full.length < 4 && distance(parts(guess).join(''), full) < 2) return true;
    const names = [full, ...[full, parts(word).join(''), ...parts(word)].flatMap(roots).filter((name) => name.length > 2)];
    return names.some((name) => roots(text).some((root) => root.includes(name)));
  }

  function overlaps(a, b) {
    const [short, long] = [joined(a), joined(b)].sort((x, y) => x.length - y.length);
    return same(a, b) || (short.length > 3 ? long.includes(short) : long.startsWith(short));
  }

  const everyone = (state) => state.players.flatMap((player, seat) => (player.active ? [seat] : []));

  function podium(state) {
    const seats = everyone(state);
    const top = Math.max(...seats.map((seat) => state.players[seat].score));
    return seats.filter((seat) => state.players[seat].score === top);
  }

  function finish(state, emit, winners, reason, scores) {
    const draw = winners.length === 0;
    Object.assign(state, { over: { winners, draw, scores, reason }, until: null, waiting: [] });
    emit('end', { winners, draw, reason });
  }

  function finishByPoints(state, emit, reason) {
    const best = podium(state);
    const level = best.length > 1 && best.length === everyone(state).length;
    finish(state, emit, level ? [] : best, reason, state.players.map((player) => player.score));
  }

  function wait(state, ctx, phase, ms) {
    state.phase = phase;
    state.waiting = everyone(state);
    state.until = ctx.now + ms;
  }

  function done(state, seat) {
    state.waiting = state.waiting.filter((item) => item !== seat);
    return state.waiting.length === 0;
  }

  function define(id, spec) {
    function run(state, work) {
      const events = [];
      work((type, data, to) => events.push(to ? { type, ...data, to } : { type, ...data }));
      return { state, events: events.slice(-MAX_EVENTS) };
    }
    const turn = (state) => (state.over ? [] : spec.turn(state));
    defineGame(id, {
      options: (input, info) => spec.options(isRecord(input) ? input : {}, info),
      setup(ctx) {
        const state = { over: null, last: null, history: [], waiting: [], until: null, players: Array.from({ length: ctx.seats }, () => ({ score: 0, active: true })) };
        return run(state, (emit) => spec.setup(state, ctx, emit));
      },
      act(state, action, ctx) {
        if (state.over) fail('game_over');
        if (!isRecord(action) || !own(action, 'type') || typeof action.type !== 'string') fail('bad_action');
        if (!own(spec.actions, action.type)) fail('unknown_action');
        if (!turn(state).includes(ctx.seat)) fail('not_your_turn');
        return run(state, (emit) => spec.actions[action.type](state, action, ctx, emit));
      },
      view(state, seat, ctx) {
        const current = turn(state);
        return {
          me: seat,
          turn: current,
          over: state.over,
          phase: state.phase,
          until: state.until,
          players: state.players,
          waiting: state.waiting,
          last: state.last,
          history: state.history,
          legal: seat !== null && current.includes(seat) ? spec.legal(state, seat, ctx) : null,
          ...spec.view(state, seat, ctx),
        };
      },
      turn,
      result: (state) => state.over,
      timer: (state, ctx) => (state.over ? null : state.until === null ? undefined : Math.max(0, state.until - ctx.now)),
      timeout: (state, seat, ctx) => run(state, (emit) => {
        const late = state.until === null || ctx.now >= state.until - EARLY_MS;
        if (late && turn(state).includes(seat)) spec.timeout(state, { ...ctx, seat }, emit);
      }),
      leave: (state, seat, ctx) => run(state, (emit) => {
        if (state.over || !state.players[seat].active) return;
        state.players[seat].active = false;
        state.waiting = state.waiting.filter((item) => item !== seat);
        emit('leave', { seat });
        spec.leave(state, { ...ctx, seat }, emit);
      }),
    });
  }

  return { own, fail, choice, int, line, oneWord, plain, same, near, leaks, overlaps, everyone, finish, finishByPoints, wait, done, define };
})();
