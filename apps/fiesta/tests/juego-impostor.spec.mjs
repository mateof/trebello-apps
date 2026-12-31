import { expect, MEDIDAS, test } from './mesa.mjs';

const impostorDe = ({ ve, sala }) => sala.seats.findIndex((_asiento, i) => ve(i).mine.impostor);
const LETRAS = 'abcdefghijklmnopqrstuvwxyz';
let serie = 0;

function pistaNueva() {
  serie += 1;
  return `zu${LETRAS[serie % 26]}${LETRAS[Math.floor(serie / 26) % 26]}qui`;
}

function pistas(juego, hasta = () => false) {
  while (juego.ve(0).phase === 'clue' && !hasta()) juego.juega(juego.ve(0).speaker, { type: 'clue', text: pistaNueva() });
}

function hastaVotar(juego) {
  juego.todos({ type: 'ready' });
  pistas(juego);
  juego.todos({ type: 'ready' });
}

function votan(juego, acusado) {
  juego.sala.seats.forEach((_asiento, i) => juego.juega(i, { type: 'vote', seat: i === acusado ? (acusado + 1) % juego.sala.seats.length : acusado }));
}

for (const [ancho, alto] of MEDIDAS) {
  test(`ten people fit in every phase at ${ancho}x${alto}`, async ({ abrir }) => {
    const juego = await abrir('impostor', { tam: [ancho, alto], asientos: 10 });
    await juego.cabe('.im-carta', '.im-aviso');
    juego.todos({ type: 'ready' });
    pistas(juego, () => juego.ve(0).lap === 2 && juego.ve(0).speaker === 0);
    await expect(juego.marco.locator('.gr-linea')).toBeVisible();
    await juego.cabe('.im-lista li', '.im-dichas b', '.im-carta', '.gr-linea');
    pistas(juego);
    await expect(juego.boton('Listo para votar')).toBeVisible();
    await juego.cabe('.im-lista li', '.im-carta', '.im-aviso');
    juego.todos({ type: 'ready' });
    await expect(juego.marco.locator('.im-voto')).toHaveCount(9);
    await juego.cabe('.im-voto', '.im-carta', '.im-aviso');
    const acusado = impostorDe(juego);
    votan(juego, acusado);
    juego.juega(acusado, { type: 'guess', text: 'nada' });
    await expect(juego.marco.getByText('¡Impostor pillado!').last()).toBeVisible();
    await juego.cabe('.im-fin', '.gr-puntos li', '.im-quien > div');
  });
}

test('the card shows only while it is held and the button waits until it has been seen', async ({ abrir }) => {
  const juego = await abrir('impostor', { asientos: 4 });
  const { mine } = juego.ve(0);
  const secreto = mine.impostor ? 'Eres el impostor' : mine.word;
  const carta = juego.marco.locator('.im-carta');
  await expect(juego.boton('Ya la he visto')).toBeDisabled();
  await expect(juego.marco.locator('body')).not.toContainText(secreto);
  const caja = await carta.boundingBox();
  await juego.page.mouse.move(caja.x + 60, caja.y + 60);
  await juego.page.mouse.down();
  await expect(carta).toContainText(secreto);
  await juego.page.mouse.up();
  await expect(carta).not.toContainText(secreto);
  await juego.boton('Ya la he visto').tap();
  await expect.poll(() => juego.ve(0).waiting.includes(0)).toBe(false);
});

test('a whole round is played by hand: clue, debate, vote and points', async ({ abrir }) => {
  const juego = await abrir('impostor', { asientos: 4, opciones: { rounds: 1, laps: 1 } });
  juego.todos({ type: 'ready' });
  pistas(juego, () => juego.ve(0).speaker === 0);
  await juego.marco.locator('.gr-linea input').fill('dos palabras');
  await juego.boton('Enviar').tap();
  await expect(juego.marco.getByRole('alert')).toContainText('una sola palabra');
  await juego.marco.locator('.gr-linea input').fill('zurribanda');
  await juego.boton('Enviar').tap();
  await expect(juego.marco.locator('[data-silla="0"]')).toContainText('zurribanda');
  pistas(juego);
  await juego.boton('Listo para votar').tap();
  for (const i of [1, 2, 3]) juego.juega(i, { type: 'ready' });
  const impostor = impostorDe(juego);
  const elegido = impostor === 0 ? 1 : impostor;
  await juego.marco.locator(`[data-voto="${elegido}"]`).tap();
  await juego.boton(/^Votar a/).tap();
  for (const i of [1, 2, 3]) juego.juega(i, { type: 'vote', seat: i === impostor ? 0 : impostor });
  await expect.poll(() => juego.ve(0).phase).toBe('guess');
  juego.juega(impostor, { type: 'guess', text: 'nada' });
  await expect(juego.marco.locator('.im-palabras')).toContainText(juego.ve(0).secret.word);
  juego.todos({ type: 'continue' });
  await expect(juego.boton('Revancha')).toBeVisible({ timeout: 20000 });
});

test('with a similar word nobody is told who the impostor is', async ({ abrir }) => {
  const juego = await abrir('impostor', { asientos: 3, opciones: { mode: 'similar' } });
  const caja = await juego.marco.locator('.im-carta').boundingBox();
  await juego.page.mouse.move(caja.x + 60, caja.y + 60);
  await juego.page.mouse.down();
  await expect(juego.marco.locator('.im-carta strong')).toHaveText(juego.ve(0).mine.word);
  await juego.page.mouse.up();
  hastaVotar(juego);
  await expect(juego.marco.locator('.im-voto')).toHaveCount(2);
  await expect(juego.marco.locator('body')).not.toContainText('Eres el impostor');
});

test('out loud, one button is enough to pass the turn', async ({ abrir }) => {
  const juego = await abrir('impostor', { asientos: 3, opciones: { clues: 'spoken', laps: 1 } });
  juego.todos({ type: 'ready' });
  while (juego.ve(0).speaker !== 0) juego.juega(juego.ve(0).speaker, { type: 'clue' });
  await expect(juego.marco.locator('.gr-linea')).toHaveCount(0);
  await juego.boton('Ya la he dicho').tap();
  await expect.poll(() => juego.ve(0).clues.some(({ seat }) => seat === 0)).toBe(true);
});
