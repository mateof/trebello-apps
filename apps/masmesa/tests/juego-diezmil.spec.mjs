import { expect, SIZES, test } from './pantallas-mesa.mjs';

const dice = (game) => game.frame.locator('.dz-dados .dd-dado');
const button = (game, id) => game.frame.locator(`[data-accion=${id}]`);

test.describe('ten thousand on the table', () => {
  for (const size of SIZES) {
    test(`eight people fit at ${size.join('x')}`, async ({ open }) => {
      const game = await open('diezmil', { size, asientos: 8 });
      game.put((state) => state.players.forEach((player, i) => (player.score = 1250 * (i + 1) - 1300 * (i > 6) + 50)));
      await game.page.waitForTimeout(500);
      await game.fits('.dz-calle, .dd-dado, .dd-mando, .dz-bote');
      await game.roomy('.dd-dado');
    });
  }

  test('sets a triple aside with one tap, puts it back and banks', async ({ open }) => {
    const game = await open('diezmil');
    game.put((state) => Object.assign(state, { current: 0 }));
    game.rig([4, 4, 4, 1, 2, 3]);
    await button(game, 'tirar').tap();
    await expect(button(game, 'plantarse')).toBeVisible({ timeout: 6000 });
    await dice(game).nth(1).tap();
    await expect(game.frame.locator('.dz-dados [aria-pressed=true]')).toHaveCount(3);
    await dice(game).nth(3).tap();
    await expect(game.frame.locator('.dz-bote > b')).toHaveText('500');
    await dice(game).nth(3).tap();
    await expect(game.frame.locator('.dz-bote > b')).toHaveText('400');
    await expect(button(game, 'plantarse')).toBeDisabled();
    await dice(game).nth(3).tap();
    await button(game, 'plantarse').tap();
    await expect.poll(() => game.view().players[0].score).toBe(500);
  });

  test('losing the turn says how much is gone', async ({ open }) => {
    const game = await open('diezmil');
    game.put((state) => Object.assign(state, { current: 0 }));
    game.rig([1, 2, 3, 3, 4, 6, 2, 2, 3, 4, 6]);
    await button(game, 'tirar').tap();
    await expect(button(game, 'plantarse')).toBeVisible({ timeout: 6000 });
    await dice(game).nth(0).tap();
    await button(game, 'tirar').tap();
    await expect(game.frame.locator('.dz-frase')).toContainText('se pierden 100', { timeout: 6000 });
    await expect.poll(() => game.view().turn).toEqual([1]);
    expect(game.view().players[0].score).toBe(0);
  });

  test('a whole game ends after the last round', async ({ open }) => {
    const game = await open('diezmil', { opciones: { goal: 5000 } });
    game.put((state) => {
      state.current = 0;
      state.players[0].score = 4950;
      state.players[1].score = 1000;
    });
    game.rig([1, 2, 3, 3, 4, 6, 2, 2, 3, 3, 4, 6]);
    await button(game, 'tirar').tap();
    await expect(button(game, 'plantarse')).toBeVisible({ timeout: 6000 });
    await dice(game).nth(0).tap();
    await button(game, 'plantarse').tap();
    await expect.poll(() => game.view().closer).toBe(0);
    game.rival({ type: 'roll' });
    await expect.poll(() => game.room.status).toBe('finished');
    await game.over();
  });

  test('the dice set aside stay chosen while other people come, talk and leave', async ({ open }) => {
    const game = await open('diezmil', { asientos: 3 });
    game.put((state) => Object.assign(state, { current: 0 }));
    game.rig([4, 4, 4, 1, 2, 3]);
    await button(game, 'tirar').tap();
    await expect(button(game, 'plantarse')).toBeVisible({ timeout: 6000 });
    await dice(game).nth(1).tap();
    await dice(game).nth(3).tap();
    for (const [name, disturb] of game.disturbances()) {
      disturb();
      await game.page.waitForTimeout(500);
      await expect.soft(game.frame.locator('.dz-dados [aria-pressed=true]'), name).toHaveCount(4, { timeout: 1000 });
      await expect.soft(game.frame.locator('.dz-bote > b'), name).toHaveText('500', { timeout: 1000 });
    }
    await button(game, 'plantarse').tap();
    await expect.poll(() => game.view().players[0].score).toBe(500);
  });
});
