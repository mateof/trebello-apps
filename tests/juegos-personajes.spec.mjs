import { expect, test } from '@playwright/test';
import { Banco } from '../tools/juegos-banco.mjs';
import { LOCALES, sharedTexts } from '../tools/source.mjs';
import { lobbyClashes } from './harness/games-geometry.mjs';

const textos = Object.fromEntries(LOCALES.map((idioma) => [idioma, sharedTexts('shared:juegos/i18n', idioma)]));
const SIN_PERSONAJES = { avatares: 'no' };
const DE_LA_MESA = ['fox', 'cat+glasses', 'owl', 'panda+scarf'];

let banco;
let base;
let errores;

test.beforeEach(async ({ page }) => {
  errores = [];
  page.on('pageerror', (error) => errores.push(error.message));
  banco = new Banco();
  base = `http://127.0.0.1:${await banco.escuchar()}`;
});

test.afterEach(async () => {
  await banco.cerrar();
  expect(errores).toEqual([]);
});

async function abrir(page, datos, [ancho, alto] = [360, 640]) {
  await page.setViewportSize({ width: ancho, height: alto });
  await page.goto(`${base}/?${new URLSearchParams({ app: 'tablero', solo: 1, tam: `${ancho}x${alto}`, semilla: 3, ritmo: 1e9, ...datos })}`);
  const marco = page.frameLocator('iframe').first();
  await marco.locator('.mz-vista').waitFor();
  return marco;
}

const laSala = () => [...banco.salas.salas.values()][0];
const personajes = (marco, donde) => marco.locator(`${donde} .t-face`).evaluateAll((caras) => caras.map((cara) => cara.dataset.personaje));
const boton = (marco, idioma = 'es') => marco.getByRole('button', { name: textos[idioma]['m.personaje'], exact: true });
const elige = (marco, avatar) => marco.locator('body').evaluate((_nodo, valor) => (window.personajeElegido = valor), avatar);
const ranking = (marco) => marco.getByRole('tab', { name: textos.es['m.tira.clasificacion'] }).click();
const colores = (cara) => cara.evaluate((nodo) => {
  const sonda = nodo.ownerDocument.createElement('i');
  sonda.style.color = getComputedStyle(nodo).getPropertyValue('--a');
  nodo.ownerDocument.body.append(sonda);
  const asiento = getComputedStyle(sonda).color;
  sonda.remove();
  return { aro: getComputedStyle(nodo).borderTopColor, asiento, fondo: getComputedStyle(nodo).backgroundColor };
});

const ESCENAS = [
  ['the chairs of the lobby', { juego: 'oca', fase: 'espera', asientos: 4, llena: 1 }, '.mz-ronda', DE_LA_MESA, 'false'],
  ['the seats of the game', { juego: 'oca', fase: 'partida', asientos: 4 }, '.mz-asiento', DE_LA_MESA, 'false'],
  ['the open tables', { app: 'baraja' }, '.mz-puestos', ['panda+scarf', 'frog', 'astronaut'], 'true'],
];

for (const [lugar, datos, donde, esperados, sinComplemento] of ESCENAS) {
  test(`${lugar} show the character of each person, and the initials in an older Trebello`, async ({ page }) => {
    const marco = await abrir(page, datos);
    if (datos.app) await marco.getByRole('tab').nth(1).click();
    await expect(marco.locator(`${donde} .t-face`)).toHaveCount(esperados.length);
    expect((await personajes(marco, donde)).sort()).toEqual([...esperados].sort());
    expect(await marco.locator(`${donde} .t-face`).first().getAttribute('data-sencillo'), 'small faces go without extras').toBe(sinComplemento);
    const antiguo = await abrir(page, { ...datos, ...SIN_PERSONAJES });
    if (datos.app) await antiguo.getByRole('tab').nth(1).click();
    await expect(antiguo.locator(donde).first()).toContainText(/[A-Z]/);
    await expect(antiguo.locator('.t-face')).toHaveCount(0);
  });
}

