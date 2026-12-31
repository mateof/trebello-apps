import { BotLab } from '../../../tests/harness/bots.mjs';
import { arrastrar, expect, MEDIDAS, test, tocar } from './mesa-dedo.mjs';

const [ROJO, AZUL, VERDE, NEGRO] = [0, 1, 2, 3];
const ficha = (numero, color, copia = 0) => copia * 52 + color * 13 + numero - 1;
const escalera = (desde, hasta, color, copia = 0) => Array.from({ length: hasta - desde + 1 }, (_nada, i) => ficha(desde + i, color, copia));
const TODAS = Array.from({ length: 106 }, (_nada, id) => id);

function preparar({ mano, mesa = [], bajado = true, otra = [ficha(2, NEGRO, 1), ficha(9, NEGRO, 1)] }) {
  return (estado) => {
    const usadas = new Set([...mano, ...mesa.flat(), ...otra]);
    Object.assign(estado, { phase: 'play', current: 0, table: mesa, fresh: [], opened: [bajado, true], hands: [mano, otra], stock: TODAS.filter((id) => !usadas.has(id)) });
  };
}

const enMesa = (marco) => marco.locator('.nu-grupo').evaluateAll((grupos) => grupos.map((grupo) => [...grupo.children].map((nodo) => Number(nodo.dataset.ficha))));

test('taps move tiles, split a run around the one taken and only confirm a valid table', async ({ abrir }) => {
  const juego = await abrir('numeros');
  const { marco, page } = juego;
  const pieza = (id) => marco.locator(`[data-ficha="${id}"]`);
  await juego.poner(preparar({ mano: [ficha(6, ROJO), ficha(6, VERDE), ficha(1, NEGRO)], mesa: [escalera(3, 9, AZUL)] }));
  await pieza(ficha(6, AZUL)).tap({ force: true });
  await marco.locator('.nu-hueco').tap({ force: true });
  await expect.poll(() => enMesa(marco)).toEqual([escalera(3, 5, AZUL), escalera(7, 9, AZUL), [ficha(6, AZUL)]]);
  await expect(juego.boton('Confirmar')).toBeDisabled();
  await page.waitForTimeout(500);
  for (const color of [ROJO, VERDE]) {
    await pieza(ficha(6, color)).tap({ force: true });
    await pieza(ficha(6, AZUL)).tap({ force: true });
    await page.waitForTimeout(500);
  }
  await expect(juego.boton('Confirmar')).toBeEnabled();
  expect(juego.vista().table).toEqual([escalera(3, 9, AZUL)]);
  await juego.boton('Confirmar').tap();
  await expect.poll(() => juego.vista().hand).toEqual([ficha(1, NEGRO)]);
  expect(juego.vista().table).toHaveLength(3);
});

test('dragging adds a tile and undo gives the turn back step by step or whole', async ({ abrir }) => {
  const juego = await abrir('numeros');
  const { marco, page } = juego;
  const mesa = [escalera(3, 6, AZUL), [ficha(9, ROJO), ficha(9, VERDE), ficha(9, NEGRO)]];
  await juego.poner(preparar({ mano: [ficha(7, AZUL), ficha(9, AZUL), ficha(1, NEGRO)], mesa }));
  await arrastrar(page, marco.locator(`[data-ficha="${ficha(7, AZUL)}"]`), marco.locator('.nu-grupo').nth(0));
  await expect.poll(() => enMesa(marco)).toEqual([escalera(3, 7, AZUL), mesa[1]]);
  await page.waitForTimeout(600);
  await arrastrar(page, marco.locator(`[data-ficha="${ficha(9, AZUL)}"]`), marco.locator('.nu-grupo').nth(1));
  await expect(marco.locator('.nu-atril .nu-ficha')).toHaveCount(1);
  await marco.getByRole('button', { name: 'Deshacer el último paso' }).tap();
  await expect(marco.locator('.nu-atril .nu-ficha')).toHaveCount(2);
  await page.waitForTimeout(600);
  await arrastrar(page, marco.locator(`[data-ficha="${ficha(9, AZUL)}"]`), marco.locator('.nu-grupo').nth(1));
  await marco.getByRole('button', { name: 'Deshacer todo el turno' }).tap();
  await expect.poll(() => enMesa(marco)).toEqual(mesa);
  await expect(juego.boton('Robar')).toBeEnabled();
});

