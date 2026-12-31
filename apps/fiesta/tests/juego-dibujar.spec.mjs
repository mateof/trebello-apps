import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { expect, MEDIDAS, test } from './mesa.mjs';

const Trazos = runInNewContext(`${readFileSync(new URL('../code/trazos.js', import.meta.url), 'utf8')};Trazos`);
const JUGADAS_POR_MINUTO = 60;

function hastaDibujar(juego, asiento) {
  while (juego.ve(0).artist !== asiento || juego.ve(0).phase !== 'choose') {
    const { artist } = juego.ve(0);
    if (juego.ve(0).phase === 'choose') juego.juega(artist, { type: 'choose', index: 0 });
    for (let i = 0; i < juego.sala.seats.length; i += 1) if (i !== artist && juego.ve(0).phase === 'draw') juego.juega(i, { type: 'guess', text: juego.ve(artist).word });
    juego.todos({ type: 'continue' });
  }
}

async function empiezo(juego) {
  hastaDibujar(juego, 0);
  await juego.marco.locator('.db-palabra').first().tap();
  await expect(juego.marco.locator('.db-mio')).toBeVisible();
}

async function traza(juego, puntos, pausa = 0) {
  const caja = await juego.marco.locator('.db-papel').boundingBox();
  const en = ([x, y]) => [caja.x + x * caja.width, caja.y + y * caja.height];
  await juego.page.mouse.move(...en(puntos[0]));
  await juego.page.mouse.down();
  for (const punto of puntos.slice(1)) {
    await juego.page.mouse.move(...en(punto), { steps: 4 });
    if (pausa) await juego.page.waitForTimeout(pausa);
  }
  await juego.page.mouse.up();
}

const vuelta = (x, y, radio, pasos = 16) => Array.from({ length: pasos + 1 }, (_nada, i) => [x + radio * Math.cos((i / pasos) * Math.PI * 2), y + radio * Math.sin((i / pasos) * Math.PI * 2)]);
const huella = (juego) => juego.marco.locator('.db-papel canvas').first().evaluate((lienzo) => {
  const muestra = document.createElement('canvas');
  muestra.width = 32;
  muestra.height = 32;
  const g = muestra.getContext('2d');
  g.drawImage(lienzo, 0, 0, 32, 32);
  return [...g.getImageData(0, 0, 32, 32).data];
});
const lejos = (a, b) => Math.max(...a.map((valor, i) => Math.abs(valor - b[i])));

test('strokes survive the compact code point by point, with long jumps too', () => {
  const puntos = [[0, 0], [1023, 1023], [1020, 1000], [990, 1044 - 60], [512, 3], [513, 3], [511, 40]].map(([x, y]) => ({ x, y }));
  const leido = Trazos.leer(Trazos.nuevo(5, 2, puntos));
  expect(JSON.parse(JSON.stringify(leido))).toEqual({ color: 5, grosor: 2, puntos });
  const [primera, segunda] = [puntos.slice(0, 3), puntos.slice(3)];
  const aTrozos = Trazos.nuevo(5, 2, primera) + Trazos.codificar(segunda, primera.at(-1));
  expect(JSON.parse(JSON.stringify(Trazos.leer(aTrozos).puntos))).toEqual(puntos);
});

test('simplifying a curve drops most points and never strays over two units', () => {
  const curva = Array.from({ length: 400 }, (_nada, i) => ({ x: Math.round(512 + 400 * Math.cos(i / 60)), y: Math.round(512 + 300 * Math.sin(i / 40)) }));
  const pocos = Trazos.simplificar(curva);
  expect(pocos.length).toBeLessThan(120);
  const distancia = (punto) => Math.min(...pocos.slice(1).map((b, i) => {
    const a = pocos[i];
    const largo = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const t = Math.max(0, Math.min(1, ((punto.x - a.x) * (b.x - a.x) + (punto.y - a.y) * (b.y - a.y)) / largo ** 2));
    return Math.hypot(a.x + t * (b.x - a.x) - punto.x, a.y + t * (b.y - a.y) - punto.y);
  }));
  expect(Math.max(...curva.map(distancia))).toBeLessThan(2.5);
});

for (const [ancho, alto] of MEDIDAS) {
  test(`the paper, the tools and the guess box fit with eight seats at ${ancho}x${alto}`, async ({ abrir }) => {
    const juego = await abrir('dibujar', { tam: [ancho, alto], asientos: 8 });
    await empiezo(juego);
    await juego.cabe('.db-papel', '.db-util', '.db-lema');
    juego.sala.seats.slice(1).forEach((_asiento, i) => juego.juega(i + 1, { type: 'guess', text: juego.ve(0).word }));
    await expect(juego.marco.locator('.db-fin')).toBeVisible();
    await juego.cabe('.db-fin > div', '.gr-puntos li');
    juego.todos({ type: 'continue' });
    juego.juega(juego.ve(0).artist, { type: 'choose', index: 2 });
    await expect(juego.marco.locator('.gr-linea')).toBeVisible();
    await juego.cabe('.db-papel', '.gr-linea', '.gr-enviar', '.db-lema', '.db-huecos i');
  });
}