test('who watches, the chat and the end show the characters, and the initials in an older Trebello', async ({ page }) => {
  for (const sin of [{}, SIN_PERSONAJES]) {
    const marco = await abrir(page, { juego: 'oca', fase: 'partida', asientos: 3, mirones: 2, ...sin });
    const caras = (donde, esperados, iniciales) => (sin.avatares ? expect(marco.locator(donde)).toHaveText(iniciales) : expect.poll(() => personajes(marco, donde)).toEqual(esperados));
    await marco.locator('.mz-barra button').first().click();
    await marco.getByRole('button', { name: /2/ }).filter({ hasText: /mir/i }).click();
    await expect(marco.locator('.mz-mirones li')).toHaveCount(2);
    await caras('.mz-mirones .mz-cara', [banco.salas.personas.get('m1'), banco.salas.personas.get('m2')].map(({ avatar }) => avatar), ['NP', 'A']);
    await page.keyboard.press('Escape');
    await expect(marco.locator('.mz-hoja')).toHaveCount(0);
    banco.salas.mensaje(laSala(), 'p2', 'text', 'Hola');
    await expect(marco.locator('.mz-charla li')).toContainText(['Lola FerreiroHola']);
    expect(await personajes(marco, '.mz-charla')).toEqual(sin.avatares ? [] : ['cat+glasses']);
    laSala().forzado = { winners: [0], draw: false, scores: [30, 20, 10], reason: 'finished' };
    banco.salas.trasJugada(laSala());
    await expect(marco.locator('.mz-marcador li')).toHaveCount(3);
    await caras('.mz-marcador .mz-cara', ['fox', 'cat+glasses', 'owl'], ['SR', 'LF', 'X']);
  }
});

test('the ranking shows the characters in the podium and in the table', async ({ page }) => {
  const marco = await abrir(page, {});
  await ranking(marco);
  await expect(marco.locator('.mz-podio .t-face')).toHaveCount(3);
  await expect(marco.locator('.mz-tabla tbody tr').first().locator('.t-face')).toHaveCount(1);
  const nombres = await marco.locator('.mz-podio li > strong, .mz-tabla td:nth-child(2)').allTextContents();
  const suyos = nombres.map((nombre) => [...banco.salas.personas.values()].find(({ name }) => name === nombre).avatar);
  expect([...(await personajes(marco, '.mz-podio')), ...(await personajes(marco, '.mz-tabla'))]).toEqual(suyos);
});

test('whoever Trebello leaves out of the ranking keeps the initials', async ({ page }) => {
  const marco = await abrir(page, { soloyo: 1 });
  await ranking(marco);
  await expect(marco.locator('.mz-podio li')).toHaveCount(3);
  await expect(marco.locator('.mz-podio .t-face, .mz-tabla .t-face')).toHaveCount(1);
  const sinPersonaje = await marco.locator('.mz-podio .mz-cara:not(:has(.t-face)), .mz-tabla .mz-cara:not(:has(.t-face))').allTextContents();
  expect(sinPersonaje.length).toBeGreaterThan(1);
  for (const iniciales of sinPersonaje) expect(iniciales).toMatch(/^[A-ZÁÉÍÓÚÑ]{1,2}$/);
});

test('a ranking whose characters do not arrive is shown with the initials', async ({ page }) => {
  const marco = await abrir(page, {});
  banco.corte = new Set(['avatars']);
  await ranking(marco);
  await expect(marco.locator('.mz-podio .mz-cara')).toHaveText([/^[A-Z]{1,2}$/, /^[A-Z]{1,2}$/, /^[A-Z]{1,2}$/]);
});

