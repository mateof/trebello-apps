import { randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';

const clone = (value) => (value === undefined ? undefined : JSON.parse(JSON.stringify(value)));

function generator(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randomFrom(seed) {
  const next = generator(seed);
  const int = (n) => Math.floor(next() * n);
  return {
    int,
    dice: (sides = 6) => int(sides) + 1,
    pick: (list) => list[int(list.length)],
    shuffle(list) {
      const out = [...list];
      for (let i = out.length - 1; i > 0; i -= 1) {
        const j = int(i + 1);
        [out[i], out[j]] = [out[j], out[i]];
      }
      return out;
    },
  };
}

export function loadRules(paths) {
  const games = {};
  const sandbox = createContext({
    defineGame: (id, spec) => {
      games[id] = spec;
    },
    illegal: (code) => Object.assign(new Error(code), { illegal: code }),
  });
  runInContext('Math.random = () => { throw new Error("Math.random is not available"); }; Date = undefined;', sandbox);
  runInContext(paths.map((path) => readFileSync(path, 'utf8')).join('\n;\n'), sandbox, { filename: paths.at(-1) });
  return games;
}

export class Table {
  constructor(rules, { seats, options = {}, seed = randomBytes(4).readUInt32LE(), now = 1_800_000_000_000 } = {}) {
    this.rules = rules;
    this.seats = seats;
    this.seed = seed;
    this.calls = 0;
    this.now = now;
    this.startedAt = now;
    this.players = Array.from({ length: seats }, (_, seat) => ({ seat, name: `J${seat + 1}` }));
    this.options = clone(rules.options ? rules.options(clone(options), { seats }) : options);
    this.events = [];
    this.apply(rules.setup(this.context(null, true)));
  }

  context(seat, random = false) {
    const base = { seat, seats: this.seats, players: clone(this.players), options: clone(this.options), now: this.now, startedAt: this.startedAt };
    return random ? { ...base, random: randomFrom(this.seed + this.calls++ * 7919) } : base;
  }

  apply(outcome) {
    this.state = clone(outcome.state);
    this.events = clone(outcome.events ?? []);
    if (JSON.stringify(this.state).length > 256 * 1024) throw new Error('state_too_large');
    for (let seat = -1; seat < this.seats; seat += 1) if (JSON.stringify(this.view(seat < 0 ? null : seat)).length > 64 * 1024) throw new Error('view_too_large');
    return this;
  }

  act(seat, action) {
    if (!this.turn().includes(seat) && !this.outOfTurn().includes(seat)) throw Object.assign(new Error('not_your_turn'), { illegal: 'not_your_turn' });
    return this.apply(this.rules.act(clone(this.state), clone(action), this.context(seat, true)));
  }

  timeout(seat = this.turn()[0]) {
    return this.apply(this.rules.timeout(clone(this.state), seat, this.context(seat, true)));
  }

  leave(seat) {
    const outcome = this.rules.leave?.(clone(this.state), seat, this.context(seat, true));
    return outcome ? this.apply(outcome) : null;
  }

  view(seat) {
    return clone(this.rules.view(clone(this.state), seat, this.context(seat)));
  }

  turn() {
    return clone(this.rules.turn(clone(this.state), this.context(null)));
  }

  outOfTurn() {
    return this.result() || !this.rules.outOfTurn ? [] : clone(this.rules.outOfTurn(clone(this.state), this.context(null)));
  }

  result() {
    return clone(this.rules.result(clone(this.state), this.context(null)));
  }

  playOut(choose, limit = 5000) {
    for (let step = 0; step < limit; step += 1) {
      if (this.result()) return this;
      const [seat] = this.turn();
      if (seat === undefined) throw new Error('nobody_can_move');
      choose(this, seat, step);
    }
    throw new Error('endless_game');
  }
}
