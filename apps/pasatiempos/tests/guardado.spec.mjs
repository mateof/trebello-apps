import { expect, test } from '@playwright/test';
import { BancoDePasatiempos } from '../../../tools/pasatiempos-banco.mjs';
import { textos } from './mesa.mjs';

const ui = textos();
const MANANA = new Date(2027, 2, 10, 10);
let banco;
let base;
let errores;

test.beforeEach(async ({ page }) => {
  banco = new BancoDePasatiempos({ prueba: true, vacio: true });
  base = `http://127.0.0.1:${await banco.escuchar()}`;
  errores = [];
  page.on('pageerror', (error) => errores.push(error.message));
});

test.afterEach(async () => {
  await banco.cerrar();
  expect(errores).toEqual([]);
});

const numero = (page, n) => page.locator(`[data-numero="${n}"]`);
const guardada = (juego = 'prueba', diario = false) => banco.prefs[`${diario ? 'reto' : 'libre'}.${juego}`];
const volver = (page) => page.evaluate(() => window.dispatchEvent(new Event('focus')));

async function abrir(page, datos = {}) {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto(`${base}/?${new URLSearchParams({ prueba: 1, ...datos })}`);
  await page.locator('.pt-salon').waitFor();
}

async function empezar(page, juego = 'prueba') {
  await page.locator(`[data-juego=${juego}]`).click();
  await page.getByRole('button', { name: ui['p.ficha.empezar'] }).click();
  await page.locator('.pt-partida .pt-util').first().waitFor();
}

async function empezarReto(page, juego = 'prueba') {
  await page.locator('[data-pestana=hoy]').click();
  await page.locator(`[data-reto=${juego}]`).click();
  await page.locator('.pt-partida .pt-util').first().waitFor();
}

async function seguir(page) {
  await page.locator('.pt-sigue').first().click();
  await page.locator('.pt-partida').waitFor();
}

async function resolver(page, desde, hasta) {
  for (let n = desde; n <= hasta; n += 1) await numero(page, n).click();
}

async function reiniciar(page) {
  await page.locator('[data-menu]').click();
  await page.getByRole('button', { name: ui['p.reiniciar'], exact: true }).click();
}

async function conOtraPestana(page, hacer) {
  await abrir(page);
  await empezarReto(page);
  await numero(page, 1).click();
  await expect.poll(() => guardada('prueba', true)?.estado?.puestos).toBe(1);
  const otra = await page.context().newPage();
  await abrir(otra);
  await seguir(otra);
  await resolver(otra, 2, 4);
  await expect.poll(() => guardada('prueba', true)?.estado?.puestos).toBe(4);
  await hacer(otra);
}

test('a tab left open does not overwrite the newer moves of another one when it leaves the game', async ({ page }) => {
  await conOtraPestana(page, async () => {
    await page.locator('[data-salir]').click();
    await page.waitForTimeout(1500);
    expect(guardada('prueba', true).estado.puestos).toBe(4);
  });
});

test('a tab left open catches up with the newer moves of another one when the person comes back to it', async ({ page }) => {
  await conOtraPestana(page, async () => {
    await page.waitForTimeout(10500);
    await volver(page);
    await expect(numero(page, 4)).toBeDisabled();
    await expect(numero(page, 5)).toBeEnabled();
    expect(await page.evaluate(() => window.avisos.map(({ texto }) => texto))).toContain(ui['p.otrositio']);
  });
});

test('the first move on a board left behind does not overwrite the newer moves of another tab', async ({ page }) => {
  await conOtraPestana(page, async () => {
    await page.waitForTimeout(10500);
    await numero(page, 2).click();
    await expect(numero(page, 4)).toBeDisabled();
    expect(guardada('prueba', true).estado.puestos).toBe(4);
  });
});

test('a game finished in another tab does not come back to life when the old one leaves', async ({ page }) => {
  await conOtraPestana(page, async (otra) => {
    await resolver(otra, 5, 6);
    await otra.locator('.pt-final').waitFor();
    await expect.poll(() => guardada('prueba', true)).toBeUndefined();
    await page.locator('[data-salir]').click();
    await page.waitForTimeout(1500);
    expect(guardada('prueba', true)).toBeUndefined();
  });
});