test('machines are still robots with any Trebello', async ({ page }) => {
  for (const sin of [{}, SIN_PERSONAJES]) {
    const marco = await abrir(page, { juego: 'oca', fase: 'espera', asientos: 3, maquinas: 1, llena: 1, ...sin });
    await marco.locator('body').evaluate(() => {});
    const sala = laSala();
    banco.salas.salir(sala, 'p3');
    banco.salas.completar(sala, 'p1', banco.juegos.find(({ id }) => id === 'oca').bots.levels[0]);
    await expect(marco.locator('.mz-maquina .mz-cara svg').first()).toBeVisible();
    await expect(marco.locator('.mz-maquina .t-face')).toHaveCount(0);
    banco.salas.empezar(sala);
    await expect(marco.locator('.mz-escena')).toBeVisible();
    await expect(marco.locator('.mz-asiento.mz-maquina')).toHaveCount(1);
    await expect(marco.locator('.mz-asiento.mz-maquina .t-face')).toHaveCount(0);
  }
});

for (const juego of ['parchis', 'backgammon']) {
  test(`the ring and the background of a character follow the colour its seat has in ${juego}`, async ({ page }) => {
    const marco = await abrir(page, { juego, fase: 'espera', asientos: 2, llena: 1 });
    const enEspera = await colores(marco.locator('.mz-ronda .t-face').nth(1));
    expect(enEspera.aro).toBe(enEspera.asiento);
    banco.salas.empezar(laSala());
    await expect(marco.locator('.mz-escena')).toBeVisible();
    await page.waitForTimeout(600);
    const caras = marco.locator('.mz-asiento .t-face');
    await expect(caras).toHaveCount(2);
    const vistos = [await colores(caras.nth(0)), await colores(caras.nth(1))];
    for (const { aro, asiento, fondo } of vistos) {
      expect(aro).toBe(asiento);
      expect(fondo).not.toBe('rgba(0, 0, 0, 0)');
    }
    expect(vistos[0].aro).not.toBe(vistos[1].aro);
    const antes = await caras.nth(0).elementHandle();
    await caras.nth(0).evaluate((cara) => cara.closest('[style*="--a"]').style.setProperty('--a', 'rgb(1, 2, 3)'));
    expect((await colores(caras.nth(0))).aro).toBe('rgb(1, 2, 3)');
    expect(await antes.evaluate((cara) => cara.isConnected)).toBe(true);
  });
}

for (const [fase, donde] of [['salon', '.mz-cartel'], ['espera', '.mz-ronda']]) {
  test(`«Your character» in the ${fase} changes the drawing at once and without reloading`, async ({ page }) => {
    const marco = await abrir(page, { juego: 'oca', fase, asientos: 4 });
    await expect(boton(marco)).toBeVisible();
    await expect(boton(marco).locator('.t-face')).toHaveAttribute('data-personaje', 'fox');
    await marco.locator('body').evaluate((nodo) => (nodo.dataset.misma = 'si'));
    await elige(marco, 'dragon+crown');
    await boton(marco).click();
    await expect(boton(marco).locator('.t-face')).toHaveAttribute('data-personaje', 'dragon+crown');
    if (fase === 'espera') await expect.poll(() => personajes(marco, donde)).toContain('dragon+crown');
    await elige(marco, null);
    await boton(marco).click();
    await page.waitForTimeout(300);
    await expect(boton(marco).locator('.t-face')).toHaveAttribute('data-personaje', 'dragon+crown');
    await expect(marco.locator('body')).toHaveAttribute('data-misma', 'si');
  });

  test(`the ${fase} has no «Your character» in an older Trebello`, async ({ page }) => {
    const marco = await abrir(page, { juego: 'oca', fase, asientos: 4, ...SIN_PERSONAJES });
    await expect(marco.locator(donde)).toBeVisible();
    await expect(marco.locator('.mz-personaje')).toHaveCount(0);
  });
}

