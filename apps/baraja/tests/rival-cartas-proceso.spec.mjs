import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { expect, test } from '@playwright/test';
import { BotLab, gameModules } from '../../../tests/harness/bots.mjs';

const TABLES = { mus: 4, escoba: 2, chinchon: 4, cinquillo: 4, sieteymedia: 4 };
const entry = join(resolve(process.env.TREBELLO_DIR || '.'), 'server', 'dist', 'rooms', 'bots', 'thinker.js');

test.describe('in the process of Trebello that thinks for the machines', () => {
  test.skip(!process.env.TREBELLO_DIR || !existsSync(entry), 'needs TREBELLO_DIR with the machines built');

  for (const [id, seats] of Object.entries(TABLES)) test(`${id} answers at every level within its CPU time, and also when the app has hardly any left`, async () => {
    const { BotThinker } = await import(pathToFileURL(entry).href);
    const { levels, rules, include, rival } = gameModules('baraja', id);
    const code = { key: id, modules: [...rules, ...include, rival] };
    const lab = new BotLab('baraja', id, 3);
    const thinker = new BotThinker();
    try {
      for (const level of levels) {
        const game = lab.start({}, seats);
        while (!game.result() && game.steps < 40) {
          const { asked, action } = game.ask('easy');
          if (game.steps % 9 === 4) for (const leftMs of [null, 100]) {
            const question = { game: id, view: asked.view, seat: asked.seat, ctx: { ...lab.ctx(null, { seats, options: game.options }), level, memory: asked.memory, events: asked.events, missed: asked.missed } };
            const thought = await thinker.think(`${id} ${level}`, code, question, leftMs);
            expect(thought.fault, `${level} ${game.steps}`).toBeNull();
            expect(thought.hard, `${level} ${game.steps}`).toBe(0);
            const state = JSON.parse(JSON.stringify(game.state));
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