test('what the artist draws reaches the table whole, and undo and clear too', async ({ abrir }) => {
  const juego = await abrir('dibujar', { asientos: 3 });
  await empiezo(juego);
  await traza(juego, [[0.2, 0.2], [0.8, 0.2], [0.8, 0.8], [0.2, 0.8], [0.2, 0.2]]);
  await juego.boton('Rellenar').tap();
  await traza(juego, [[0.5, 0.5]]);
  await expect.poll(() => juego.ve(1).strokes.map((trazo) => trazo[0]).join('')).toBe('sf');
  await juego.boton('Deshacer').tap();
  await expect.poll(() => juego.ve(1).strokes.length).toBe(1);
  await juego.boton('Borrar todo').tap();
  await expect.poll(() => juego.ve(1).strokes.at(-1)).toBe('x');
  await juego.boton('Deshacer').tap();
  await expect.poll(() => juego.ve(1).strokes.map((trazo) => trazo[0]).join('')).toBe('s');
  await juego.boton('Deshacer').tap();
  await expect.poll(() => juego.ve(1).strokes).toEqual([]);
  await expect(juego.boton('Deshacer')).toBeDisabled();
});

test('coming back after a cut shows the same drawing to the artist', async ({ abrir }) => {
  const juego = await abrir('dibujar', { asientos: 3 });
  await empiezo(juego);
  await traza(juego, vuelta(0.5, 0.5, 0.3));
  await juego.boton('Rellenar').tap();
  await traza(juego, [[0.5, 0.5]]);
  await expect.poll(() => juego.ve(1).strokes.length).toBe(2);
  const antes = await huella(juego);
  await juego.marco.locator('body').evaluate(() => location.reload());
  await juego.ampliar();
  await expect(juego.marco.locator('.db-mio')).toBeVisible();
  await expect.poll(async () => lejos(await huella(juego), antes)).toBeLessThan(12);
  await traza(juego, [[0.1, 0.1], [0.3, 0.1]]);
  await expect.poll(() => juego.ve(1).strokes.length).toBe(3);
});

test('someone who guesses sees the drawing grow and ends with exactly the same picture', async ({ abrir }) => {
  const juego = await abrir('dibujar', { asientos: 3 });
  const { artist } = juego.ve(0);
  const autor = artist === 0 ? 1 : artist;
  hastaDibujar(juego, autor);
  juego.juega(autor, { type: 'choose', index: 0 });
  await expect(juego.marco.locator('.gr-linea')).toBeVisible();
  const puntos = vuelta(0.5, 0.5, 0.35, 30).map(([x, y]) => ({ x: Math.round(x * 1023), y: Math.round(y * 1023) }));
  const mitad = puntos.slice(0, 16);
  juego.juega(autor, { type: 'draw', n: 1, ms: 1100, ops: [Trazos.nuevo(3, 1, mitad)] });
  juego.juega(autor, { type: 'draw', n: 2, ms: 1100, ops: [`c${Trazos.codificar(puntos.slice(16), mitad.at(-1))}`, Trazos.mancha(5, { x: 512, y: 512 })] });
  await juego.page.waitForTimeout(3000);
  const animado = await huella(juego);
  await juego.marco.locator('body').evaluate(() => location.reload());
  await juego.ampliar();
  await expect(juego.marco.locator('.gr-linea')).toBeVisible();
  await expect.poll(async () => lejos(await huella(juego), animado)).toBeLessThan(12);
});

const lleno = () => Array.from({ length: 40 }, (_nada, i) => Trazos.mancha(1 + (i % 13), { x: 12, y: 12 }));
const rayas = () => Array.from({ length: 20 }, (_nada, i) => Trazos.nuevo(1, 0, vuelta(0.5, 0.5, 0.02 * (i + 2), 60).map(([x, y]) => ({ x: Math.round(x * 1023), y: Math.round(y * 1023) }))));