test('the ranking on screen changes with the character, and a refusal is told', async ({ page }) => {
  const marco = await abrir(page, {});
  await ranking(marco);
  await expect(marco.locator('.mz-podio .t-face')).toHaveCount(3);
  await elige(marco, 'unicorn');
  await boton(marco).click();
  await expect(marco.locator(':is(.mz-podio,.mz-tabla) .t-face[data-personaje=unicorn]')).toHaveCount(1);
  banco.corte = new Set(['chooseAvatar']);
  await boton(marco).click();
  await expect(marco.getByText(textos.es['m.error.general']).first()).toBeVisible();
});

test('a face is drawn again only when it changes, and a change in the middle of a game does not repeat whose turn it is', async ({ page }) => {
  const marco = await abrir(page, { juego: 'oca', fase: 'partida', asientos: 4 });
  const sala = laSala();
  sala.mesa.state.current = 1;
  sala.mesa.events = [];
  banco.salas.trasJugada(sala);
  await expect(marco.locator('.mz-asiento .t-face')).toHaveCount(4);
  await page.waitForTimeout(800);
  await marco.locator('body').evaluate((nodo) => {
    window.dichos = [];
    nodo.querySelectorAll('.mz-asiento .t-face').forEach((cara) => (cara.dataset.vieja = 'si'));
    new MutationObserver((cambios) => cambios.forEach(({ addedNodes }) => addedNodes.forEach((nuevo) => nuevo.matches?.('.mz-voz[aria-live] > p') && window.dichos.push(nuevo.textContent)))).observe(nodo, { childList: true, subtree: true });
  });
  banco.salas.elegirPersonaje('p2', 'yeti');
  await expect(marco.locator('.mz-asiento .t-face[data-personaje=yeti]')).toHaveCount(1);
  await expect(marco.locator('.mz-asiento .t-face[data-vieja]')).toHaveCount(3);
  await page.waitForTimeout(600);
  expect(await marco.locator('body').evaluate(() => window.dichos)).toEqual([]);
});

const juega = (asiento, accion) => banco.salas.actuar(laSala(), laSala().seats[asiento].persona, accion);
const ve = (asiento) => laSala().mesa.view(asiento);
const todos = (accion) => laSala().seats.forEach((_asiento, i) => ve(i).legal && juega(i, accion));
const cambia = (cambio) => {
  cambio(laSala().mesa.state);
  laSala().mesa.events = [];
  banco.salas.trasJugada(laSala());
};
const pistas = () => {
  todos({ type: 'ready' });
  for (let i = 0; ve(0).phase === 'clue'; i += 1) juega(ve(0).speaker, { type: 'clue', text: `zu${String.fromCharCode(97 + i)}qui` });
};
const votan = () => {
  pistas();
  todos({ type: 'ready' });
};
const acusan = () => {
  votan();
  for (let i = 0; i < 4; i += 1) juega(i, { type: 'vote', seat: i === 1 ? 2 : 1 });
};
const quesitos = (fase, mas = {}) => () => cambia((estado) => Object.assign(estado, { current: 0, due: null, question: null, pick: null, reveal: null, targets: [], from: Date.now(), until: Date.now() + 30000, over: null, done: estado.done.map(() => true), votes: estado.votes.map(() => null), voted: estado.voted.map(() => false), phase: fase }, mas));
const PREGUNTA = { id: 7, category: 'geo', text: '¿Cuál es la capital de Portugal?', options: ['Oporto', 'Lisboa', 'Braga', 'Faro'], correct: 1 };

