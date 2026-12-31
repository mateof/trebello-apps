import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { expect, test } from '@playwright/test';
import { BotLab, gameModules } from '../../../tests/harness/bots.mjs';
import { randomFrom, reshuffled } from './ronda.mjs';

const TEN_MINUTES = 600000;
const thinkerFile = join(resolve(process.env.TREBELLO_DIR || '.'), 'server', 'dist', 'rooms', 'bots', 'thinker.js');
const copy = (value) => JSON.parse(JSON.stringify(value));

export function fairPlay(id, tables, { mostSteps = 6000, fewestDecisions = 300 } = {}) {
  const lab = new BotLab('francesa', id);

  function stroll([seats, options], seed, visit) {
    lab.reseed(seed, seed);
    const game = lab.start(options, seats);
    while (!game.result()) {
      expect(game.steps, `${id} never ends`).toBeLessThan(mostSteps);
      const seat = game.turn();
      const { answer, view } = visit(game, seat, lab.levels[(seat + seed) % lab.levels.length]);
      expect(answer.hard, JSON.stringify(view.legal)).toBe(0);
      expect(Buffer.byteLength(JSON.stringify(answer.memory ?? null))).toBeLessThan(8 * 1024);
      game.act(answer.action, seat);
    }
    return game;
  }

  const answered = (game, seat, level) => {
    const answer = game.ask(level, seat);
    return { answer, view: answer.asked.view };
  };

  test(`${id}: plays whole games by the rules with every kind of table and never says it was hard`, () => {
    test.setTimeout(TEN_MINUTES);
    let decisions = 0;
    tables.forEach((table, seed) => (decisions += stroll(table, seed + 1, answered).steps));
    expect(decisions).toBeGreaterThan(fewestDecisions);
  });

  test(`${id}: what it cannot see never changes what it does`, () => {
    test.setTimeout(TEN_MINUTES);
    const random = randomFrom(9);
    let changed = 0;
    stroll(tables[0], 5, (game, seat, level) => {
      const asked = { seats: game.seats, options: game.options, level, memory: game.memory[seat], events: game.events[seat] };
      const view = game.view(seat);
      const { state } = game;
      lab.reseed(77, 5 + game.steps);
      const answer = lab.ask(view, asked);
      if (game.steps % 5 === 0 && state.phase === 'play') {
        game.state = reshuffled(copy(state), seat, random);
        if (JSON.stringify(game.state) !== JSON.stringify(state)) changed += 1;
        const other = game.view(seat);
        expect(other).toEqual(view);
        lab.reseed(77, 5 + game.steps);
        expect(lab.ask(other, asked)).toEqual(answer);
        game.state = state;
      }
      game.memory[seat] = answer.memory;
      game.events[seat] = [];
      return { answer, view };
    });
    expect(changed).toBeGreaterThan(5);
  });

  test(`${id}: still plays by the rules after losing its memory, or with no time left`, () => {
    test.setTimeout(TEN_MINUTES);
    stroll(tables[1], 3, (game, seat, level) => {
      const view = game.view(seat);
      return { answer: lab.ask(view, { seats: game.seats, options: game.options, level, missed: true }), view };
    });
    lab.spent = () => 1e9;
    try {
      stroll(tables[1], 4, answered);
    } finally {
      lab.spent = () => 0;
    }
  });

  test.describe('in the process of Trebello that thinks for the machines', () => {
    test.skip(!process.env.TREBELLO_DIR || !existsSync(thinkerFile), 'needs TREBELLO_DIR with the machines built');

    test(`${id} answers at every level within its CPU time, and also when the app has hardly any left`, async () => {
      test.setTimeout(TEN_MINUTES);
      const { BotThinker } = await import(pathToFileURL(thinkerFile).href);
      const { levels, rules, include, rival } = gameModules('francesa', id);
      const code = { key: id, modules: [...rules, ...include, rival] };
      const [seats, options] = tables.at(-1);
      const thinker = new BotThinker();
      try {
        for (const level of levels) {
          const game = lab.start(options, seats);
          while (!game.result() && game.steps < 40) {
            const { asked, action } = game.ask('easy');
            if (game.steps % 9 === 4) for (const leftMs of [null, 100]) {
              const question = { game: id, view: asked.view, seat: asked.seat, ctx: { ...lab.ctx(null, { seats, options: game.options }), level, memory: asked.memory, events: asked.events, missed: asked.missed } };
              const thought = await thinker.think(`${id} ${level}`, code, question, leftMs);
              expect(thought.fault, `${level} ${game.steps}`).toBeNull();
              expect(thought.hard, `${level} ${game.steps}`).toBe(0);
              const state = copy(game.state);
              expect(() => lab.rules.act(state, thought.actions[0], { ...game.ctx, seat: asked.seat, random: lab.random }), `${level} ${JSON.stringify(thought.actions[0])}`).not.toThrow();
            }
            game.act(action, asked.seat);
          }
        }
      } finally {
        thinker.stop();
      }
    });
  });

  return lab;
}

export function arranged(lab, seats, options, patch) {
  lab.reseed(21, 21);
  const game = lab.start(options, seats);
  Object.assign(game.state, patch(game.state));
  game.events = game.events.map(() => []);
  return game;
}
