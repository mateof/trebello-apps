import { expect, test as base } from '@playwright/test';
import { Banco } from '../../../tools/juegos-banco.mjs';

export const test = base.extend({
  abrir: async ({ page }, use) => {
    const fallos = [];
    page.on('pageerror', (error) => fallos.push(error.message));
    page.on('console', (mensaje) => {
      if (mensaje.type() === 'error' && !/Failed to load resource/.test(mensaje.text())) fallos.push(mensaje.text());
    });
    const banco = new Banco({ app: 'fiesta' });
    const puerto = await banco.escuchar();
    await use(async (juego, { tam = [360, 640], opciones = {}, ...datos } = {}) => {
      await page.setViewportSize({ width: tam[0], height: tam[1] });
      await page.goto(`http://127.0.0.1:${puerto}/?${new URLSearchParams({ app: 'fiesta', juego, fase: 'partida', solo: 1, tam: tam.join('x'), ritmo: 1e6, semilla: 3, opciones: JSON.stringify(opciones), ...datos })}`);
      const marco = page.frameLocator('iframe').first();
      const ampliar = async () => {
        await marco.locator('.mz-vista, .mz-salon').first().waitFor();
        if (datos.fase === 'salon') return;
        const boton = marco.locator('.mz-barra button').last();
        if (!(await page.locator('.marco.plena').count()) && (await boton.count())) await boton.click();
        await marco.locator('.mz-escena').waitFor();
      };
      await ampliar();
      const [sala] = [...banco.salas.salas.values()];
      const ve = (asiento) => sala.mesa.view(asiento);
      const juega = (asiento, accion) => banco.salas.actuar(sala, sala.seats[asiento].persona, accion);
      return {
        page,
        marco,
        sala,
        banco,
        ve,
        juega,
        ampliar,
        todos: (accion) => {
          const fase = ve(0).phase;
          for (let i = 0; i < sala.seats.length; i += 1) if (sala.status === 'playing' && ve(0).phase === fase && ve(i).legal) juega(i, accion);
        },
        boton: (nombre) => marco.getByRole('button', { name: nombre }).last(),
        async cabe(...selectores) {
          const sobra = await marco.locator('.mz-escena').evaluate(async (escena, lista) => {
            await Promise.allSettled(escena.getAnimations({ subtree: true }).filter((animacion) => Number.isFinite(animacion.effect.getComputedTiming().endTime)).map((animacion) => animacion.finished));
            const fuera = escena.getBoundingClientRect();
            const raiz = document.scrollingElement;
            const partes = [...escena.querySelectorAll(lista.join(','))].filter((nodo) => nodo.checkVisibility()).flatMap((nodo) => {
              const caja = nodo.getBoundingClientRect();
              return [fuera.left - caja.left, caja.right - fuera.right, fuera.top - caja.top, caja.bottom - fuera.bottom];
            });
            return [...partes, raiz.scrollWidth - raiz.clientWidth, raiz.scrollHeight - raiz.clientHeight];
          }, selectores);
          expect(sobra.length).toBeGreaterThan(2);
          expect(Math.max(...sobra)).toBeLessThanOrEqual(1);
        },
      };
    });
    await banco.cerrar();
    expect(fallos).toEqual([]);
  },
});

export const MEDIDAS = [[360, 640], [390, 844], [640, 360], [844, 390], [1280, 800]];
export { expect };