const PROPIOS = [
  ['baraja', 'brisca', 4, '.bz-chapa', () => juega(ve(0).turn[0], { type: 'play', card: ve(ve(0).turn[0]).legal.find(({ type }) => type === 'play').card })],
  ['francesa', 'corazones', 4, '.cz-puesto'],
  ['francesa', 'ocholoco', 4, '.oc-orden'],
  ['francesa', 'continental', 3, '.co-juego', () => cambia((estado) => Object.assign(estado, { step: 'play', offer: null, drawn: { from: 'stock', card: estado.hands[estado.turn].at(-1) }, down: [true, true, false], melds: [{ kind: 'set', rank: 7, cards: ['h7', 'p7', 'd7'], seat: 0 }, { kind: 'set', rank: 9, cards: ['p9', 'h9', 'd9'], seat: 1 }] }))],
  ['masmesa', 'una', 10, '.un-orden'],
  ['tablero', 'oca', 4, '.oc-ficha'],
  ['fiesta', 'impostor', 4, '.im-lista', () => todos({ type: 'ready' })],
  ['fiesta', 'impostor', 4, '.im-voto', votan],
  ['fiesta', 'impostor', 4, '.im-reo', acusan],
  ['fiesta', 'claves', 6, '.cl-carta .gr-cara', () => {
    cambia((estado) => Object.assign(estado, { guides: [0, 1], team: 0 }));
    juega(0, { type: 'signal', word: 'zigzag', count: 1 });
    juega(2, { type: 'point', card: 4 });
  }],
  ['fiesta', 'trivial', 4, '.tv-opcion .tv-quien', () => cambia((estado) => {
    estado.deck = Array(10).fill(PREGUNTA);
    Object.assign(estado, { round: 1, gains: null, history: [{ round: 1, category: 'geo', right: [0] }], phase: 'question', from: Date.now() - 500, until: Date.now() + 20000, done: [false, true, true, true], answers: [null, { pick: 0, ms: 900 }, { pick: 1, ms: 900 }, { pick: 2, ms: 900 }] });
    setTimeout(() => juega(0, { type: 'answer', pick: 1 }), 700);
  })],
  ['fiesta', 'quesitos', 4, '.qs-rueda', quesitos('roll')],
  ['fiesta', 'quesitos', 4, '.qs-ficha', quesitos('roll')],
  ['fiesta', 'quesitos', 4, '.qs-categoria .tv-quien', () => {
    quesitos('vote', { current: 1 })();
    juega(2, { type: 'vote', category: 'g' });
  }],
];

for (const [app, juego, asientos, donde, preparar] of PROPIOS) {
  test(`${juego}: ${donde} shows characters, and initials in an older Trebello`, async ({ page }) => {
    for (const sin of [{}, SIN_PERSONAJES]) {
      const marco = await abrir(page, { app, juego, fase: 'partida', asientos, ...sin });
      await marco.locator('.mz-escena').waitFor();
      await page.waitForTimeout(1500);
      preparar?.();
      const sitio = marco.locator(donde).first();
      await expect(sitio).toBeVisible({ timeout: 15000 });
      if (sin.avatares) {
        await expect(marco.locator('.t-face')).toHaveCount(0);
        await expect(sitio).toContainText(/[A-ZÁÉÍÓÚÑ]{1,2}/);
        continue;
      }
      const cara = sitio.locator('.t-face').first();
      await expect(cara).toBeVisible();
      const suyos = laSala().seats.map(({ persona }) => banco.salas.personas.get(persona).avatar);
      expect(suyos).toContain(await cara.getAttribute('data-personaje'));
      const { width, height } = await cara.boundingBox();
      expect(Math.min(width, height), 'the face can be seen').toBeGreaterThan(13);
      const { aro, asiento } = await colores(cara);
      expect(aro).toBe(asiento);
    }
  });
}

