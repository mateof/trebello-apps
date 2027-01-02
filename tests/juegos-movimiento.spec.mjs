import { expect, test } from '@playwright/test';
import { Banco } from '../tools/juegos-banco.mjs';

const MANOS = [
  ['baraja', 'cinquillo', 2, '.naipes-mano .naipe-legal'],
  ['masmesa', 'una', 4, '.naipes-mano .naipe-legal'],
  ['baraja', 'chinchon', 2, '.ch-mano .naipe'],
  ['francesa', 'gin', 2, '.li-mano .naipe'],
  ['masmesa', 'numeros', 2, '.nu-atril .nu-ficha'],
  ['fiesta', 'cruzadas', 2, '.cz-atril .cz-ficha'],
  ['tablero', 'domino', 2, '.dm-mano .dm-ficha:not([data-no])'],
];

const TOLERANCIA = 24;

let banco;
let errores;

test.beforeEach(({ page }) => {
  banco = null;
  errores = [];
  page.on('pageerror', (error) => errores.push(error.message));
});

test.afterEach(async () => {
  await banco?.cerrar();
  expect(errores).toEqual([]);
});

const laSala = () => [...banco.salas.salas.values()][0];
const turno = () => laSala().mesa.turn();

async function abrir(page, app, juego, asientos) {
  banco = new Banco({ app, juego, asientos, fase: 'partida', semilla: 7, ritmo: 1e9 });
  const puerto = await banco.escuchar();
  await page.goto(`http://127.0.0.1:${puerto}/jugador?persona=p1&room=${laSala().code}`);
  await page.locator('.mz-partida').waitFor();
  await page.waitForTimeout(3000);
  for (let i = 0; i < 80 && !turno().includes(0); i += 1) banco.salas.jugarBot(laSala(), turno().at(-1));
  expect(turno()).toContain(0);
  await page.waitForTimeout(2000);
}

for (const [app, juego, asientos, selector] of MANOS.filter(([, , , cual]) => cual.includes('-ficha'))) {
  test(`a dragged tile of ${juego} keeps up with the pointer`, async ({ page }) => {
    await abrir(page, app, juego, asientos);
    const pieza = page.locator(selector).first();
    const { x, y, width, height } = await pieza.boundingBox();
    await page.mouse.move(x + width * 0.25, y + height * 0.4);
    await page.mouse.down();
    await page.mouse.move(x + width * 0.25 + 6, y + height * 0.4 - 70, { steps: 8 });
    await expect(pieza).toHaveClass(/fx-cogida/);
    await expect(pieza).not.toHaveCSS('transition-property', /translate|all/);
    await page.mouse.up();
  });
}

for (const [app, juego, asientos, selector] of MANOS) {
  test(`a piece of ${juego} dropped nowhere goes back from the finger, never farther away`, async ({ page }) => {
    await abrir(page, app, juego, asientos);
    const pieza = page.locator(selector).first();
    await expect(pieza).toBeVisible();
    const agarre = await pieza.evaluate((nodo) => {
      const caja = nodo.getBoundingClientRect();
      const centro = () => {
        const { left, top, width, height } = nodo.getBoundingClientRect();
        return [left + width / 2, top + height / 2];
      };
      window.vuelta = new Promise((listo) => window.addEventListener('pointerup', () => {
        const pasos = [centro()];
        const inicio = performance.now();
        const mirar = () => {
          pasos.push(centro());
          if (performance.now() - inicio < 900) requestAnimationFrame(mirar);
          else listo(pasos.map((paso) => Math.hypot(...paso.map((dato, eje) => dato - pasos.at(-1)[eje]))));
        };
        requestAnimationFrame(mirar);
      }, { once: true, capture: true }));
      return { x: caja.left + caja.width * 0.25, y: caja.top + caja.height * 0.4, cx: caja.left + caja.width / 2, cy: caja.top + caja.height / 2 };
    });
    await page.mouse.move(agarre.x, agarre.y);
    await page.mouse.down();
    await page.mouse.move(agarre.x + 6, agarre.y - 70, { steps: 8 });
    await page.waitForTimeout(250);
    await expect(pieza).toHaveClass(/fx-cogida|llevada/);
    const llevada = await pieza.evaluate((nodo) => {
      const caja = nodo.getBoundingClientRect();
      return { x: caja.left + caja.width / 2, y: caja.top + caja.height / 2 };
    });
    expect(Math.abs(llevada.x - agarre.cx - 6), 'follows the pointer sideways').toBeLessThan(4);
    expect(Math.abs(llevada.y - agarre.cy + 70), 'follows the pointer upwards').toBeLessThan(TOLERANCIA);
    await page.mouse.up();
    const [soltada, ...pasos] = await page.evaluate(() => window.vuelta);
    expect(Math.max(...pasos), 'farthest frame').toBeLessThan(soltada + 3);
  });
}

for (const gesto of ['posar', 'sacudir']) {
  test(`two calls to ${gesto} in a row end where the piece belongs, without a last jump`, async ({ page }) => {
    await page.goto('about:blank');
    await page.addScriptTag({ path: 'shared/juegos/efectos.js' });
    const saltos = await page.evaluate(async (gesto) => {
      const nodo = document.createElement('div');
      nodo.style.cssText = 'position:fixed;left:100px;top:100px;width:40px;height:40px';
      document.body.append(nodo);
      const lugar = () => {
        const { left, top } = nodo.getBoundingClientRect();
        return [left, top];
      };
      const fijar = (animaciones, ms) => animaciones.forEach((una) => (una.currentTime = ms));
      void Efectos[gesto](nodo);
      const [primera] = nodo.getAnimations();
      primera.pause();
      primera.currentTime = 80;
      void Efectos[gesto](nodo);
      const segunda = nodo.getAnimations().find((una) => una !== primera);
      segunda.pause();
      const dura = segunda.effect.getTiming().duration;
      fijar([primera], primera.effect.getTiming().duration - 0.01);
      fijar([segunda], dura - 0.01);
      const antes = lugar();
      fijar([primera, segunda], dura + 1);
      const despues = lugar();
      nodo.remove();
      return [Math.hypot(antes[0] - despues[0], antes[1] - despues[1]), Math.hypot(despues[0] - 100, despues[1] - 100)];
    }, gesto);
    expect(saltos[0], 'last jump').toBeLessThan(0.5);
    expect(saltos[1]).toBeLessThan(0.5);
  });
}
