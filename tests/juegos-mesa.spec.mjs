import { expect, test } from '@playwright/test';
import { Banco, cargar } from '../tools/juegos-banco.mjs';
import { LOCALES, loadApp, sharedTexts, translate } from '../tools/source.mjs';

const APPS = ['baraja', 'tablero'];
const TAMANOS = [[360, 640], [320, 640], [640, 360], [800, 900]];
const textosDe = Object.fromEntries(LOCALES.map((idioma) => [idioma, sharedTexts('shared:juegos/i18n', idioma)]));

let banco;
let base;
let errores;

async function montar(opciones) {
  banco = new Banco(opciones);
  base = `http://127.0.0.1:${await banco.escuchar()}`;
}

const laSala = () => [...banco.salas.salas.values()][0];

async function entrarComo(page, persona, datos = {}) {
  await page.goto(`${base}/jugador?${new URLSearchParams({ persona, ...datos })}`);
  await page.locator('.mz-vista').waitFor();
}

async function enTelefono(page, [ancho, alto], datos = {}) {
  await page.setViewportSize({ width: ancho, height: alto });
  await page.goto(`${base}/?${new URLSearchParams({ solo: 1, tam: `${ancho}x${alto}`, semilla: 3, ritmo: 1000000, ...datos })}`);
  const marco = page.frameLocator('iframe').first();
  await marco.locator('.mz-vista').waitFor();
  return marco;
}

function acabar(sala, resultado = {}) {
  sala.forzado = { winners: [0], draw: false, scores: sala.seats.map((_uno, i) => 30 - i * 5), reason: 'finished', ...resultado };
  banco.salas.trasJugada(sala);
}

const recortados = (raiz) =>
  raiz.evaluate((nodo) =>
    [...nodo.querySelectorAll('button')].filter((boton) => boton.offsetParent && boton.scrollWidth > boton.clientWidth + 1).map((boton) => boton.textContent),
  );

test.beforeEach(({ page }) => {
  errores = [];
  page.on('pageerror', (error) => errores.push(error.message));
});

test.afterEach(async () => {
  await banco?.cerrar();
  banco = null;
  expect(errores).toEqual([]);
});

test.describe('ranking', () => {
  const abrirRanking = async (page) => {
    await entrarComo(page, 'p1');
    await page.getByRole('tab', { name: textosDe.es['m.tira.clasificacion'] }).click();
  };

  for (const app of APPS)
    test(`${app} shows who wins with calls that Trebello accepts`, async ({ page }) => {
      await montar({ app });
      await abrirRanking(page);
      await expect(page.locator('.mz-podio li')).toHaveCount(3);
      await expect(page.locator('.mz-historia li')).not.toHaveCount(0);
      await page.locator('.mz-filtro').nth(1).click();
      await expect(page.locator('.mz-filtro').nth(1)).toHaveAttribute('aria-pressed', 'true');
      await expect(page.locator('.mz-podio')).toBeVisible();
    });

  test('nobody is lost when there are more people than groups fit in an answer', async ({ page }) => {
    await montar({ app: 'baraja', vacio: '1' });
    const fila = (i, fecha, nombre) => ({ juego: 'mus', persona: `participant:${String(i).padStart(4, '0')}`, nombre, ganada: fecha % 2 === 0, empate: false, puntos: 1, jugadores: 2, fecha, sala: `s${fecha}` });
    for (let i = 0; i < 450; i += 1) banco.resultados.push(fila(i, 2 * i + 2, `Persona ${i}`), fila(i, 2 * i + 3, `Persona ${i}`));
    banco.resultados.push(fila(7, 5000, 'Nombre nuevo'), fila(7, 1, 'Nombre viejo'));
    await abrirRanking(page);
    await expect(page.locator('.mz-podio li')).toHaveCount(3);
    await expect(page.locator('.mz-tabla tbody tr')).toHaveCount(447);
    await expect(page.locator('.mz-podio')).toContainText('Nombre nuevo');
    await expect(page.locator('.mz-tabla')).not.toContainText('Nombre viejo');
    await expect(page.locator('.mz-tabla tbody tr').last()).toContainText('50');
  });

  test('a person with more names than an answer holds does not stop the ranking', async ({ page }) => {
    await montar({ app: 'baraja', vacio: '1' });
    for (let i = 0; i < 230; i += 1) banco.resultados.push({ juego: 'mus', persona: 'a', nombre: `Mote ${String(i).padStart(3, '0')}`, ganada: true, empate: false, puntos: 1, jugadores: 2, fecha: i + 1, sala: `s${i}` });
    banco.resultados.push({ ...banco.resultados[0], persona: 'b', nombre: 'Berta', ganada: false });
    await abrirRanking(page);
    await expect(page.locator('.mz-podio li')).toHaveCount(2);
    await expect(page.locator('.mz-podio')).toContainText('Berta');
  });

  for (const op of ['records.aggregate', 'records.list'])
    test(`a failure of ${op} is told and can be tried again`, async ({ page }) => {
      await montar({ app: 'tablero' });
      banco.corte = new Set([op]);
      await abrirRanking(page);
      await expect(page.getByRole('alert').filter({ hasText: textosDe.es['m.clasificacion.falla'] })).toBeVisible();
      await expect(page.getByText(textosDe.es['m.clasificacion.nada'])).toHaveCount(0);
      banco.corte = null;
      await page.getByRole('button', { name: textosDe.es['m.reintentar'] }).click();
      await expect(page.locator('.mz-podio li')).toHaveCount(3);
    });

  test('without games it says so', async ({ page }) => {
    await montar({ app: 'baraja', vacio: '1' });
    await abrirRanking(page);
    await expect(page.getByText(textosDe.es['m.clasificacion.nada'])).toBeVisible();
  });
});

