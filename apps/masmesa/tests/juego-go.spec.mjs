import { BotLab } from '../../../tests/harness/bots.mjs';
import { expect, MEDIDAS, test } from './mesa-dedo.mjs';

const cruce = (marco, i) => marco.locator(`[data-casilla="${i}"]`);
const lleno = (dibujo) => [...dibujo.replaceAll(/\s/g, '')].map((signo) => ({ X: 'b', O: 'w', '.': '.' })[signo]).join('');
const FINAL = '. . . . O X . . .'.repeat(4) + 'O O O O O X X X X' + '. . . . O X . O .' + '. . . . O X . . .'.repeat(3);
const alFinal = (estado) => Object.assign(estado, { board: lleno(FINAL), current: 0, black: 0, moves: 40, passes: 0 });
const NEGRAS = { opciones: { starts: 'seat0' } };

test('the first tap shows the stone and the second places it', async ({ abrir }) => {
  const juego = await abrir('go', NEGRAS);
  const { marco, page } = juego;
  await cruce(marco, 40).tap();
  await expect(marco.locator('.gb-fantasma')).toHaveCount(1);
  expect(juego.vista().moves).toBe(0);
  await cruce(marco, 30).tap();
  await expect(cruce(marco, 30).locator('.gb-fantasma')).toHaveCount(1);
  await page.waitForTimeout(320);
  await cruce(marco, 30).tap();
  await expect.poll(() => juego.vista().board[30]).toBe('b');
  await expect(cruce(marco, 30)).toHaveAttribute('aria-label', 'D6, piedra negra');
});

test('the confirm button and the keyboard place a stone too', async ({ abrir }) => {
  const juego = await abrir('go', NEGRAS);
  const { marco, page } = juego;
  await cruce(marco, 40).tap();
  await juego.boton('Poner la piedra aquí').tap();
  await expect.poll(() => juego.vista().board[40]).toBe('b');
  juego.actuar(1, { type: 'place', at: 41 });
  await expect(marco.locator('.gb-piedra')).toHaveCount(2);
  await expect(marco.locator('.gb-libre')).toHaveCount(79);
  await cruce(marco, 40).focus();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect.poll(() => juego.vista().board[49]).toBe('b');
});

test('captured stones leave the board and a group with one liberty is marked', async ({ abrir }) => {
  const juego = await abrir('go', NEGRAS);
  const { marco } = juego;
  await juego.poner((estado) => Object.assign(estado, { board: lleno(`. X . . . . . . . X O . . . . . . . . . . . . . . . . ${'. '.repeat(54)}`), current: 1 }));
  await juego.poner((estado) => Object.assign(estado, { board: lleno(`. X . . . . . . . X O O . . . . . . . X X . . . . . . ${'. '.repeat(54)}`), current: 1 }));
  juego.actuar(1, { type: 'place', at: 2 });
  await expect(marco.locator('.gb-apuro')).toHaveCount(1);
  await juego.poner((estado) => Object.assign(estado, { board: lleno(`. X X . . . . . . X O O . . . . . . . X X . . . . . . ${'. '.repeat(54)}`), current: 0 }));
  juego.actuar(0, { type: 'place', at: 12 });
  await expect(marco.locator('.gb-blanca.gb-piedra')).toHaveCount(0);
  await expect(marco.locator('.du-mia b')).toHaveText('2');
});

test('after two passes the dead stones can be corrected and both agree', async ({ abrir }) => {
  const juego = await abrir('go', NEGRAS);
  const { marco } = juego;
  await juego.poner(alFinal);
  await juego.boton('Pasar').tap();
  await marco.getByRole('dialog').getByRole('button', { name: 'Pasar' }).tap();
  await expect.poll(() => juego.vista().passes).toBe(1);
  juego.actuar(1, { type: 'pass' });
  await expect(marco.locator('.gb-muerta')).toHaveCount(1);
  await expect(marco.locator('.du-mia b')).toHaveText('36', { timeout: 8000 });
  await cruce(marco, 52).tap({ force: true });
  await expect(marco.locator('.gb-muerta')).toHaveCount(0);
  await cruce(marco, 52).tap({ force: true });
  await expect(marco.locator('.gb-muerta')).toHaveCount(1);
  juego.actuar(1, { type: 'agree' });
  await juego.boton('De acuerdo').tap();
  await expect.poll(() => juego.sala.status).toBe('finished');
  await expect(marco.getByRole('button', { name: 'Revancha' })).toBeVisible({ timeout: 15000 });
  await expect(marco.locator('.mz-final-motivo').first()).toHaveText('Negras 36, blancas 52 con 7 de komi.');
});

