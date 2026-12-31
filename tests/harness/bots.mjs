import { createContext, runInContext } from 'node:vm';
import { botsLibrary } from '../../tools/bots.mjs';
import { loadApp, moduleSource } from '../../tools/source.mjs';
import { randomFrom } from './rules.mjs';

const NOW = 1_800_000_000_000;
const clone = (value) => (value === undefined ? undefined : JSON.parse(JSON.stringify(value)));

export function gameModules(appId, gameId) {
  const entry = loadApp(appId);
  const game = entry.definition.rooms.games.find((item) => item.id === gameId);
  if (!game?.bots) throw new Error(`${gameId} has no rival in ${appId}`);
  const read = (id) => ({ name: id, source: moduleSource(entry, entry.definition.code.find((item) => item.id === id), entry.locales[0]) });
  return { levels: game.bots.levels, rules: [...(game.include ?? []), game.module].map(read), include: (game.bots.include ?? []).map(read), rival: read(game.bots.module) };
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

  reseed(seed) {
    this.random = randomFrom(seed);
  }

  ctx(seat, extra = {}) {
    return { seat, seats: 2, players: [0, 1].map((index) => ({ seat: index, name: `J${index + 1}` })), options: this.rules.options({}, { seats: 2 }), now: NOW, startedAt: NOW, ...extra };
  }

  ask(view, { level = 'expert', options, memory = null, events = [], now = NOW, budget = 1e9 } = {}) {
    this.kept = {};
    this.answer = null;
    const ctx = this.ctx(view.me, { ...(options && { options }), now, level, memory: clone(memory), events: clone(events), missed: false });
    this.think({ call: 'decide', game: this.gameId, view: clone(view), seat: view.me, budget, ctx });
    return { ...this.answer, action: this.kept.decided, memory: this.kept.memory, options: this.kept.options };
  }

  start(options = {}) {
    const chosen = clone(this.rules.options(options, { seats: 2 }));
    return new BotGame(this, chosen, this.rules.setup({ ...this.ctx(null, { options: chosen }), random: this.random }).state);
  }
}

class BotGame {
  constructor(lab, options, state) {
    Object.assign(this, { lab, options, state: clone(state), memory: [null, null], events: [[], []], steps: 0 });
  }

  get ctx() {
    return this.lab.ctx(null, { options: this.options });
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
    const outcome = this.lab.rules.act(this.state, clone(action), { ...this.ctx, seat, random: this.lab.random });
    this.state = clone(outcome.state);
    this.steps += 1;
    for (const events of this.events) events.push(...outcome.events.map(({ to: _to, ...event }) => event));
    return this;
  }

  ask(level) {
    const seat = this.turn();
    const answer = this.lab.ask(this.view(seat), { level, options: this.options, memory: this.memory[seat], events: this.events[seat] });
    this.memory[seat] = answer.memory;
    this.events[seat] = [];
    return answer;
  }

  play(levelOf, watch = () => {}) {
    while (!this.result()) {
      const seat = this.turn();
      const level = levelOf(seat);
      const answer = this.ask(level);
      watch({ seat, level, answer, game: this });
      this.act(answer.action, seat);
    }
    return this.result();
  }
}