test('coming in with the paper full of fills never freezes the screen and ends with the whole drawing', async ({ abrir, page }) => {
  await page.addInitScript(() => {
    window.largas = [];
    new PerformanceObserver((lista) => window.largas.push(...lista.getEntries().map(({ startTime, duration }) => ({ startTime, duration })))).observe({ type: 'longtask', buffered: true });
  });
  const juego = await abrir('dibujar', { asientos: 3 });
  const autor = juego.ve(0).artist || 1;
  hastaDibujar(juego, autor);
  juego.juega(autor, { type: 'choose', index: 0 });
  juego.juega(autor, { type: 'draw', n: 1, ms: 100, ops: rayas() });
  juego.juega(autor, { type: 'draw', n: 2, ms: 100, ops: lleno() });
  await juego.marco.locator('body').evaluate(() => location.reload());
  await juego.ampliar();
  await expect(juego.marco.locator('.gr-linea')).toBeVisible();
  const esperado = Trazos.COLORES[1 + (39 % 13)];
  const tarda = await juego.marco.locator('.db-papel canvas').first().evaluate(async (lienzo, color) => {
    const g = lienzo.getContext('2d');
    while (`#${[...g.getImageData(12, 12, 1, 1).data].slice(0, 3).map((n) => n.toString(16).padStart(2, '0')).join('')}` !== color) await new Promise((listo) => setTimeout(listo, 20));
    return { fin: performance.now(), largas: window.largas.map(({ duration }) => duration) };
  }, esperado);
  test.info().annotations.push({ type: 'entrada', description: JSON.stringify(tarda) });
  expect(Math.max(0, ...tarda.largas)).toBeLessThan(400);
});

test('who guesses sees the paper wiped at once and the drawing back if it is undone', async ({ abrir }) => {
  const juego = await abrir('dibujar', { asientos: 3 });
  const autor = juego.ve(0).artist || 1;
  hastaDibujar(juego, autor);
  juego.juega(autor, { type: 'choose', index: 0 });
  await expect(juego.marco.locator('.gr-linea')).toBeVisible();
  const limpio = await huella(juego);
  juego.juega(autor, { type: 'draw', n: 1, ms: 100, ops: rayas() });
  await expect.poll(async () => lejos(await huella(juego), limpio)).toBeGreaterThan(40);
  juego.juega(autor, { type: 'draw', n: 2, ms: 100, ops: ['x'] });
  await expect.poll(async () => lejos(await huella(juego), limpio)).toBe(0);
  juego.juega(autor, { type: 'draw', n: 3, ms: 100, ops: ['u'] });
  await expect.poll(async () => lejos(await huella(juego), limpio)).toBeGreaterThan(40);
});

test('the paint pot stops at forty fills, says so and the paper can be wiped', async ({ abrir }) => {
  const juego = await abrir('dibujar', { asientos: 3 });
  await empiezo(juego);
  juego.juega(0, { type: 'draw', n: 1, ms: 100, ops: lleno() });
  await expect(juego.boton('Deshacer')).toBeEnabled();
  await juego.boton('Rellenar').tap();
  await traza(juego, [[0.5, 0.5]]);
  await expect(juego.marco.getByText('No cabe más pintura').first()).toBeVisible();
  await juego.boton('Borrar todo').tap();
  await expect.poll(() => juego.ve(1).strokes.at(-1)).toBe('x');
  await traza(juego, [[0.5, 0.5]]);
  await expect.poll(() => juego.ve(1).strokes.length).toBe(1);
});

test('the pencil stops before the ink runs out, so wiping the paper is never lost', async ({ abrir }) => {
  const juego = await abrir('dibujar', { asientos: 3 });
  await empiezo(juego);
  for (let n = 1; n <= 6; n += 1) juego.juega(0, { type: 'draw', n, ms: 100, ops: [`s$#${'%'.repeat(6400)}`] });
  await expect(juego.boton('Deshacer')).toBeEnabled();
  await traza(juego, [[0.2, 0.2], [0.6, 0.6]]);
  await expect(juego.marco.getByText('No cabe más pintura').first()).toBeVisible();
  expect(juego.ve(1).strokes).toHaveLength(6);
  await juego.boton('Borrar todo').tap();
  await expect.poll(() => juego.ve(1).strokes.at(-1)).toBe('x');
});

test('guessing: a near miss warns only its author and a hit hides the box', async ({ abrir }) => {
  const juego = await abrir('dibujar', { asientos: 3 });
  const autor = juego.ve(0).artist || 1;
  hastaDibujar(juego, autor);
  juego.juega(autor, { type: 'choose', index: 0 });
  const { word } = juego.ve(autor);
  juego.sala.mesa.state.word = 'castillo';
  await juego.marco.locator('.gr-linea input').fill('castilla');
  await juego.boton('Enviar').tap();
  await expect(juego.marco.locator('.db-dichos')).toContainText('¡casi!');
  expect(JSON.stringify(juego.ve([1, 2].find((i) => i !== autor)).feed)).not.toContain('castilla');
  await juego.marco.locator('.gr-linea input').fill('El CASTILLO');
  await juego.boton('Enviar').tap();
  await expect(juego.marco.getByText('¡Acertaste! Espera al resto')).toBeVisible();
  await expect(juego.marco.locator('.db-lema')).toHaveText('castillo');
  expect(word).toBeTruthy();
});