async function conPartidaLibreEnDos(page, hacer) {
  await abrir(page);
  await empezar(page);
  await numero(page, 1).click();
  await expect.poll(() => guardada()?.estado?.puestos).toBe(1);
  const otra = await page.context().newPage();
  await abrir(otra);
  await seguir(otra);
  await resolver(otra, 2, 3);
  await otra.locator('.pt-final').waitFor();
  await expect.poll(() => banco.marcas.length).toBe(1);
  await expect.poll(() => guardada()).toBeUndefined();
  await hacer();
  await expect(page.locator('.pt-salon')).toBeVisible();
  expect(await page.evaluate(() => window.avisos.map(({ texto }) => texto))).toContain(ui['p.acabadafuera']);
  await expect(page.locator('.pt-sigue')).toHaveCount(0);
  await page.waitForTimeout(1500);
  expect(guardada()).toBeUndefined();
  expect(banco.marcas).toHaveLength(1);
}

test('coming back to a game finished in another tab closes it, so it is neither revived nor recorded twice', async ({ page }) => {
  await conPartidaLibreEnDos(page, () => volver(page));
});

test('a move on a game finished in another tab does not bring it back to life', async ({ page }) => {
  await conPartidaLibreEnDos(page, async () => {
    await page.waitForTimeout(10500);
    await numero(page, 2).click();
  });
});

test('a new game not saved yet is not taken for one finished somewhere else', async ({ page, context }) => {
  await abrir(page);
  await empezar(page);
  await numero(page, 1).click();
  await expect.poll(() => guardada()?.estado?.puestos).toBe(1);
  await page.waitForTimeout(1200);
  await context.setOffline(true);
  await resolver(page, 2, 3);
  await page.locator('.pt-final').waitFor();
  await page.getByRole('button', { name: ui['p.final.otra'] }).click();
  await numero(page, 1).click();
  await page.locator('[data-salir]').click();
  await seguir(page);
  await expect(numero(page, 1)).toBeDisabled();
  await volver(page);
  await numero(page, 2).click();
  await context.setOffline(false);
  await expect.poll(() => guardada()?.estado?.puestos).toBe(2);
  await expect.poll(() => banco.marcas.length).toBe(1);
  await volver(page);
  await page.waitForTimeout(1000);
  await expect(numero(page, 2)).toBeDisabled();
  await expect(numero(page, 3)).toBeEnabled();
});

test('everything waiting for the connection is saved when it comes back, one write at a time', async ({ page, context }) => {
  await abrir(page);
  await empezarReto(page);
  await resolver(page, 1, 2);
  await expect.poll(() => guardada('prueba', true)?.estado?.puestos).toBe(2);
  await page.waitForTimeout(1200);
  await context.setOffline(true);
  await resolver(page, 3, 6);
  await page.locator('.pt-final').waitFor();
  await page.locator('.mz-hoja').last().getByRole('button', { name: ui['p.final.volver'] }).last().click();
  await page.locator('[data-pestana=jugar]').click();
  await empezar(page);
  await page.locator('[data-menu]').click();
  await page.locator('.pt-menu .pt-fila', { hasText: 'Avisar si fallo' }).click();
  await page.locator('.mz-hoja').last().press('Escape');
  await numero(page, 1).click();
  banco.conflictos = 0;
  await context.setOffline(false);
  await expect.poll(() => banco.marcas.length).toBe(1);
  await page.waitForTimeout(4000);
  expect(guardada('prueba', true)).toBeUndefined();
  expect(guardada()?.estado?.puestos).toBe(1);
  expect(banco.prefs.retos?.hechos?.prueba?.ganada).toBe(true);
  expect(banco.prefs.ajustes?.prueba?.orden).toBe(false);
  expect(banco.prefs.pendientes).toBeUndefined();
  expect(banco.conflictos).toBe(0);
});

test('a write rejected because another one got in first is tried again', async ({ page }) => {
  let rechazadas = 0;
  await page.route('**/api', (ruta) => {
    const { op, args } = ruta.request().postDataJSON();
    if (op !== 'prefs.set' || args.clave !== 'libre.prueba' || rechazadas) return ruta.continue();
    rechazadas += 1;
    return ruta.fulfill({ status: 409, json: { code: 'conflict' } });
  });
  await abrir(page);
  await empezar(page);
  await expect.poll(() => rechazadas).toBe(1);
  await expect.poll(() => guardada()?.estado?.puestos).toBe(0);
});

