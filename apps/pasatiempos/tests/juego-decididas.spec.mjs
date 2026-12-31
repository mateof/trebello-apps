import { expect, test } from '@playwright/test';
import { conBanco, motor, ui } from './apoyo.mjs';
import { JUEGOS } from './solitarios.mjs';

const { MotorSudoku } = motor('MotorSudoku', 'motor-sudoku');
const { MotorSopa } = motor('MotorSopa', 'motor-sopa');
const { MotorPalabraDia } = motor('MotorPalabraDia', 'palabras-es', 'motor-palabradia');
const { estado, abrir, jugar, guardada } = conBanco();

const ESCRITURA = 1200;
const EN_PLENA_ANIMACION = 250;
const celda = (page, i) => page.locator(`[data-celda="${i}"]`);

async function continuar(page) {
  await page.locator('[data-pestana=jugar]').click();
  await page.locator('.pt-sigue').click();
  await page.locator('.pt-partida').waitFor();
}

async function empezarReto(page, juego) {
  await page.locator('[data-pestana=hoy]').click();
  await page.locator(`[data-reto=${juego}]`).click();
  await page.locator('.pt-partida').waitFor();
  await expect.poll(() => guardada(juego, true)?.estado).toBeTruthy();
}

async function empezarOtra(page) {
  await page.locator('[data-menu]').click();
  await page.locator('.pt-menu').getByRole('button', { name: ui['p.reiniciar'], exact: true }).click();
  const seguro = page.getByRole('button', { name: ui['p.reiniciar.si'], exact: true });
  if (await seguro.isVisible({ timeout: 100 })) await seguro.click();
}

const casiResuelto = (lista) => async (page) => {
  const { id, nivel, motor: suyo, opciones } = JUEGOS[lista];
  await jugar(page, id, nivel);
  await expect.poll(() => guardada(id)?.estado).toBeTruthy();
  await page.locator('[data-salir]').click();
  await page.waitForTimeout(ESCRITURA);
  const base = suyo.empezar({ semilla: 1, ...opciones });
  const columnas = base.columnas.map((_columna, palo) => (palo < 4 ? [12, 11, 10].map((alto) => palo * 13 + alto) : []));
  const b = { ...base, bases: [10, 10, 10, 10], columnas, ...(base.mazo ? { mazo: [], descarte: [], tapadas: base.tapadas.map(() => 0) } : {}) };
  estado.banco.prefs[`libre.${id}`] = { ...guardada(id), estado: { s: 1, b, j: '' }, antes: [] };
  await abrir(page, { quieto: false });
  await continuar(page);
};

const FINALES = {
  klondike: { diario: false, llegar: casiResuelto('klondike1') },
  cartablanca: { diario: false, llegar: casiResuelto('cartablancaNormal') },
  sopa: {
    diario: false,
    async llegar(page) {
      await jugar(page, 'sopa', 'facil');
      await expect.poll(() => guardada('sopa')?.fijo).toBeTruthy();
      const { palabras } = MotorSopa.leerFijo(guardada('sopa').fijo);
      await page.waitForTimeout(400);
      for (const { celdas } of palabras) {
        const [desde, hasta] = await Promise.all([celdas[0], celdas.at(-1)].map((una) => celda(page, una).boundingBox()));
        await page.mouse.move(desde.x + desde.width / 2, desde.y + desde.height / 2);
        await page.mouse.down();
        await page.mouse.move(hasta.x + hasta.width / 2, hasta.y + hasta.height / 2, { steps: 4 });
        await page.mouse.up();
      }
    },
  },
  palabradia: {
    diario: true,
    async llegar(page) {
      await empezarReto(page, 'palabradia');
      const dia = await page.evaluate(() => new Date().toLocaleDateString('sv'));
      for (const letra of MotorPalabraDia.normalizar(MotorPalabraDia.deHoy(dia, 5))) await page.locator(`[data-tecla="${letra}"]`).click();
      await page.locator('[data-tecla=enviar]').click();
    },
  },
};

const SALIDAS = {
  'going back': (page) => page.locator('[data-salir]').dispatchEvent('click'),
  reloading: (page) => abrir(page, { quieto: false }),
  'starting another one': empezarOtra,
};