test('before the first meld the table is locked and the points are counted', async ({ abrir }) => {
  const juego = await abrir('numeros');
  const { marco, page } = juego;
  await juego.poner(preparar({ mano: [...escalera(1, 3, ROJO), ...escalera(9, 11, NEGRO), ficha(7, AZUL)], mesa: [escalera(3, 6, AZUL)], bajado: false }));
  await marco.locator(`[data-ficha="${ficha(7, AZUL)}"]`).tap({ force: true });
  await marco.locator('.nu-grupo').first().tap({ force: true });
  await expect(marco.locator('.nu-cuento')).toHaveText('Antes tienes que bajar 30 puntos con tus fichas.');
  await marco.locator(`[data-ficha="${ficha(7, AZUL)}"]`).tap({ force: true });
  for (const [grupo, dicho] of [[escalera(1, 3, ROJO), 'Llevas 6 de 30 puntos.'], [escalera(9, 11, NEGRO), '¡Todo encaja! Bajas 6 fichas.']]) {
    for (const id of grupo) await marco.locator(`[data-ficha="${id}"]`).tap({ force: true });
    await juego.boton('Grupo nuevo').tap();
    await expect(marco.locator('.nu-cuento')).toHaveText(dicho);
    await page.waitForTimeout(600);
  }
});

test('the keyboard can play a tile and confirm', async ({ abrir }) => {
  const juego = await abrir('numeros');
  const { marco, page } = juego;
  await juego.poner(preparar({ mano: [ficha(7, AZUL), ficha(1, NEGRO)], mesa: [escalera(3, 6, AZUL)] }));
  await marco.locator(`[data-ficha="${ficha(7, AZUL)}"]`).focus();
  await page.keyboard.press('Enter');
  await marco.locator(`[data-ficha="${ficha(4, AZUL)}"]`).focus();
  await page.keyboard.press('Enter');
  await expect(juego.boton('Confirmar')).toBeEnabled();
  await juego.boton('Confirmar').focus();
  await page.keyboard.press('Enter');
  await expect.poll(() => juego.vista().hand).toEqual([ficha(1, NEGRO)]);
});

for (const tam of MEDIDAS) {
  test(`a crowded table and a long rack stay inside the scene at ${tam.join('x')}`, async ({ abrir }) => {
    const juego = await abrir('numeros', { tam });
    const mesa = [0, 1].flatMap((copia) => [ROJO, AZUL, VERDE].flatMap((color) => [escalera(1, 4, color, copia), escalera(5, 8, color, copia), escalera(9, 11, color, copia)]));
    const libres = TODAS.filter((id) => !mesa.flat().includes(id));
    await juego.poner(preparar({ mano: libres.slice(0, 22), mesa, otra: libres.slice(22, 26) }));
    await expect(juego.marco.locator('.nu-atril .nu-ficha')).toHaveCount(22);
    await juego.cabe('.nu-mesa,.nu-franja,.nu-atril,.nu-atril .nu-ficha');
    const minima = await juego.marco.locator('.nu-mesa .nu-ficha').first().evaluate((nodo) => nodo.offsetWidth);
    expect(minima).toBeGreaterThanOrEqual(23);
  });
}

test('a game with a short pile is played with the finger to the results', async ({ abrir }) => {
  test.setTimeout(240000);
  const laboratorio = new BotLab('masmesa', 'numeros');
  const juego = await abrir('numeros', { opciones: { opening: 0 } });
  const { marco, page, sala } = juego;
  const pieza = (id) => marco.locator(`[data-ficha="${id}"]`);
  await juego.poner((estado) => {
    estado.stock.splice(12);
  });
  for (let turno = 0; sala.status === 'playing' && turno < 160; turno += 1) {
    const [asiento] = sala.mesa.turn();
    const vista = juego.vista(asiento);
    const { action } = laboratorio.ask(vista, { level: asiento ? 'normal' : 'easy', options: sala.mesa.options });
    if (asiento) {
      juego.actuar(asiento, action);
      continue;
    }
    const listo = vista.stock ? 'Robar' : 'Pasar';
    await expect(juego.boton(listo)).toBeEnabled({ timeout: 15000 });
    if (action.type !== 'play') await juego.boton(listo).tap();
    else {
      const estaban = new Set(vista.table.flat());
      for (const grupo of action.groups) {
        const nuevas = grupo.filter((id) => !estaban.has(id));
        if (!nuevas.length) continue;
        for (const id of nuevas) await pieza(id).tap({ force: true });
        const vieja = grupo.find((id) => estaban.has(id));
        if (vieja === undefined) await juego.boton('Grupo nuevo').tap();
        else await tocar(pieza(vieja));
        await page.waitForTimeout(450);
      }
      await juego.boton('Confirmar').tap();
    }
    await expect.poll(() => sala.status !== 'playing' || sala.mesa.turn()[0] !== asiento).toBe(true);
  }
  expect(sala.status).toBe('finished');
  await expect(marco.getByRole('button', { name: 'Revancha' })).toBeVisible({ timeout: 15000 });
});

