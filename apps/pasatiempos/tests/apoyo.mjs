import { runInContext } from 'node:vm';
import { expect, test } from '@playwright/test';
import { loadModules } from '../../../tests/harness/modules.mjs';
import { loadApp } from '../../../tools/source.mjs';
import { BancoDePasatiempos } from '../../../tools/pasatiempos-banco.mjs';

export const { ui } = loadApp('pasatiempos').i18n.es;

export function motor(nombre, ...ficheros) {
  const contexto = loadModules('pasatiempos', ['code/azar.js', ...ficheros.map((fichero) => `code/${fichero}.js`)]);
  return { [nombre]: runInContext(nombre, contexto), Azar: runInContext('Azar', contexto) };
}

export const semillas = (cuantas, prefijo = 'prueba') => Array.from({ length: cuantas }, (_nada, i) => `${prefijo}-${i}`);

export function conBanco() {
  const estado = { banco: null, base: null };
  let errores;
  test.beforeEach(({ page }) => {
    estado.banco = null;
    errores = [];
    page.on('pageerror', (error) => errores.push(error.message));
    page.on('console', (mensaje) => mensaje.type() === 'error' && errores.push(mensaje.text()));
  });
  test.afterEach(async () => {
    await estado.banco?.cerrar();
    expect(errores).toEqual([]);
  });
  return {
    estado,
    async abrir(page, { tam = [360, 640], quieto = true, vacio = true, ...datos } = {}) {
      if (!estado.banco) {
        estado.banco = new BancoDePasatiempos({ vacio });
        estado.base = `http://127.0.0.1:${await estado.banco.escuchar()}`;
      }
      if (quieto) await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.setViewportSize({ width: tam[0], height: tam[1] });
      await page.goto(`${estado.base}/?${new URLSearchParams(datos)}`);
      await page.locator('.pt-salon').waitFor();
    },
    async jugar(page, juego, nivel) {
      await page.locator(`[data-juego=${juego}]`).click();
      await page.locator(`input[name=nivel-${juego}][value=${nivel}]`).check();
      await page.getByRole('button', { name: ui['p.ficha.empezar'] }).click();
      await page.locator('.pt-partida .pt-util').first().waitFor();
    },
    guardada: (juego, diario = false) => estado.banco.prefs[`${diario ? 'reto' : 'libre'}.${juego}`],
  };
}

export async function cabeEntero(page, selector) {
  const fuera = await page.locator(selector).evaluateAll((nodos) => {
    const hueco = document.querySelector('.pt-hueco').getBoundingClientRect();
    return nodos.filter((nodo) => {
      const caja = nodo.getBoundingClientRect();
      return caja.width < 1 || caja.left < hueco.left - 1 || caja.right > hueco.right + 1 || caja.top < hueco.top - 1 || caja.bottom > hueco.bottom + 1;
    }).length;
  });
  expect(fuera).toBe(0);
}
