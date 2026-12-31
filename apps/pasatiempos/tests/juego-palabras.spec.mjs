import { expect, test } from '@playwright/test';
import { runInContext } from 'node:vm';
import { loadModules } from '../../../tests/harness/modules.mjs';
import { abrirJuego, seguir, textos } from './mesa.mjs';

const ui = textos();
const contexto = loadModules('pasatiempos', ['code/azar.js', 'code/palabras-es.js', 'code/motor-palabradia.js', 'code/temas-es.js', 'code/motor-sopa.js'], { globals: { performance, setTimeout } });
const { MotorPalabraDia, MotorSopa } = runInContext('({ MotorPalabraDia, MotorSopa })', contexto);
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

const hoy = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const lista = (page) => expect(page.locator('.pl-actual')).toHaveCount(1);

async function escribir(page, palabra) {
  for (const letra of palabra) await page.locator(`[data-tecla="${letra}"]`).click();
  await page.locator('[data-tecla=enviar]').click();
}

async function espiarCompartir(page) {
  await page.evaluate(() => {
    window.compartidos = [];
    trebello.ui.share = async (datos) => {
      window.compartidos.push(datos.text);
      return 'shared';
    };
  });
}

test('the word of the day is found with the on screen keyboard, keeps its rows after a reload and is shared without the word', async ({ page }) => {
  banco = await abrirJuego(page, 'palabradia', null, { diario: true });
  const solucion = MotorPalabraDia.deHoy(hoy(), 5);
  const buena = MotorPalabraDia.normalizar(solucion);
  const [primera, segunda] = ['coche', 'silla', 'mundo'].filter((palabra) => palabra !== buena);
  await lista(page);
  await expect(page.locator('[data-util=pista]')).toBeDisabled();
  await escribir(page, 'xxxxx');
  await expect(page.locator('.pt-cinta')).toContainText(ui['palabradia.desconocida']);
  for (let i = 0; i < 5; i += 1) await page.locator('[data-tecla=borrar]').click();
  await escribir(page, primera);
  await expect.poll(() => banco.prefs['reto.palabradia']?.estado?.i).toBe(primera);
  await seguir(page);
  await expect(page.locator('.pl-fila').first().locator('.pl-letra')).toHaveText([...primera]);
  await espiarCompartir(page);
  await page.keyboard.type(segunda);
  await page.keyboard.press('Enter');
  await expect(page.locator('.pl-fila').nth(2)).toHaveClass(/pl-actual/);
  await expect(page.locator('.pl-fila').nth(1).locator('.pl-letra')).toHaveClass([...MotorPalabraDia.evaluar(segunda, solucion)].map((marca) => new RegExp(`pl-${marca}`)));
  await escribir(page, buena);
  await page.locator('.pt-final').waitFor();
  await expect(page.locator('.mz-hoja[open] h2')).toHaveText(ui['palabradia.bravo.3']);
  await page.locator('[data-compartir]').click();
  const [texto] = await page.evaluate(() => window.compartidos);
  expect(texto.split('\n').filter((fila) => /^[🟩🟡⬜]{5}$/u.test(fila))).toHaveLength(3);
  for (const palabra of [primera, segunda, buena, solucion]) expect(texto.toLowerCase()).not.toContain(palabra);
  expect(banco.marcas.find((marca) => marca.juego === 'palabradia')).toMatchObject({ ganada: true, puntos: 3, diario: true });
});

test('six wrong words lose the game, tell the word and leave no score', async ({ page }) => {
  banco = await abrirJuego(page, 'palabradia', null, { diario: true, tam: [640, 360] });
  const solucion = MotorPalabraDia.deHoy(hoy(), 5);
  const falsas = ['coche', 'silla', 'mundo', 'perro', 'playa', 'verde', 'tarta'].filter((palabra) => palabra !== MotorPalabraDia.normalizar(solucion)).slice(0, 6);
  for (const [i, palabra] of falsas.entries()) {
    await expect(page.locator('.pl-fila').nth(i)).toHaveClass(/pl-actual/);
    await escribir(page, palabra);
  }
  await expect(page.locator('.mz-hoja[open] h2')).toHaveText(ui['palabradia.era'].replace('{palabra}', solucion));
  const marca = banco.marcas.find(({ juego }) => juego === 'palabradia');
  expect(marca.ganada).toBe(false);
  expect(marca.puntos).toBeUndefined();
});

for (const manera of ['keyboard', 'screen']) {
  test(`${manera}: what is typed while the letters turn is kept in order, and nothing is left over when the game ends`, async ({ page }) => {
    banco = await abrirJuego(page, 'palabradia', null, { diario: true });
    const buena = MotorPalabraDia.normalizar(MotorPalabraDia.deHoy(hoy(), 5));
    const [primera, segunda] = ['coche', 'silla', 'mundo'].filter((palabra) => palabra !== buena);
    const pulsar = (ids) =>
      page.evaluate(
        ([teclas, fisico]) => {
          const nombres = { enviar: 'Enter', borrar: 'Backspace' };
          for (const id of teclas) {
            if (fisico) document.body.dispatchEvent(new KeyboardEvent('keydown', { key: nombres[id] ?? id, bubbles: true, cancelable: true }));
            else document.querySelector(`[data-tecla="${id}"]`).click();
          }
        },
        [ids, manera === 'keyboard'],
      );
    await lista(page);
    await pulsar([...primera, 'enviar', 'enviar', ...segunda.slice(0, 4), 'x', 'borrar', segunda[4], 'enviar', ...buena, 'enviar', ...primera, 'enviar']);
    await expect(page.locator('.mz-hoja[open] h2')).toHaveText(ui['palabradia.bravo.3']);
    expect(banco.marcas.filter(({ juego }) => juego === 'palabradia')).toHaveLength(1);
    expect(banco.marcas.find(({ juego }) => juego === 'palabradia')).toMatchObject({ ganada: true, puntos: 3 });
    await expect(page.locator('.pl-fila').nth(0).locator('.pl-letra')).toHaveText([...primera]);
    await expect(page.locator('.pl-fila').nth(1).locator('.pl-letra')).toHaveText([...segunda]);
    await expect(page.locator('.pl-fila').nth(2).locator('.pl-letra')).toHaveText([...buena]);
    await expect(page.locator('.pl-fila').nth(3).locator('.pl-letra')).toHaveText(['', '', '', '', '']);
  });
}

