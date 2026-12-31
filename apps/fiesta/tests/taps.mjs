import { expect, test as base } from '@playwright/test';
import { Banco } from '../../../tools/juegos-banco.mjs';

export const SIZES = [[360, 640], [390, 844], [640, 360], [844, 390], [1280, 800]];

export const test = base.extend({
  open: async ({ page }, use) => {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error' && !/Failed to load resource/.test(message.text())) errors.push(message.text());
    });
    const banco = new Banco({ app: 'fiesta' });
    const port = await banco.escuchar();
    await use(async (juego, { size = [360, 640], options = {}, enter, prepare, ...params } = {}) => {
      prepare?.(banco);
      await page.setViewportSize({ width: size[0], height: size[1] });
      await page.goto(`http://127.0.0.1:${port}/?${new URLSearchParams({ app: 'fiesta', juego, fase: enter ? 'salon' : 'partida', ...(enter && { vacio: 1 }), solo: 1, tam: size.join('x'), ritmo: 1e6, semilla: 3, opciones: JSON.stringify(options), ...params })}`);
      const frame = page.frameLocator('iframe').first();
      await frame.locator('.mz-vista').waitFor();
      await enter?.(frame);
      await frame.locator('.mz-escena').waitFor();
      const [room] = [...banco.salas.salas.values()];
      const enlarge = frame.locator('.mz-barra button').last();
      if (await enlarge.isVisible()) await enlarge.click();
      return {
        banco,
        page,
        frame,
        room,
        button: (name) => frame.getByRole('button', { name }).last(),
        put(change, events = []) {
          change(room.mesa.state);
          room.mesa.events = events;
          banco.salas.trasJugada(room);
        },
        async fits(selector) {
          await expect.poll(() => frame.locator('.mz-escena').evaluate((scene, inner) => {
            const outer = scene.getBoundingClientRect();
            const root = document.scrollingElement;
            const over = [...scene.querySelectorAll(inner)].filter((node) => node.offsetParent).flatMap((node) => {
              const box = node.getBoundingClientRect();
              return [outer.left - box.left, box.right - outer.right, outer.top - box.top, box.bottom - outer.bottom];
            });
            return Math.max(...over, root.scrollWidth - root.clientWidth, root.scrollHeight - root.clientHeight);
          }, selector)).toBeLessThanOrEqual(1);
        },
      };
    });
    await banco.cerrar();
    expect(errors).toEqual([]);
  },
});

export { expect };
