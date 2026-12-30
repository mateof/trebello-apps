import { expect } from '@playwright/test';
import { Banco } from '../../../tools/juegos-banco.mjs';

export const pausa = (ms) => new Promise((listo) => setTimeout(listo, ms));

export class Partida {
  constructor(juego) {
    this.juego = juego;
    this.banco = new Banco({ app: 'baraja' });
    this.errores = [];
  }

  async abrir(page, datos = {}, espera = 2600) {
    const base = `http://127.0.0.1:${await this.banco.escuchar()}`;
    this.page = page;
    page.on('pageerror', (error) => this.errores.push(error.message));
    page.on('response', async (respuesta) => {
      if (respuesta.status() !== 400) return;
      const texto = await respuesta.text();
      if (!texto.includes('room_full')) this.errores.push(texto);
    });
    const { width, height } = page.viewportSize();
    await page.goto(`${base}/?${new URLSearchParams({ solo: 1, app: 'baraja', fase: 'partida', juego: this.juego, tam: `${width}x${height}`, asientos: 2, semilla: 4, ritmo: 1000000, ...datos })}`);
    this.marco = page.frameLocator('iframe').first();
    await this.marco.locator('.mz-escena').waitFor();
    await page.waitForTimeout(espera);
    return this.marco;
  }

  async recargar(entrar) {
    await this.page.locator('iframe').first().evaluate((marco) => marco.setAttribute('src', marco.getAttribute('src')));
    await this.page.waitForTimeout(400);
    await entrar?.();
    await this.marco.locator('.mz-escena').waitFor();
    await this.page.waitForTimeout(1500);
  }

  async mirar() {
    this.sala.seats[0].persona = 'p8';
    await this.recargar(() => this.marco.getByRole('button', { name: 'Mirar', exact: true }).tap());
  }

  get sala() {
    return [...this.banco.salas.salas.values()].at(-1);
  }

  get estado() {
    return this.sala.mesa.state;
  }

  vista(quien = 'p1') {
    return this.banco.salas.foto(this.sala, quien).view;
  }

  async fijar(cambiar, espera = 500) {
    cambiar(this.estado);
    this.banco.salas.difundir(this.sala);
    await this.page.waitForTimeout(espera);
  }

  esperarATodos() {
    const { salas } = this.banco;
    const foto = salas.foto.bind(salas);
    const actuar = salas.actuar.bind(salas);
    this.listos = [];
    salas.foto = (sala, quien) => {
      const entera = foto(sala, quien);
      if (entera.view?.phase !== 'between') return entera;
      const yo = sala.seats.findIndex((asiento) => asiento?.persona === quien);
      return { ...entera, view: { ...entera.view, ready: this.listos.slice(), legal: this.listos.includes(yo) ? [] : entera.view.legal } };
    };
    salas.actuar = (sala, quien, accion) => {
      if (accion.type !== 'continue') return actuar(sala, quien, accion);
      this.listos.push(sala.seats.findIndex((asiento) => asiento?.persona === quien));
      const { left, out } = sala.mesa.state;
      if (sala.seats.some((_asiento, i) => !left[i] && !out[i] && !this.listos.includes(i))) return salas.difundir(sala);
      this.listos = [];
      return actuar(sala, quien, accion);
    };
  }

  async esperanTodos(letra, panel) {
    const { marco } = this;
    const nombres = this.sala.seats.map(({ persona }) => this.banco.salas.personas.get(persona).name);
    const seguir = marco.locator(`[data-${letra}=seguir]`);
    const espera = marco.locator(`[data-${letra}=esperando]`);
    const listo = marco.locator(`.mz-marcas [data-${letra}=listo]`);
    await expect(seguir).toBeVisible({ timeout: 15000 });
    this.banco.salas.actuar(this.sala, 'p2', { type: 'continue' });
    await expect(listo).toHaveCount(1);
    await expect(seguir).toBeEnabled();
    await seguir.tap();
    await expect(espera).toHaveText(`Esperando a ${nombres[2]}`);
    await expect(listo).toHaveCount(2);
    await expect(seguir).toHaveCount(0);
    await this.page.waitForTimeout(3500);
    await expect(marco.locator(panel).first()).toBeVisible();
    expect(this.estado.phase).toBe('between');
    await this.cabe(`[data-${letra}=esperando], .mz-marcas > *`);
    this.banco.salas.actuar(this.sala, 'p3', { type: 'continue' });
    await expect(espera).toHaveCount(0);
    await expect(listo).toHaveCount(0);
    expect(this.estado.phase).not.toBe('between');
    expect(this.errores).toEqual([]);
  }

  vencer() {
    this.banco.salas.vencer(this.sala, this.sala.mesa.turn()[0]);
  }

  async cabe(selector) {
    const fuera = await this.marco.locator(selector).evaluateAll((nodos) => nodos.filter((nodo) => {
      const { left, right, top, bottom, width } = nodo.getBoundingClientRect();
      return width > 0 && (left < -1 || right > innerWidth + 1 || top < -1 || bottom > innerHeight + 1);
    }).map((nodo) => nodo.outerHTML.slice(0, 120)));
    expect(fuera).toEqual([]);
  }

  async acabar(paso, limite = 90000) {
    const tope = Date.now() + limite;
    while (this.sala.status === 'playing' && Date.now() < tope) {
      const antes = this.sala.mesa.state;
      const vista = this.vista();
      if (vista?.legal.length) await paso(vista, antes).catch((error) => {
        if (!/Timeout|detached/.test(error.message)) throw error;
      });
      await pausa(60);
    }
    expect(this.sala.status).toBe('finished');
    await expect(this.marco.locator('.mz-final').first()).toBeVisible({ timeout: 15000 });
    expect(this.errores).toEqual([]);
  }

  cerrar() {
    return this.banco.cerrar();
  }
}

export const rapido = { timeout: 1500 };
export const canto = { position: { x: 8, y: 24 } };
