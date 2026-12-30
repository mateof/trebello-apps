import { expect, test as base } from '@playwright/test';
import { Banco } from '../../../tools/juegos-banco.mjs';

const TOQUE = { timeout: 1500, force: true };

export const test = base.extend({
  abrir: async ({ page }, use) => {
    const fallos = [];
    page.on('pageerror', (error) => fallos.push(error.message));
    page.on('console', (mensaje) => {
      if (mensaje.type() === 'error' && !/Failed to load resource/.test(mensaje.text())) fallos.push(mensaje.text());
    });
    const banco = new Banco({ app: 'tablero' });
    const puerto = await banco.escuchar();
    await use(async (juego, { tam = [360, 640], opciones = {}, ...datos } = {}) => {
      await page.setViewportSize({ width: tam[0], height: tam[1] });
      await page.goto(`http://127.0.0.1:${puerto}/?${new URLSearchParams({ app: 'tablero', juego, fase: 'partida', solo: 1, tam: tam.join('x'), ritmo: 1e6, semilla: 3, opciones: JSON.stringify(opciones), ...datos })}`);
      const marco = page.frameLocator('iframe').first();
      await marco.locator('.mz-vista').waitFor();
      const ampliar = marco.locator('.mz-barra button').last();
      if (await ampliar.count()) await ampliar.click();
      await marco.locator('.mz-escena').waitFor();
      const [sala] = [...banco.salas.salas.values()];
      return {
        page,
        marco,
        sala,
        boton: (nombre) => marco.getByRole('button', { name: nombre }).last(),
        poner(cambio, eventos = []) {
          cambio(sala.mesa.state);
          sala.mesa.events = eventos;
          banco.salas.trasJugada(sala);
        },
        trucar(valores) {
          const original = sala.mesa.context.bind(sala.mesa);
          const cola = [...valores];
          sala.mesa.context = (...datosMesa) => {
            const contexto = original(...datosMesa);
            if (contexto.random) contexto.random.dice = () => (cola.length > 1 ? cola.shift() : cola[0]);
            return contexto;
          };
        },
        async jugar(turno) {
          const fin = marco.getByRole('button', { name: 'Revancha' });
          await expect(async () => {
            if (!(await fin.count())) await turno();
            expect(await fin.count()).toBe(1);
          }).toPass({ timeout: 90000, intervals: [60] });
        },
        async cabe() {
          const sobra = await marco.locator('.mz-escena').evaluate((escena) => {
            const marcoEscena = escena.getBoundingClientRect();
            const tablero = escena.querySelector('.pc-tablero,.oc-tablero,.dm-mano,.bg-tablero,.fl-ventana').getBoundingClientRect();
            const raiz = document.scrollingElement;
            return [marcoEscena.left - tablero.left, tablero.right - marcoEscena.right, marcoEscena.top - tablero.top, tablero.bottom - marcoEscena.bottom, raiz.scrollWidth - raiz.clientWidth, raiz.scrollHeight - raiz.clientHeight];
          });
          expect(Math.max(...sobra)).toBeLessThanOrEqual(1);
        },
      };
    });
    await banco.cerrar();
    expect(fallos).toEqual([]);
  },
});

export const MEDIDAS = [[360, 640], [390, 844], [640, 360], [844, 390], [1280, 800]];
export const tocar = async (nodo) => {
  if (!(await nodo.count())) return false;
  return nodo.first().tap(TOQUE).then(() => true, () => false);
};
export { expect };