test.describe('inviting', () => {
  test('the sheet shows the code and asks the host page for the link', async ({ page }) => {
    await montar({ app: 'baraja', fase: 'espera', asientos: 4 });
    await entrarComo(page, 'p1', { room: laSala().code });
    await page.locator('.mz-botonera button').last().click();
    const hoja = page.locator('.mz-hoja');
    await expect(hoja.locator('.mz-clave')).toHaveText(laSala().code);
    await expect(hoja.locator('t-qr, input')).toHaveCount(0);
    await hoja.locator('.mz-primario').click();
    await expect.poll(() => page.evaluate(() => window.invitaciones)).toEqual([laSala().code]);
  });

  test('a refused invitation is told and the code stays', async ({ page }) => {
    await montar({ app: 'tablero', fase: 'espera' });
    await entrarComo(page, 'p1', { room: laSala().code });
    await page.evaluate(() => { trebello.rooms.invite = async () => { throw Object.assign(new Error('forbidden'), { code: 'forbidden' }); }; });
    await page.locator('.mz-botonera button').last().click();
    await page.locator('.mz-hoja .mz-primario').click();
    await expect(page.getByText(textosDe.es['m.error.forbidden']).first()).toBeVisible();
    await expect(page.locator('.mz-hoja .mz-clave')).toBeVisible();
  });

  test('a second tap while the host dialog is open is not an error', async ({ page }) => {
    await montar();
    const marco = await enTelefono(page, [360, 640], { app: 'tablero', fase: 'espera' });
    await marco.locator('.mz-botonera button').last().click();
    await marco.locator('.mz-hoja .mz-primario').click();
    await expect(page.locator('#invitacion')).toContainText(laSala().code);
    await marco.locator('.mz-hoja .mz-primario').evaluate((boton) => boton.click());
    await page.waitForTimeout(300);
    await expect(marco.getByText(textosDe.es['m.error.general'])).toHaveCount(0);
    await page.locator('#invitacion button').click();
    await marco.locator('.mz-hoja .mz-primario').click();
    await expect.poll(() => page.frames()[1].evaluate(() => window.invitaciones.length)).toBe(2);
  });

  test('where the host page cannot invite only the code is offered', async ({ page }) => {
    await montar({ app: 'tablero', fase: 'espera' });
    await entrarComo(page, 'p1', { room: laSala().code });
    await page.evaluate(() => { delete trebello.rooms.invite; });
    await page.locator('.mz-botonera button').last().click();
    await expect(page.locator('.mz-hoja .mz-clave')).toBeVisible();
    await expect(page.locator('.mz-hoja .mz-primario')).toHaveCount(0);
    await expect(page.locator('.mz-hoja')).toContainText(textosDe.es['m.invitar.solocodigo']);
  });
});

