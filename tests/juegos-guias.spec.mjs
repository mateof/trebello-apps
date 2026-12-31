import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import { expect, test } from '@playwright/test';
import { Banco } from '../tools/juegos-banco.mjs';
import { appIds, loadApp, LOCALES, modulePath, uiTexts } from '../tools/source.mjs';
import { loadRules } from './harness/rules.mjs';

const PENDING = {
  baraja: [],
  fiesta: ['trivial', 'dibujar', 'cruzadas', 'impostor', 'claves'],
  francesa: ['holdem', 'corazones', 'picas', 'continental', 'gin', 'ocholoco', 'mentiroso'],
  masmesa: ['numeros', 'generala', 'diezmil', 'mancala', 'chinas', 'gomoku', 'hex', 'go'],
  tablero: [],
};

const GUIDE = 'shared:juegos/guia.js';

function guidesOf(entry) {
  const nada = new Proxy({}, { get: () => () => null });
  const window = { matchMedia: () => ({ matches: false }) };
  const context = createContext({ window, Nucleo: nada, Efectos: nada, Baraja: nada });
  const own = entry.definition.code.filter(({ id }) => /^guia(s$|-)/.test(id)).map(({ file }) => readFileSync(modulePath(entry, file), 'utf8'));
  runInContext(`${[readFileSync(modulePath(entry, GUIDE), 'utf8'), ...own].join('\n;\n')}\n;globalThis.guide = Guia;`, context);
  return context.guide;
}

const apps = appIds().map((id) => loadApp(id)).filter((entry) => entry.definition.code?.some(({ file }) => file === GUIDE)).map((entry) => {
  const guide = guidesOf(entry);
  const texts = Object.fromEntries(entry.locales.map((locale) => [locale, Object.assign({}, ...entry.definition.code.filter(({ strings }) => strings).map((module) => uiTexts(entry, module, locale)))]));
  return { entry, id: entry.id, guide, texts, games: entry.definition.rooms.games };
});
const written = apps.flatMap((app) => app.games.filter(({ id }) => app.guide.de(id)).map((game) => ({ ...app, game })));

test.describe('how to play guides', () => {
  test('every game app carries the guide in the three languages', () => {
    expect(apps.map(({ id }) => id)).toEqual(Object.keys(PENDING));
    for (const { entry } of apps) expect([...entry.locales].sort()).toEqual([...LOCALES].sort());
  });

  for (const { id, games, guide } of apps) {
    test(`every game of ${id} has a guide except the pending ones`, () => {
      expect(games.map((game) => game.id).filter((game) => !guide.de(game)).sort()).toEqual([...PENDING[id]].sort());
    });
  }

  for (const { id, game, guide, texts, entry } of written) {
    const own = guide.de(game.id);

    test(`the ${game.id} guide is complete in every language`, () => {
      expect(own.pasos.length).toBeGreaterThanOrEqual(4);
      expect(own.pasos.length).toBeLessThanOrEqual(7);
      for (const locale of LOCALES) {
        for (const key of guide.claves(game.id, own)) expect(texts[locale][key], `${key} in ${locale}`).toMatch(/\S/);
        for (const { id: section, piezas = {} } of own.secciones) {
          expect(texts[locale][`guia.${game.id}.${section}.titulo`] ?? texts[locale][`g.s.${section}`], `title of ${section} in ${locale}`).toMatch(/\S/);
          const placed = [...texts[locale][`guia.${game.id}.${section}`].matchAll(/^\[(\w+)\]$/gm)].map(([, name]) => name);
          expect(placed.sort(), `pieces of ${section} in ${locale}`).toEqual(Object.keys(piezas).sort());
        }
        for (const [key, text] of Object.entries(texts[locale])) if (key.startsWith(`guia.${game.id}.`)) expect(text, key).not.toContain('\u2014');
      }
    });

    test(`the ${game.id} guide explains exactly the options of its rules`, () => {
      const pathOf = (name) => modulePath(entry, entry.definition.code.find((module) => module.id === name).file);
      const rules = loadRules([...(game.include ?? []), game.module].map(pathOf))[game.id];
      const table = own.mesa ?? [];
      for (let seats = game.minPlayers; seats <= game.maxPlayers; seats += 1) {
        if (game.players && !game.players.includes(seats)) continue;
        const defaults = rules.options ? rules.options({}, { seats }) : {};
        const told = table.filter(({ si }) => !si || si(defaults, seats));
        for (const { id: option, inicial, valores } of told) {
          expect(inicial, `default of ${option} with ${seats}`).toBe(defaults[option]);
          for (const value of valores) expect(rules.options({ [option]: value }, { seats })[option], `${option} with ${seats}`).toBe(value);
        }
      }
      const known = rules.options ? Object.keys(rules.options({}, { seats: game.maxPlayers })) : [];
      expect(table.map((option) => option.id).sort()).toEqual(known.sort());
      expect(id).toBe(entry.id);
    });
  }
});