test('one setting that cannot be saved is tried less and less often and announced once', async ({ page }) => {
  let llamadas = 0;
  await page.route('**/api', (ruta) => {
    const { op, args } = ruta.request().postDataJSON();
    if (op !== 'prefs.set' || args.clave !== 'ajustes') return ruta.continue();
    llamadas += 1;
    return ruta.fulfill({ status: 502, json: { code: 'storage_unavailable' } });
  });
  await abrir(page);
  await empezar(page);
  await page.locator('[data-menu]').click();
  await page.locator('.pt-menu .pt-fila', { hasText: 'Avisar si fallo' }).click();
  await expect.poll(() => llamadas).toBeGreaterThan(0);
  await page.waitForTimeout(12000);
  expect(llamadas).toBeLessThanOrEqual(4);
  const avisos = await page.evaluate(() => window.avisos.map(({ texto }) => texto));
  expect(avisos.filter((texto) => texto === ui['p.singuardar'])).toHaveLength(1);
});

test('a challenge whose waiting result is rejected in the end can be played again after reopening the app', async ({ page }) => {
  let envios = 0;
  await page.route('**/api', (ruta) => {
    if (ruta.request().postDataJSON().op !== 'records.create') return ruta.continue();
    envios += 1;
    return ruta.fulfill(envios === 1 ? { status: 503, json: { code: 'network_error' } } : { status: 403, json: { code: 'forbidden' } });
  });
  await abrir(page);
  await empezarReto(page);
  await resolver(page, 1, 6);
  await expect(page.locator('.pt-final')).toContainText(ui['p.final.pendiente']);
  await expect.poll(() => banco.prefs.retos?.hechos?.prueba?.ganada).toBe(true);
  await volver(page);
  await expect.poll(() => envios).toBe(2);
  await expect.poll(() => banco.prefs.pendientes).toBeUndefined();
  await page.waitForTimeout(1500);
  await abrir(page);
  await page.locator('[data-pestana=hoy]').click();
  await expect(page.locator('[data-reto=prueba]')).toBeVisible();
  await expect(page.locator('[data-reto=prueba]')).not.toContainText(ui['p.reto.superado']);
  expect(banco.prefs.retos?.hechos?.prueba).toBeUndefined();
});

test('opening and leaving a game without playing writes no new version of it', async ({ page }) => {
  await abrir(page);
  await empezar(page);
  await numero(page, 1).click();
  await expect.poll(() => guardada()?.estado?.puestos).toBe(1);
  await abrir(page);
  const { fecha } = guardada();
  await seguir(page);
  await page.waitForTimeout(1200);
  await page.locator('[data-salir]').click();
  await page.waitForTimeout(1500);
  expect(guardada().fecha).toBe(fecha);
});

test('the settings changed in one tab survive the changes made in another one', async ({ page }) => {
  await abrir(page);
  const otra = await page.context().newPage();
  await abrir(otra);
  await empezar(otra);
  await otra.locator('[data-menu]').click();
  await otra.locator('.pt-menu .pt-fila', { hasText: 'Avisar si fallo' }).click();
  await expect.poll(() => banco.prefs.ajustes?.prueba?.orden).toBe(false);
  await empezar(page, 'sudoku');
  await expect.poll(() => banco.prefs.ajustes?.sudoku?.nivel).toBeTruthy();
  expect(banco.prefs.ajustes.prueba.orden).toBe(false);
});

test('a long game without connection is saved and recorded by itself when the connection comes back', async ({ page, context }) => {
  await page.clock.install();
  await abrir(page);
  await empezar(page);
  await page.clock.runFor(1000);
  await context.setOffline(true);
  for (let vuelta = 0; vuelta < 10; vuelta += 1) {
    await numero(page, 1).click();
    await page.clock.runFor(1000);
    await page.locator('[data-util=deshacer]').click();
    await page.clock.runFor(1000);
  }
  await resolver(page, 1, 3);
  await page.clock.runFor(2000);
  await expect(page.locator('.pt-final')).toContainText(ui['p.final.pendiente']);
  await context.setOffline(false);
  await expect.poll(async () => (await page.clock.runFor(1000), banco.marcas.length)).toBe(1);
  await expect.poll(async () => (await page.clock.runFor(1000), banco.prefs.pendientes)).toBeUndefined();
  expect(guardada()).toBeUndefined();
});

