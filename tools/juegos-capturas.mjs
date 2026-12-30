import { Banco } from './juegos-banco.mjs';

const CERRAR = { es: 'Cerrar', gl: 'Pechar', en: 'Close' };
const SIN_PRISA = 1e9;

const deTexto = (jugada) => {
  const [from, to] = jugada.split('-').map(Number);
  return { type: 'move', from, to };
};

function adelantar(salas, sala, { play = [], moves = 0 }) {
  for (const jugada of play) {
    const [asiento] = sala.mesa.turn();
    salas.actuar(sala, sala.seats[asiento].persona, typeof jugada === 'string' ? deTexto(jugada) : jugada);
  }
  for (let hechas = 0; hechas < moves || !sala.mesa.turn().includes(0); hechas += 1) {
    if (sala.status !== 'playing' || hechas > moves + 400) throw new Error(`${sala.game}: the game ends before the moment to photograph`);
    salas.jugarBot(sala, sala.mesa.turn()[0]);
  }
}

export async function fotografiarSala(page, { app, locale, room, file, quality }) {
  const { game, seats = '', options = {}, seed = 3, guide = false } = room;
  const banco = new Banco({ app });
  const preparar = banco.preparar.bind(banco);
  banco.preparar = () => {
    preparar();
    const [sala] = banco.salas.salas.values();
    if (banco.codigo && !guide) adelantar(banco.salas, sala, room);
  };
  try {
    const { width, height } = page.viewportSize();
    const params = { solo: 1, app, idioma: locale, tema: 'claro', tam: `${width}x${height}`, juego: game, asientos: seats, opciones: JSON.stringify(options), semilla: seed, ritmo: SIN_PRISA, fase: guide ? 'espera' : 'partida' };
    await page.goto(`http://127.0.0.1:${await banco.escuchar()}/?${new URLSearchParams(params)}`);
    await page.evaluate((cerrar) => document.querySelectorAll('.cerrar').forEach((boton) => (boton.textContent = `✕ ${cerrar}`)), CERRAR[locale]);
    const frame = page.frameLocator('iframe').first();
    await frame.locator('.mz-vista').waitFor();
    await frame.locator('.mz-barra button').last().tap();
    await page.waitForTimeout(700);
    if (guide) await frame.locator('.mz-ayuda button').first().tap();
    await page.waitForTimeout(2600);
    await page.screenshot({ path: file, type: 'jpeg', quality });
    await page.goto('about:blank');
  } finally {
    await banco.cerrar();
  }
}
