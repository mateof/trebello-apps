import { expect, test as base } from '@playwright/test';
import { Banco } from '../../../tools/juegos-banco.mjs';

export const SIZES = [[360, 640], [640, 360], [390, 844], [1280, 800]];
const SMALL = 43.5;

export const test = base.extend({
  open: async ({ page }, use) => {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error' && !/Failed to load resource/.test(message.text())) errors.push(message.text());
    });
    const banco = new Banco({ app: 'masmesa' });
    const port = await banco.escuchar();
    await use(async (juego, { size = [360, 640], opciones = {}, ...rest } = {}) => {
      await page.setViewportSize({ width: size[0], height: size[1] });
      await page.goto(`http://127.0.0.1:${port}/?${new URLSearchParams({ app: 'masmesa', juego, fase: 'partida', solo: 1, tam: size.join('x'), ritmo: 5e8, semilla: 3, opciones: JSON.stringify(opciones), ...rest })}`);
      const frame = page.frameLocator('iframe').first();
      await frame.locator('.mz-vista').waitFor();
      const widen = frame.locator('.mz-barra button').last();
      if (await widen.count()) await widen.click();
      await frame.locator('.mz-escena').waitFor();
      await page.waitForTimeout(1300);
      const [room] = [...banco.salas.salas.values()];
      return {
        page,
        frame,
        room,
        view: (seat = 0) => room.mesa.view(seat),
        state: () => room.mesa.state,
        rival: (action, seat = 1) => banco.salas.actuar(room, room.seats?.[seat]?.id ?? `p${seat + 1}`, action),
        put(change, events = []) {
          change(room.mesa.state);
          room.mesa.events = events;
          banco.salas.trasJugada(room);
        },
        disturbances() {
          const { salas } = banco;
          salas.persona('mirona', { name: 'Mirona' });
          return Object.entries({
            'someone comes in to watch': () => salas.unirse('mirona', { id: room.id }, { spectate: true }),
            'someone reacts': () => salas.mensaje(room, 'p2', 'reaction', 'clap'),
            'someone talks': () => salas.mensaje(room, 'p2', 'text', 'hola'),
            'another player leaves': () => salas.salir(room, 'p3'),
          });
        },
        rig(values) {
          const original = room.mesa.context.bind(room.mesa);
          const queue = [...values];
          room.mesa.context = (...args) => {
            const ctx = original(...args);
            if (ctx.random) ctx.random.dice = () => (queue.length > 1 ? queue.shift() : queue[0]);
            return ctx;
          };
        },
        async fits(selector) {
          const over = await frame.locator('.mz-escena').evaluate((stage, inside) => {
            const outer = stage.getBoundingClientRect();
            const page = document.scrollingElement;
            const boxes = [...stage.querySelectorAll(inside)].filter((node) => node.offsetParent).map((node) => node.getBoundingClientRect());
            return [page.scrollWidth - page.clientWidth, page.scrollHeight - page.clientHeight, ...boxes.flatMap((box) => [outer.left - box.left, box.right - outer.right, outer.top - box.top, box.bottom - outer.bottom])];
          }, selector);
          expect(over.length).toBeGreaterThan(2);
          expect(Math.max(...over)).toBeLessThanOrEqual(1);
        },
        async roomy(selector) {
          const boxes = await frame.locator(selector).evaluateAll((nodes) => nodes.filter((node) => node.offsetParent).map((node) => [node.offsetWidth, node.offsetHeight]));
          expect(boxes.length).toBeGreaterThan(0);
          expect(Math.min(...boxes.flat())).toBeGreaterThanOrEqual(SMALL);
        },
        async twoTaps(at) {
          const cell = frame.locator(`[data-casilla="${at}"]`);
          await cell.tap({ force: true });
          await page.waitForTimeout(290);
          await cell.tap({ force: true });
        },
        over: () => expect(frame.locator('.mz-final')).toBeVisible({ timeout: 15000 }),
      };
    });
    await banco.cerrar();
    expect(errors).toEqual([]);
  },
});

export { expect };