test('the turn being prepared survives someone else leaving', async ({ abrir }) => {
  const juego = await abrir('numeros', { asientos: 3 });
  const { marco, sala } = juego;
  await juego.poner((estado) => {
    preparar({ mano: [ficha(7, AZUL), ficha(1, NEGRO), ficha(5, VERDE)], mesa: [escalera(3, 6, AZUL)] })(estado);
    Object.assign(estado, { hands: [...estado.hands, [estado.stock.pop()]], opened: [true, true, true] });
  });
  await marco.locator(`[data-ficha="${ficha(7, AZUL)}"]`).tap({ force: true });
  await marco.locator(`[data-ficha="${ficha(4, AZUL)}"]`).tap({ force: true });
  await expect.poll(() => enMesa(marco)).toEqual([escalera(3, 7, AZUL)]);
  await juego.page.waitForTimeout(500);
  await marco.locator(`[data-ficha="${ficha(1, NEGRO)}"]`).tap({ force: true });
  await juego.poner(() => sala.mesa.leave(2), [{ type: 'leave', seat: 2 }]);
  expect(juego.vista().players[2].active).toBe(false);
  expect(await enMesa(marco)).toEqual([escalera(3, 7, AZUL)]);
  await expect(marco.locator('.nu-elegida')).toHaveAttribute('data-ficha', String(ficha(1, NEGRO)));
  await marco.locator(`[data-ficha="${ficha(1, NEGRO)}"]`).tap({ force: true });
  await juego.boton('Confirmar').tap();
  await expect.poll(() => juego.vista().table).toEqual([escalera(3, 7, AZUL)]);
});

test('chosen tiles stay chosen when the same table arrives again', async ({ abrir }) => {
  const juego = await abrir('numeros');
  const { marco } = juego;
  await juego.poner(preparar({ mano: [ficha(7, AZUL), ficha(1, NEGRO)], mesa: [escalera(3, 6, AZUL)] }));
  await marco.locator(`[data-ficha="${ficha(7, AZUL)}"]`).tap({ force: true });
  await expect(marco.locator('.nu-elegida')).toHaveCount(1);
  await juego.poner(() => {});
  await expect(marco.locator('.nu-elegida')).toHaveCount(1);
});

test('the next round starts with its button even when the answer comes after the deal', async ({ abrir }) => {
  const juego = await abrir('numeros', { opciones: { rounds: 3 } });
  const { page, sala } = juego;
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await juego.poner((estado) => {
    preparar({ mano: [ficha(7, AZUL)], mesa: [escalera(3, 6, AZUL)] })(estado);
    estado.starter = 1;
  });
  sala.mesa.act(0, { type: 'play', groups: [escalera(3, 7, AZUL)] });
  sala.mesa.act(1, { type: 'continue' });
  await juego.poner(() => {});
  await page.route('**/api?*', async (ruta) => {
    const respuesta = await ruta.fetch();
    if (ruta.request().postData()?.includes('"act"')) await page.waitForTimeout(3000);
    await ruta.fulfill({ response: respuesta });
  });
  await juego.boton('Seguir').tap();
  await expect.poll(() => juego.vista().phase).toBe('play');
  expect(juego.vista().turn).toEqual([0]);
  await expect(juego.boton('Robar')).toBeEnabled({ timeout: 8000 });
});