for (const idioma of LOCALES) {
  test(`«Your character» is whole and is not covered on a phone in ${idioma}`, async ({ page }) => {
    for (const tam of [[360, 640], [320, 640], [640, 360]]) {
      for (const fase of ['salon', 'espera']) {
        const marco = await abrir(page, { app: 'fiesta', juego: 'trivial', fase, asientos: 4, idioma, mirones: fase === 'espera' ? 1 : 0 }, tam);
        await page.waitForTimeout(500);
        const medida = await boton(marco, idioma).evaluate((nodo) => {
          nodo.scrollIntoView({ block: 'center' });
          const { left, top, right, bottom, width, height } = nodo.getBoundingClientRect();
          const puntos = [[left + 6, top + height / 2], [left + width / 2, top + height / 2], [right - 6, top + height / 2]];
          return { alto: height, ancho: width, dentro: left >= 0 && right <= innerWidth, entero: nodo.scrollWidth <= nodo.clientWidth + 1, libre: puntos.every(([x, y]) => nodo.contains(document.elementFromPoint(x, y))), bottom };
        });
        expect(medida, `${fase} ${tam.join('x')}`).toMatchObject({ dentro: true, entero: true, libre: true });
        expect(Math.min(medida.alto, medida.ancho), `${fase} ${tam.join('x')}`).toBeGreaterThanOrEqual(44);
      }
    }
  });

  test(`the name of the game is whole in ${idioma} while full screen is offered`, async ({ page }) => {
    const marco = await abrir(page, { app: 'fiesta', juego: 'trivial', fase: 'partida', asientos: 4, idioma });
    await expect(marco.locator('.mz-barra .mz-invita')).toBeVisible({ timeout: 6000 });
    await page.waitForTimeout(400);
    const titulo = await marco.locator('.mz-barra-texto h2').evaluate((nodo) => ({ cabe: nodo.scrollWidth <= nodo.clientWidth, alto: nodo.getBoundingClientRect().height, linea: parseFloat(getComputedStyle(nodo).fontSize) }));
    expect(titulo.cabe).toBe(true);
    expect(titulo.alto).toBeLessThan(titulo.linea * 2);
  });
}

for (const [app, juego, asientos] of [['masmesa', 'una', 2], ['masmesa', 'una', 5], ['baraja', 'pocha', 5], ['masmesa', 'una', 7], ['francesa', 'ocholoco', 7], ['masmesa', 'una', 8], ['masmesa', 'una', 12]]) {
  test(`«Your character» leaves ${asientos} seats of ${juego} free at any width`, async ({ page }) => {
    for (const ancho of [360, 440, 479, 480, 540, 554, 570, 600, 640, 660, 680, 760]) {
      const marco = await abrir(page, { app, juego, fase: 'espera', asientos }, [ancho, 700]);
      await expect(marco.locator('.mz-espera .mz-silla')).toHaveCount(asientos);
      await expect(boton(marco)).toBeVisible();
      await page.waitForTimeout(600);
      expect(await lobbyClashes(marco.locator('.mz-espera')), `${ancho}`).toEqual([]);
    }
  });
}

test('the offer of full screen goes away with the first touch and stays for whoever touches nothing', async ({ page }) => {
  for (const toca of [true, false]) {
    const marco = await abrir(page, { juego: 'oca', fase: 'partida', asientos: 4 });
    const oferta = marco.locator('.mz-barra .mz-invita');
    await expect(oferta).toBeVisible({ timeout: 6000 });
    if (toca) await marco.locator('.mz-escena').click({ position: { x: 20, y: 120 } });
    else await page.waitForTimeout(3000);
    await expect(oferta).toHaveCount(toca ? 0 : 1, { timeout: 1000 });
  }
});

test('a move with the keyboard also takes the offer of full screen away', async ({ page }) => {
  const marco = await abrir(page, { juego: 'oca', fase: 'partida', asientos: 4 });
  const oferta = marco.locator('.mz-barra .mz-invita');
  await expect(oferta).toBeVisible({ timeout: 6000 });
  await marco.locator('.mz-barra button').first().press('ArrowRight');
  await expect(oferta).toHaveCount(0, { timeout: 1000 });
});

test('the lounge forgets the faces of the tables that close', async ({ page }) => {
  const marco = await abrir(page, { app: 'baraja' });
  await marco.getByRole('tab').nth(1).click();
  const caras = marco.locator('.mz-puestos .t-face');
  await expect(caras.first()).toBeVisible();
  const cuantas = await caras.count();
  await caras.evaluateAll((nodos) => nodos.forEach((nodo) => (nodo.dataset.vieja = 'si')));
  const publicas = [...banco.salas.salas.values()];
  const conVisibilidad = (visibility) => {
    publicas.forEach((sala) => (sala.visibility = visibility));
    banco.salas.avisar(null, { tipo: 'rooms' });
  };
  conVisibilidad('private');
  await expect(caras).toHaveCount(0);
  conVisibilidad('public');
  await expect(caras).toHaveCount(cuantas);
  await expect(marco.locator('.mz-puestos .t-face[data-vieja]')).toHaveCount(0);
});