for (const [juego, { diario, llegar }] of Object.entries(FINALES)) {
  for (const [salida, salir] of Object.entries(SALIDAS)) {
    if (diario && salir === empezarOtra) continue;
    test(`${juego}: ${salida} during the final animation records the win, once, without opening it again`, async ({ page }) => {
      await abrir(page, { quieto: false });
      await llegar(page);
      await page.waitForTimeout(EN_PLENA_ANIMACION);
      await expect(page.locator('.pt-final')).toHaveCount(0);
      await salir(page);
      await expect.poll(() => estado.banco.marcas.length).toBe(1);
      expect(estado.banco.marcas[0]).toMatchObject({ juego, ganada: true, diario });
      if (salir !== empezarOtra) {
        await continuar(page);
        await expect(page.locator('.pt-final')).toBeVisible({ timeout: 15000 });
      }
      await page.waitForTimeout(ESCRITURA);
      expect(estado.banco.marcas).toHaveLength(1);
      await abrir(page);
      await page.waitForTimeout(ESCRITURA);
      expect(estado.banco.marcas).toHaveLength(1);
      await expect(page.locator('.pt-sigue')).toHaveCount(salir === empezarOtra ? 1 : 0);
    });
  }
}

async function pisarUnaMina(page) {
  await empezarReto(page, 'buscaminas');
  await page.waitForTimeout(ESCRITURA);
  const [mina] = guardada('buscaminas', true).fijo.split('|')[1].split(',').map(Number);
  await celda(page, mina).click();
  await page.waitForTimeout(EN_PLENA_ANIMACION);
}

test('starting the challenge again during the explosion does not undo the lost one', async ({ page }) => {
  await abrir(page, { quieto: false });
  await pisarUnaMina(page);
  await empezarOtra(page);
  await expect.poll(() => estado.banco.marcas.map(({ ganada, diario }) => [ganada, diario])).toEqual([[false, true]]);
  await page.locator('[data-salir]').click();
  await page.locator('[data-pestana=hoy]').click();
  await expect(page.locator('[data-reto=buscaminas]')).toContainText(ui['p.reto.fallado']);
});

test('a challenge decided but never opened again is recorded days later with its own date', async ({ page }) => {
  await page.clock.install({ time: new Date(2027, 2, 9, 12) });
  await abrir(page, { quieto: false });
  await pisarUnaMina(page);
  await page.clock.setSystemTime(new Date(2027, 2, 13, 12));
  await abrir(page, { quieto: false });
  await expect.poll(() => estado.banco.marcas.map(({ dia, ganada }) => [dia, ganada])).toEqual([['2027-03-09', false]]);
  await expect.poll(() => guardada('buscaminas', true)).toBeUndefined();
});

test('the move that decides a game is saved at once, without waiting for the page to be closed', async ({ page }) => {
  await abrir(page, { quieto: false });
  await jugar(page, 'sudoku', 'peques');
  await expect.poll(() => guardada('sudoku')?.fijo).toBeTruthy();
  await page.locator('[data-salir]').click();
  await page.waitForTimeout(ESCRITURA);
  const dadas = [...guardada('sudoku').fijo].map((cifra) => Number(cifra) || 0);
  const [solucion] = MotorSudoku.soluciones(dadas, 1);
  const ultimas = dadas.flatMap((dada, i) => (dada ? [] : [i])).slice(0, 2);
  estado.banco.prefs['libre.sudoku'] = { ...guardada('sudoku'), estado: solucion.map((cifra, i) => (ultimas.includes(i) ? '.' : cifra)).join(''), antes: [] };
  await abrir(page, { quieto: false });
  await continuar(page);
  await page.locator('.pt-util').first().waitFor();
  for (const una of ultimas) {
    await celda(page, una).click();
    await page.keyboard.press(String(solucion[una]));
  }
  await page.waitForTimeout(EN_PLENA_ANIMACION);
  await page.route('**/api', (ruta) => ruta.abort());
  await page.goto('about:blank');
  await page.unroute('**/api');
  await abrir(page);
  await expect.poll(() => estado.banco.marcas.map(({ juego, ganada }) => [juego, ganada])).toEqual([['sudoku', true]]);
});
