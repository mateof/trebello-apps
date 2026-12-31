import { randomFrom } from './reglas-mesa.mjs';
import { expect, SIZES, test } from './pantallas-mesa.mjs';

const START = { opciones: { starts: 'seat0' } };
const counts = (game) => game.frame.locator('.mc').evaluate((board) => {
  const pits = Object.fromEntries([...board.querySelectorAll('[data-hueco]')].map((pit) => [pit.dataset.hueco, pit]));
  const stores = board.querySelectorAll('.mc-pozo');
  return Array.from({ length: 14 }, (_nada, at) => (at === 6 ? stores[0] : at === 13 ? stores[1] : pits[at])).map((node) => [Number(node.querySelector('.mc-cuenta').textContent), node.querySelectorAll('.mc-semilla').length]);
});
const drawn = (game) => expect.poll(() => counts(game), { timeout: 9000 }).toEqual(game.view().board.map((n) => [n, n]));

test.describe('mancala on the table', () => {
  for (const size of SIZES) {
    test(`the board fits at ${size.join('x')} with pits for a finger`, async ({ open }) => {
      const game = await open('mancala', { ...START, size });
      await game.fits('.mc, .mc-hueco, .mc-pozo');
      await game.roomy('.mc-hueco');
      await drawn(game);
    });
  }

  test('sowing with the finger moves every seed and shows the extra turn', async ({ open }) => {
    const game = await open('mancala', START);
    await game.frame.locator('[data-hueco="2"]').tap();
    await drawn(game);
    expect(game.view().board).toEqual([4, 4, 0, 5, 5, 5, 1, 4, 4, 4, 4, 4, 4, 0]);
    await expect(game.frame.locator('[data-hueco="5"]')).toBeEnabled();
    await expect(game.frame.locator('[data-hueco="2"]')).toBeDisabled();
  });

  test('the keyboard walks the pits and marks where the last seed falls', async ({ open }) => {
    const game = await open('mancala', START);
    await game.frame.locator('[data-hueco="0"]').focus();
    await expect(game.frame.locator('[data-hueco="4"]')).toHaveClass(/mc-destino/);
    await game.page.keyboard.press('Enter');
    await expect.poll(() => game.view().history.length).toBe(1);
  });

  test('a whole game keeps the seeds of the screen equal to the rules', async ({ open }) => {
    test.setTimeout(240000);
    const game = await open('mancala', { opciones: { starts: 'seat0', seeds: 3 } });
    const { pick } = randomFrom(4);
    while (game.room.status === 'playing') {
      const [seat] = game.room.mesa.turn();
      const before = game.view().history.length;
      const pit = pick(game.view(seat).legal.pits);
      if (seat === 0) await game.frame.locator(`[data-hueco="${pit}"]`).tap({ timeout: 9000 });
      else game.rival({ type: 'sow', pit });
      await expect.poll(() => game.view().history.length > before || game.room.status !== 'playing', { timeout: 6000 }).toBe(true);
      await drawn(game);
    }
    await game.over();
  });
});
