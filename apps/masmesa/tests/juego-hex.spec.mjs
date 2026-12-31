import { expect, SIZES, test } from './pantallas-mesa.mjs';

const drawn = (game) => expect.poll(() => game.frame.locator('.hx-tabla').evaluate((board) => [...board.querySelectorAll('.cs-casilla')].map((cell) => (cell.querySelector('.hx-r:not(.hx-sombra)') ? 'r' : cell.querySelector('.hx-b:not(.hx-sombra)') ? 'b' : '.')).join('')), { timeout: 8000 }).toBe(game.view().board);

test.describe('hex on the table', () => {
  for (const size of SIZES) {
    test(`the board and its buttons fit at ${size.join('x')}`, async ({ open }) => {
      const game = await open('hex', { size, opciones: { starts: 'seat0' } });
      await game.frame.locator('[data-casilla="60"]').tap({ force: true });
      await expect(game.frame.locator('.cs-poner')).toBeVisible();
      await game.fits('.hx-tabla, .du-boton');
      await game.roomy('.du-boton');
    });
  }

  test('the centre of every hexagon answers to its own cell', async ({ open }) => {
    const game = await open('hex', { opciones: { starts: 'seat0' } });
    const wrong = await game.frame.locator('.hx-tabla').evaluate((board) => [...board.querySelectorAll('.cs-casilla')].filter((cell) => {
      const box = cell.getBoundingClientRect();
      return document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2)?.closest('.cs-casilla') !== cell;
    }).length);
    expect(wrong).toBe(0);
  });

  test('swapping takes the first piece and its colour', async ({ open }) => {
    const game = await open('hex', { opciones: { starts: 'seat1' } });
    game.rival({ type: 'place', at: 60 });
    const swap = game.frame.locator('.hx-cambio');
    await expect(swap).toBeVisible({ timeout: 6000 });
    await swap.tap();
    await expect.poll(() => game.view().red).toBe(0);
    await expect(game.frame.locator('.du-mia .cs-ficha')).toHaveClass(/hx-r/);
    await expect(swap).toBeHidden();
    expect(game.view().turn).toEqual([1]);
  });

  test('a whole game with the finger ends with the path lit', async ({ open }) => {
    const game = await open('hex', { opciones: { starts: 'seat0', size: 7, swap: false } });
    for (let row = 0; row < 7; row += 1) {
      await game.twoTaps(row * 7 + 3);
      await expect.poll(() => game.view().history.length).toBe(2 * row + 1);
      await drawn(game);
      if (row < 6) game.rival({ type: 'place', at: row * 7 + 6 });
      await drawn(game);
    }
    await expect(game.frame.locator('.hx-gana')).toHaveCount(7);
    await game.over();
  });
});
