import { expect, test as base } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import { loadRules, randomFrom, Table } from '../../../tests/harness/rules.mjs';
import { Banco } from '../../../tools/juegos-banco.mjs';
import { loadApp } from '../../../tools/source.mjs';

const ENTRY = loadApp('masmesa');
const pathOf = (id) => fileURLToPath(new URL(`../code/${id}.js`, import.meta.url));

export function rulesOf(id) {
  const { include = [], module } = ENTRY.definition.rooms.games.find((game) => game.id === id);
  return loadRules([...include, module].map(pathOf))[id];
}

export const tableOf = (rules, { seats = 2, options, seed = 1 } = {}) => new Table(rules, { seats, options, seed });

export function rejection(work) {
  try {
    work();
  } catch (error) {
    if (!error.illegal) throw error;
    return error.illegal;
  }
  return null;
}

export const eventOf = (game, type) => game.events.find((event) => event.type === type);

const TOQUE = { timeout: 1500, force: true };

export const test = base.extend({
  abrir: async ({ page }, use) => {
    const fallos = [];
    page.on('pageerror', (error) => fallos.push(error.message));
    page.on('console', (mensaje) => {
      if (mensaje.type() === 'error' && !/Failed to load resource/.test(mensaje.text())) fallos.push(mensaje.text());
    });
    const banco = new Banco({ app: 'masmesa' });
    const puerto = await banco.escuchar();
    await use(async (juego, { tam = [360, 640], opciones = {}, ...datos } = {}) => {
      await page.setViewportSize({ width: tam[0], height: tam[1] });
      await page.goto(`http://127.0.0.1:${puerto}/?${new URLSearchParams({ app: 'masmesa', juego, fase: 'partida', solo: 1, tam: tam.join('x'), ritmo: 1e9, semilla: 3, opciones: JSON.stringify(opciones), ...datos })}`);
      const marco = page.frameLocator('iframe').first();
      await marco.locator('.mz-vista').waitFor();
      const ampliar = marco.locator('.mz-barra button').last();
      if (await ampliar.count()) await ampliar.click();
      await marco.locator(datos.fase === 'espera' ? '.mz-espera' : '.mz-escena').waitFor();
      await page.waitForTimeout(1300);
      const [sala] = [...banco.salas.salas.values()];
      return {
        page,
        marco,
        sala,
        vista: (asiento = 0) => sala.mesa.view(asiento),
        abandonar: (asiento) => banco.salas.salir(sala, sala.seats[asiento].persona),
        actuar: (asiento, accion) => banco.salas.actuar(sala, sala.seats[asiento].persona, accion),
        boton: (nombre) => marco.getByRole('button', { name: nombre }).last(),
        async poner(cambio, eventos = []) {
          cambio(sala.mesa.state);
          sala.mesa.events = eventos;
          banco.salas.trasJugada(sala);
          await page.waitForTimeout(700);
        },
        async cabe(selector) {
          const sobra = await marco.locator('.mz-escena').evaluate((escena, buscado) => {
            const caja = escena.getBoundingClientRect();
            const raiz = document.scrollingElement;
            const partes = [...escena.querySelectorAll(buscado)].filter((nodo) => nodo.offsetParent !== null || nodo instanceof SVGElement).map((nodo) => nodo.getBoundingClientRect());
            return Math.max(raiz.scrollWidth - raiz.clientWidth, raiz.scrollHeight - raiz.clientHeight, ...partes.flatMap(({ left, right, top, bottom }) => [caja.left - left, right - caja.right, caja.top - top, bottom - caja.bottom]));
          }, selector);
          expect(sobra).toBeLessThanOrEqual(1);
        },
      };
    });
    await banco.cerrar();
    expect(fallos).toEqual([]);
  },
});

export const MEDIDAS = [[360, 640], [390, 844], [640, 360], [844, 390], [1280, 800]];

export async function tocar(nodo) {
  if (!(await nodo.count())) return false;
  return nodo.first().tap(TOQUE).then(() => true, () => false);
}

export async function arrastrar(page, desde, hasta) {
  const [a, b] = [await desde.boundingBox(), await hasta.boundingBox()];
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await page.mouse.down();
  await page.mouse.move(a.x + a.width / 2 + 12, a.y + a.height / 2 - 12, { steps: 3 });
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 8 });
  await page.mouse.up();
}

export { expect, randomFrom };
