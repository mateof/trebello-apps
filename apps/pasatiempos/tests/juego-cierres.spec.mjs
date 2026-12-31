import { runInContext } from 'node:vm';
import { expect, test } from '@playwright/test';
import { loadModules } from '../../../tests/harness/modules.mjs';
import { conBanco, motor, ui } from './apoyo.mjs';

const { MotorDosmil } = motor('MotorDosmil', 'motor-dosmil');
const { MotorSudoku } = motor('MotorSudoku', 'motor-sudoku');
const contexto = loadModules('pasatiempos', ['code/azar.js', 'code/dibujos-parejas.js', 'code/motor-parejas.js', 'code/dibujos-nonogramas.js', 'code/motor-nonogramas.js']);
const MotorParejas = runInContext('MotorParejas', contexto);
const MotorNonogramas = runInContext('MotorNonogramas', contexto);
const { LISTA } = runInContext('DibujosParejas', contexto);
const { estado, abrir, jugar, guardada } = conBanco();

const SEGUNDOS = 61;
const ESCRITURA = 1200;
const EN_PLENA_ANIMACION = 250;
const celda = (page, i) => page.locator(`[data-celda="${i}"]`);
const minasDe = ({ fijo }) => fijo.split('|')[1].split(',').map(Number);

const SALIDAS = {
  'going back': (page) => page.locator('[data-salir]').dispatchEvent('click'),
  reloading: (page) => abrir(page, { quieto: false }),
};

async function continuar(page) {
  await page.locator('.pt-sigue').click();
  await page.locator('.pt-partida').waitFor();
}

async function aFaltaDeUnaJugada(page, { juego, nivel, empezar, casi }) {
  await abrir(page, { quieto: false });
  await jugar(page, juego, nivel);
  await empezar?.(page);
  await expect.poll(() => guardada(juego)?.estado).toBeTruthy();
  await page.locator('[data-salir]').click();
  await page.waitForTimeout(ESCRITURA);
  const partida = guardada(juego);
  const { escrito, rematar } = casi(partida);
  estado.banco.prefs[`libre.${juego}`] = { ...partida, estado: escrito, ms: SEGUNDOS * 1000, pistas: 1, antes: [] };
  await abrir(page, { quieto: false });
  await continuar(page);
  await page.locator('.pt-util').first().waitFor();
  return { partida, rematar };
}

async function apuntadaUnaVez(page, juego, esperada) {
  await expect(page.locator('dialog[open]')).toBeVisible();
  await expect.poll(() => estado.banco.marcas.length).toBe(1);
  await page.waitForTimeout(ESCRITURA);
  await abrir(page);
  await expect(page.locator('.pt-sigue')).toHaveCount(0);
  expect(estado.banco.marcas).toHaveLength(1);
  const [marca] = estado.banco.marcas;
  expect(marca).toMatchObject({ juego, ...esperada });
  return marca;
}

const JUEGOS = [
  {
    juego: 'parejas',
    nivel: 'normal',
    casi(partida) {
      const reparto = MotorParejas.repartir(partida.semilla, 'normal', LISTA.length);
      const ultimas = [reparto.indexOf(reparto[0]), reparto.lastIndexOf(reparto[0])];
      return {
        escrito: MotorParejas.escribir({ halladas: reparto.map((_cual, carta) => !ultimas.includes(carta)), jugadas: 12, fallos: 3 }),
        async rematar(page) {
          for (const carta of ultimas) await page.locator(`[data-carta="${carta}"]`).click();
        },
      };
    },
    puntos: ({ tiempo }) => MotorParejas.puntuar({ parejas: 10, fallos: 3, pistas: 1, segundos: tiempo }),
  },
  {
    juego: 'buscaminas',
    nivel: 'facil',
    empezar: (page) => celda(page, 30).click(),
    casi(partida) {
      const minas = minasDe(partida);
      const ultima = partida.estado.split('').findIndex((_letra, i) => !minas.includes(i));
      return {
        escrito: [...partida.estado].map((_letra, i) => (minas.includes(i) || i === ultima ? 0 : 1)).join(''),
        rematar: (page) => celda(page, ultima).click(),
      };
    },
  },
  {
    juego: 'sudoku',
    nivel: 'peques',
    casi(partida) {
      const dadas = [...partida.fijo].map((cifra) => Number(cifra) || 0);
      const [solucion] = MotorSudoku.soluciones(dadas, 1);
      const ultima = dadas.indexOf(0);
      return {
        escrito: solucion.with(ultima, '.').join(''),
        async rematar(page) {
          await celda(page, ultima).click();
          await page.locator(`[data-cifra="${solucion[ultima]}"]`).click();
        },
      };
    },
  },
  {
    juego: 'nonogramas',
    nivel: 'facil',
    casi(partida) {
      const { solucion } = MotorNonogramas.leerFijo(partida.fijo);
      const ultima = solucion.findIndex(Boolean);
      return {
        escrito: MotorNonogramas.escribir(solucion.map((llena, i) => (llena && i !== ultima ? MotorNonogramas.LLENA : MotorNonogramas.VACIA))),
        rematar: (page) => celda(page, ultima).click(),
      };
    },
    async alCerrar(page, partida) {
      const { id } = MotorNonogramas.leerFijo(partida.fijo);
      await expect(page.getByText(ui['nonogramas.nuevo'])).toBeVisible();
      await expect.poll(() => JSON.stringify(estado.banco.prefs).split(id).length - 1).toBe(1);
    },
  },
  {
    juego: 'dosmil',
    nivel: 'facil',
    casi: () => ({
      escrito: MotorDosmil.escribir({ tablero: [9, 1, 2, 3, 4, 5, 6, 7, 1, 2, 3, 4, 5, 6, 7, 0], puntos: 4321, turno: 300, deshechos: 0, lograda: true }),
      rematar: (page) => page.locator('[data-util=acabar]').click(),
    }),
    puntos: () => 4321,
  },
];

