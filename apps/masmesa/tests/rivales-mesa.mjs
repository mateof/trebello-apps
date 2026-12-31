import { expect } from '@playwright/test';
import { BotLab } from '../../../tests/harness/bots.mjs';

export const lab = (game, seed = 1) => new BotLab('masmesa', game, seed);

export function wholeGames(game, tables, { seed = 5, levels } = {}) {
  const bench = lab(game, seed);
  for (const [options, seats = 2] of tables) {
    for (const level of levels ?? bench.levels) {
      let turns = 0;
      const result = bench.start(options, seats).play(() => level, ({ answer }) => {
        turns += 1;
        expect(answer.hard, `${game} ${level}`).toEqual(expect.any(Number));
      });
      expect(turns).toBeGreaterThan(1);
      expect(result.reason, `${game} ${level}`).not.toBe('abandon');
    }
  }
}

export const stonesOn = (size, stones) => {
  const cells = Array(size * size).fill('.');
  for (const [mark, spots] of Object.entries(stones)) for (const [row, col] of spots) cells[row * size + col] = mark;
  return cells.join('');
};