for (const [idioma, conEnie] of [['es', true], ['gl', true], ['en', false]]) {
  test(`${idioma}: the keyboard ${conEnie ? 'has' : 'does not have'} ñ and every key is big enough and inside the screen`, async ({ page }) => {
    for (const tam of [[360, 640], [640, 360], [320, 568]]) {
      const abierto = await abrirJuego(page, 'palabradia', 'dificil', { idioma, tam });
      await expect(page.locator('[data-tecla="ñ"]')).toHaveCount(conEnie ? 1 : 0);
      await page.waitForFunction(() => document.getAnimations().every(({ playState }) => playState !== 'running'));
      const cajas = await page.locator('.pl-tecla').evaluateAll((teclas) => teclas.map((tecla) => tecla.getBoundingClientRect().toJSON()));
      for (const { left, right, bottom, width, height } of cajas) {
        expect(left).toBeGreaterThanOrEqual(0);
        expect(right).toBeLessThanOrEqual(tam[0]);
        expect(bottom).toBeLessThanOrEqual(tam[1]);
        expect(Math.max(width, height)).toBeGreaterThanOrEqual(36);
        expect(Math.min(width, height)).toBeGreaterThanOrEqual(24);
      }
      const ultima = await page.locator('.pl-fila').last().boundingBox();
      expect(ultima.y + ultima.height).toBeLessThanOrEqual(tam[1]);
      await abierto.cerrar();
    }
  });
}

async function leerSopa(page) {
  await page.locator('.sp-letra').first().waitFor();
  const letras = await page.locator('.sp-letra').allTextContents();
  const palabras = await page.locator('[data-palabra]').allTextContents();
  const lado = Math.sqrt(letras.length);
  return palabras.map((palabra) => [...MotorSopa.apariciones(letras, lado, MotorSopa.normalizar(palabra))].map((celdas) => [...celdas])[0]);
}

async function trazar(page, celdas, { torcido = 0 } = {}) {
  const [desde, hasta] = await Promise.all([celdas[0], celdas.at(-1)].map((celda) => page.locator(`[data-celda="${celda}"]`).boundingBox()));
  await page.mouse.move(desde.x + desde.width / 2, desde.y + desde.height / 2);
  await page.mouse.down();
  await page.mouse.move(hasta.x + hasta.width / 2 + torcido, hasta.y + hasta.height / 2 + torcido, { steps: 6 });
  await page.mouse.up();
}

for (const [nivel, tam] of [['peques', [360, 640]], ['dificil', [360, 640]], ['dificil', [640, 360]]]) {
  test(`word search ${nivel} at ${tam.join('x')}: every word is crossed out by drawing over it, and with reduced motion the last one leaves the result open`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    banco = await abrirJuego(page, 'sopa', nivel, { tam });
    const sitios = await leerSopa(page);
    const dentro = await page.locator('.sp-letra, [data-palabra]').evaluateAll((nodos) => nodos.every((nodo) => {
      const { left, right, top, bottom } = nodo.getBoundingClientRect();
      const { bottom: suelo } = document.querySelector('.pt-hueco').getBoundingClientRect();
      return left >= 0 && right <= innerWidth && top >= 0 && bottom <= suelo + 1;
    }));
    expect(dentro).toBe(true);
    for (const [i, celdas] of sitios.entries()) {
      await trazar(page, i % 2 ? [...celdas].reverse() : celdas, { torcido: 3 });
      await expect(page.locator(`[data-palabra="${i}"]`)).toHaveClass(/sp-hallada/);
    }
    await page.locator('.pt-final').waitFor();
    expect(banco.marcas.find((marca) => marca.juego === 'sopa')).toMatchObject({ ganada: true, nivel });
  });
}

test('word search: two taps also mark a word, a wrong line marks nothing, and the words found survive a reload', async ({ page }) => {
  banco = await abrirJuego(page, 'sopa', 'facil');
  const [primera, segunda] = await leerSopa(page);
  await trazar(page, segunda.slice(0, -1));
  await expect(page.locator('.sp-hallada')).toHaveCount(0);
  await page.locator(`[data-celda="${primera[0]}"]`).tap();
  await page.locator(`[data-celda="${primera.at(-1)}"]`).tap();
  await expect(page.locator('.sp-hallada')).toHaveCount(1);
  await page.locator('[data-util=pista]').click();
  await expect(page.locator('.sp-letra.sp-guia')).toHaveCount(1);
  await expect(page.locator('[data-palabra].sp-guia')).toHaveCount(1);
  await expect.poll(() => banco.prefs['libre.sopa']).toMatchObject({ pistas: 1, estado: { h: '0' } });
  await seguir(page);
  await expect(page.locator('.sp-hallada')).toHaveCount(1);
  await page.locator(`[data-celda="${segunda[0]}"]`).focus();
  await page.keyboard.press('Enter');
  await page.locator(`[data-celda="${segunda.at(-1)}"]`).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.sp-hallada')).toHaveCount(2);
});