test.describe('guides on a phone', () => {
  const banco = new Banco();
  let base;

  test.beforeAll(async () => {
    base = `http://127.0.0.1:${await banco.escuchar()}`;
  });
  test.afterAll(() => banco.cerrar());
  test.use({ viewport: { width: 360, height: 640 } });

  async function open(page, params = {}) {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error' && !/404/.test(message.text())) errors.push(message.text());
    });
    const { width, height } = page.viewportSize();
    await page.goto(`${base}/?${new URLSearchParams({ solo: 1, tam: `${width}x${height}`, app: 'tablero', juego: 'ajedrez', semilla: 3, ...params })}`);
    const frame = page.frameLocator('iframe').first();
    await frame.locator('.mz-vista').waitFor();
    await page.waitForTimeout(1500);
    return { frame, errors };
  }

  for (const { id, game } of written) {
    for (const locale of LOCALES) {
      test(`the ${game.id} guide in ${locale} reads whole on a phone, upright and sideways`, async ({ page }) => {
        const { frame, errors } = await open(page, { app: id, juego: game.id, idioma: locale, fase: 'espera', asientos: game.minPlayers });
        const sheet = frame.locator('.mz-guia');
        for (const [width, height] of [[360, 640], [640, 360]]) {
          await page.setViewportSize({ width, height });
          await page.waitForTimeout(400);
          await frame.locator('.mz-ayuda button').first().tap();
          await page.waitForTimeout(500);
          const steps = await sheet.locator('.gu-paso').evaluateAll((nodos) => nodos.map((nodo) => {
            const rail = nodo.parentElement.getBoundingClientRect();
            const body = nodo.closest('.mz-hoja-cuerpo');
            const words = nodo.querySelector('.gu-letra').lastElementChild.getBoundingClientRect();
            const scene = nodo.querySelector('.gu-cuadro').getBoundingClientRect();
            return { fits: body.scrollHeight <= body.clientHeight + 1 && words.bottom <= rail.bottom + 1 && scene.top >= rail.top - 1 && scene.bottom <= rail.bottom + 1, told: nodo.querySelector('[role=img]').getAttribute('aria-label').length > 20 };
          }));
          expect(steps).toEqual(steps.map(() => ({ fits: true, told: true })));
          await sheet.getByRole('tab').last().tap();
          await expect(sheet.locator('.gu-mesa')).toBeVisible();
          for (const summary of (await sheet.locator('.gu-seccion summary').all()).slice(1)) await summary.tap();
          await page.waitForTimeout(400);
          const state = await sheet.evaluate((nodo) => ({
            raw: [nodo.innerText, ...[...nodo.querySelectorAll('.gu-tarima')].map((item) => item.textContent), ...[...nodo.querySelectorAll('[aria-label]')].map((item) => item.getAttribute('aria-label'))].join('\n').match(/\b(guia|g)\.[a-z][\w.]*/g),
            wide: [...nodo.querySelectorAll('.mz-hoja-cuerpo,.gu-seccion,.gu-valores,.gu-tabla,.gu-mesa')].filter((item) => item.scrollWidth > item.clientWidth + 1).map((item) => item.className),
            small: [...nodo.querySelectorAll('button,summary')].filter((item) => item.offsetParent).map((item) => item.getBoundingClientRect()).filter((box) => Math.min(box.width, box.height) < 43.5).length,
          }));
          expect(state).toEqual({ raw: null, wide: [], small: 0 });
          await page.keyboard.press('Escape');
          await expect(sheet).toHaveCount(0);
        }
        expect(errors).toEqual([]);
      });
    }

    test(`every still of the ${game.id} guide is drawn to the end inside its frame`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      const { frame, errors } = await open(page, { app: id, juego: game.id, fase: 'espera', asientos: game.minPlayers });
      await frame.locator('.mz-ayuda button').first().tap();
      await page.waitForTimeout(500);
      const scenes = await frame.locator('.gu-paso .gu-tarima').evaluateAll((nodos) => nodos.map((nodo) => {
        const frameBox = nodo.closest('.gu-cuadro').getBoundingClientRect();
        const labels = [...nodo.querySelectorAll('.gu-rotulo')];
        return { pieces: nodo.childElementCount > 0, raw: /guia\./.test(nodo.textContent), cut: labels.filter((label) => label.getBoundingClientRect().left < frameBox.left || label.getBoundingClientRect().right > frameBox.right).map((label) => label.textContent) };
      }));
      expect(scenes).toEqual(scenes.map(() => ({ pieces: true, raw: false, cut: [] })));
      expect(errors).toEqual([]);
    });
  }

  for (const { id, games, guide } of apps) {
    for (const idioma of LOCALES) {
      test(`no guide title of ${id} is cut in ${idioma}`, async ({ page }) => {
        const { frame } = await open(page, { app: id, juego: games[0].id, idioma });
        const cut = [];
        for (const { id: game } of games.filter((item) => guide.de(item.id))) {
          await frame.locator(`[data-juego=${game}]`).first().tap();
          await frame.locator('.mz-hoja .mz-dos button').last().tap();
          const title = frame.locator('.mz-guia .mz-hoja-cab h2');
          for (const size of [{ width: 360, height: 640 }, { width: 640, height: 360 }]) {
            await page.setViewportSize(size);
            await expect(title).toBeVisible();
            if (await title.evaluate((node) => node.scrollWidth > node.clientWidth)) cut.push(`${game} ${size.width}`);
          }
          await page.setViewportSize({ width: 360, height: 640 });
          await frame.locator('.mz-guia .mz-hoja-cab > button').tap();
          await expect(frame.locator('.mz-guia')).toHaveCount(0);
          await frame.locator('.mz-hoja .mz-hoja-cab > button').tap();
          await expect(frame.locator('.mz-hoja')).toHaveCount(0);
        }
        expect(cut).toEqual([]);
      });
    }
  }

  test('the game page of the lounge opens the guide with the defaults marked', async ({ page }) => {
    const { frame } = await open(page);
    await frame.locator('[data-juego=ajedrez]').first().tap();
    await frame.getByRole('button', { name: 'Cómo se juega' }).tap();
    await frame.getByRole('tab', { name: 'Reglas completas' }).tap();
    await expect(frame.locator('.gu-mesa h3')).toHaveText('Lo que puedes elegir');
    await expect(frame.locator('.gu-activa')).toContainText([/^Por defecto\s*Sin reloj/, /^Por defecto\s*Al azar/]);
  });

  test('the guide of a table marks the variants in play', async ({ page }) => {
    const { frame } = await open(page, { fase: 'espera', opciones: '{"clock":"5+0","starts":"seat1"}' });
    await frame.locator('.mz-ayuda button').first().tap();
    await frame.getByRole('tab', { name: 'Reglas completas' }).tap();
    await expect(frame.locator('.gu-mesa h3')).toHaveText('En esta mesa');
    await expect(frame.locator('.gu-activa')).toContainText([/^Se juega así\s*5 minutos/, /^Se juega así\s*Puesto 2/]);
    await expect(frame.locator('.gu-mesa')).not.toContainText('Tiempo por turno');
  });

  test('a step about a variant that is off is left out', async ({ page }) => {
    const { frame } = await open(page, { app: 'baraja', juego: 'brisca', fase: 'espera', opciones: '{"swap":"none"}' });
    await frame.locator('.mz-ayuda button').first().tap();
    await expect(frame.locator('.gu-paso')).toHaveCount(6);
    await expect(frame.locator('.gu-pasos')).not.toContainText('Cambia la muestra');
  });

  test('the first visit to a lobby invites to read the guide, and closing it is for good', async ({ page }) => {
    const { frame } = await open(page, { fase: 'espera' });
    await expect(frame.locator('.gu-nueva')).toBeVisible();
    await frame.locator('.gu-calla').tap();
    await expect(frame.locator('.gu-nueva')).toHaveCount(0);
    await expect(frame.locator('.mz-ayuda button')).toBeVisible();
    expect(await page.frames()[1].evaluate(() => trebello.prefs.get('guias'))).toEqual(['ajedrez']);
  });

  test('the turn arrives with the guide open and the guide says so without closing', async ({ page }) => {
    const { frame, errors } = await open(page, { fase: 'partida', ritmo: 6000, opciones: '{"starts":"seat1"}' });
    await frame.locator('.mz-barra button').first().tap();
    await frame.locator('.mz-menu').getByRole('button', { name: 'Cómo se juega' }).tap();
    await expect(frame.locator('.mz-guia')).toBeVisible();
    await expect(frame.locator('.gu-ir')).toHaveCount(0);
    await expect(frame.locator('.gu-toca')).toContainText('Te toca jugar', { timeout: 15000 });
    await expect(frame.locator('.mz-guia')).toBeVisible();
    await frame.locator('.gu-ir').tap();
    await expect(frame.locator('.mz-guia')).toHaveCount(0);
    await expect(frame.locator('.mz-me-toca').first()).toBeAttached();
    expect(errors).toEqual([]);
  });

  test('the arrow keys move between steps and Escape gives the page back', async ({ page }) => {
    const { frame } = await open(page, { fase: 'espera' });
    await frame.locator('.mz-ayuda button').first().focus();
    await page.keyboard.press('Enter');
    await expect(frame.locator('.gu-sigue')).toBeFocused();
    await frame.locator('.gu-carril').focus();
    await page.keyboard.press('ArrowRight');
    await expect(frame.locator('.gu-huellas i').nth(1)).toHaveAttribute('data-aqui', '');
    await frame.locator('.gu-tira').first().focus();
    await page.keyboard.press('ArrowRight');
    await expect(frame.getByRole('tab', { name: 'Reglas completas' })).toBeFocused();
    await expect(frame.locator('.gu-mesa')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(frame.locator('.mz-guia')).toHaveCount(0);
  });

  test('only the scene in view moves and the pause button stops it', async ({ page }) => {
    const { frame } = await open(page, { fase: 'espera' });
    await frame.locator('.mz-ayuda button').first().tap();
    const moving = () => frame.locator('.gu-paso').evaluateAll((steps) => steps.map((step) => step.querySelector('.gu-tarima').getAnimations({ subtree: true }).length > 0));
    await expect.poll(async () => (await moving())[0]).toBe(true);
    expect((await moving()).slice(1)).not.toContain(true);
    await frame.getByRole('button', { name: 'Parar la animación' }).first().tap();
    await page.waitForTimeout(300);
    expect(await moving()).not.toContain(true);
    await frame.getByRole('tab', { name: 'Reglas completas' }).tap();
    await page.waitForTimeout(300);
    expect(await moving()).not.toContain(true);
  });

  test('with reduced motion the scenes are still images with every piece in place', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const { frame } = await open(page, { fase: 'espera' });
    await frame.locator('.mz-ayuda button').first().tap();
    await page.waitForTimeout(400);
    const first = frame.locator('.gu-paso').first();
    await expect(first.locator('.gu-rotulo')).toHaveText('Jaque mate');
    await expect(first.locator('.gu-pausa')).toHaveCount(0);
    expect(await first.evaluate((step) => step.getAnimations({ subtree: true }).length)).toBe(0);
  });

  test('a game without a guide still shows its rules as text', async ({ page }) => {
    const { frame } = await open(page, { app: 'demo', juego: '', fase: 'espera' });
    await expect(frame.locator('.mz-ayuda')).toHaveCount(0);
    await frame.locator('.mz-barra button').first().tap();
    await frame.locator('.mz-menu').getByRole('button', { name: 'Cómo se juega' }).tap();
    await expect(frame.locator('.mz-hoja .mz-hoja-cuerpo').last()).toContainText(/\S{3}/);
    await expect(frame.locator('.mz-guia')).toHaveCount(0);
  });
});
