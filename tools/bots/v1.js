((host) => {
  const { games, spent, keep } = host;
  const ErrorType = Error;
  const { parse, stringify } = JSON;
  const own = Object.prototype.hasOwnProperty;
  const rivals = Object.create(null);
  const STOP = {};
  const SPARE_MS = 6;
  const LONGEST_GAME = 400;
  const USUAL_GAME = 40;
  const SHORT_GAMES = 8;
  const MOST_RESTS = 8;
  const DEEPEST_SEARCH = 40;
  const DEEPEST_CALM = 8;
  const MOST_OUTCOMES = 36;
  const DRAWN_OUTCOMES = 6;
  const KEPT_OPTIONS = 20;
  const PLY = 0.0005;
  const SURE = 0.975;
  const TIE = 1e-9;
  const LEVELS = {
    easy: { nodes: 300, sims: 40, slip: 0.4, loss: 0.15 },
    normal: { nodes: 1500, sims: 150, slip: 0.2, loss: 0.08 },
    hard: { nodes: 6000, sims: 600, slip: 0.06, loss: 0.04 },
    expert: { nodes: 24000, sims: 1400, slip: 0, loss: 0 },
  };
  let current = null;

  const described = (error) => {
    const { name, message, stack } = Object(error);
    return String(name).slice(0, 40) + ': ' + String(message).slice(0, 200) + '\n' + String(stack).slice(0, 1000);
  };

  const clamp = (value, low, high) => (value > low ? (value < high ? value : high) : low);

  const clone = (value) => {
    if (value === null || typeof value !== 'object') return value;
    if (Array.isArray(value)) {
      const list = new Array(value.length);
      for (let i = 0; i < value.length; i++) list[i] = clone(value[i]);
      return list;
    }
    const out = {};
    for (const name of Object.keys(value)) out[name] = clone(value[name]);
    return out;
  };

  const strength = (ctx) => Object.assign({}, LEVELS[ctx.level] || LEVELS.normal, current.bot.levels && current.bot.levels[ctx.level]);

  const rules = () => {
    const { bot, game } = current;
    const sim = bot.sim || {};
    return {
      play: sim.play ? (state, action, ctx) => sim.play(state, action, ctx) : (state, action, ctx) => game.act(state, action, ctx).state,
      turn: sim.turn ? (state, ctx) => sim.turn(state, ctx) : (state, ctx) => game.turn(state, ctx),
      result: sim.result ? (state, ctx) => sim.result(state, ctx) : (state, ctx) => game.result(state, ctx),
      copy: sim.copy ? (state) => sim.copy(state) : clone,
      key: sim.key ? (state) => sim.key(state) : stringify,
      rest: sim.timeout ? (state, ctx) => sim.timeout(state, null, ctx) : game.timeout ? (state, ctx) => game.timeout(state, null, ctx).state : null,
    };
  };

  const seatContexts = (ctx) => Array.from({ length: ctx.seats }, (_, seat) => Object.assign({}, ctx, { seat }));

  const actionsOf = (view, seat, ctx, state) => {
    const { bot } = current;
    const list = bot.options ? bot.options(view, seat, ctx) : bot.moves(state === undefined ? bot.imagine(view, seat, ctx) : state, seat, ctx);
    if (!Array.isArray(list) || !list.length) throw new ErrorType('The rival of ' + current.id + ' found no legal action');
    return list;
  };

  const randomOf = (int) => ({
    int,
    dice: (faces = 6) => int(faces) + 1,
    shuffle: (list) => {
      const out = [...list];
      for (let i = out.length - 1; i > 0; i--) {
        const j = int(i + 1);
        const held = out[i];
        out[i] = out[j];
        out[j] = held;
      }
      return out;
    },
    pick: (list) => list[int(list.length)],
  });

  const hardness = (values) => {
    if (values.length < 2) return 0;
    const best = Math.max(...values);
    const near = values.filter((value) => value > best - 0.08);
    if (near.length < 2) return 0;
    if (near.length === values.length && values.length > 4) return 0.3;
    const second = near.sort((a, b) => b - a)[1];
    return clamp(1 - (best - second) / 0.08, 0, 1);
  };

  const choose = (list, ctx, options = {}) => {
    const { slip, loss } = Object.assign(strength(ctx), options);
    const best = list.reduce((top, item) => Math.max(top, item.value), -Infinity);
    const tops = list.filter((item) => item.value >= best - TIE);
    const near = best >= SURE ? tops : list.filter((item) => item.value >= best - loss);
    const erring = near.length > tops.length && ctx.random.int(1000) < slip * 1000;
    return ctx.random.pick(erring ? near : tops).action;
  };

  const search = (view, seat, ctx, options = {}) => {
    const { bot } = current;
    const { play, turn, result, copy, key, rest } = rules();
    const level = Object.assign(strength(ctx), options);
    const side = options.side || ((who) => who);
    const mine = side(seat);
    const root = bot.imagine(view, seat, ctx);
    const actions = actionsOf(view, seat, ctx, root);
    if (actions.length === 1) return { action: actions[0], hard: 0, depth: 0, nodes: 0, list: [{ action: actions[0], value: 0.5 }] };
    const seats = seatContexts(ctx);
    const lucky = seatContexts(ctx);
    const nobody = Object.assign({}, ctx, { seat: null });
    const luckyNobody = Object.assign({}, nobody);
    const table = new Map();
    let nodes = 0;
    let round = 0;
    let unfinished = false;

    const count = () => {
      nodes += 1;
      if ((round > 1 && nodes > level.nodes) || ((nodes & 7) === 0 && ctx.left() <= SPARE_MS)) throw STOP;
    };
    const judge = (state) => (bot.score ? clamp(bot.score(state, seat, seats[seat]), 1 - SURE, SURE - PLY) : 0.5);
    const settled = (end, ply) => {
      if (end.draw || !end.winners.length) return 0.5;
      return end.winners.some((who) => side(who) === mine) ? 1 - ply * PLY : ply * PLY;
    };

    const outcomes = (advance, chance, plain) => {
      const found = [];
      let script = [];
      for (;;) {
        const rolls = [];
        const scripted = (n) => {
          const value = rolls.length < script.length ? script[rolls.length] : 0;
          rolls.push([value, n]);
          return value;
        };
        chance.random = randomOf(scripted);
        const next = advance(chance);
        const ways = rolls.reduce((total, roll) => total * roll[1], 1);
        if (ways > MOST_OUTCOMES) break;
        found.push([next, 1 / ways]);
        let last = rolls.length - 1;
        while (last >= 0 && rolls[last][0] + 1 >= rolls[last][1]) last -= 1;
        if (last < 0) return found;
        script = rolls.slice(0, last + 1).map((roll) => roll[0]);
        script[last] += 1;
      }
      return Array.from({ length: DRAWN_OUTCOMES }, () => [advance(plain), 1 / DRAWN_OUTCOMES]);
    };

    const weigh = (list, depth, low, high, ply, rests) => {
      if (list.length === 1) return walk(list[0][0], depth, low, high, ply, rests);
      return list.reduce((total, item) => total + item[1] * walk(item[0], depth, -1, 2, ply, rests), 0);
    };
    const reply = (state, action, who, depth, low, high, ply) => weigh(outcomes((given) => play(copy(state), action, given), lucky[who], seats[who]), depth, low, high, ply, 0);

    const calm = (state, who, low, high, ply, depth) => {
      const still = judge(state);
      const up = side(who) === mine;
      if (depth <= 0 || (up ? still >= high : still <= low)) return still;
      let best = still;
      let a = up ? Math.max(low, still) : low;
      let b = up ? high : Math.min(high, still);
      for (const action of options.noisy(state, who, seats[who])) {
        count();
        const next = play(copy(state), action, seats[who]);
        const end = result(next, seats[seat]);
        const [then] = end ? [] : turn(next, seats[seat]);
        const value = end ? settled(end, ply + 1) : then === undefined ? judge(next) : calm(next, then, a, b, ply + 1, depth - 1);
        best = up ? Math.max(best, value) : Math.min(best, value);
        if (up) a = Math.max(a, value);
        else b = Math.min(b, value);
        if (a >= b) break;
      }
      return best;
    };

    const walk = (state, depth, low, high, ply, rests) => {
      count();
      const end = result(state, seats[seat]);
      if (end) return settled(end, ply);
      const [who] = turn(state, seats[seat]);
      if (who === undefined) return rest && rests < MOST_RESTS ? weigh(outcomes((given) => rest(copy(state), given), luckyNobody, nobody), depth, low, high, ply, rests + 1) : judge(state);
      if (depth <= 0) {
        unfinished = true;
        return options.noisy ? calm(state, who, low, high, ply, DEEPEST_CALM) : judge(state);
      }
      const name = depth > 1 ? key(state) : null;
      const known = name === null ? undefined : table.get(name);
      if (known && known.round === round && known.depth >= depth) {
        if (known.bound === 0 || (known.bound > 0 && known.value >= high) || (known.bound < 0 && known.value <= low)) return known.value;
      }
      const moves = bot.moves(state, who, seats[who]);
      if (!moves.length) return judge(state);
      const up = side(who) === mine;
      const first = known && known.pick < moves.length ? known.pick : 0;
      let best = up ? -1 : 2;
      let pick = first;
      let a = low;
      let b = high;
      for (let i = 0; i < moves.length; i++) {
        const index = i === 0 ? first : i <= first ? i - 1 : i;
        const value = reply(state, moves[index], who, depth - 1, a, b, ply + 1);
        if (up ? value > best : value < best) {
          best = value;
          pick = index;
        }
        if (up) a = Math.max(a, value);
        else b = Math.min(b, value);
        if (a >= b) break;
      }
      if (name !== null) table.set(name, { round, depth, value: best, bound: best >= high ? 1 : best <= low ? -1 : 0, pick });
      return best;
    };

    let list = actions.map((action) => ({ action }));
    let depth = 0;
    let whole = [];
    let seen = [];
    try {
      while (round < (options.depth || DEEPEST_SEARCH)) {
        round += 1;
        unfinished = false;
        let top = -1;
        seen = [];
        for (const item of list) {
          const value = reply(root, item.action, seat, round - 1, top - level.loss - PLY, 2, 1);
          seen.push({ action: item.action, value });
          top = Math.max(top, value);
        }
        list = seen.sort((a, b) => b.value - a.value);
        whole = list;
        depth = round;
        ctx.propose(list[0].action);
        if (!unfinished || top >= SURE) break;
      }
    } catch (error) {
      if (error !== STOP) throw error;
    }
    list = seen.length ? seen : whole;
    if (!list.length) return { action: actions[0], hard: 0, depth, nodes, list };
    return { action: choose(list, ctx, options), hard: hardness(list.map((item) => item.value)), depth, nodes, list };
  };

  const sample = (view, seat, ctx, options = {}) => {
    const { bot } = current;
    const { play, turn, result, copy, rest } = rules();
    const level = Object.assign(strength(ctx), options);
    const actions = actionsOf(view, seat, ctx);
    if (actions.length === 1) return { action: actions[0], hard: 0, sims: 0, list: [{ action: actions[0], value: 0.5 }] };
    const explore = options.explore || 0.7;
    const trust = options.trust === undefined ? 0.9 : options.trust;
    const longest = options.depth || LONGEST_GAME;
    const seats = seatContexts(ctx);
    const worth = options.worth || ((state, end, who) => {
      if (end) return end.draw || !end.winners.length ? 0.5 : end.winners.includes(who) ? 1 : 0;
      return bot.score ? clamp(bot.score(state, who, seats[who]), 0, 1) : 0.5;
    });
    const sims = Math.max(level.sims, actions.length);
    const nobody = Object.assign({}, ctx, { seat: null });
    const root = { kids: new Map() };
    let done = 0;
    let broken = 0;
    let steps = 0;
    let failure = null;

    const descend = (node, moves) => {
      const fresh = [];
      let best = null;
      let top = -Infinity;
      for (const action of moves) {
        const name = stringify(action);
        const kid = node.kids.get(name);
        if (!kid) {
          fresh.push([name, action]);
          continue;
        }
        kid.seen += 1;
        const value = kid.won / kid.runs + explore * Math.sqrt(Math.log(kid.seen) / kid.runs);
        if (value > top) {
          top = value;
          best = kid;
        }
      }
      if (!fresh.length) return best;
      const [name, action] = ctx.random.pick(fresh);
      const kid = { action, runs: 0, won: 0, seen: 1, who: -1, kids: new Map() };
      node.kids.set(name, kid);
      return kid;
    };

    const run = (path) => {
      let now = copy(bot.imagine(view, seat, ctx));
      let node = root;
      let end = null;
      let rests = 0;
      for (let step = 0; ; step++) {
        end = result(now, seats[seat]);
        if (end || step >= longest || ((step & 15) === 15 && ctx.left() <= 0)) break;
        const who = step === 0 ? seat : turn(now, seats[seat])[0];
        steps += 1;
        if (who === undefined) {
          rests += 1;
          if (!rest || rests > MOST_RESTS) break;
          now = rest(now, nobody);
          continue;
        }
        rests = 0;
        const moves = step === 0 ? actions : bot.moves(now, who, seats[who]);
        if (!moves.length) break;
        let action;
        if (node) {
          const kid = descend(node, moves);
          kid.who = who;
          path.push(kid);
          action = kid.action;
          node = kid.runs ? kid : null;
        } else action = bot.policy && ctx.random.int(100) < trust * 100 ? bot.policy(now, who, moves, seats[who]) : ctx.random.pick(moves);
        now = play(now, action, seats[who]);
      }
      for (const kid of path) {
        kid.runs += 1;
        kid.won += worth(now, end, kid.who, seats[kid.who]);
      }
    };

    const ranked = () => {
      const kids = [...root.kids.values()].filter((kid) => kid.runs).sort((a, b) => b.runs - a.runs);
      if (!kids.length) return [];
      const best = kids[0].won / kids[0].runs;
      return kids
        .filter((kid) => kid.runs * 4 >= kids[0].runs)
        .map((kid, index) => ({ action: kid.action, value: index ? Math.min(kid.won / kid.runs, best - 2 * TIE) : best, runs: kid.runs }));
    };

    const enough = () => done + broken >= sims * SHORT_GAMES || (done + broken >= sims && steps >= sims * USUAL_GAME);

    do {
      const path = [];
      try {
        run(path);
        done += 1;
      } catch (error) {
        for (const kid of path) kid.runs += 1;
        failure = error;
        broken += 1;
      }
      if (done && done % 50 === 0) ctx.propose(ranked()[0].action);
    } while (!enough() && ctx.left() > SPARE_MS);
    if (!done) throw failure;
    const list = ranked();
    return { action: choose(list, ctx, options), hard: hardness(list.map((item) => item.value)), sims: done, list };
  };

  const api = Object.freeze({ version: 1, search, sample, choose, hardness });
  const define = (name, value) => Object.defineProperty(globalThis, name, { value, writable: false, configurable: false, enumerable: false });
  define('bots', api);
  define('defineBot', (id, bot) => {
    if (typeof id !== 'string' || !bot || typeof bot !== 'object') throw new ErrorType('defineBot needs an id and an object');
    if (own.call(rivals, id)) throw new ErrorType('The rival of ' + id + ' is defined twice');
    if (typeof bot.decide !== 'function') for (const name of ['imagine', 'moves']) if (typeof bot[name] !== 'function') throw new ErrorType('The rival of ' + id + ' has no ' + name + ' function');
    rivals[id] = bot;
  });

  return (job) => {
    if (!own.call(games, job.game)) throw new ErrorType('The module does not define the game ' + job.game);
    if (!own.call(rivals, job.game)) throw new ErrorType('The module does not define the rival of ' + job.game);
    const bot = rivals[job.game];
    current = { id: job.game, bot, game: games[job.game] };
    const { view, seat, budget } = job;
    const ctx = Object.assign({}, job.ctx, {
      seat,
      random: host.random,
      bots: api,
      left: () => Math.max(0, budget - spent()),
      propose: (action) => keep('proposed', stringify(action)),
    });
    if (bot.remember) ctx.memory = bot.remember(ctx.memory, ctx.events, view, ctx);
    if (ctx.memory === undefined) ctx.memory = null;
    keep('memory', stringify(ctx.memory));
    if (job.call === 'react') {
      const action = bot.react ? bot.react(view, seat, ctx) : null;
      if (action !== null && action !== undefined) keep('decided', stringify(action));
      return {};
    }
    let legal = [];
    let fault = null;
    if (bot.options || bot.moves) {
      try {
        legal = actionsOf(view, seat, ctx);
        keep('options', stringify(legal.slice(0, KEPT_OPTIONS)));
      } catch (error) {
        if (!bot.decide) throw error;
        fault = described(error);
      }
    }
    if (job.call === 'options') return { fault };
    const decided = bot.decide ? bot.decide(view, seat, ctx) : { action: sample(view, seat, ctx).action };
    if (!decided || decided.action === undefined) throw new ErrorType('decide must return { action }');
    if (decided.memory !== undefined) keep('memory', stringify(decided.memory));
    keep('decided', stringify(decided.action));
    return { fault, forced: legal.length === 1, hard: typeof decided.hard === 'number' ? clamp(decided.hard, 0, 1) : null };
  };
})