for (const { puntos, alCerrar, ...juego } of JUEGOS) {
  for (const [salida, salir] of Object.entries(SALIDAS)) {
    test(`${juego.juego}: a win left by ${salida} during the final animation is recorded once with its result`, async ({ page }) => {
      const { partida, rematar } = await aFaltaDeUnaJugada(page, juego);
      await rematar(page);
      await page.waitForTimeout(EN_PLENA_ANIMACION);
      expect(estado.banco.marcas).toHaveLength(0);
      await salir(page);
      await continuar(page);
      await expect(page.locator('dialog[open]')).toBeVisible();
      await alCerrar?.(page, partida);
      const marca = await apuntadaUnaVez(page, juego.juego, { ganada: true, pistas: 1, nivel: juego.nivel, diario: false });
      expect(marca.tiempo).toBeGreaterThanOrEqual(SEGUNDOS);
      expect(marca.tiempo).toBeLessThan(SEGUNDOS + 10);
      expect(marca.puntos).toBe(puntos?.(marca));
    });
  }
}

for (const [salida, salir] of Object.entries(SALIDAS)) {
  test(`buscaminas: ${salida} during the explosion does not undo a mine stepped on in the daily challenge`, async ({ page }) => {
    await abrir(page, { quieto: false });
    await page.locator('[data-juego=buscaminas]').click();
    await page.getByRole('button', { name: ui['p.ficha.reto'], exact: true }).click();
    await expect.poll(() => guardada('buscaminas', true)?.fijo).toBeTruthy();
    const [mina] = minasDe(guardada('buscaminas', true));
    await page.waitForTimeout(ESCRITURA);
    await celda(page, mina).click();
    await page.waitForTimeout(EN_PLENA_ANIMACION);
    expect(estado.banco.marcas).toHaveLength(0);
    await salir(page);
    await continuar(page);
    await expect(page.getByRole('heading', { name: ui['buscaminas.pum'] })).toBeVisible();
    await apuntadaUnaVez(page, 'buscaminas', { ganada: false, diario: true });
  });
}

test('dosmil: a blocked board given up during its last animation does not offer to undo again', async ({ page }) => {
  const { rematar } = await aFaltaDeUnaJugada(page, {
    juego: 'dosmil',
    nivel: 'experto',
    casi: () => ({
      escrito: MotorDosmil.escribir({ tablero: [1, 2, 3, 4, 5, 6, 3, 2, 2], puntos: 80, turno: 9, deshechos: 0, lograda: false }),
      async rematar(suya) {
        for (let vez = 0; vez < 12 && !(await suya.locator('dialog[open]').count()); vez += 1) {
          await suya.keyboard.press(['ArrowLeft', 'ArrowUp', 'ArrowRight', 'ArrowDown'][vez % 4]);
          await suya.waitForTimeout(700);
        }
        await suya.locator('dialog[open]').getByRole('button', { name: ui['dosmil.acabar'] }).dispatchEvent('click');
      },
    }),
  });
  await rematar(page);
  await SALIDAS['going back'](page);
  expect(estado.banco.marcas).toHaveLength(0);
  await continuar(page);
  await expect(page.getByRole('heading', { name: ui['dosmil.sinhueco'] })).toBeVisible();
  await apuntadaUnaVez(page, 'dosmil', { ganada: false });
});

const EN_PAUSA = [
  { juego: 'dosmil', nivel: 'facil', teclas: ['ArrowLeft', 'ArrowUp', 'ArrowRight', 'ArrowDown'] },
  { juego: 'sudoku', nivel: 'peques', elegir: '.sd-celda:not(.sd-dada)', teclas: ['1', '2', 'n'] },
  { juego: 'nonogramas', nivel: 'facil', elegir: '.ng-celda', teclas: ['x'] },
];

for (const { juego, nivel, elegir, teclas } of EN_PAUSA) {
  test(`${juego}: the keyboard does not play while the game is paused`, async ({ page }) => {
    await abrir(page);
    await jugar(page, juego, nivel);
    if (elegir) await page.locator(elegir).first().click();
    await page.waitForTimeout(300);
    const tablero = page.locator('.pt-escena');
    await page.locator('.pt-nombre').click();
    await expect(page.locator('.pt-pausa')).toBeVisible();
    const antes = await tablero.innerHTML();
    for (const tecla of teclas) await page.keyboard.press(tecla);
    await page.waitForTimeout(400);
    expect(await tablero.innerHTML()).toBe(antes);
  });
}