const retener = async (page) => {
  const esperas = [];
  await page.route('**/*', async (ruta) => {
    if (JSON.parse(ruta.request().postData() ?? '{}').op !== 'avatars') return ruta.fallback();
    const respuesta = await ruta.fetch();
    await new Promise((soltar) => esperas.push(soltar));
    return ruta.fulfill({ response: respuesta });
  });
  return esperas;
};

async function repintar(marco) {
  await marco.locator('.mz-podio').evaluate((podio) => (podio.dataset.vieja = ''));
  await marco.locator('.mz-filtro[aria-pressed=true]').click();
  await expect(marco.locator('.mz-podio:not([data-vieja])')).toHaveCount(1);
}

test('the ranking is shown at once and nothing moves when the characters arrive', async ({ page }) => {
  const esperas = await retener(page);
  const marco = await abrir(page, {});
  await ranking(marco);
  await expect(marco.locator('.mz-podio .mz-cara')).toHaveText([/^[A-Z]{1,2}$/, /^[A-Z]{1,2}$/, /^[A-Z]{1,2}$/]);
  const medir = () => marco.locator('.mz-podio li, .mz-podio .mz-cara, .mz-tabla tr, .mz-tabla .mz-cara').evaluateAll((nodos) => nodos.map((nodo) => Object.values(nodo.getBoundingClientRect().toJSON()).map(Math.round)));
  await page.waitForTimeout(600);
  const antes = await medir();
  esperas.forEach((soltar) => soltar());
  await expect(marco.locator('.mz-podio .t-face')).toHaveCount(3);
  expect(await medir()).toEqual(antes);
});

test('two rankings at the same time leave the newest character', async ({ page }) => {
  const esperas = await retener(page);
  const marco = await abrir(page, {});
  await ranking(marco);
  await expect.poll(() => esperas.length).toBe(1);
  await elige(marco, 'unicorn');
  await boton(marco).click();
  await expect.poll(() => esperas.length).toBe(2);
  const nueva = marco.locator(':is(.mz-podio,.mz-tabla) .t-face[data-personaje=unicorn]');
  esperas[1]();
  await expect(nueva).toHaveCount(1);
  esperas[0]();
  await page.waitForTimeout(600);
  await expect(nueva).toHaveCount(1);
  await repintar(marco);
  await expect.poll(() => esperas.length).toBe(3);
  await expect(nueva, 'the late answer is forgotten').toHaveCount(1);
  esperas[2]();
});

test('a ranking whose characters cannot be read keeps the faces that were already there', async ({ page }) => {
  const marco = await abrir(page, {});
  await ranking(marco);
  const caras = marco.locator(':is(.mz-podio,.mz-tabla) .t-face');
  await expect(marco.locator('.mz-podio .t-face')).toHaveCount(3);
  const antes = await caras.evaluateAll((nodos) => nodos.map((nodo) => nodo.dataset.personaje));
  let fallos = 0;
  await page.route('**/*', (ruta) => {
    if (JSON.parse(ruta.request().postData() ?? '{}').op !== 'avatars') return ruta.fallback();
    fallos += 1;
    return ruta.fulfill({ status: 503, contentType: 'application/json', body: '{"error":"unavailable"}' });
  });
  await repintar(marco);
  await expect.poll(() => fallos).toBe(1);
  await page.waitForTimeout(600);
  expect(await caras.evaluateAll((nodos) => nodos.map((nodo) => nodo.dataset.personaje))).toEqual(antes);
});
