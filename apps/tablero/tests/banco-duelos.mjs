import { expect } from '@playwright/test';
import { Banco } from '../../../tools/juegos-banco.mjs';
import { randomFrom } from '../../../tests/harness/rules.mjs';

export const MOVIL = { width: 360, height: 640 };
const RITMO = 500000000;

export async function abrirDuelo(page, juego, { opciones = { starts: 'seat0' }, plena = true, ...datos } = {}) {
  const banco = new Banco({ app: 'tablero' });
  const base = `http://127.0.0.1:${await banco.escuchar()}`;
  const errores = [];
  page.on('pageerror', (error) => errores.push(error.message));
  page.on('console', (mensaje) => mensaje.type() === 'error' && !mensaje.text().startsWith('Failed to load') && errores.push(mensaje.text()));
  const { width, height } = page.viewportSize();
  const direccion = `${base}/?${new URLSearchParams({ app: 'tablero', solo: 1, tam: `${width}x${height}`, juego, fase: 'partida', ritmo: RITMO, semilla: 3, opciones: JSON.stringify(opciones), ...datos })}`;
  await page.goto(direccion);
  const marco = page.frameLocator('iframe').first();
  await marco.locator('.du').waitFor();
  if (plena) await marco.locator('.mz-barra button').last().click();
  await page.waitForTimeout(1300);
  const sala = [...banco.salas.salas.values()][0];
  const casilla = (i) => marco.locator(`[data-casilla="${i}"]`);
  return {
    banco,
    base,
    marco,
    sala,
    errores,
    casilla,
    vista: (asiento = 0) => sala.mesa.view(asiento),
    rival: (accion) => banco.salas.actuar(sala, 'p2', accion),
    tocar: (i) => casilla(i).tap({ force: true }),
    async dosToques(i) {
      await casilla(i).tap({ force: true });
      await page.waitForTimeout(290);
      await casilla(i).tap({ force: true });
    },
    poner(estado) {
      sala.mesa.apply({ state: estado, events: [] });
      banco.salas.trasJugada(sala);
    },
    pintada: (pintar, asiento = 0) => expect.poll(() => marco.locator('.du').evaluate(pintar), { timeout: 8000 }).toBe(sala.mesa.view(asiento).board),
  };
}

export async function partidaEntera(page, duelo, { semilla = 11, jugar, pintar, tope = 400 }) {
  const { int } = randomFrom(semilla);
  const elegir = (lista) => lista[int(lista.length)];
  let turnos = 0;
  while (duelo.sala.status === 'playing' && turnos < tope) {
    const [asiento] = duelo.sala.mesa.turn();
    const antes = duelo.sala.mesa.view(null).history.length + (duelo.sala.mesa.view(null).phase === 'remove' ? 0.5 : 0);
    const legal = duelo.sala.mesa.view(asiento).legal;
    if (asiento === 0) await jugar(legal, elegir);
    else duelo.rival(elegir(accionesDe(legal)));
    await expect.poll(() => {
      const vista = duelo.sala.mesa.view(null);
      return duelo.sala.status !== 'playing' || vista.history.length + (vista.phase === 'remove' ? 0.5 : 0) !== antes;
    }, { timeout: 6000, message: `turno ${turnos}` }).toBe(true);
    await duelo.pintada(pintar);
    turnos += 1;
  }
  expect(duelo.errores).toEqual([]);
  return turnos;
}

export function accionesDe(legal) {
  if (legal.cols) return legal.cols.map((col) => ({ type: 'drop', col }));
  if (legal.place) return legal.place.map((at) => ({ type: 'place', at }));
  if (legal.remove) return legal.remove.map((at) => ({ type: 'remove', at }));
  return legal.moves.map((jugada) => (jugada.path ? { type: 'move', path: jugada.path } : jugada.flips ? { type: 'place', at: jugada.at } : { type: 'move', from: jugada.from, to: jugada.to, ...(jugada.promotion ? { promotion: 'q' } : {}) }));
}
