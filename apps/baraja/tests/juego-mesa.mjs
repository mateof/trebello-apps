import { expect } from '@playwright/test';
import { Banco } from '../../../tools/juegos-banco.mjs';

export const MOVIL = { viewport: { width: 360, height: 640 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };

export class Partida {
  static async abrir(page, juego, { asientos = 2, opciones = {}, ritmo = 1e6, semilla = 3, guion = null, idioma = 'es', calma = false } = {}) {
    const banco = new Banco({ app: 'baraja' });
    const partida = Object.assign(new Partida(), { page, banco, errores: [], guion });
    const preparar = banco.preparar.bind(banco);
    banco.preparar = () => {
      preparar();
      const vencer = banco.salas.vencer.bind(banco.salas);
      banco.salas.vencer = (sala, seat) => {
        if (seat !== undefined && sala.mesa.state.phase === 'between' && partida.vista()?.legal.some(({ type }) => type === 'continue')) {
          sala.bot = setTimeout(() => banco.salas.vencer(sala, seat), 80);
          return;
        }
        const accion = seat === undefined ? null : partida.guion?.(partida.vista(sala.seats[seat].persona), seat);
        if (accion === false) return;
        if (accion) banco.salas.actuar(sala, sala.seats[seat].persona, accion);
        else vencer(sala, seat);
      };
    };
    if (calma) await page.emulateMedia({ reducedMotion: 'reduce' });
    partida.base = `http://127.0.0.1:${await banco.escuchar()}`;
    page.on('pageerror', (error) => partida.errores.push(error.message));
    await page.goto(`${partida.base}/?${new URLSearchParams({ juego, app: 'baraja', solo: 1, tam: '360x640', fase: 'partida', idioma, semilla, ritmo, asientos, opciones: JSON.stringify(opciones) })}`);
    partida.marco = page.frameLocator('iframe').first();
    await partida.marco.locator('.mz-barra button').last().tap();
    await partida.marco.locator('.bz').waitFor();
    return partida;
  }

  get sala() {
    return [...this.banco.salas.salas.values()][0];
  }

  get estado() {
    return this.sala.mesa.state;
  }

  vista(persona = 'p1') {
    return this.banco.salas.foto(this.sala, persona).view;
  }

  poner(cambios) {
    Object.assign(this.estado, cambios);
    this.sala.mesa.events = [];
    this.banco.salas.trasJugada(this.sala);
  }

  async hacer(persona, accion) {
    this.banco.salas.actuar(this.sala, persona, accion);
    await this.page.waitForTimeout(700);
  }

  carta(id) {
    return this.marco.locator(`.naipes-mano [data-carta="${id}"]`);
  }

  async tocar(donde) {
    const punto = await donde.evaluate((nodo) => {
      const caja = nodo.getBoundingClientRect();
      for (let y = 10; y < caja.height; y += 8) {
        for (let x = 6; x < caja.width; x += 5) {
          const debajo = document.elementFromPoint(caja.left + x, caja.top + y);
          if (debajo && nodo.contains(debajo)) return { x: caja.left + x, y: caja.top + y };
        }
      }
      return null;
    });
    if (!punto) return false;
    await this.page.touchscreen.tap(punto.x, punto.y);
    return true;
  }

  async echar(id) {
    const naipe = this.carta(id);
    await expect(naipe).toHaveClass(/naipe-legal/);
    await expect(async () => {
      if (!(await naipe.count())) return;
      await this.tocar(naipe);
      await expect(naipe).toHaveCount(0, { timeout: 700 });
    }).toPass({ timeout: 8000 });
  }

  async hasta(jugar, listo = () => this.sala.status === 'finished') {
    while (!listo()) {
      const vista = this.vista();
      if (this.sala.status === 'finished' || !vista?.legal.length) {
        await this.page.waitForTimeout(60);
        continue;
      }
      const antes = this.sala.seq;
      await jugar(vista, new Set(vista.legal.map(({ type }) => type)));
      await expect.poll(() => this.sala.seq, { timeout: 8000 }).toBeGreaterThan(antes);
    }
  }

  async jugarBaza(vista) {
    await this.echar(vista.legal.find(({ type }) => type === 'play').card);
  }

  async seguir() {
    const boton = this.marco.locator('.mz-acciones .mz-boton').first();
    await expect(boton).toBeEnabled();
    await boton.tap();
  }

  boton(nombre) {
    return this.marco.getByRole('button', { name: nombre, exact: true });
  }

  huella() {
    return this.marco.locator('.bz').evaluate((nodo) => {
      const visible = (uno) => uno.getClientRects().length > 0;
      return {
        texto: [...nodo.querySelectorAll('.bz-tabla,.bz-triunfo,.bz-panel,.bz-papel,.mu-dice,.mu-lances,.mu-mias,.po-mio')].filter(visible).map((uno) => uno.innerText),
        naipes: [...nodo.querySelectorAll('.naipe[data-carta]')].filter(visible).map((uno) => uno.dataset.carta),
        marcas: [...document.querySelectorAll('.mz-marcas')].map((uno) => uno.innerText),
      };
    });
  }

  async recargar() {
    const [, marco] = this.page.frames();
    await marco.evaluate(() => location.reload());
    await this.marco.locator('.bz').waitFor();
    await this.page.waitForTimeout(1500);
  }

  async mirar(contexto) {
    this.banco.salas.persona('p7', { name: 'Uxía' });
    this.banco.salas.unirse('p7', { id: this.sala.id }, { spectate: true });
    const otra = await contexto.newPage();
    otra.on('pageerror', (error) => this.errores.push(error.message));
    await otra.goto(`${this.base}/jugador?persona=p7&room=${this.sala.code}`);
    await otra.getByRole('button', { name: 'Mirar', exact: true }).tap();
    return otra;
  }

  async cabe() {
    const sobra = await this.marco.locator('.bz').evaluate((nodo) => {
      const caja = nodo.getBoundingClientRect();
      return [...nodo.querySelectorAll('.bz-panel,.bz-papel,.bz-tabla,.bz-triunfo')].filter((uno) => uno.getClientRects().length).map((uno) => uno.getBoundingClientRect()).filter(({ left, right, top, bottom }) => left < caja.left - 8 || right > caja.right + 8 || top < caja.top - 8 || bottom > caja.bottom + 8).length;
    });
    expect(sobra).toBe(0);
  }

  async cerrar() {
    expect(this.errores).toEqual([]);
    await this.banco.cerrar();
  }
}
