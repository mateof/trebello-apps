import { runInContext } from 'node:vm';
import { BotLab } from '../../../tests/harness/bots.mjs';
import { arrastrar, expect, MEDIDAS, test } from './mesa-dedo.mjs';

const hoyo = (marco, i) => marco.locator(`[data-casilla="${i}"]`);
const miTurno = (estado) => {
  estado.current = 0;
};
const masLarga = (vista) => [...vista.legal.moves].sort((una, otra) => otra.path.length - una.path.length)[0];

test('a tap on a piece shows its holes and a tap on a hole moves it', async ({ abrir }) => {
  const juego = await abrir('chinas', { asientos: 3 });
  const { marco } = juego;
  await juego.poner(miTurno);
  const { from } = masLarga(juego.vista());
  const suyas = juego.vista().legal.moves.filter((jugada) => jugada.from === from);
  await hoyo(marco, from).tap({ force: true });
  await expect(marco.locator('.fx-destino')).toHaveCount(suyas.length);
  await hoyo(marco, suyas[0].to).tap({ force: true });
  await expect.poll(() => juego.vista().last?.path.at(-1)).toBe(suyas[0].to);
  await expect(hoyo(marco, suyas[0].to).locator('.ch-canica')).toHaveCount(1);
  await expect(marco.locator('.ch-rastro path')).toHaveCount(2);
});

test('a piece can be dragged and moved with the keyboard', async ({ abrir }) => {
  const juego = await abrir('chinas');
  const { marco, page } = juego;
  await juego.poner(miTurno);
  const una = juego.vista().legal.moves[0];
  await arrastrar(page, hoyo(marco, una.from), hoyo(marco, una.to));
  await expect.poll(() => juego.vista().board[una.to]).toBe('0');
  await page.waitForTimeout(900);
  await juego.poner(miTurno);
  const otra = juego.vista().legal.moves[0];
  await hoyo(marco, otra.from).focus();
  await page.keyboard.press('Enter');
  await hoyo(marco, otra.to).focus();
  await page.keyboard.press('Enter');
  await expect.poll(() => juego.vista().board[otra.to]).toBe('0');
});

test('everyone sees their own point at the bottom and their goal marked', async ({ abrir }) => {
  const juego = await abrir('chinas', { asientos: 6, paneles: 1 });
  const alturas = await juego.marco.locator('.ch-hoyo').evaluateAll((nodos) => nodos.map((nodo) => ({ y: nodo.getBoundingClientRect().top, mia: Boolean(nodo.querySelector('.ch-j0')), meta: nodo.classList.contains('ch-meta') })));
  const mias = alturas.filter(({ mia }) => mia).map(({ y }) => y);
  const metas = alturas.filter(({ meta }) => meta).map(({ y }) => y);
  expect(mias).toHaveLength(10);
  expect(metas).toHaveLength(10);
  expect(Math.min(...mias)).toBeGreaterThan(Math.max(...metas));
});

for (const tam of MEDIDAS) {
  test(`the whole star stays inside the scene at ${tam.join('x')}`, async ({ abrir }) => {
    const juego = await abrir('chinas', { tam, asientos: 6 });
    await expect(juego.marco.locator('.ch-canica')).toHaveCount(60);
    await juego.cabe('.ch-hoyo');
    const paso = await juego.marco.locator('.ch-hoyo').first().evaluate((nodo) => nodo.offsetWidth);
    expect(paso).toBeGreaterThanOrEqual(20);
  });
}

test('a duel is played with the finger to the results', async ({ abrir }) => {
  test.setTimeout(240000);
  const laboratorio = new BotLab('masmesa', 'chinas');
  const juego = await abrir('chinas');
  const { marco, page, sala } = juego;
  const partida = laboratorio.start({ starts: 'seat0' });
  while (!partida.result() && partida.state.moved[0] < 30) partida.act(partida.ask('normal', partida.turn()).action, partida.turn());
  await juego.poner((estado) => Object.assign(estado, structuredClone(partida.state)));
  for (let turno = 0; sala.status === 'playing' && turno < 120; turno += 1) {
    const [asiento] = sala.mesa.turn();
    const { action } = laboratorio.ask(juego.vista(asiento), { level: asiento ? 'easy' : 'hard', options: sala.mesa.options });
    if (asiento) {
      juego.actuar(asiento, action);
      continue;
    }
    await expect(marco.locator('.ch-turno')).toHaveCount(1, { timeout: 15000 });
    await hoyo(marco, action.from).tap({ force: true });
    await hoyo(marco, action.to).tap({ force: true });
    await expect.poll(() => sala.status !== 'playing' || sala.mesa.turn()[0] !== 0).toBe(true);
    await page.waitForTimeout(80);
  }
  expect(sala.status).toBe('finished');
  await expect(marco.getByRole('button', { name: 'Revancha' })).toBeVisible({ timeout: 15000 });
});

test('a piece tapped while a rival jumps over it stays chosen when the jump ends', async ({ abrir }) => {
  const juego = await abrir('chinas', { opciones: { starts: 'seat1' } });
  const { marco } = juego;
  const { CELLS } = runInContext('Estrella', new BotLab('masmesa', 'chinas').context);
  const en = (q, r) => CELLS.findIndex(([columna, fila]) => columna === q && fila === r);
  await juego.poner((estado) => {
    const casillas = [...estado.board];
    for (const [quien, sitio] of [['0', en(0, 0)], ['1', en(0, -1)]]) {
      casillas[casillas.indexOf(quien)] = '.';
      casillas[sitio] = quien;
    }
    Object.assign(estado, { board: casillas.join(''), current: 1 });
  });
  const mia = await hoyo(marco, en(0, 0)).boundingBox();
  juego.actuar(1, { type: 'move', from: en(0, -1), to: en(0, 1) });
  await hoyo(marco, en(0, 1)).locator('.ch-canica').waitFor();
  await hoyo(marco, en(0, 1)).locator('.ch-canica').evaluate((ficha) => {
    for (const vuelo of ficha.getAnimations()) {
      vuelo.pause();
      vuelo.currentTime = vuelo.effect.getComputedTiming().duration / 2;
    }
  });
  await juego.page.touchscreen.tap(mia.x + mia.width / 2, mia.y + mia.height * 0.1);
  await expect(hoyo(marco, en(0, 0)).locator('.fx-elegida')).toHaveCount(1);
  await hoyo(marco, en(0, 1)).locator('.ch-canica').evaluate((ficha) => ficha.getAnimations().forEach((vuelo) => vuelo.play()));
  await expect(marco.locator('.ch-turno')).toHaveCount(1);
  await expect(hoyo(marco, en(0, 0)).locator('.fx-elegida')).toHaveCount(1);
});