test('a result waiting from before does not erase the one that joins the queue meanwhile', async ({ page }) => {
  const vieja = { juego: 'sopa', nivel: 'facil', persona: 'owner', nombre: 'Sabela Rey', fecha: 1, dia: '2026-05-01', diario: false, ganada: true, tiempo: 9, pistas: 0, clave: 'libre|1|a|owner' };
  banco.prefs = { pendientes: [vieja] };
  let soltar;
  const suelta = new Promise((listo) => (soltar = listo));
  await page.route('**/api', async (ruta) => {
    const { op, args } = ruta.request().postDataJSON();
    if (op !== 'records.create') return ruta.continue();
    if (args.data.clave !== vieja.clave) return ruta.fulfill({ status: 503, json: { code: 'network_error' } });
    await suelta;
    return ruta.continue();
  });
  await abrir(page);
  await empezar(page);
  await resolver(page, 1, 3);
  await expect(page.locator('.pt-final')).toContainText(ui['p.final.pendiente']);
  soltar();
  await expect.poll(() => banco.marcas.length).toBe(1);
  await page.waitForTimeout(1500);
  expect(banco.prefs.pendientes.map(({ juego }) => juego)).toEqual(['prueba']);
});

test('the letter grid of a game left halfway stays in its language when the app changes language', async ({ page }) => {
  await abrir(page, { idioma: 'es' });
  await empezar(page, 'sopa');
  await page.locator('[data-util=pista]').click();
  await expect.poll(() => guardada('sopa')?.pistas).toBe(1);
  expect(guardada('sopa').idioma).toBe('es');
  const palabras = await page.locator('.sp-lista li').allTextContents();
  const letras = await page.locator('.sp-letra').allTextContents();
  await abrir(page, { idioma: 'en' });
  await seguir(page);
  await expect(page.locator('.sp-letra')).toHaveCount(letras.length);
  expect(await page.locator('.sp-lista li').allTextContents()).toEqual(palabras);
  expect(await page.locator('.sp-letra').allTextContents()).toEqual(letras);
});

test('the hidden word of a game left halfway stays in its language, keyboard included', async ({ page }) => {
  await abrir(page, { idioma: 'es' });
  await empezar(page, 'palabradia');
  for (const letra of 'canal') await page.locator(`[data-tecla="${letra}"]`).click();
  await page.locator('[data-tecla=enviar]').click();
  await expect.poll(() => guardada('palabradia')?.estado?.i).toBe('canal');
  await expect(page.locator('.pl-fila').nth(1)).toHaveClass(/pl-actual/);
  const pistas = await page.locator('.pl-fila').first().getAttribute('aria-label');
  await abrir(page, { idioma: 'en' });
  await seguir(page);
  await expect(page.locator('[data-tecla="ñ"]')).toBeVisible();
  const marcas = (texto) => texto.split(',').length;
  expect(marcas(await page.locator('.pl-fila').first().getAttribute('aria-label'))).toBe(marcas(pistas));
  for (const letra of 'silla') await page.locator(`[data-tecla="${letra}"]`).click();
  await page.locator('[data-tecla=enviar]').click();
  await expect.poll(() => guardada('palabradia')?.estado?.i).toBe('canal,silla');
});