test('a keyboard draws a line', async ({ abrir }) => {
  const juego = await abrir('dibujar', { asientos: 3 });
  await empiezo(juego);
  await juego.marco.locator('.db-papel').focus();
  await juego.page.keyboard.press(' ');
  for (let i = 0; i < 6; i += 1) await juego.page.keyboard.press('ArrowRight');
  await juego.page.keyboard.press(' ');
  await expect.poll(() => juego.ve(1).strokes.length).toBe(1);
  expect(Trazos.leer(juego.ve(1).strokes[0]).puntos.at(-1).x).toBeGreaterThan(600);
});

test('a frantic drawing over a slow network spends under sixty plays a minute and loses nothing', async ({ abrir }) => {
  test.setTimeout(180000);
  const juego = await abrir('dibujar', { asientos: 3, opciones: { seconds: 120 } });
  await juego.page.route('**/api**', async (ruta) => {
    await new Promise((listo) => setTimeout(listo, 180));
    await ruta.continue();
  });
  await empiezo(juego);
  const enviadas = [];
  const actuar = juego.banco.salas.actuar.bind(juego.banco.salas);
  juego.banco.salas.actuar = (sala, quien, accion) => {
    if (accion.type === 'draw') enviadas.push({ cuando: Date.now(), bytes: JSON.stringify(accion).length });
    return actuar(sala, quien, accion);
  };
  const inicio = Date.now();
  const trazos = await juego.marco.locator('.db-papel').evaluate(async (papel) => {
    papel.setPointerCapture = () => {};
    const caja = papel.getBoundingClientRect();
    const tocar = (tipo, x, y) => papel.dispatchEvent(new PointerEvent(tipo, { pointerId: 7, bubbles: true, cancelable: true, clientX: caja.left + x * caja.width, clientY: caja.top + y * caja.height }));
    const fin = performance.now() + 40000;
    let hechos = 0;
    while (performance.now() < fin) {
      const [x, y] = [0.2 + ((hechos * 7) % 10) * 0.06, 0.2 + ((hechos * 3) % 10) * 0.06];
      const cuadros = hechos % 5 ? 12 : 90;
      tocar('pointerdown', x + 0.12, y);
      for (let i = 1; i <= cuadros; i += 1) {
        await new Promise((listo) => requestAnimationFrame(listo));
        tocar('pointermove', x + 0.12 * Math.cos(i / 3), y + 0.12 * Math.sin(i / 3));
      }
      tocar('pointerup', x, y);
      hechos += 1;
    }
    return hechos;
  });
  const minutos = (Date.now() - inicio) / 60000;
  await expect.poll(() => juego.ve(1).strokes.length, { timeout: 15000 }).toBe(trazos);
  const ritmo = enviadas.length / minutos;
  test.info().annotations.push({ type: 'gasto', description: `${ritmo.toFixed(1)} jugadas por minuto, ${trazos} trazos, la mayor de ${Math.max(...enviadas.map(({ bytes }) => bytes))} bytes, vista de ${JSON.stringify(juego.ve(1)).length} bytes` });
  expect(ritmo).toBeGreaterThan(20);
  expect(ritmo).toBeLessThanOrEqual(JUGADAS_POR_MINUTO);
  expect(Math.max(...enviadas.map(({ bytes }) => bytes))).toBeLessThan(8192);
});

test('a whole game is played by hand, drawing and guessing, until someone wins', async ({ abrir }) => {
  const juego = await abrir('dibujar', { asientos: 3, opciones: { rounds: 1 } });
  for (let dibujo = 1; dibujo <= 3; dibujo += 1) {
    const { artist } = juego.ve(0);
    if (artist === 0) {
      await juego.marco.locator('.db-palabra').nth(1).tap();
      await traza(juego, vuelta(0.5, 0.5, 0.3));
      await expect.poll(() => juego.ve(1).strokes.length).toBe(1);
    } else {
      juego.juega(artist, { type: 'choose', index: 1 });
      await juego.marco.locator('.gr-linea input').fill(juego.ve(artist).word);
      await juego.boton('Enviar').tap();
      await expect.poll(() => juego.ve(artist).solved).toEqual([0]);
    }
    const { word } = juego.ve(artist);
    for (const i of [1, 2]) if (i !== artist) juego.juega(i, { type: 'guess', text: word });
    await expect(juego.marco.locator('.db-fin')).toContainText(word);
    await juego.boton('Seguir').tap();
    await expect.poll(() => juego.ve(0).waiting.includes(0)).toBe(false);
    for (const i of [1, 2]) juego.juega(i, { type: 'continue' });
  }
  await expect(juego.boton('Revancha')).toBeVisible({ timeout: 20000 });
  expect(Math.max(...juego.sala.result.scores)).toBeGreaterThan(10);
});
