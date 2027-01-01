import { createContext, runInContext } from 'node:vm';
import { botsLibrary } from '../../tools/bots.mjs';
import { loadApp, moduleSource } from '../../tools/source.mjs';
import { randomFrom } from './rules.mjs';

const NOW = 1_800_000_000_000;
const HEARD_EVENTS = 100;
const HEARD_BYTES = 16 * 1024;
const ENDLESS = 20000;
const ASKED_TO_REACT = 2;
const PLAY_MS = 2000;
const clone = (value) => (value === undefined ? undefined : JSON.parse(JSON.stringify(value)));

export function gameModules(appId, gameId) {
  const entry = loadApp(appId);
  const game = entry.definition.rooms.games.find((item) => item.id === gameId);
  if (!game?.bots) throw new Error(`${gameId} has no rival in ${appId}`);
  const read = (id) => ({ name: id, source: moduleSource(entry, entry.definition.code.find((item) => item.id === id), entry.locales[0]) });
  return { levels: game.bots.levels, rules: [...(game.include ?? []), game.module].map(read), include: (game.bots.include ?? []).map(read), rival: read(game.bots.module) };
}

function latest(events) {
  let from = events.length;
  let bytes = 1;
  while (from > 0 && events.length - from < HEARD_EVENTS) {
    bytes += Buffer.byteLength(JSON.stringify(events[from - 1])) + 1;
    if (bytes > HEARD_BYTES) break;
    from -= 1;
  }
  return events.slice(from);
}

export class BotLab {
  constructor(appId, gameId, seed = 1) {
    const { levels, rules, include, rival } = gameModules(appId, gameId);
    this.gameId = gameId;
    this.levels = levels;
    this.games = {};
    this.kept = {};
    this.spent = () => 0;
    this.reseed(seed);
    this.context = createContext({
      defineGame: (id, game) => {
        this.games[id] = game;
      },
      illegal: (code) => Object.assign(new Error(code), { illegal: code }),
    });
    runInContext('Math.random = () => { throw new Error("Math.random is not available"); }; Date = undefined;', this.context);
    const random = Object.fromEntries(['int', 'dice', 'shuffle', 'pick'].map((name) => [name, (...args) => this.random[name](...args)]));
    this.think = runInContext(`(${botsLibrary()})`, this.context)({
      games: this.games,
      random,
      spent: () => this.spent(),
      keep: (kind, text) => {
        this.kept[kind] = JSON.parse(text);
      },
    });
    for (const { name, source } of rules) runInContext(source, this.context, { filename: `${name}.js` });
    runInContext(`((defineBot) => {${[...include, rival].map((item) => item.source).join('\n')}\n})`, this.context, { filename: `${rival.name}.js` })((id, bot) => {
      this.bot = bot;
      this.context.defineBot(id, { ...bot, decide: (...args) => (this.answer = bot.decide(...args)) });
    });
    this.rules = this.games[gameId];
  }

  reseed(seed, luck) {
    this.random = randomFrom(seed);
    this.lucky = false;
    this.luck = luck === undefined ? this.random : Object.fromEntries(Object.entries(randomFrom(luck)).map(([name, draw]) => [name, (...args) => {
      this.lucky = true;
      return draw(...args);
    }]));
  }

  ctx(seat, { seats = 2, ...extra } = {}) {
    return { seat, seats, players: Array.from({ length: seats }, (_, index) => ({ seat: index, name: `J${index + 1}` })), options: this.rules.options({}, { seats }), now: NOW, startedAt: NOW, ...extra };
  }

  ask(view, { call = 'decide', level = 'expert', options, seats = 2, memory = null, events = [], missed = false, now = NOW, budget = 1e9 } = {}) {
    this.kept = {};
    this.answer = null;
    const ctx = this.ctx(view.me, { seats, ...(options && { options }), now, level, memory: clone(memory), events: clone(events), missed });
    this.think({ call, game: this.gameId, view: clone(view), seat: view.me, budget, ctx });
    return { ...this.answer, action: this.kept.decided, memory: this.kept.memory, options: this.kept.options };
  }

