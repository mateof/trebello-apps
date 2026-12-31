import { expect, test } from '../../../tests/harness/fixtures.mjs';
import { motor } from './apoyo.mjs';

const APP = 'pasatiempos';
const { MotorSudoku: M } = motor('MotorSudoku', 'motor-sudoku');
const { MotorParejas: P, Azar } = motor('MotorParejas', 'motor-parejas');
const hoy = () => new Date().toLocaleDateString('sv');
const marcaDe = (persona, extra = {}) => ({ juego: 'parejas', nivel: 'facil', persona, nombre: 'Noa', fecha: Date.now(), dia: hoy(), diario: true, ganada: true, tiempo: 60, puntos: 700, pistas: 0, clave: `reto|${hoy()}|parejas|facil|${persona}`, ...extra });

function comoRol(context, base, rol) {
  const headers = { Origin: base, 'Content-Type': 'application/json', 'X-Trebello-View-As': `roles:${rol}` };
  return async (method, ruta, data) => {
    const respuesta = await context.request.fetch(base + ruta, { method, headers, data });
    return { estado: respuesta.status(), cuerpo: await respuesta.json() };
  };
}

test('a finished game leaves one result in the panel and the ranking shows it', async ({ page, trebello }) => {
  const { ui } = trebello.texts(APP);
  const slug = await trebello.install(APP);
  const { frame } = await trebello.open(slug, 'jugar', { custom: true });
  await trebello.tap(frame.locator('[data-juego=sudoku]'));
  await frame.getByRole('button', { name: ui('p.ficha.reto'), exact: true }).click();
  const final = frame.getByRole('heading', { name: ui('p.final.bien') });
  await frame.locator('[data-util=pista]').click();
  const dadas = (await frame.locator('.sd-celda').allTextContents()).map((cifra) => (/^\d$/.test(cifra) ? Number(cifra) : 0));
  const [solucion] = M.soluciones(dadas, 1);
  for (const [celda, dada] of dadas.entries()) {
    if (dada) continue;
    await frame.locator(`[data-celda="${celda}"]`).click();
    await page.keyboard.press(String(solucion[celda]));
  }
  await expect(final).toBeVisible();
  await expect.poll(async () => (await trebello.records(slug, 'marcas')).length).toBe(1);
  const [{ data }] = await trebello.records(slug, 'marcas');
  expect(data).toMatchObject({ juego: 'sudoku', diario: true, ganada: true, persona: 'owner', dia: hoy() });
  expect(data.pistas).toBeGreaterThan(0);
  await trebello.open(slug, 'jugar', { custom: true });
  await frame.locator('[data-pestana=tabla]').click();
  await expect(frame.getByRole('tabpanel')).toContainText(data.nombre);
  await page.waitForTimeout(300);
  trebello.expectNoErrors();
});

test('a challenge already finished on another device is not counted twice nor kept waiting', async ({ trebello }) => {
  const { ui } = trebello.texts(APP);
  const slug = await trebello.install(APP);
  const { frame } = await trebello.open(slug, 'jugar', { custom: true });
  await trebello.tap(frame.locator('[data-juego=parejas]'));
  await frame.getByRole('button', { name: ui('p.ficha.reto'), exact: true }).click();
  await frame.locator('.pj-carta').first().waitFor();
  const cuantas = await frame.locator('.pj-carta').count();
  const nivel = Object.keys(P.NIVELES).find((id) => P.NIVELES[id].columnas * P.NIVELES[id].filas === cuantas);
  await trebello.create(slug, 'marcas', marcaDe('owner', { nivel, clave: `reto|${hoy()}|parejas|${nivel}|owner` }));
  const reparto = P.repartir(Azar.semillaDelReto('parejas', hoy(), nivel), nivel, 24);
  for (const cual of new Set(reparto)) {
    await frame.locator(`[data-carta="${reparto.indexOf(cual)}"]`).click();
    await frame.locator(`[data-carta="${reparto.lastIndexOf(cual)}"]`).click();
  }
  await expect(frame.locator('.pt-final')).toContainText(ui('p.final.yacontaba'));
  expect(await trebello.records(slug, 'marcas')).toHaveLength(1);
});

test('a player can only add results under their own name, once per challenge, and never change them', async ({ context, trebello }) => {
  const slug = await trebello.install(APP);
  const llamar = comoRol(context, trebello.base, 'jugador');
  const crear = (data) => llamar('POST', `/api/a/${slug}/c/marcas`, { data });
  const yo = 'owner-as:jugador';
  const { estado, cuerpo: mia } = await crear(marcaDe(yo));
  expect(estado).toBe(201);
  expect((await crear(marcaDe(yo, { puntos: 9999 }))).estado).toBeGreaterThanOrEqual(400);
  expect((await crear(marcaDe('owner'))).estado).toBe(403);
  expect((await crear(marcaDe(yo, { clave: 'otra' }))).estado).toBe(403);
  expect((await llamar('PATCH', `/api/a/${slug}/c/marcas/${mia.id}`, { data: { puntos: 9999 }, expectedVersion: mia.version })).estado).toBe(403);
  expect(await trebello.records(slug, 'marcas')).toHaveLength(1);
});

test('a reader sees the results but cannot add any', async ({ context, trebello }) => {
  const slug = await trebello.install(APP);
  await trebello.seed(APP, slug);
  const llamar = comoRol(context, trebello.base, 'consulta');
  const { cuerpo } = await llamar('POST', `/api/a/${slug}/c/marcas/query`, { limit: 50 });
  expect(cuerpo.items).toHaveLength(trebello.sample(APP).records.length);
  expect((await llamar('POST', `/api/a/${slug}/c/marcas`, { data: marcaDe('owner-as:consulta') })).estado).toBe(403);
});