test('the ranking of a word game only compares people who played in the same language, and says so', async ({ page }) => {
  await abrir(page);
  const dia = await page.evaluate(() => new Date().toLocaleDateString('sv'));
  const marca = (persona, nombre, idioma) => ({ juego: 'sopa', nivel: 'normal', persona, nombre, fecha: Date.now(), dia, diario: true, ganada: true, tiempo: 60, pistas: 0, clave: `reto|${dia}|sopa|normal|${persona}`, idioma });
  banco.marcas.push(marca('participant:ana', 'Ana Belén', 'es'), marca('participant:iago', 'Iago Souto', 'en'));
  await page.locator('[data-pestana=tabla]').click();
  await page.locator('.pt-lista-juegos').selectOption('sopa');
  for (const periodo of ['hoy', 'semana', 'siempre']) {
    await page.getByRole('radio', { name: ui[`p.periodo.${periodo}`] }).check();
    await expect(page.locator('.pt-tabla')).toContainText(ui['p.tabla.idioma'].replace('{idioma}', ui['p.idioma.es']));
    await expect(page.locator('.pt-tabla')).toContainText('Ana Belén');
    await expect(page.locator('.pt-tabla')).not.toContainText('Iago Souto');
  }
  await page.locator('.pt-lista-juegos').selectOption('sudoku');
  await expect(page.locator('.pt-tabla')).not.toContainText(ui['p.idioma.es']);
});

test('starting a challenge again keeps the clock and the hints, so solving it with help first gives nothing away', async ({ page }) => {
  await abrir(page);
  await empezarReto(page);
  await page.locator('[data-util=pista]').click();
  await numero(page, 1).click();
  await expect(page.locator('.pt-tiempo')).toHaveText(/^0:2\d$/);
  await reiniciar(page);
  await expect(page.locator('.mz-hoja').last()).toContainText(ui['p.reiniciar.reto']);
  await page.getByRole('button', { name: ui['p.reiniciar.si'], exact: true }).click();
  await expect(numero(page, 1)).toBeEnabled();
  await expect(page.locator('.pt-tiempo')).toHaveText(/^0:[23]\d$/);
  await resolver(page, 1, 6);
  await page.locator('.pt-final').waitFor();
  await expect.poll(() => banco.marcas.length).toBe(1);
  expect(banco.marcas[0].pistas).toBe(1);
  expect(banco.marcas[0].tiempo).toBeGreaterThanOrEqual(20);
});

test('the hidden word of the day cannot be started again to spend fewer tries', async ({ page }) => {
  await abrir(page);
  await empezarReto(page, 'palabradia');
  await page.locator('[data-menu]').click();
  await expect(page.locator('.pt-menu')).toBeVisible();
  await expect(page.getByRole('button', { name: ui['p.reiniciar'], exact: true })).toHaveCount(0);
});

test('a damaged saved game says so and lets the person start another one', async ({ page }) => {
  banco.prefs = { 'libre.klondike': { juego: 'klondike', diario: false, nivel: 'facil', semilla: 'x', ms: 1000, estado: { s: 3, j: '$$$$' }, antes: [], fecha: 1 } };
  await abrir(page);
  await seguir(page);
  await expect(page.locator('.pt-escena')).toContainText(ui['p.rota']);
  await page.locator('.pt-escena').getByRole('button', { name: ui['p.reiniciar'] }).click();
  await expect(page.locator('.sl-carta').first()).toBeVisible();
});

test('a game saved by another version of the app is announced, never opened broken nor erased', async ({ page }) => {
  await abrir(page);
  await empezar(page);
  await numero(page, 1).click();
  await expect.poll(() => guardada()?.estado?.puestos).toBe(1);
  await abrir(page);
  const ajena = { ...guardada(), v: '99.1' };
  banco.prefs = { 'libre.prueba': ajena };
  await abrir(page);
  await seguir(page);
  await expect(page.locator('.pt-escena')).toContainText(ui['p.otraversion']);
  await page.waitForTimeout(300);
  await page.locator('[data-salir]').click();
  await page.waitForTimeout(1200);
  expect(guardada()).toEqual(ajena);
  await seguir(page);
  await page.locator('.pt-escena').getByRole('button', { name: ui['p.reiniciar'] }).click();
  await expect(numero(page, 1)).toBeEnabled();
  await expect.poll(() => guardada()?.estado?.puestos).toBe(0);
  expect(guardada().v).not.toBe('99.1');
});

