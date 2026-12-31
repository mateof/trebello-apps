import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { expect, test } from '@playwright/test';
import { BotLab, gameModules } from '../../../tests/harness/bots.mjs';

const GAMES = ['cuatro', 'reversi', 'molino', 'damas', 'ajedrez'];
const LUCKY = [['flota', 2, {}], ['domino', 2, {}], ['domino', 4, {}], ['backgammon', 2, { points: 5, cube: true }], ['parchis', 4, { dice: 2 }], ['oca', 6, {}]];
const entry = join(resolve(process.env.TREBELLO_DIR || '.'), 'server', 'dist', 'rooms', 'bots', 'thinker.js');

test.describe('in the process of Trebello that thinks for the machines', () => {
  test.skip(!process.env.TREBELLO_DIR || !existsSync(entry), 'needs TREBELLO_DIR with the machines built');

  for (const id of GAMES) test(`${id} answers at every level within its CPU time, and also when the app has hardly any left`, async () => {
    const { BotThinker } = await import(pathToFileURL(entry).href);
    const { levels, rules, include, rival } = gameModules('tablero', id);
    const code = { key: id, modules: [...rules, ...include, rival] };
    const lab = new BotLab('tablero', id, 3);
    const thinker = new BotThinker();
    try {
      for (const level of levels) {
        const game = lab.start();
        while (!game.result() && game.steps < 24) {
          const seat = game.turn();
          const view = game.view(seat);
          const options = lab.bot.options(view);
          if (game.steps % 6 === 4) for (const leftMs of [null, 100]) {
            const question = { game: id, view, seat, ctx: { ...lab.ctx(null, { options: game.options }), level, memory: game.memory[seat], events: [], missed: false } };
            const thought = await thinker.think(`${id} ${level}`, code, question, leftMs);
            expect(thought.fault, `${level} ${game.steps}`).toBeNull();
            expect(options, `${level} ${game.steps}`).toContainEqual(thought.actions[0]);
          }
          game.act(lab.random.pick(options), seat);
        }
      }
    } finally {
      thinker.stop();
    }
  });

  for (const [id, seats, options] of LUCKY) test(`${id} for ${seats} answers with moves that the rules accept, with what each seat has heard, and also when the app has hardly any left`, async () => {
    const { BotThinker } = await import(pathToFileURL(entry).href);
    const { levels, rules, include, rival } = gameModules('tablero', id);
    const code = { key: id, modules: [...rules, ...include, rival] };
    const lab = new BotLab('tablero', id, 3);
    const thinker = new BotThinker();
    try {
      const game = lab.start(options, seats);
      while (!game.result() && game.steps < 60) {
        const seat = game.turn();
        if (game.steps % 7 === 0) for (const level of levels) for (const leftMs of [null, 100]) {
          const question = { game: id, view: game.view(seat), seat, ctx: { ...game.ctx, level, memory: game.memory[seat], events: game.events[seat], missed: false } };
          const thought = await thinker.think(`${id} ${level}`, code, question, leftMs);
          expect(thought.fault, `${level} ${game.steps}`).toBeNull();
          expect(() => lab.rules.act(structuredClone(game.state), thought.actions[0], { ...game.ctx, seat, random: lab.random }), `${level} ${game.steps}`).not.toThrow();
        }
        game.act(game.ask(levels[0], seat).action, seat);
      }
    } finally {
      thinker.stop();
    }
  });
});
