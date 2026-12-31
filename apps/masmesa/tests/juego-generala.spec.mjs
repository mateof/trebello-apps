import { expect, SIZES, test } from './pantallas-mesa.mjs';

const dice = (game) => game.frame.locator('.gn-dados .dd-dado');
const roll = (game) => game.frame.locator('[data-accion=tirar], [data-accion=repetir]').first();

test.describe('generala on the table', () => {
  for (const size of SIZES) {
    test(`the longest card fits with six people at ${size.join('x')}`, async ({ open }) => {
      const game = await open('generala', { size, asientos: 6, opciones: { table: 'extended' } });
      await game.fits('.gn-casilla, .dd-dado, .gn-persona, .dd-mando');
      await game.roomy('.dd-dado');
    });
  }

  test('a turn with the finger: roll, keep two, roll the rest and score', async ({ open }) => {
    const game = await open('generala');
    game.put((state) => Object.assign(state, { current: 0 }));
    game.rig([5, 5, 2, 3, 1, 5, 6, 4]);
    await dice(game).first().tap();
    await expect.poll(() => game.view().dice).toEqual([5, 5, 2, 3, 1]);
    await expect(roll(game)).toBeEnabled({ timeout: 6000 });
    await dice(game).nth(0).tap();
    await dice(game).nth(1).tap();
    await expect(dice(game).nth(1)).toHaveAttribute('aria-pressed', 'true');
    await roll(game).tap();
    await expect.poll(() => game.view().dice).toEqual([5, 5, 5, 6, 4]);
    const fives = game.frame.locator('[data-casilla=n5]');
    await expect(fives).toHaveAttribute('aria-label', /valdría 15/, { timeout: 6000 });
    await fives.tap();
    await fives.tap();
    await expect.poll(() => game.view().players[0].boxes.n5).toBe(15);
    await expect.poll(() => game.view().turn).toEqual([1]);
  });

  test('a whole game ends with the final board', async ({ open }) => {
    test.setTimeout(150000);
    const game = await open('generala');
    game.put((state) => {
      state.current = 0;
      state.players.forEach((player, seat) => {
        for (const box of Object.keys(player.boxes)) player.boxes[box] = seat ? 5 : 10;
        player.boxes.n6 = null;
      });
    });
    await dice(game).first().tap();
    const sixes = game.frame.locator('[data-casilla=n6]');
    await expect(sixes).toHaveAttribute('aria-label', /valdría/, { timeout: 6000 });
    await sixes.tap();
    await sixes.tap();
    await expect.poll(() => game.view().turn).toEqual([1]);
    game.rival({ type: 'roll', keep: [] });
    game.rival({ type: 'score', box: 'n6' });
    await expect.poll(() => game.room.status).toBe('finished');
    await game.over();
  });
});