test.describe('people who can only watch', () => {
  for (const [fase, clase] of [['espera', '.mz-espera'], ['partida', '.mz-partida']])
    test(`a link takes them to watch during ${fase}`, async ({ page }) => {
      await montar({ app: 'baraja', juego: 'mus', fase, asientos: 4, mirar: 'p8', ritmo: 1e6 });
      await entrarComo(page, 'p8', { room: laSala().code });
      await expect(page.locator(clase)).toBeVisible();
      expect(laSala().spectators.has('p8')).toBe(true);
      expect(laSala().seats.some((asiento) => asiento?.persona === 'p8')).toBe(false);
    });

  test('a code typed in the lounge and the button of an open table take them to watch', async ({ page }) => {
    await montar({ app: 'tablero', mirar: 'p1' });
    await entrarComo(page, 'p1');
    const [sala] = [...banco.salas.salas.values()];
    await page.locator('.mz-codigo-entrada input').fill(sala.code);
    await page.locator('.mz-codigo-entrada button').click();
    await expect(page.locator('.mz-espera')).toBeVisible();
    expect(sala.spectators.has('p1')).toBe(true);
    await page.goto(`${base}/jugador?persona=p1`);
    sala.spectators.clear();
    banco.salas.difundir(sala);
    await page.getByRole('tab', { name: textosDe.es['m.tira.mesas'] }).click();
    await page.locator('.mz-ficha:visible button').first().click();
    await expect(page.locator('.mz-espera')).toBeVisible();
    expect(sala.spectators.has('p1')).toBe(true);
  });
});

test.describe('guests', () => {
  const nombre = (page) => page.locator('#mz-nombre');

  for (const prefs of ['si', 'no'])
    test(`reloading during the game goes back to the seat without asking, prefs ${prefs}`, async ({ page }) => {
      await montar({ app: 'tablero', juego: 'damas', fase: 'espera', invitado: '1', ritmo: 1e6 });
      const sala = laSala();
      await entrarComo(page, 'p2', { room: sala.code, prefs });
      await nombre(page).fill('Lola');
      await page.locator('.mz-hoja .mz-primario').click();
      await expect(page.locator('.mz-espera')).toBeVisible();
      banco.salas.empezar(sala);
      await expect(page.locator('.mz-partida')).toBeVisible();
      await page.reload();
      await expect(page.locator('.mz-partida')).toBeVisible();
      await expect(nombre(page)).toHaveCount(0);
      expect(sala.seats.map((asiento) => asiento.persona)).toEqual(['p1', 'p2']);
      expect(banco.salas.personas.get('p2').name).toBe('Lola');
      expect(sala.spectators.size).toBe(0);
    });

  test('a broken prefs does not stop the lounge', async ({ page }) => {
    await montar({ app: 'baraja', invitado: '1' });
    await page.addInitScript(() => {
      let sdk;
      Object.defineProperty(window, 'trebello', { configurable: true, get: () => sdk, set: (valor) => { sdk = { ...valor, prefs: undefined }; } });
    });
    await entrarComo(page, 'p2');
    await expect(page.locator('.mz-portada').first()).toBeVisible();
    await page.locator('.mz-portada').first().click();
    await page.getByRole('button', { name: 'Partida rápida', exact: true }).click();
    await nombre(page).fill('Lola');
    await page.locator('.mz-hoja .mz-primario').last().click();
    await expect(page.locator('.mz-espera')).toBeVisible();
  });
});

