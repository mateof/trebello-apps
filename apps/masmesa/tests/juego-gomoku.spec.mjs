import { expect, SIZES, test } from './pantallas-mesa.mjs';

const FREE = { opciones: { starts: 'seat0', opening: 'free' } };
const at = (row, col) => row * 15 + col;
const drawn = (game) => expect.poll(() => game.frame.locator('.gk-tabla').evaluate((board) => [...board.querySelectorAll('.cs-casilla')].map((cell) => (cell.querySelector('.gk-b:not(.gk-sombra)') ? 'b' : cell.querySelector('.gk-w:not(.gk-sombra)') ? 'w' : '.')).join('')), { timeout: 8000 }).toBe(game.view().board);

test.describe('gomoku on the table', () => {
  for (const size of SIZES) {
    test(`the 19 board and its button fit at ${size.join('x')}`, async ({ open }) => {
      const game = await open('gomoku', { size, opciones: { ...FREE.opciones, size: 19 } });
      await game.frame.locator('[data-casilla="180"]').tap({ force: true });
      await expect(game.frame.locator('.cs-poner')).toBeVisible();
      await game.fits('.gk-tabla, .du-boton');
      await game.roomy('.du-boton');
    });
  }

  test('one tap only aims; the button or a second tap places the stone', async ({ open }) => {
    const game = await open('gomoku', FREE);
    await game.frame.locator(`[data-casilla="${at(7, 7)}"]`).tap({ force: true });
    await game.page.waitForTimeout(350);
    expect(game.view().history).toEqual([]);
    await expect(game.frame.locator('.gk-sombra')).toHaveCount(1);
    await game.frame.locator('.cs-poner').tap();
    await drawn(game);
    expect(game.view().history).toEqual([at(7, 7)]);
    game.rival({ type: 'place', at: at(7, 8) });
    await drawn(game);
    await game.twoTaps(at(6, 6));
    await expect.poll(() => game.view().history.length).toBe(3);
  });

  test('holding the finger opens the magnifier and letting go only aims', async ({ open, page }) => {
    const game = await open('gomoku', FREE);
    const box = await game.frame.locator(`[data-casilla="${at(9, 4)}"]`).boundingBox();
    const cdp = await page.context().newCDPSession(page);
    const point = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] });
    await expect(game.frame.locator('.fx-lupa')).toHaveCount(1);
    await expect(game.frame.locator('.fx-lupa-rotulo')).toHaveText('E6');
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expect(game.frame.locator(`[data-casilla="${at(9, 4)}"] .gk-sombra`)).toHaveCount(1);
    expect(game.view().history).toEqual([]);
  });

  test('the double swap asks for the colour with the stones in sight', async ({ open }) => {
    const game = await open('gomoku', { opciones: { starts: 'seat1', opening: 'swap2' } });
    for (const cell of [at(7, 7), at(6, 8), at(8, 7)]) game.rival({ type: 'place', at: cell });
    const question = game.frame.locator('.gk-pregunta');
    await expect(question.locator('button')).toHaveCount(3);
    await game.roomy('.gk-pregunta button');
    const covered = await question.evaluate((node) => {
      const box = node.getBoundingClientRect();
      return [...document.querySelectorAll('.cs-casilla .gk-piedra')].filter((stone) => {
        const spot = stone.getBoundingClientRect();
        return spot.right > box.left && spot.left < box.right && spot.bottom > box.top && spot.top < box.bottom;
      }).length;
    });
    expect(covered).toBe(0);
    await question.locator('[data-toma=white]').tap();
    await expect(question).toHaveCount(0);
    expect(game.view()).toMatchObject({ black: 1, turn: [0] });
  });

  test('a whole game with the finger and the keyboard ends with the line drawn', async ({ open }) => {
    const game = await open('gomoku', FREE);
    for (let i = 0; i < 5; i += 1) {
      if (i % 2) await game.twoTaps(at(5 + i, 3 + i));
      else {
        await game.frame.locator(`[data-casilla="${at(5 + i, 3 + i)}"]`).focus();
        await game.page.keyboard.press('Enter');
      }
      await expect.poll(() => game.view().history.length).toBe(2 * i + 1);
      await drawn(game);
      if (i < 4) game.rival({ type: 'place', at: at(12, 2 * i) });
      await drawn(game);
    }
    await expect(game.frame.locator('.gk-gana')).toHaveCount(5);
    await game.over();
  });
});
