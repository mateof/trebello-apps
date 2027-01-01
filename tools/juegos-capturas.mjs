import { Banco } from './juegos-banco.mjs';
import { LOCALES } from './source.mjs';

const SIN_PRISA = 1e9;

const deTexto = (jugada) => {
  const [from, to] = jugada.split('-').map(Number);
  return { type: 'move', from, to };
};

const enIdioma = (valor, idioma) => {
  if (Array.isArray(valor)) return valor.map((uno) => enIdioma(uno, idioma));
  if (valor === null || typeof valor !== 'object') return valor;
  if (LOCALES.every((locale) => Object.hasOwn(valor, locale))) return enIdioma(valor[idioma], idioma);
  return Object.fromEntries(Object.entries(valor).map(([clave, uno]) => [clave, enIdioma(uno, idioma)]));
};

function conRivales(banco, sala, level) {
  const { salas } = banco;
  salas.nivelDe(sala.game, level);
  const rivales = { game: sala.game, mesa: sala.mesa, seats: sala.seats.map(() => ({ maquina: { level, oidos: [], memoria: null } })) };
  salas.oir(rivales);
  return (asiento) => {
    const jugada = banco.pensar(rivales, asiento);
    if (!jugada) throw new Error(`${sala.game}: the bot of seat ${asiento} has no move`);
    salas.actuar(sala, sala.seats[asiento].persona, jugada);
    salas.oir(rivales);
  };
}

function adelantar(banco, sala, { play = [], moves = 0, rivals }) {
  const { salas } = banco;
  for (const paso of play) {
    const [asiento, jugada] = Array.isArray(paso) ? paso : [sala.mesa.turn()[0], paso];
    salas.actuar(sala, sala.seats[asiento].persona, typeof jugada === 'string' ? deTexto(jugada) : jugada);
  }
  if (play.length && !moves) return;
  const mover = rivals ? conRivales(banco, sala, rivals) : (asiento) => salas.jugarBot(sala, asiento);
  for (let hechas = 0; hechas < moves || !sala.mesa.turn().includes(0); hechas += 1) {
    if (sala.status !== 'playing' || hechas > moves + 400) throw new Error(`${sala.game}: the game ends before the moment to photograph`);
    const [asiento] = sala.mesa.turn();
    if (asiento === undefined) salas.vencer(sala);
    else mover(asiento);
  }
}

export async function fotografiarSala(page, { app, locale, room, file, quality }) {
  const partida = enIdioma(room, locale);
  const { game, seats = '', options = {}, seed = 3, guide = false } = partida;
  const banco = new Banco({ app });
  const preparar = banco.preparar.bind(banco);
  banco.preparar = () => {
    preparar();
    const [sala] = banco.salas.salas.values();
    if (banco.codigo && !guide) adelantar(banco, sala, partida);
  };
  try {
    const { width, height } = page.viewportSize();
    const params = { solo: 1, app, idioma: locale, tema: 'claro', tam: `${width}x${height}`, juego: game, asientos: seats, opciones: JSON.stringify(options), semilla: seed, ritmo: SIN_PRISA, fase: guide ? 'espera' : 'partida' };
    await page.goto(`http://127.0.0.1:${await banco.escuchar()}/?${new URLSearchParams(params)}`);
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