test.describe('nothing is covered or cut', () => {
  for (const idioma of LOCALES)
    for (const tam of TAMANOS) {
      const lugar = `${idioma} ${tam.join('x')}`;

      test(`the header and the sheet of a game, ${lugar}`, async ({ page }) => {
        await montar();
        for (const app of APPS) {
          const marco = await enTelefono(page, tam, { app, idioma });
          const tapados = await marco.locator('.mz-cartel').evaluate((cartel) => {
            const cajas = (nodo) => {
              const rango = document.createRange();
              rango.selectNodeContents(nodo);
              return [...rango.getClientRects()];
            };
            const letras = [...cartel.querySelectorAll('h1, .mz-cartel-texto p')].flatMap(cajas).concat([...cartel.querySelectorAll('button')].map((boton) => boton.getBoundingClientRect()));
            const dibujos = [...cartel.querySelectorAll('.mz-adorno > *')].map((nodo) => nodo.getBoundingClientRect());
            return letras.filter((a) => dibujos.some((b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1)).length;
          });
          expect(tapados, app).toBe(0);
          const [arriba, lineas] = await marco.locator('.mz-cartel h1').evaluate((titulo) => {
            const rango = document.createRange();
            rango.selectNodeContents(titulo);
            const cajas = [...rango.getClientRects()];
            return [cajas[0].top - titulo.closest('.mz-cartel').getBoundingClientRect().top, (cajas.at(-1).bottom - cajas[0].top) / cajas[0].height];
          });
          expect(arriba, app).toBeLessThan(45);
          const holgura = await marco.locator('.mz-codigo-entrada input').evaluate((campo) => {
            const letra = getComputedStyle(campo, '::placeholder');
            const medida = document.body.appendChild(document.createElement('span'));
            medida.style.cssText = `position:absolute;white-space:nowrap;font:${letra.font};letter-spacing:${letra.letterSpacing}`;
            medida.textContent = campo.placeholder;
            const { paddingLeft, paddingRight } = getComputedStyle(campo);
            const libre = campo.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight) - medida.getBoundingClientRect().width;
            medida.remove();
            return libre;
          });
          expect(holgura, app).toBeGreaterThanOrEqual(0);
          expect(lineas, app).toBeLessThan(3.1);
          await marco.locator('.mz-portada').first().click();
          await marco.locator('.mz-hoja .mz-dos').waitFor();
          const pisadas = await marco.locator('.mz-hoja .mz-ficha').evaluateAll((fichas) => fichas.filter((ficha) => ficha.querySelector('.mz-puestos').getBoundingClientRect().right > ficha.querySelector('button').getBoundingClientRect().left).length);
          expect(pisadas, app).toBe(0);
          expect(await recortados(marco.locator('.mz-hoja')), app).toEqual([]);
        }
      });

      test(`the end of a game for four, ${lugar}`, async ({ page }) => {
        await montar();
        for (const [app, juego] of [['baraja', 'mus'], ['tablero', 'parchis']]) {
          const marco = await enTelefono(page, tam, { app, idioma, juego, asientos: 4, fase: 'partida' });
          await page.waitForTimeout(400);
          acabar(laSala(), { winners: [0, 2] });
          await marco.locator('.mz-final').waitFor();
          await page.waitForTimeout(1500);
          const visto = await marco.locator('.mz-final').evaluate((final) => {
            const borde = final.getBoundingClientRect();
            const dentro = (nodo) => {
              const { top, bottom, left, right } = nodo.getBoundingClientRect();
              return top >= borde.top - 0.5 && bottom <= borde.bottom + 0.5 && left >= borde.left - 0.5 && right <= borde.right + 0.5;
            };
            const lista = final.querySelector('.mz-marcador');
            const botones = Math.min(...[...final.querySelectorAll('button')].map((boton) => boton.getBoundingClientRect().top));
            return {
              pisa: Math.max(...[...final.querySelectorAll('li')].map((fila) => fila.getBoundingClientRect().bottom)) > botones,
              fuera: [...final.querySelectorAll('button, li, h2, .mz-trofeo')].filter((nodo) => !dentro(nodo)).map((nodo) => nodo.textContent),
              desliza: final.scrollHeight > final.clientHeight || lista.scrollHeight > lista.clientHeight + 1,
              fondos: [...final.querySelectorAll('li:not(.mz-campeon)')].map((nodo) => getComputedStyle(nodo).backgroundColor),
              nombres: [...final.querySelectorAll('li')].map((nodo) => nodo.children[1].clientWidth),
            };
          });
          expect(visto.fuera, app).toEqual([]);
          expect(visto.desliza, app).toBe(false);
          expect(visto.pisa, app).toBe(false);
          for (const fondo of visto.fondos) expect(fondo).toMatch(/^rgb\(/);
          for (const ancho of visto.nombres) expect(ancho).toBeGreaterThan(90);
          expect(await recortados(marco.locator('.mz-final')), app).toEqual([]);
        }
      });
    }

  test('with eight at the table the buttons of the end stay in sight and the list slides', async ({ page }) => {
    await montar();
    const marco = await enTelefono(page, [360, 640], { vista: 'cartas', juego: 'cartaalta', asientos: 8, fase: 'partida' });
    await page.waitForTimeout(400);
    acabar(laSala());
    await marco.locator('.mz-final').waitFor();
    await page.waitForTimeout(1500);
    await expect(marco.locator('.mz-final-botones .mz-boton').last()).toBeInViewport({ ratio: 1 });
    expect(await marco.locator('.mz-marcador').evaluate((lista) => lista.scrollHeight > lista.clientHeight && lista.clientHeight > 90)).toBe(true);
  });
});

test.describe('words', () => {
  const motivo = async (page, juego, opciones) => {
    await montar({ app: 'baraja', juego, asientos: 2, fase: 'partida', ritmo: 1e6, opciones: JSON.stringify(opciones) });
    await entrarComo(page, 'p1', { room: laSala().code });
    await page.locator('.mz-partida').waitFor();
    acabar(laSala());
    return page.locator('.mz-final-motivo').first();
  };
  for (const [juego, opciones, esperado] of [
    ['tute', { mode: 'hands', wins: 1 }, 'Gana quien suma más puntos en la mano.'],
    ['tute', { mode: 'points', wins: 1 }, 'Gana quien llega antes a 101 puntos.'],
    ['tute', { mode: 'hands', wins: 2 }, 'Gana quien se lleva antes 2 juegos.'],
    ['mus', { stones: 30, wins: 1 }, 'Gana quien llega antes a 30 piedras.'],
    ['mus', { stones: 30, wins: 3 }, 'Gana quien se lleva antes 3 juegos.'],
    ['brisca', { wins: 1 }, 'Gana quien suma más puntos en sus bazas.'],
    ['brisca', { wins: 2 }, 'Gana quien se lleva antes 2 manos.'],
  ])
    test(`the end of ${juego} with ${JSON.stringify(opciones)} says how it was won`, async ({ page }) => {
      await expect(await motivo(page, juego, opciones)).toHaveText(esperado);
    });

  for (const [app, juego, asientos, winners] of [['baraja', 'chinchon', 3, [1]], ['tablero', 'oca', 3, [1]], ['tablero', 'parchis', 4, [1]], ['fiesta', 'claves', 6, [1, 3, 5]]])
    test(`the end of ${juego} for ${asientos} names who wins to those who lose and to those who watch`, async ({ page }) => {
      await montar({ app, juego, asientos, fase: 'partida', ritmo: 1e6, mirar: 'p8' });
      const sala = laSala();
      const titulo = winners.length > 1 ? 'Gana Equipo B' : `Gana ${banco.salas.personas.get(sala.seats[1].persona).name}`;
      const mirona = await page.context().newPage();
      mirona.on('pageerror', (error) => errores.push(error.message));
      for (const [pagina, persona] of [[page, 'p1'], [mirona, 'p8']]) {
        await entrarComo(pagina, persona, { room: sala.code });
        await pagina.locator('.mz-partida').waitFor();
      }
      expect(sala.spectators.has('p8')).toBe(true);
      acabar(sala, { winners });
      for (const pagina of [page, mirona]) await expect(pagina.locator('#mz-final-titulo')).toHaveText(titulo);
    });

  test('the results table names every game in the three languages', () => {
    for (const app of APPS) {
      const { definition, i18n } = loadApp(app);
      for (const idioma of LOCALES) {
        const { collections, rooms } = translate(definition, i18n[idioma].t, app);
        const { type, values, valueLabels } = collections.resultados.fields.juego;
        expect(type).toBe('enum');
        expect(values).toEqual(rooms.games.map(({ id }) => id));
        expect(valueLabels).toEqual(Object.fromEntries(rooms.games.map(({ id, name }) => [id, name])));
      }
    }
    expect(cargar('tablero').definicion.collections.resultados.fields.juego.valueLabels.cuatro).toBe('Cuatro en raya');
  });

  const CIERRES = {
    closed: { es: 'La mesa se ha cerrado.', gl: 'A mesa pechouse.', en: 'The table has been closed.' },
    removed: { es: 'La mesa ya no existe.', gl: 'A mesa xa non existe.', en: 'The table no longer exists.' },
  };
  for (const [motivoCierre, frases] of Object.entries(CIERRES))
    for (const idioma of LOCALES)
      test(`a table that ends as ${motivoCierre} says so, ${idioma}`, async ({ page }) => {
        await montar({ app: 'tablero', idioma, fase: 'espera' });
        await entrarComo(page, 'p1', { room: laSala().code });
        await expect(page.locator('.mz-espera')).toBeVisible();
        banco.salas.clausurar(laSala(), motivoCierre);
        await expect(page.getByText(frases[idioma]).first()).toBeVisible();
        await expect(page.locator('.mz-salon')).toBeVisible();
      });
});

test.describe('room links', () => {
  const consulta = (page) => page.evaluate(() => trebello.context.nav.query);

  test('a new guest gives a name and then sits at the table', async ({ page }) => {
    await montar({ app: 'baraja', juego: 'mus', fase: 'espera', asientos: 4, invitado: '1' });
    await entrarComo(page, 'p8', { room: laSala().code.toLowerCase() });
    await expect(page.locator('.mz-salon')).toBeVisible();
    await page.locator('#mz-nombre').fill('Lola');
    await page.keyboard.press('Enter');
    await expect(page.locator('.mz-espera')).toBeVisible();
    expect(laSala().seats.map((asiento) => asiento?.persona)).toContain('p8');
    expect(await consulta(page)).toEqual({ room: laSala().code });
  });

  test('a new guest who can only watch gives a name and watches', async ({ page }) => {
    await montar({ app: 'baraja', juego: 'mus', fase: 'espera', asientos: 4, invitado: '1', mirar: 'p8' });
    await entrarComo(page, 'p8', { room: laSala().code });
    await page.locator('#mz-nombre').fill('Lola');
    await page.keyboard.press('Enter');
    await expect(page.locator('.mz-espera')).toBeVisible();
    expect(laSala().spectators.has('p8')).toBe(true);
  });

  test('a full table offers to watch, and refusing leaves the lounge ready', async ({ page }) => {
    await montar({ app: 'tablero', juego: 'damas', fase: 'partida', invitado: '1', ritmo: 1e6 });
    const { code } = laSala();
    await entrarComo(page, 'p8', { room: code });
    await page.locator('#mz-nombre').fill('Lola');
    await page.keyboard.press('Enter');
    await expect(page.getByText(textosDe.es['m.llena'])).toBeVisible();
    await page.getByRole('button', { name: textosDe.es['m.mirar'] }).click();
    await expect(page.locator('.mz-partida')).toBeVisible();
    expect(laSala().spectators.has('p8')).toBe(true);
    await entrarComo(page, 'p7', { room: code });
    await page.locator('#mz-nombre').fill('Brais');
    await page.keyboard.press('Enter');
    await expect(page.getByText(textosDe.es['m.llena'])).toBeVisible();
    await page.keyboard.press('Escape');
    await expect.poll(() => consulta(page)).toEqual({});
    await expect(page.locator('.mz-salon')).toBeVisible();
  });

  test('a closed table is told apart from a code that never was', async ({ page }) => {
    await montar({ app: 'tablero', juego: 'damas', fase: 'espera', asientos: 2, llena: '1', paneles: 2 });
    const { code } = laSala();
    banco.salas.clausurar(laSala());
    await entrarComo(page, 'p2', { room: code });
    await expect(page.getByText(textosDe.es['m.error.room_closed']).first()).toBeVisible();
    await expect.poll(() => consulta(page)).toEqual({});
    await entrarComo(page, 'p7', { room: code });
    await expect(page.getByText(textosDe.es['m.error.room_not_found']).first()).toBeVisible();
    await expect(page.locator('.mz-salon')).toBeVisible();
  });
});