test('repeating once more after midnight a challenge already repeated plays the new one and counts', async ({ page }) => {
  await page.clock.install({ time: new Date(2027, 2, 9, 23, 50) });
  await abrir(page);
  await empezarReto(page);
  await resolver(page, 1, 6);
  await page.clock.runFor(3000);
  await page.locator('.pt-final').waitFor();
  await page.getByRole('button', { name: ui['p.final.repetir'] }).click();
  await expect(numero(page, 1)).toBeEnabled();
  await resolver(page, 1, 6);
  await page.clock.runFor(3000);
  await page.locator('.pt-final').waitFor();
  await page.clock.setSystemTime(MANANA);
  await page.getByRole('button', { name: ui['p.final.repetir'] }).click();
  await expect(numero(page, 1)).toBeEnabled();
  await resolver(page, 1, 6);
  await page.clock.runFor(3000);
  await expect.poll(() => banco.marcas.map(({ dia, diario }) => `${dia} ${diario}`)).toEqual(['2027-03-09 true', '2027-03-10 true']);
});

test('the streak follows the result that counts in the ranking, not a later one', async ({ page }) => {
  await abrir(page);
  await empezarReto(page);
  const dia = guardada('prueba', true)?.dia ?? (await page.evaluate(() => new Date().toLocaleDateString('sv')));
  banco.marcas.push({ juego: 'prueba', nivel: 'normal', persona: 'owner', nombre: 'Sabela Rey', fecha: 5, dia, diario: true, ganada: false, tiempo: 60, pistas: 0, clave: `reto|${dia}|prueba|normal|owner` });
  await resolver(page, 1, 6);
  await expect(page.locator('.pt-final')).toContainText(ui['p.final.yacontaba']);
  await expect(page.locator('.pt-final')).toContainText(ui['p.racha.nada']);
  await page.waitForTimeout(1200);
  expect(banco.prefs.racha).toBeUndefined();
});

test('the best streak ever is not forgotten when the oldest results are out of reach', async ({ page }) => {
  banco.prefs = { racha: { ultimo: '2025-01-01', dias: 3, mejor: 250 } };
  await abrir(page);
  await page.locator('[data-pestana=mias]').click();
  await expect(page.locator('.pt-cifras')).toContainText('250');
});

test('going back one day finds the challenge already done and keeps the one of the other day', async ({ page }) => {
  await page.clock.install({ time: MANANA });
  const hecha = { juego: 'prueba', nivel: 'normal', persona: 'owner', nombre: 'Sabela Rey', fecha: 5, dia: '2027-03-09', diario: true, ganada: true, tiempo: 60, pistas: 0, clave: 'reto|2027-03-09|prueba|normal|owner' };
  banco.marcas.push(hecha);
  await abrir(page);
  await empezarReto(page);
  await numero(page, 1).click();
  await page.clock.runFor(2000);
  await expect.poll(() => guardada('prueba', true)?.dia).toBe('2027-03-10');
  await page.locator('[data-salir]').click();
  await page.clock.setSystemTime(new Date(2027, 2, 9, 12));
  await volver(page);
  await page.locator('[data-pestana=hoy]').click();
  await expect(page.locator('[data-reto=prueba]')).toContainText(ui['p.reto.superado']);
  await page.locator('[data-pestana=jugar]').click();
  await page.clock.runFor(3000);
  expect(guardada('prueba', true)?.dia).toBe('2027-03-10');
});

test('the keyboard focus goes into the game and comes back to the lobby', async ({ page }) => {
  await abrir(page);
  await page.locator('[data-juego=prueba]').click();
  await page.locator('.pt-ficha .mz-primario').focus();
  await page.keyboard.press('Enter');
  await numero(page, 1).waitFor();
  await expect(page.locator('.pt-escena')).toBeFocused();
  await expect(page.locator('.pt-escena')).toHaveAttribute('aria-label', /Cuenta hasta/);
  await page.locator('[data-salir]').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#pt-panel')).toBeFocused();
});

test('the screen is only kept awake during a game', async ({ page }) => {
  await abrir(page);
  const despierta = () => page.evaluate(() => window.despierta);
  await empezar(page);
  await expect.poll(despierta).toBe(true);
  await resolver(page, 1, 3);
  await expect.poll(despierta).toBe(false);
  await page.locator('.pt-final').waitFor();
  await page.getByRole('button', { name: ui['p.final.otra'] }).click();
  await numero(page, 1).waitFor();
  await expect.poll(despierta).toBe(true);
  await page.locator('[data-salir]').click();
  await expect.poll(despierta).toBe(false);
});
