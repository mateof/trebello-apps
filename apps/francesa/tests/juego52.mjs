import { expect } from '@playwright/test';
import { Banco } from '../../../tools/juegos-banco.mjs';

export const PHONE = { viewport: { width: 360, height: 640 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
export const SIZES = [{ width: 360, height: 640 }, { width: 640, height: 360 }];

export class Match {
  static async open(page, juego, { asientos = 4, opciones = {}, ritmo = 1e6, semilla = 3, idioma = 'es', calma = false } = {}) {
    const options = JSON.stringify(opciones);
    const banco = new Banco({ app: 'francesa', fase: 'partida', juego, asientos, opciones: options });
    const match = Object.assign(new Match(), { page, banco, errors: [] });
    if (calma) await page.emulateMedia({ reducedMotion: 'reduce' });
    match.base = `http://127.0.0.1:${await banco.escuchar()}`;
    page.on('pageerror', (error) => match.errors.push(error.message));
    await page.goto(`${match.base}/?${new URLSearchParams({ juego, app: 'francesa', solo: 1, tam: '360x640', fase: 'partida', idioma, semilla, ritmo, asientos, opciones: options })}`);
    match.frame = page.frameLocator('iframe').first();
    await match.frame.locator('.mz-barra button').last().tap();
    await match.frame.locator('.f5').waitFor();
    return match;
  }

  get room() {
    return [...this.banco.salas.salas.values()][0];
  }

  get state() {
    return this.room.mesa.state;
  }

  get finished() {
    return this.room.status === 'finished';
  }

  view(person = 'p1') {
    return this.banco.salas.foto(this.room, person).view;
  }

  async set(changes) {
    Object.assign(this.state, changes);
    this.room.mesa.events = [];
    this.banco.salas.trasJugada(this.room);
    await this.page.waitForTimeout(600);
  }

  async act(person, action) {
    this.banco.salas.actuar(this.room, person, action);
    await this.page.waitForTimeout(600);
  }

  card(id) {
    return this.frame.locator(`.naipes-mano [data-carta="${id}"]`);
  }

  button(name) {
    return this.frame.getByRole('button', { name, exact: true });
  }

  async tap(target) {
    const point = await target.evaluate((node) => {
      const box = node.getBoundingClientRect();
      const middle = { x: box.left + box.width / 2, y: box.top + box.height / 2 };
      if (node.contains(document.elementFromPoint(middle.x, middle.y))) return middle;
      for (let y = 10; y < box.height; y += 8) {
        for (let x = 6; x < box.width; x += 5) {
          const under = document.elementFromPoint(box.left + x, box.top + y);
          if (under && node.contains(under)) return { x: box.left + x, y: box.top + y };
        }
      }
      return null;
    });
    if (point) await this.page.touchscreen.tap(point.x, point.y);
  }

  async play(id, done = () => expect(this.card(id)).toHaveCount(0, { timeout: 700 })) {
    const card = this.card(id);
    await expect(card).toHaveClass(/naipe-legal/);
    await expect(async () => {
      if (await card.count()) await this.tap(card);
      await done();
    }).toPass({ timeout: 10000 });
  }

  async next() {
    const button = this.frame.locator('.mz-acciones .mz-boton').first();
    await expect(button).toBeEnabled();
    await button.tap();
  }

  async until(move, ready = () => this.finished) {
    while (!ready()) {
      const view = this.view();
      if (this.finished || !view?.legal?.length) {
        await this.page.waitForTimeout(60);
        continue;
      }
      const before = this.room.seq;
      if (view.phase === 'between') await this.next();
      else await move(view);
      await expect.poll(() => this.room.seq, { timeout: 10000 }).toBeGreaterThan(before);
    }
  }

  print() {
    return this.frame.locator('.f5').evaluate((node) => {
      const shown = (item) => item.getClientRects().length > 0;
      return {
        text: [...node.querySelectorAll('.f5-tabla,.f5-mandos,.f5-cuenta,.f5-izq')].filter(shown).map((item) => item.innerText),
        cards: [...node.querySelectorAll('.naipe[data-carta]')].filter(shown).map((item) => item.dataset.carta).sort(),
        marks: [...document.querySelectorAll('.mz-marcas')].map((item) => item.innerText),
      };
    });
  }

  async reload() {
    const [, frame] = this.page.frames();
    await frame.evaluate(() => location.reload());
    await this.frame.locator('.f5').waitFor();
    await this.page.waitForTimeout(1800);
  }

  async expectSameAfterReload() {
    await this.page.waitForTimeout(1500);
    const before = await this.print();
    await this.reload();
    expect(await this.print()).toEqual(before);
  }

  async watch(context) {
    this.banco.salas.persona('p9', { name: 'Uxía' });
    this.banco.salas.unirse('p9', { id: this.room.id }, { spectate: true });
    const other = await context.newPage();
    other.on('pageerror', (error) => this.errors.push(error.message));
    await other.goto(`${this.base}/jugador?persona=p9&room=${this.room.code}`);
    await other.getByRole('button', { name: 'Mirar', exact: true }).tap();
    await other.locator('.f5').waitFor();
    await other.waitForTimeout(1500);
    return other;
  }

  async expectFits(visible = []) {
    for (const size of SIZES) {
      await this.page.setViewportSize(size);
      await this.page.waitForTimeout(700);
      for (const selector of visible) await expect(this.frame.locator(selector).first(), `${selector} at ${size.width}`).toBeVisible();
      const wrong = await this.frame.locator('.f5').evaluate((node) => {
        const room = { right: window.innerWidth, bottom: window.innerHeight };
        const board = node.getBoundingClientRect();
        const name = (item) => item.className || item.textContent;
        const shown = (item) => item.getClientRects().length > 0 && getComputedStyle(item).visibility !== 'hidden';
        const parts = [node, ...node.querySelectorAll('.f5-panel,.f5-papel,.f5-tabla,.f5-izq > *,.f5-der > *,.f5-mandos,button:not(.naipe)')].filter(shown);
        return {
          outside: parts.filter((item) => {
            const box = item.getBoundingClientRect();
            return box.left < -1 || box.top < board.top - 1 || box.right > room.right + 1 || box.bottom > room.bottom + 1;
          }).map(name),
          small: parts.filter((item) => item.tagName === 'BUTTON' && Math.min(item.offsetWidth, item.offsetHeight) < 43.5).map((item) => `${name(item)} ${item.offsetWidth}x${item.offsetHeight}`),
          scrolls: parts.filter((item) => /auto|scroll/.test(getComputedStyle(item).overflowY) && item.scrollHeight > item.clientHeight + 1).map(name),
        };
      });
      expect(wrong, `${size.width}x${size.height}`).toEqual({ outside: [], small: [], scrolls: [] });
    }
    await this.page.setViewportSize(SIZES[0]);
    await this.page.waitForTimeout(500);
  }

  async close() {
    expect(this.errors).toEqual([]);
    await this.banco.cerrar();
  }
}