for (const tam of MEDIDAS) {
  test(`the 13 by 13 board and the count stay inside the scene at ${tam.join('x')}`, async ({ abrir }) => {
    const juego = await abrir('go', { tam, opciones: { size: 13, starts: 'seat0' } });
    await juego.cabe('.gb-tablero,.du-tira,.du-boton');
    const lado = await cruce(juego.marco, 0).evaluate((nodo) => nodo.offsetWidth);
    expect(lado).toBeGreaterThanOrEqual(21);
    juego.actuar(0, { type: 'pass' });
    juego.actuar(1, { type: 'pass' });
    await expect(juego.boton('De acuerdo')).toBeVisible({ timeout: 8000 });
    await juego.page.waitForTimeout(500);
    await juego.cabe('.gb-tablero,.du-tira,.du-boton');
  });
}

test('a game against the machine is played with the finger to the results', async ({ abrir }) => {
  test.setTimeout(240000);
  const laboratorio = new BotLab('masmesa', 'go');
  const juego = await abrir('go', NEGRAS);
  const { marco, page, sala } = juego;
  const partida = laboratorio.start({ starts: 'seat0' });
  while (partida.state.phase === 'play' && partida.state.moves < 44) partida.act(partida.ask('normal', partida.turn()).action, partida.turn());
  await juego.poner((estado) => Object.assign(estado, structuredClone(partida.state)));
  for (let turno = 0; sala.status === 'playing' && turno < 160; turno += 1) {
    const vista = juego.vista(0);
    const asiento = sala.mesa.turn()[0];
    const { action } = laboratorio.ask(juego.vista(asiento), { level: 'normal', options: sala.mesa.options });
    if (asiento) juego.actuar(asiento, action);
    else if (action.type === 'place') {
      await expect(marco.locator('.gb-libre')).toHaveCount(vista.legal.points.length, { timeout: 15000 });
      await cruce(marco, action.at).tap({ force: true });
      await juego.boton('Poner la piedra aquí').tap();
      await expect.poll(() => sala.mesa.turn()[0]).not.toBe(0);
    } else if (action.type === 'pass') {
      await juego.boton('Pasar').tap({ timeout: 15000 });
      await marco.getByRole('dialog').getByRole('button', { name: 'Pasar' }).tap();
      await expect.poll(() => juego.vista(0).last.at).toBe(null);
    } else {
      juego.actuar(1, { type: 'agree' });
      await juego.boton(action.type === 'agree' ? 'De acuerdo' : 'Seguir jugando').tap({ timeout: 15000 });
      await page.waitForTimeout(300);
    }
  }
  expect(sala.status).toBe('finished');
  await expect(marco.getByRole('button', { name: 'Revancha' })).toBeVisible({ timeout: 15000 });
});

test('a point tapped while the rival captures keeps its confirm button', async ({ abrir }) => {
  const juego = await abrir('go', NEGRAS);
  const { marco } = juego;
  await juego.poner((estado) => {
    const signos = Array(81).fill('.');
    for (const i of [30, 31]) signos[i] = 'b';
    for (const i of [21, 22, 29, 39, 40]) signos[i] = 'w';
    Object.assign(estado, { board: signos.join(''), current: 1, black: 0, moves: 7 });
  });
  juego.actuar(1, { type: 'place', at: 32 });
  await cruce(marco, 32).locator('.gb-piedra').waitFor();
  await cruce(marco, 60).tap({ force: true });
  await expect(cruce(marco, 60).locator('.gb-fantasma')).toHaveCount(1);
  await expect(marco.locator('.gb-piedra')).toHaveCount(6);
  await juego.page.waitForTimeout(900);
  await juego.boton('Poner la piedra aquí').tap({ timeout: 3000 });
  await expect.poll(() => juego.vista().board[60]).toBe('b');
});