  start(options = {}, seats = 2) {
    const chosen = clone(this.rules.options(options, { seats }));
    return new BotGame(this, chosen, seats, this.rules.setup({ ...this.ctx(null, { options: chosen, seats }), random: this.luck }));
  }
}

class BotGame {
  constructor(lab, options, seats, outcome) {
    const each = (make) => Array.from({ length: seats }, make);
    Object.assign(this, { lab, options, seats, now: NOW, memory: each(() => null), events: each(() => []), missed: each(() => false), steps: 0 });
    this.follow(outcome);
  }

  get ctx() {
    return this.lab.ctx(null, { options: this.options, seats: this.seats, now: this.now });
  }

  follow({ state, events = [] }) {
    this.state = clone(state);
    for (let seat = 0; seat < this.seats; seat += 1) {
      const heard = [...this.events[seat], ...events.filter(({ to }) => to === undefined || to.includes(seat)).map(({ to: _to, ...event }) => clone(event))];
      this.events[seat] = latest(heard);
      this.missed[seat] ||= this.events[seat].length < heard.length;
    }
  }

  turn() {
    return this.lab.rules.turn(this.state, this.ctx)[0];
  }

  result() {
    return this.lab.rules.result(this.state, this.ctx);
  }

  view(seat = this.turn()) {
    return clone(this.lab.rules.view(this.state, seat, { ...this.ctx, seat }));
  }

  act(action, seat = this.turn()) {
    this.follow(this.lab.rules.act(this.state, clone(action), { ...this.ctx, seat, random: this.lab.luck }));
    this.steps += 1;
    if (this.lab.rules.outOfTurn) this.now += PLAY_MS;
    return this;
  }

  outOfTurn() {
    return this.result() || !this.lab.rules.outOfTurn ? [] : clone(this.lab.rules.outOfTurn(this.state, this.ctx)).filter((seat) => !this.lab.rules.turn(this.state, this.ctx).includes(seat));
  }

  react(level, seat) {
    return this.lab.ask(this.view(seat), { call: 'react', level, seats: this.seats, options: this.options, memory: this.memory[seat], events: this.events[seat], now: this.now }).action ?? null;
  }

  letReact(levelOf, watch) {
    const seats = this.outOfTurn();
    if (!seats.length) return;
    for (const seat of this.lab.random.shuffle(seats).slice(0, ASKED_TO_REACT)) {
      const level = levelOf(seat);
      const action = this.react(level, seat);
      if (!action) continue;
      watch({ seat, level, answer: { action, hard: 0 }, game: this });
      this.act(action, seat);
      this.letReact(levelOf, watch);
      return;
    }
  }

  rest() {
    this.now += Math.max(0, this.lab.rules.timer?.(this.state, this.ctx) ?? 0);
    this.follow(this.lab.rules.timeout(this.state, null, { ...this.ctx, random: this.lab.luck }));
    this.steps += 1;
  }

  ask(level, seat = this.turn()) {
    const asked = { view: this.view(seat), seat, seats: this.seats, options: this.options, memory: this.memory[seat], events: this.events[seat], missed: this.missed[seat] };
    const answer = this.lab.ask(asked.view, { ...asked, level, now: this.now });
    this.memory[seat] = answer.memory;
    this.events[seat] = [];
    this.missed[seat] = false;
    return { ...answer, asked };
  }

  play(levelOf, watch = () => {}) {
    while (!this.result()) {
      if (this.steps > ENDLESS) throw new Error(`${this.lab.gameId} never ends`);
      const seat = this.turn();
      if (seat === undefined) {
        this.rest();
        continue;
      }
      const level = levelOf(seat);
      const answer = this.ask(level, seat);
      watch({ seat, level, answer, game: this });
      this.act(answer.action, seat);
      this.letReact(levelOf, watch);
    }
    return this.result();
  }
}
