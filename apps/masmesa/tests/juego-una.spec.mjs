import { expect, test } from './mesa-dedo.mjs';

const TAMANOS = [[360, 640], [768, 432], [1280, 800]];
const CARAS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 's', 'v', 'd'];
const MAZO = ['r', 'y', 'g', 'b'].flatMap((color) => CARAS.map((cara) => `${color}${cara}a`));
const OTRA = ['g1b', 'g2b', 'y3b', 'b4b'];
const A_MEDIDA = { mode: 'custom' };
const CARRERAS = { ...A_MEDIDA, jump: true, call: 'catch' };
const sola = (seat, called = false) => ({ seat, until: Date.now() + 5000, called });

const reparte = (mano, cambio = {}) => (estado) => Object.assign(estado, { phase: 'play', current: 0, direction: 1, color: 'r', discard: ['g5b', 'r7b'], drawn: null, debt: 0, debtKind: null, claim: null, chance: null, alone: [], hands: estado.hands.map((_cartas, i) => (i ? OTRA.slice(0, cambio.alone?.some(({ seat }) => seat === i) ? 1 : 4) : [...mano])), ...cambio });
const carta = (marco, id) => marco.locator(`.naipes-mano [data-carta="${id}"]`);
const alzada = (marco) => marco.locator('.naipes-mano .naipe-alzado');
function enviosDe({ page }) {
  const envios = [];
  page.on('request', (peticion) => {
    const { op, args } = JSON.parse(peticion.postData() ?? '{}');
    if (op === 'act') envios.push(args.valor);
  });
  return envios;
}
const ultima = (marco) => marco.locator('.un-voz');
const huecoDe = (marco, id) => carta(marco, id).evaluate((naipe) => {
  const caja = naipe.getBoundingClientRect();
  for (let y = 10; y < caja.height; y += 6) {
    for (let x = 4; x < caja.width; x += 4) {
      if (document.elementFromPoint(caja.left + x, caja.top + y)?.closest('.naipe') === naipe) return { x, y };
    }
  }
  throw new Error(`${naipe.dataset.carta} is covered`);
});

async function puntaDe(marco, id) {
  const [hueco, caja] = [await huecoDe(marco, id), await carta(marco, id).boundingBox()];
  return { x: caja.x + hueco.x, y: caja.y + hueco.y };
}

async function tocar(juego, id) {
  const { x, y } = await puntaDe(juego.marco, id);
  await juego.page.mouse.click(x, y);
}

async function levantar(juego, id) {
  await tocar(juego, id);
  await expect(carta(juego.marco, id)).toHaveClass(/naipe-alzado/);
  await juego.page.waitForTimeout(420);
}

async function echar(juego, id) {
  await levantar(juego, id);
  await tocar(juego, id);
}

async function escuchar({ marco }) {
  const cuerpo = marco.locator('body');
  await cuerpo.evaluate((nodo) => {
    window.dichos = [];
    new MutationObserver((cambios) => {
      for (const { addedNodes } of cambios) for (const nuevo of addedNodes) if (nuevo.matches?.('.mz-voz[aria-live] > p')) window.dichos.push(nuevo.textContent);
    }).observe(nodo, { childList: true, subtree: true });
  });
  return async () => {
    const dichos = await cuerpo.evaluate(() => window.dichos.splice(0));
    return dichos.filter((dicho) => !/^Te toca/.test(dicho));
  };
}

const mesa = (marco) => marco.locator('.mz-partida').evaluate((nodo) => {
  const ve = (pieza) => pieza.getClientRects().length > 0 && getComputedStyle(pieza).visibility !== 'hidden';
  const cajas = (donde) => [...nodo.querySelectorAll(donde)].filter(ve).map((pieza) => pieza.getBoundingClientRect());
  const pisa = (una, otra) => Math.min(una.right, otra.right) - Math.max(una.left, otra.left) > 1 && Math.min(una.bottom, otra.bottom) - Math.max(una.top, otra.top) > 1;
  const rivales = cajas('.mz-rivales .mz-asiento');
  const [tapete] = cajas('.mz-tapete');
  const fuera = ({ left, top, right, bottom }) => left < -1 || top < -1 || right > innerWidth + 1 || bottom > innerHeight + 1;
  const cartas = cajas('.naipes-mano .naipe');
  return {
    rivales: rivales.length,
    fuera: [...rivales, ...cajas('.un-color,.un-tabla,.un-reglas,.un-mazo,.un-pila,.un-voz')].filter(fuera).length,
    solapes: rivales.filter((una, i) => rivales.slice(i + 1).some((otra) => pisa(una, otra)) || pisa(una, tapete)).length,
    cortadas: cartas.filter(({ left, right }) => left < tapete.left - 4 || right > tapete.right + 4).length,
  };
});

for (const tam of TAMANOS) {
  test(`twelve people, whose turn it is and who comes next are all in sight at ${tam.join('x')}`, async ({ abrir }) => {
    const juego = await abrir('una', { asientos: 12, tam });
    const { marco } = juego;
    for (const mano of [MAZO.slice(0, 7), MAZO.slice(0, 25), MAZO.slice(0, 45)]) {
      await juego.poner(reparte(mano));
      await expect(marco.locator('.naipes-mano .naipe')).toHaveCount(mano.length);
      expect(await mesa(marco)).toEqual({ rivales: 11, fuera: 0, solapes: 0, cortadas: 0 });
    }
    await expect(marco.locator('.mz-rivales .un-sigue')).toHaveCount(1);
    await expect(marco.locator('.mz-rivales .mz-cartas')).toHaveCount(11);
    await expect(marco.locator('.un-tabla')).toHaveAttribute('aria-label', /Juegas ahora.*Lola.*Brais/);
  });

  test(`no panel of a table for twelve is cut at ${tam.join('x')}`, async ({ abrir }) => {
    const juego = await abrir('una', { asientos: 12, tam, opciones: { ...A_MEDIDA, hands: true, same: true } });
    const { marco } = juego;
    const cabe = async () => {
      await juego.page.waitForTimeout(500);
      const [alto, entero, menor] = await marco.locator('.un-panel').evaluate((panel) => [panel.clientHeight, panel.scrollHeight, Math.min(...[...panel.querySelectorAll('button:not(.naipe)')].flatMap((boton) => [boton.offsetWidth, boton.offsetHeight]))]);
      expect(entero).toBeLessThanOrEqual(alto + 1);
      expect(menor).toBeGreaterThanOrEqual(44);
      await juego.cabe('.un-panel');
    };
    await juego.poner(reparte(['f1', 'r2a', 'b3a']));
    await echar(juego, 'f1');
    await expect(marco.locator('.un-op')).toHaveCount(4);
    await cabe();
    await marco.locator('.un-volver').click();
    await juego.poner(reparte(['r7a', 'r2a', 'b3a']));
    await echar(juego, 'r7a');
    await expect(marco.locator('.un-quien')).toHaveCount(11);
    await cabe();
    await marco.locator('.un-volver').click();
    await juego.poner(reparte(['r7a', 'y7a', 'y7b', 'g7a', 'g7b', 'b7a', 'b7b', 'r2a']));
    await levantar(juego, 'r7a');
    await juego.boton('Echar varias').click();
    await expect(marco.locator('.un-bandeja .naipe')).toHaveCount(7);
    await cabe();
  });
}

test('two taps play a card and the ones that do not fit say why', async ({ abrir }) => {
  const juego = await abrir('una');
  await juego.poner(reparte(['r2a', 'g3a', 'b8a']));
  await tocar(juego, 'g3a');
  await expect(juego.marco.locator('.un-aviso')).toHaveText('Hace falta rojo, 7 o un comodín.');
  await echar(juego, 'r2a');
  await expect.poll(() => juego.vista().top).toBe('r2a');
  await expect(carta(juego.marco, 'r2a')).toHaveCount(0);
  await expect(juego.marco.locator('.un-pila .naipe').last()).toHaveAttribute('data-carta', 'r2a');
});

test('in a hand of forty five a hidden card is chosen by sliding the finger and played by lifting it', async ({ abrir, page }) => {
  const juego = await abrir('una');
  await juego.poner(reparte(MAZO.slice(0, 45)));
  const salida = await puntaDe(juego.marco, 'r1a');
  const meta = await puntaDe(juego.marco, 'r9a');
  const dedo = await page.context().newCDPSession(page);
  const mandar = (type, x, y) => dedo.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  await mandar('touchStart', salida.x, salida.y);
  for (let paso = 1; paso <= 12; paso += 1) await mandar('touchMove', salida.x + ((meta.x - salida.x) * paso) / 12, salida.y + ((meta.y - salida.y) * paso) / 12);
  await mandar('touchEnd');
  const elegida = await alzada(juego.marco).getAttribute('data-carta');
  expect(['r8a', 'r9a', 'rsa']).toContain(elegida);
  await page.waitForTimeout(420);
  await tocar(juego, elegida);
  await expect.poll(() => juego.vista().top).toBe(elegida);
});

test('the keyboard plays a card, and a panel can be left with Escape and gives the focus back', async ({ abrir, page }) => {
  const juego = await abrir('una');
  const { marco } = juego;
  await juego.poner(reparte(['r2a', 'b8a', 'w1']));
  await carta(marco, 'r2a').focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await expect(carta(marco, 'w1')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(marco.locator('.un-op').first()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(marco.locator('.un-panel')).toBeHidden();
  await expect(carta(marco, 'w1')).toBeFocused();
  expect(juego.vista().top).toBe('r7b');
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect.poll(() => juego.vista().color).toBe('y');
  await expect(marco.locator('.un-color')).toHaveAttribute('aria-label', 'Se juega a amarillo');
});

test('calling the last card before playing avoids the two cards of forgetting it', async ({ abrir }) => {
  const juego = await abrir('una');
  const { marco } = juego;
  await juego.poner(reparte(['r2a', 'r3a', 'b8a']));
  await expect(ultima(marco)).toBeHidden();
  await juego.poner(reparte(['r2a', 'b8a']));
  await ultima(marco).click({ force: true });
  await expect(ultima(marco)).toHaveAttribute('aria-pressed', 'true');
  await echar(juego, 'r2a');
  await expect(marco.locator('.naipes-mano .naipe')).toHaveCount(1);
  await expect.poll(() => juego.vista().players[0].count).toBe(1);
  await juego.poner(reparte(['r2a', 'b8a']));
  await expect(ultima(marco)).toHaveAttribute('aria-pressed', 'false');
  await echar(juego, 'r2a');
  await expect(marco.locator('.naipes-mano .naipe')).toHaveCount(3);
});

test('without the duty to call there is no button', async ({ abrir }) => {
  const juego = await abrir('una', { opciones: { ...A_MEDIDA, call: 'off' } });
  await juego.poner(reparte(['r2a', 'b8a']));
  await expect(ultima(juego.marco)).toBeHidden();
  await echar(juego, 'r2a');
  await expect.poll(() => juego.vista().players[0].count).toBe(1);
});

test('a challenged +4 shows who bluffed and no card of theirs', async ({ abrir }) => {
  const juego = await abrir('una');
  const { marco } = juego;
  await juego.poner((estado) => {
    reparte(['r2a', 'b8a', 'b9a'], { phase: 'challenge', discard: ['r7b', 'f2'], color: 'g', debt: 4, debtKind: 'f', claim: { seat: 1, color: 'b', count: 4, guilty: true } })(estado);
    estado.answerUntil = juego.sala.mesa.context().now + 20000;
  });
  await expect(marco.locator('.un-panel')).toContainText('Si tenía azul, roba 4 y juegas tú. Si no tenía, robas 6.');
  const rotulo = marco.locator('.un-cartel').first();
  await Promise.all([expect(rotulo).toContainText('Lola tenía azul'), marco.locator('[data-reto=si]').click()]);
  await expect(marco.locator('.un-panel')).toBeHidden();
  expect(juego.vista().players[1].count).toBe(8);
  const vistas = await marco.locator('.naipe[data-carta]').evaluateAll((naipes) => naipes.map((naipe) => naipe.dataset.carta));
  expect(vistas.filter((id) => OTRA.includes(id))).toEqual([]);
});

test('a debt that grows is paid from the deck in one go', async ({ abrir }) => {
  const juego = await abrir('una', { opciones: { mode: 'house' } });
  const { marco } = juego;
  await juego.poner(reparte(['r2a', 'yda'], { discard: ['r7b', 'rda'], debt: 6, debtKind: 'd' }));
  await expect(marco.locator('.un-carga')).toHaveText('+6');
  await expect(carta(marco, 'r2a')).toHaveClass(/naipe-vetado/);
  await expect(carta(marco, 'yda')).toHaveClass(/naipe-legal/);
  await marco.locator('.un-mazo').click();
  await expect(marco.locator('.naipes-mano .naipe')).toHaveCount(8);
  await expect(marco.locator('.un-carga')).toBeHidden();
});

test('a seven asks who to swap with and the new hand arrives', async ({ abrir }) => {
  const juego = await abrir('una', { asientos: 3, opciones: { mode: 'house' } });
  const { marco } = juego;
  await juego.poner(reparte(['r7a', 'r2a', 'b8a']));
  await echar(juego, 'r7a');
  await marco.locator('.un-quien[data-asiento="2"]').click();
  await expect.poll(() => marco.locator('.naipes-mano .naipe').evaluateAll((naipes) => naipes.map((naipe) => naipe.dataset.carta).sort())).toEqual([...OTRA].sort());
});

test('whoever leaves while being asked who to swap with goes from the list, and with one person left the seven still waits for a tap', async ({ abrir }) => {
  const juego = await abrir('una', { asientos: 4, opciones: { mode: 'house' } });
  const { marco } = juego;
  const envios = enviosDe(juego);
  const quien = (asiento) => marco.locator(`.un-quien[data-asiento="${asiento}"]`);
  await juego.poner(reparte(['r7a', 'r2a', 'b8a']));
  await echar(juego, 'r7a');
  await expect(marco.locator('.un-quien')).toHaveCount(3);
  await quien(1).focus();
  juego.abandonar(3);
  await expect(quien(3)).toHaveCount(0);
  await expect(quien(1)).toBeFocused();
  expect(envios).toEqual([]);
  juego.abandonar(1);
  await expect(marco.locator('.un-quien')).toHaveCount(1);
  await expect(quien(2)).toBeFocused();
  await juego.page.waitForTimeout(800);
  expect(envios).toEqual([]);
  await quien(2).click();
  await expect.poll(() => envios).toEqual([{ type: 'play', cards: ['r7a'], with: 2 }]);
  await expect(marco.locator('.un-panel')).toBeHidden();
  await expect.poll(() => juego.vista().last.type).toBe('play');
});

test('a question that was open when the turn went round closes instead of playing in the next turn', async ({ abrir }) => {
  const juego = await abrir('una', { asientos: 4, opciones: { mode: 'house' } });
  const { marco } = juego;
  const envios = enviosDe(juego);
  const panel = marco.locator('.un-panel');
  for (const [id, opciones, despues] of [['r7a', '.un-quien', (estado) => (estado.discard = ['r7b', 'r4b'])], ['w1', '.un-op', (estado) => estado.hands[0].push('y1a')], ['r7a', '.un-quien', (estado) => (estado.turns += 4)]]) {
    await juego.poner(reparte([id, 'r2a', 'b8a'], { turns: 0 }));
    await echar(juego, id);
    await expect(marco.locator(opciones).first()).toBeVisible();
    await juego.poner(() => {});
    await expect(panel).toBeVisible();
    await juego.poner(despues);
    await expect(panel).toBeHidden();
    await expect(juego.boton('Robar')).toBeVisible();
    await expect(marco.locator('.naipes-mano .naipe:focus')).toHaveCount(1);
  }
  expect(envios).toEqual([]);
});

test('the number of cards of each person is kept up to date while being asked who to swap with', async ({ abrir }) => {
  const juego = await abrir('una', { asientos: 4, opciones: { ...A_MEDIDA, hands: true, call: 'catch' } });
  const { marco } = juego;
  const suyas = marco.locator('.un-quien[data-asiento="2"] small');
  await juego.poner(reparte(['r7a', 'r2a', 'b8a'], { alone: [sola(2)] }));
  await echar(juego, 'r7a');
  await expect(suyas).toHaveText('1 carta');
  juego.actuar(3, { type: 'catch', seat: 2 });
  await expect(suyas).toHaveText('3 cartas');
});

test('when the person in focus leaves, the focus stays in the list', async ({ abrir, page }) => {
  const juego = await abrir('una', { asientos: 4, opciones: { mode: 'house' } });
  const { marco } = juego;
  await juego.poner(reparte(['r7a', 'r2a', 'b8a']));
  await echar(juego, 'r7a');
  await marco.locator('.un-quien[data-asiento="2"]').focus();
  juego.abandonar(2);
  await expect(marco.locator('.un-quien')).toHaveCount(2);
  await expect(marco.locator('.un-quien:focus')).toHaveCount(1);
  await page.keyboard.press('Enter');
  await expect.poll(() => juego.vista().last.type).toBe('play');
});

test('several alike are played in the order they are tapped and the last one sets the colour', async ({ abrir }) => {
  const juego = await abrir('una', { opciones: { ...A_MEDIDA, same: true } });
  const { marco } = juego;
  await juego.poner(reparte(['r3a', 'y3a', 'g3a', 'b8a', 'b9a']));
  await levantar(juego, 'r3a');
  await juego.boton('Echar varias').click();
  const bandeja = (id) => marco.locator(`.un-bandeja [data-carta="${id}"]`);
  await bandeja('g3a').click();
  await bandeja('y3a').click();
  await expect(marco.locator('.un-puesto')).toHaveText(['1', '3', '2']);
  await juego.boton('Echar 3').click();
  await expect.poll(() => juego.vista().color).toBe('y');
  expect(juego.vista().last.cards).toEqual(['r3a', 'g3a', 'y3a']);
});

test('the direction turns the wheel, the order and the mark of who is next', async ({ abrir }) => {
  const juego = await abrir('una', { asientos: 4 });
  const { marco } = juego;
  const siguiente = marco.locator('.mz-asiento:has(.un-sigue)');
  await juego.poner(reparte(['r2a', 'b8a', 'b9a']));
  await expect(siguiente).toContainText('Lola');
  await juego.poner(reparte(['r2a', 'b8a', 'b9a'], { direction: -1 }));
  await expect(siguiente).toContainText('Ana');
  await expect(marco.locator('.un-mesa')).toHaveAttribute('data-dir', '-1');
  await expect(marco.locator('.un-tabla')).toHaveAttribute('aria-label', /Ana.*Xurxo.*Lola/);
});

test('the rules button tells the rules of this table', async ({ abrir }) => {
  const juego = await abrir('una', { opciones: { mode: 'house' } });
  await juego.boton('Reglas').click();
  const hoja = juego.marco.locator('.un-hoja');
  await expect(hoja).toContainText('Reglas: De casa');
  await expect(hoja).toContainText('Hasta que sirva');
  await expect(hoja).toContainText('El +4 vale siempre');
  await expect(hoja).toContainText('Sin aviso, robas dos al momento');
});

test('the card design changes at once, keeps the lifted card and the open panel, and is remembered', async ({ abrir, page }) => {
  const juego = await abrir('una');
  const { marco } = juego;
  await juego.poner(reparte(['r2a', 'b8a', 'w1']));
  await levantar(juego, 'r2a');
  const fuentes = () => marco.locator('.naipes-mano .naipe img,.un-mazo .naipe img').evaluateAll((imagenes) => imagenes.map((imagen) => imagen.src));
  const vistas = new Set();
  await juego.boton('Reglas').click();
  await marco.locator('.un-hoja summary').click();
  const estilos = marco.locator('.un-estilos input');
  await expect(estilos).toHaveCount(5);
  await expect(estilos.first()).toBeChecked();
  for (let i = 4; i >= 0; i -= 1) {
    await marco.locator('.un-estilos label').nth(i).click();
    vistas.add((await fuentes()).join());
  }
  expect(vistas.size).toBe(5);
  await marco.locator('.un-estilos label', { hasText: 'Ornamental' }).click();
  await page.keyboard.press('Escape');
  await expect(carta(marco, 'r2a')).toHaveClass(/naipe-alzado/);
  await echar(juego, 'w1');
  await expect(marco.locator('.un-op')).toHaveCount(4);
  const [, ventana] = page.frames();
  await marco.locator('.mz-barra button').first().click();
  await juego.boton('Dibujo de las cartas').click();
  await marco.locator('.un-estilos label', { hasText: 'Paisajes' }).click();
  await page.keyboard.press('Escape');
  await expect(marco.locator('.un-op')).toHaveCount(4);
  await expect(carta(marco, 'w1')).toHaveClass(/naipe-alzado/);
  await expect.poll(() => ventana.evaluate(() => trebello.prefs.get('una.cartas'))).toBe('paisajes');
  await ventana.evaluate(() => trebello.prefs.set('una.cartas', 'otra cosa'));
  await ventana.evaluate(() => location.reload());
  await marco.locator('.un .naipes-mano .naipe').first().waitFor();
  expect([...vistas].at(-1)).toBe((await fuentes()).join());
  await juego.boton('Reglas').click();
  await marco.locator('.un-hoja summary').click();
  await expect(estilos.first()).toBeChecked();
  await marco.locator('.un-estilos label', { hasText: 'Personajes' }).click();
  await page.keyboard.press('Escape');
  await expect.poll(() => ventana.evaluate(() => trebello.prefs.get('una.cartas'))).toBe('personajes');
  const antes = await fuentes();
  await ventana.evaluate(() => location.reload());
  await marco.locator('.un .naipes-mano .naipe').first().waitFor();
  await expect.poll(fuentes).toEqual(antes);
});

test('the card design can be chosen in the waiting room, from the rules, and the table opens with it', async ({ abrir, page }) => {
  const juego = await abrir('una');
  const { marco } = juego;
  const fuente = () => marco.locator('.un-mazo .naipe img').first().getAttribute('src');
  const mezcla = await fuente();
  await page.goto(page.url().replace('fase=partida', 'fase=espera'));
  await marco.locator('.mz-espera').waitFor();
  await marco.locator('.mz-barra button').first().click();
  await juego.boton('Cómo se juega').click();
  await marco.getByRole('tab').last().click();
  const seccion = marco.locator('.gu-seccion', { hasText: 'Dibujo de las cartas' });
  await seccion.locator('summary').click();
  await expect(seccion.locator('input')).toHaveCount(5);
  await expect(seccion.locator('input').first()).toBeChecked();
  await seccion.locator('label', { hasText: 'Ornamental' }).click();
  await page.keyboard.press('Escape');
  await marco.getByRole('button', { name: 'Completar con máquinas' }).click();
  await marco.getByRole('button', { name: 'Empezar', exact: true }).click();
  await marco.locator('.un-mazo .naipe img').first().waitFor();
  expect(await fuente()).not.toBe(mezcla);
  await expect.poll(() => page.frames()[1].evaluate(() => trebello.prefs.get('una.cartas'))).toBe('ornamental');
});

test('whoever cannot save preferences still chooses a design for the visit', async ({ abrir }) => {
  const juego = await abrir('una', { prefs: 'no', invitado: 'todos' });
  const { marco } = juego;
  await juego.poner(reparte(['r2a', 'b8a', 'w1']));
  const fuente = () => carta(marco, 'r2a').locator('img').getAttribute('src');
  const mezcla = await fuente();
  await juego.boton('Reglas').click();
  await marco.locator('.un-hoja summary').click();
  await marco.locator('.un-estilos label', { hasText: 'Sencilla' }).click();
  const sencilla = await fuente();
  expect(sencilla).not.toBe(mezcla);
  await juego.poner(reparte(['r2a', 'b8a', 'w1', 'g1a']));
  expect(await fuente()).toBe(sencilla);
});

test('the sum of a hand fits twelve people and the match goes on', async ({ abrir }) => {
  const juego = await abrir('una', { asientos: 12, opciones: { ...A_MEDIDA, final: 200 } });
  const { marco } = juego;
  await juego.poner(reparte(['r2a']));
  await echar(juego, 'r2a');
  await expect(marco.locator('.un-filas tbody tr')).toHaveCount(12);
  await expect(marco.locator('.un-filas .un-mia td').last()).toHaveText('110');
  const cuenta = marco.locator('.un-cuenta');
  await expect.poll(() => cuenta.evaluate((nodo) => nodo.scrollHeight - nodo.clientHeight)).toBeLessThanOrEqual(1);
  await juego.boton('Seguir').click();
  await expect(marco.locator('.mz-acciones')).toContainText('Falta');
});

test('whoever is out of cards sees how it ends instead of a hand', async ({ abrir }) => {
  const juego = await abrir('una', { asientos: 4, opciones: { ...A_MEDIDA, final: 'last' } });
  await juego.poner(reparte(['r2a']));
  await echar(juego, 'r2a');
  await expect(juego.marco.locator('.un-fuera')).toHaveText('Sales en 1.º lugar. Mira cómo acaba.');
  await expect(juego.marco.locator('.mz-acciones .mz-boton')).toHaveCount(0);
});

test('a spectator sees the table and no hand', async ({ abrir, context }) => {
  const juego = await abrir('una', { mirones: 1 });
  await juego.poner(reparte(['r2a', 'b8a']));
  const otra = await context.newPage();
  await otra.goto(`${new URL(juego.page.url()).origin}/jugador?persona=m1&room=${juego.sala.code}`);
  await otra.getByRole('button', { name: 'Mirar', exact: true }).click();
  await otra.locator('.un[data-mira=si] .un-pila .naipe').first().waitFor();
  await expect(otra.locator('.naipes-mano')).toHaveCount(0);
  await expect(otra.locator('.un-tabla')).toHaveAttribute('aria-label', /^Juega Sabela/);
  expect(await otra.locator('.naipe[data-carta]').evaluateAll((naipes) => naipes.map(({ dataset }) => dataset.carta))).toEqual(['r7b']);
});

for (const [gente, marchan] of [[2, [1]], [3, [2, 1]]]) {
  for (const final of ['one', 'last']) {
    test(`when everybody else leaves a table for ${gente} ending with ${final}, the last person sees the result, also after reloading`, async ({ abrir }) => {
      test.setTimeout(30000);
      const juego = await abrir('una', { asientos: gente, opciones: { ...CARRERAS, final } });
      const { marco, page } = juego;
      await juego.poner(reparte(['r2a', 'r3a', 'b8a'], { current: 1, alone: gente > 2 ? [sola(1)] : [] }));
      for (const asiento of marchan) juego.abandonar(asiento);
      const acabada = async () => {
        await expect(marco.locator('.mz-final')).toContainText('Solo queda una persona en la mesa.');
        await expect(marco.locator('.un-pilla,.un-sigue')).toHaveCount(0);
        await expect(marco.locator('.un-tabla')).toBeHidden();
      };
      await acabada();
      await page.frames()[1].evaluate(() => {
        document.body.dataset.vieja = 'si';
        location.reload();
      });
      await expect(marco.locator('body:not([data-vieja]) .mz-escena')).toBeVisible();
      await acabada();
    });
  }
}

test('a screen reader hears each move of somebody else once, with its card, its colour and what everybody draws', async ({ abrir }) => {
  const juego = await abrir('una', { asientos: 4, opciones: { ...CARRERAS, call: 'auto' } });
  const oir = await escuchar(juego);
  const mueve = async (mano, cambio, asiento, accion) => {
    await juego.poner((estado) => {
      reparte(['r2a', 'b8a', 'y4a'], cambio)(estado);
      estado.hands[asiento] = mano;
    });
    await oir();
    juego.actuar(asiento, accion);
    await juego.page.waitForTimeout(1500);
    return oir();
  };
  expect(await mueve(['r4a', 'g1b', 'g2b'], { current: 1 }, 1, { type: 'play', cards: ['r4a'] })).toEqual(['Lola Ferreiro echa 4 rojo.', 'Turno de Xurxo']);
  expect(await mueve(['rda', 'g1b', 'g2b'], { current: 3 }, 3, { type: 'play', cards: ['rda'] })).toEqual(['Ana Belén echa Más dos rojo. Robas 2 cartas.', 'Turno de Lola Ferreiro']);
  expect(await mueve(['w1', 'g1b', 'g2b'], { current: 1 }, 1, { type: 'play', cards: ['w1'], color: 'b' })).toEqual(['Lola Ferreiro echa Comodín. Se juega a azul.', 'Turno de Xurxo']);
  expect(await mueve(['rsa', 'g1b', 'g2b'], { current: 3 }, 3, { type: 'play', cards: ['rsa'] })).toEqual(['Ana Belén echa Salta rojo. ¡Te saltan!', 'Turno de Lola Ferreiro']);
  expect(await mueve(['r4a', 'g1b'], { current: 1 }, 1, { type: 'play', cards: ['r4a'], call: true })).toEqual(['Lola Ferreiro echa 4 rojo. 1 carta. ¡Una!', 'Turno de Xurxo']);
  expect(await mueve(['r4a', 'g1b'], { current: 1 }, 1, { type: 'play', cards: ['r4a'] })).toEqual(['Lola Ferreiro echa 4 rojo. ¡No avisó! Lola Ferreiro roba 2 cartas.', 'Turno de Xurxo']);
  expect(await mueve(['r9b', 'g1b', 'g2b'], { current: 1, discard: ['r9a'], chance: { seat: 3 } }, 2, { type: 'jump', card: 'r9b' })).toEqual(['Xurxo se cuela con 9 rojo.', 'Turno de Ana Belén']);
  expect((await mueve(['g1b', 'g2b'], { current: 1 }, 1, { type: 'draw' }))[0]).toMatch(/^Lola Ferreiro roba 1 carta\.$/);
});

test('whoever listens hears how many cards they draw for not calling, and only once when they are caught', async ({ abrir }) => {
  const olvida = async (call) => {
    const juego = await abrir('una', { asientos: 3, opciones: { ...A_MEDIDA, call } });
    const oir = await escuchar(juego);
    await juego.poner(reparte(['r2a', 'b8a'], { alone: [] }));
    await oir();
    return { juego, oir };
  };
  const { juego, oir } = await olvida('auto');
  await echar(juego, 'r2a');
  await expect(juego.marco.locator('.naipes-mano .naipe')).toHaveCount(3);
  expect(await oir()).toEqual(['¡No avisó! No pulsaste «¡Una!»: robas 2.', 'Turno de Lola Ferreiro']);
  const otra = await olvida('catch');
  await echar(otra.juego, 'r2a');
  await otra.juego.page.waitForTimeout(600);
  await otra.oir();
  otra.juego.actuar(2, { type: 'catch', seat: 0 });
  await expect(otra.juego.marco.locator('.naipes-mano .naipe')).toHaveCount(3);
  expect(await otra.oir()).toEqual(['¡Te pillan! Xurxo vio que no avisaste: robas 2.', 'Turno de Lola Ferreiro']);
});

test('the end of a hand is heard once, with its reason, and again by whoever comes in to read it', async ({ abrir, page }) => {
  const juego = await abrir('una', { asientos: 3, opciones: { ...A_MEDIDA, final: 200 } });
  const { marco } = juego;
  const oir = await escuchar(juego);
  for (const [cambio, motivo] of [[{ stock: [], discard: ['r7b'], passes: 2 }, 'Nadie podía jugar ni robar. Gana quien tiene menos puntos.'], [{ turns: 1e6 }, 'La partida se alargó demasiado. Se decide por puntos.']]) {
    await juego.poner(reparte(['b1a'], cambio));
    await oir();
    await juego.boton('Robar').click();
    await expect(marco.locator('.un-cuenta')).toBeVisible();
    await page.waitForTimeout(600);
    const dichos = (await oir()).join(' ');
    expect(dichos.split('la mano')).toHaveLength(2);
    expect(dichos).toContain(motivo);
  }
  await page.frames()[1].evaluate(() => {
    document.body.dataset.vieja = 'si';
    location.reload();
  });
  await expect(marco.locator('body:not([data-vieja]) .un-cuenta')).toBeVisible();
  await expect(marco.locator('.mz-voz[aria-live] > p', { hasText: 'la mano' })).toHaveCount(1);
});

test('at a table for twelve the moves of the others are summed up, and what touches whoever listens is told whole', async ({ abrir }) => {
  const juego = await abrir('una', { asientos: 12, opciones: { ...CARRERAS, call: 'auto' } });
  const oir = await escuchar(juego);
  const cae = async (mano, cambio, asiento, accion, espera = 900) => {
    await juego.poner((estado) => {
      reparte(['r2a', 'b8a', 'y4a'], cambio)(estado);
      estado.hands[asiento] = mano;
    });
    await oir();
    juego.actuar(asiento, accion);
    await juego.page.waitForTimeout(espera);
    return oir();
  };
  await juego.poner((estado) => {
    reparte(['y1a', 'b8a', 'y4a'], { current: 1 })(estado);
    for (let i = 1; i < 9; i += 1) estado.hands[i] = [`r${i}a`, 'g1b', 'g2b', 'g3b'];
  });
  await juego.page.waitForTimeout(8500);
  await oir();
  for (let i = 1; i < 9; i += 1) {
    juego.actuar(i, { type: 'play', cards: [`r${i}a`] });
    await juego.page.waitForTimeout(450);
  }
  expect(await oir()).toEqual([]);
  await expect.poll(oir, { timeout: 9000 }).toEqual(['Arriba, 8 rojo. Te toca en 3.']);
  expect(await cae(['g1b', 'g2b', 'r4a'], { current: 11 }, 11, { type: 'draw' })).toEqual([expect.stringMatching(/^Arriba, 7 rojo\. .* roba 1 carta\.$/)]);
  expect(await cae(['rda', 'g1b', 'g2b'], { current: 11 }, 11, { type: 'play', cards: ['rda'] })).toEqual([expect.stringMatching(/ echa Más dos rojo\. Robas 2 cartas\.$/)]);
  expect(await cae(['rsa', 'g1b', 'g2b'], { current: 11 }, 11, { type: 'play', cards: ['rsa'] })).toEqual([expect.stringMatching(/ echa Salta rojo\. ¡Te saltan!$/)]);
  expect(await cae(['r4a', 'g1b'], { current: 3 }, 3, { type: 'play', cards: ['r4a'], call: true })).toEqual(['Ana Belén: 1 carta. ¡Una!']);
  expect(await cae(['r4a', 'g1b', 'g2b'], { current: 3 }, 3, { type: 'play', cards: ['r4a'] })).toEqual([]);
  await juego.poner((estado) => {
    reparte(['r2a', 'b8a', 'r9b'], { current: 3 })(estado);
    estado.hands[3] = ['r9a', 'g1b', 'g2b'];
  });
  await oir();
  juego.actuar(3, { type: 'play', cards: ['r9a'] });
  await expect(juego.marco.locator('.un-igual')).toHaveCount(1);
  expect(await oir()).toEqual(['Ana Belén echa 9 rojo.']);
  await juego.poner((estado) => {
    estado.chance = null;
    estado.hands[0].push('y1a', 'y2a');
  });
  expect(await oir()).toEqual(['Robas 2 cartas.']);
  await juego.poner((estado) => (estado.hands[5] = ['g1b']));
  expect(await oir()).toEqual([expect.stringMatching(/: 1 carta\.$/)]);
  expect((await cae(['r4a'], { current: 3 }, 3, { type: 'play', cards: ['r4a'] })).join(' ')).toMatch(/Ana Belén/);
});

const mueveOtra = async (juego, oir) => {
  await juego.poner((estado) => {
    reparte(['r2a', 'b8a', 'y4a'], { current: 1 })(estado);
    estado.hands[1] = ['r4a', 'g1b', 'g2b'];
  });
  await oir();
  juego.actuar(1, { type: 'play', cards: ['r4a'] });
  await juego.page.waitForTimeout(900);
};

test('six people hear whose turn it is, and seven only hear the summary', async ({ abrir }) => {
  for (const [asientos, dicho] of [[6, ['Lola Ferreiro echa 4 rojo.', 'Turno de Xurxo']], [7, []]]) {
    const juego = await abrir('una', { asientos });
    const oir = await escuchar(juego);
    await mueveOtra(juego, oir);
    expect(await oir(), `${asientos} people`).toEqual(dicho);
  }
});

test('when somebody leaves a table for seven the summary that was waiting is heard at once, and only once', async ({ abrir }) => {
  const juego = await abrir('una', { asientos: 7 });
  const oir = await escuchar(juego);
  await mueveOtra(juego, oir);
  expect(await oir()).toEqual([]);
  juego.abandonar(5);
  await juego.page.waitForTimeout(900);
  const dichos = await oir();
  expect(dichos[0]).toMatch(/^Arriba, 4 rojo\./);
  expect(dichos.at(-1)).toBe('Turno de Xurxo');
  await juego.page.waitForTimeout(8500);
  expect((await oir()).join(' ')).not.toContain('Arriba');
});

test('a summary that was waiting is not heard after going out of the table', async ({ abrir }) => {
  const juego = await abrir('una', { asientos: 7 });
  const oir = await escuchar(juego);
  await mueveOtra(juego, oir);
  await juego.marco.locator('.mz-barra button').first().click();
  await juego.marco.locator('.mz-rojo').click();
  await juego.marco.locator('.mz-hoja .mz-peligro').last().click();
  await expect(juego.marco.locator('.mz-salon')).toBeVisible();
  await oir();
  await juego.page.waitForTimeout(8500);
  expect(await oir()).toEqual([]);
});

test('the drawings of the cards are chosen while the table waits', async ({ abrir }) => {
  const juego = await abrir('una', { asientos: 4, fase: 'espera' });
  await juego.marco.locator('.mz-barra button').first().click();
  await juego.boton('Dibujo de las cartas').click();
  await expect(juego.marco.locator('.mz-hoja h2').last()).toHaveText('Dibujo de las cartas');
  await juego.page.keyboard.press('Escape');
  await expect(juego.marco.locator('.mz-hoja')).toHaveCount(0);
  await expect(juego.marco.locator('.mz-espera')).toBeVisible();
});

test('where people have to be caught, nothing that is heard says who forgot to call', async ({ abrir }) => {
  const juego = await abrir('una', { asientos: 4, opciones: { ...A_MEDIDA, call: 'catch' } });
  const oir = await escuchar(juego);
  await juego.poner((estado) => {
    reparte(['r2a', 'b8a', 'y4a'], { current: 1 })(estado);
    estado.hands[1] = ['r4a', 'g1b'];
  });
  await oir();
  juego.actuar(1, { type: 'play', cards: ['r4a'] });
  await expect(juego.marco.locator('.un-pilla')).toHaveCount(1);
  await juego.page.waitForTimeout(600);
  expect(await oir()).toEqual(['Lola Ferreiro echa 4 rojo. 1 carta.', 'Turno de Xurxo']);
  juego.actuar(2, { type: 'catch', seat: 1 });
  await juego.page.waitForTimeout(1200);
  expect(await oir()).toEqual(['Xurxo pilla a Lola. Lola Ferreiro roba 2 cartas.', 'Turno de Xurxo']);
});

test('a +4 is explained once with the time there is, and takes the focus only from the game', async ({ abrir, page }) => {
  const juego = await abrir('una', { asientos: 3 });
  const { marco } = juego;
  const oir = await escuchar(juego);
  const lanzar = async (antes) => {
    await juego.poner((estado) => {
      reparte(['r2a', 'b8a', 'y4a'], { current: 2 })(estado);
      estado.hands[2] = ['f1', 'g1b', 'g2b'];
    });
    await antes();
    await oir();
    juego.actuar(2, { type: 'play', cards: ['f1'], color: 'g' });
    await expect(marco.locator('.un-panel')).toBeVisible();
    return oir();
  };
  const dichos = await lanzar(() => carta(marco, 'b8a').focus());
  expect(dichos).toHaveLength(1);
  expect(dichos[0]).toMatch(/^Xurxo te echa un \+4\. Se juega a verde\. Si tenía rojo, roba 4 y juegas tú\. Si no tenía, robas 6\. Puedes desafiar o robar\. Tienes (19|20) segundos\.$/);
  await expect(marco.locator('.un-panel')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(marco.locator('[data-reto=si]')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(marco.locator('.un-panel')).toBeHidden();
  await expect(marco.locator('.naipes-mano .naipe:focus')).toHaveCount(1);
  await lanzar(() => marco.locator('.mz-barra button').first().focus());
  await expect(marco.locator('.mz-barra button').first()).toBeFocused();
});

test('the focus goes back to the hand when the button that had it goes away', async ({ abrir, page }) => {
  const juego = await abrir('una', { asientos: 4, opciones: { ...A_MEDIDA, call: 'catch' } });
  const { marco } = juego;
  const enMano = marco.locator('.naipes-mano .naipe:focus');
  await juego.poner(reparte(['b2a', 'b3a']));
  await juego.boton('Robar').focus();
  await page.keyboard.press('Enter');
  await expect(marco.locator('.naipes-mano .naipe')).toHaveCount(3);
  await expect(enMano).toHaveCount(1);
  await juego.poner(reparte(['r2a', 'r3a'], { current: 1, alone: [sola(2)] }));
  await juego.page.waitForTimeout(400);
  await marco.locator('.un-pilla').focus();
  await page.keyboard.press('Enter');
  await expect(marco.locator('.un-pilla')).toHaveCount(0);
  await expect(enMano).toHaveCount(1);
  await juego.poner(reparte(['r2a', 'r3a'], { current: 1, alone: [{ ...sola(2), until: Date.now() + 2500 }] }));
  await marco.locator('.un-pilla').focus();
  await expect(marco.locator('.un-pilla')).toHaveCount(0);
  await expect(enMano).toHaveCount(1);
  await juego.poner((estado) => {
    reparte(['r2a', 'b8a'], { phase: 'challenge', discard: ['r7b', 'f2'], color: 'g', debt: 4, debtKind: 'f', claim: { seat: 1, color: 'b', count: 4, guilty: true } })(estado);
    estado.answerUntil = juego.sala.mesa.context().now + 20000;
  });
  await marco.locator('[data-reto=no]').focus();
  await page.keyboard.press('Enter');
  await expect(marco.locator('.naipes-mano .naipe')).toHaveCount(6);
  await expect(enMano).toHaveCount(1);
});

test('a catch that the network loses can be tried again, and one that is turned down cannot', async ({ abrir, page }) => {
  const juego = await abrir('una', { asientos: 4, opciones: { ...A_MEDIDA, call: 'catch' } });
  const { marco } = juego;
  const pastillas = marco.locator('.un-pilla');
  let cortes = 1;
  await page.route('**/*', (ruta) => {
    const { op, args } = JSON.parse(ruta.request().postData() ?? '{}');
    if (op !== 'act' || args.valor.type !== 'catch' || !cortes) return ruta.fallback();
    cortes -= 1;
    return ruta.abort();
  });
  await juego.poner(reparte(['r2a', 'r3a'], { current: 1, alone: [sola(2), sola(3, true)] }));
  await page.waitForTimeout(400);
  await pastillas.first().click();
  await expect(marco.locator('.un-aviso')).toBeVisible();
  await expect(pastillas).toHaveCount(2);
  await expect(pastillas.first()).toBeEnabled();
  expect(juego.vista().players[2].count).toBe(1);
  await pastillas.first().click();
  await expect.poll(() => juego.vista().players[2].count).toBe(3);
  await expect(pastillas).toHaveCount(1);
  await page.waitForTimeout(400);
  await pastillas.first().click();
  await expect(pastillas).toHaveCount(0);
});

test('the two answers to a +4 are closed as soon as one is sent, and open again if the network loses it', async ({ abrir, page }) => {
  const juego = await abrir('una', { asientos: 3 });
  const { marco } = juego;
  const respuestas = marco.locator('[data-reto]');
  const cerradas = marco.locator('[data-reto]:disabled');
  let soltar = null;
  await page.route('**/*', async (ruta) => {
    const { op, args } = JSON.parse(ruta.request().postData() ?? '{}');
    if (op !== 'act' || args.valor.type !== 'draw') return ruta.fallback();
    const seguir = await new Promise((listo) => (soltar = listo));
    return seguir ? ruta.fallback() : ruta.abort();
  });
  await juego.poner((estado) => {
    reparte(['r2a', 'b8a'], { phase: 'challenge', discard: ['r7b', 'f2'], color: 'g', debt: 4, debtKind: 'f', claim: { seat: 1, color: 'b', count: 4, guilty: true } })(estado);
    estado.answerUntil = juego.sala.mesa.context().now + 20000;
  });
  const envios = enviosDe(juego);
  await marco.locator('[data-reto=no]').focus();
  await page.keyboard.press('Enter');
  await expect(cerradas).toHaveCount(2);
  await expect(marco.locator('.un-panel')).toBeFocused();
  await expect.poll(() => soltar).not.toBeNull();
  soltar(false);
  await expect(cerradas).toHaveCount(0);
  await expect(respuestas).toHaveCount(2);
  await expect(marco.locator('[data-reto=no]')).toBeFocused();
  soltar = null;
  await marco.locator('.mz-escena').evaluate((escena) => {
    window.abiertas = 0;
    const mirar = () => {
      if (window.enviada && escena.querySelector('[data-reto]:enabled')) window.abiertas += 1;
      requestAnimationFrame(mirar);
    };
    escena.querySelector('[data-reto=no]').addEventListener('click', () => (window.enviada = true));
    mirar();
  });
  await page.keyboard.press('Enter');
  await expect.poll(() => soltar).not.toBeNull();
  soltar(true);
  await expect(marco.locator('.naipes-mano .naipe')).toHaveCount(6);
  await expect(marco.locator('.un-panel')).toBeHidden();
  expect(await marco.locator('body').evaluate(() => window.abiertas)).toBe(0);
  expect(envios.map(({ type }) => type)).toEqual(['draw', 'draw']);
});

const RETO = { phase: 'challenge', discard: ['r7b', 'f2'], color: 'g', debt: 4, debtKind: 'f', claim: { seat: 1, color: 'b', count: 4, guilty: true } };

async function rechazar(page, cuantas) {
  let quedan = cuantas;
  await page.route('**/*', (ruta) => {
    const { op, args } = JSON.parse(ruta.request().postData() ?? '{}');
    if (op !== 'act' || args.valor.type !== 'play' || !quedan) return ruta.fallback();
    quedan -= 1;
    return ruta.abort();
  });
}

for (const [carreras, opciones] of [['without', { mode: 'house' }], ['with', { ...CARRERAS, stack: true }]]) {
  test(`a wild that the network loses in a table ${carreras} moves out of turn gives the button to draw back, once`, async ({ abrir, page }) => {
    const juego = await abrir('una', { asientos: 3, opciones });
    const { marco } = juego;
    await rechazar(page, 1);
    await juego.poner(reparte(['w1', 'r2a', 'b8a']));
    await echar(juego, 'w1');
    await marco.locator('.un-op[data-color=g]').focus();
    await page.keyboard.press('Enter');
    await expect(marco.locator('.mz-acciones .mz-boton')).toHaveText(['Robar']);
    await expect(marco.locator('.un-panel')).toBeHidden();
    await expect(marco.locator('.naipes-mano .naipe:focus')).toHaveCount(1);
    await juego.boton('Robar').click();
    await expect(marco.locator('.naipes-mano .naipe')).toHaveCount(4);
  });

  test(`an answer to a +4 that the network loses in a table ${carreras} moves out of turn gives the challenge back, once`, async ({ abrir, page }) => {
    const juego = await abrir('una', { asientos: 3, opciones: { ...CARRERAS, ...opciones, mode: 'custom', wild: true, stack: true, ...(carreras === 'without' && { jump: false, call: 'auto' }) } });
    const { marco } = juego;
    await rechazar(page, 1);
    await juego.poner((estado) => {
      reparte(['f1', 'r2a', 'b8a'], RETO)(estado);
      estado.answerUntil = juego.sala.mesa.context().now + 20000;
    });
    await expect(marco.locator('[data-reto]')).toHaveCount(2);
    await echar(juego, 'f1');
    await marco.locator('.un-op[data-color=g]').focus();
    await page.keyboard.press('Enter');
    await expect(marco.locator('[data-reto]:enabled')).toHaveCount(2);
    await expect(marco.locator('.un-panel')).toHaveCount(1);
    await expect(marco.locator('.mz-acciones .mz-boton')).toHaveCount(0);
    await expect(marco.locator('.naipes-mano .naipe:focus')).toHaveCount(1);
    await marco.locator('[data-reto=no]').click();
    await expect(marco.locator('.naipes-mano .naipe')).toHaveCount(7);
  });
}

test('a wild that is turned down paints the buttons of the table there is now', async ({ abrir, page }) => {
  const juego = await abrir('una', { asientos: 3, opciones: { mode: 'house' } });
  const { marco } = juego;
  let soltar = null;
  await page.route('**/*', async (ruta) => {
    const { op, args } = JSON.parse(ruta.request().postData() ?? '{}');
    if (op !== 'act' || args.valor.type !== 'play') return ruta.fallback();
    await new Promise((listo) => (soltar = listo));
    return ruta.abort();
  });
  await juego.poner(reparte(['w1', 'r2a', 'b8a']));
  await echar(juego, 'w1');
  await marco.locator('.un-op[data-color=g]').click();
  await expect.poll(() => soltar).not.toBeNull();
  await juego.poner(reparte(['w1', 'r2a', 'b8a'], { discard: ['r7b', 'rda'], debt: 4, debtKind: 'd' }));
  soltar();
  await expect(marco.locator('.mz-acciones .mz-boton')).toHaveText(['Robar 4']);
});

test('with a game stuck after somebody went out, the reason names the first one out and not the points', async ({ abrir }) => {
  for (const [lugar, motivo] of [[1, 'Nadie podía jugar ni robar. Gana quien salió primero.'], [null, 'Nadie podía jugar ni robar. Gana quien tiene menos puntos.']]) {
    const juego = await abrir('una', { asientos: 3, opciones: { ...A_MEDIDA, final: 'last' } });
    await juego.poner((estado) => {
      reparte(['b2a', 'b3a'], { stock: [], discard: ['r7b'], passes: lugar ? 1 : 2 })(estado);
      estado.place = [null, lugar, null];
      if (lugar) estado.hands[1] = [];
    });
    await juego.boton('Robar').click();
    await expect(juego.marco.locator('.mz-final')).toContainText(motivo);
  }
});

test('reloading in the middle of a debt paints the same table', async ({ abrir, page }) => {
  const juego = await abrir('una', { opciones: { mode: 'house' } });
  const { marco } = juego;
  await juego.poner(reparte(['r2a', 'yda', 'b8a'], { discard: ['r7b', 'rda'], debt: 4, debtKind: 'd', direction: -1 }));
  const foto = () => marco.locator('.un').evaluate((nodo) => [nodo.querySelector('.un-carga').textContent, nodo.querySelector('.un-mesa').dataset.dir, nodo.querySelector('.un-tabla').getAttribute('aria-label'), [...nodo.querySelectorAll('.naipes-mano .naipe')].map(({ className, dataset }) => `${dataset.carta} ${className}`), document.querySelector('.mz-acciones').innerText]);
  const antes = await foto();
  await page.frames()[1].evaluate(() => location.reload());
  await expect.poll(() => foto().catch(() => null)).toEqual(antes);
});

test('the setup shows the call in every mode and the rest only in custom', async ({ abrir }) => {
  const juego = await abrir('una');
  const { marco, page } = juego;
  await page.goto(page.url().replace('fase=partida', 'fase=salon'));
  await marco.locator('[data-juego=una]').first().click();
  await marco.getByRole('button', { name: 'Crear mesa' }).click();
  const grupo = (titulo) => marco.locator('.mz-grupo', { hasText: titulo });
  const aviso = grupo('Si no avisas de la última carta');
  const visibles = () => marco.locator('.un-r').evaluateAll((nodos) => nodos.filter((nodo) => nodo.offsetParent).map((nodo) => nodo.dataset.m));
  await marco.locator('[name=mz-asientos][value="4"]').check({ force: true });
  for (const [modo, opciones] of [['house', 2], ['custom', 3], ['classic', 2]]) {
    await marco.locator(`[name=mz-o-mode][value=${modo}]`).check({ force: true });
    await expect(marco.locator(`[name=mz-o-mode][value=${modo}]`)).toBeFocused();
    await expect(aviso.locator('input')).toHaveCount(opciones);
    await expect(aviso.locator('input:checked')).toHaveValue('auto');
    await expect(grupo('Cartas al empezar')).toHaveCount(modo === 'custom' ? 1 : 0);
    await expect(marco.locator('.mz-fila [role=switch]')).toHaveCount(modo === 'custom' ? 6 : 0);
    expect(await visibles()).toEqual([modo]);
  }
});

test('two people are not offered to jump in, and a fixed mode keeps being caught in the waiting room', async ({ abrir }) => {
  const juego = await abrir('una');
  const { marco, page } = juego;
  await page.goto(page.url().replace('fase=partida', 'fase=salon'));
  await marco.locator('[data-juego=una]').first().click();
  await marco.getByRole('button', { name: 'Crear mesa' }).click();
  await marco.locator('[name=mz-o-mode][value=custom]').check({ force: true });
  const colarse = marco.locator('.mz-fila', { hasText: 'Colarse con una idéntica' });
  await expect(colarse).toHaveCount(0);
  await marco.locator('[name=mz-asientos][value="3"]').check({ force: true });
  await expect(colarse).toHaveCount(1);
  await marco.locator('[name=mz-o-mode][value=house]').check({ force: true });
  await marco.locator('[name=mz-o-presetCall][value=catch]').check({ force: true });
  await marco.getByRole('button', { name: 'Montar la mesa' }).click();
  await expect(marco.locator('.mz-espera')).toContainText('Si no avisas de la última carta: Robas 2 si te pillan');
});

test('a Trebello that lets nobody act out of turn offers neither and says it has to be updated', async ({ abrir }) => {
  const juego = await abrir('una', { sinturno: 'no', asientos: 4, opciones: CARRERAS });
  const { marco, page } = juego;
  await juego.poner(reparte(['r9b', 'b8a'], { current: 1, discard: ['r9a'], chance: { seat: 3 }, alone: [sola(2)] }));
  await expect(marco.locator('.un-igual,.un-pilla')).toHaveCount(0);
  await page.goto(page.url().replace('fase=partida', 'fase=salon'));
  await marco.locator('[data-juego=una]').first().click();
  await marco.getByRole('button', { name: 'Crear mesa' }).click();
  await marco.locator('[name=mz-asientos][value="4"]').check({ force: true });
  const aviso = marco.locator('.mz-grupo', { hasText: 'Si no avisas de la última carta' });
  for (const [modo, opciones] of [['classic', 1], ['house', 1], ['custom', 2]]) {
    await marco.locator(`[name=mz-o-mode][value=${modo}]`).check({ force: true });
    await expect(aviso.locator('input')).toHaveCount(opciones);
    await expect(aviso).toContainText('hay que actualizar Trebello');
    await expect(marco.locator('.mz-fila', { hasText: 'Colarse' })).toHaveCount(0);
  }
});

for (const [idioma, aviso, ofertas] of [
  ['es', 'Para poder pillar y colarse hay que actualizar Trebello.', /Si te pillan|Colarse con una idéntica/i],
  ['gl', 'Para poder pillar e coarse hai que actualizar Trebello.', /Se te pillan|Coarse cunha idéntica/i],
  ['en', 'Update Trebello to be able to catch and jump in.', /If (you are )?caught|Jumping in with an identical/i],
]) {
  for (const sinturno of ['no', 'si']) {
    test(`the guide in ${idioma} offers to catch and to jump in only where Trebello can: ${sinturno}`, async ({ abrir, page }) => {
      const { marco } = await abrir('una', { idioma, sinturno });
      await page.goto(page.url().replace('fase=partida', 'fase=espera'));
      await marco.locator('.mz-ayuda button').first().click();
      const guia = marco.locator('.mz-guia');
      await guia.getByRole('tab').last().click();
      await guia.locator('.gu-seccion summary').nth(4).click();
      const puede = sinturno === 'si';
      await expect(guia.getByText(aviso)).toHaveCount(puede ? 0 : 1);
      const dicho = await guia.evaluate((nodo) => nodo.textContent);
      expect(ofertas.test(dicho)).toBe(puede);
    });
  }
}

test('only the identical card lights up, in silence, and two quick taps jump in once', async ({ abrir }) => {
  const juego = await abrir('una', { asientos: 4, opciones: CARRERAS });
  const { marco } = juego;
  const envios = enviosDe(juego);
  await marco.locator('.mz-vista').evaluate(() => {
    window.delata = [];
    navigator.vibrate = (pulso) => window.delata.push(pulso);
    for (const voz of document.querySelectorAll('[aria-live]')) new MutationObserver(() => window.delata.push(voz.textContent)).observe(voz, { childList: true });
  });
  await juego.poner(reparte(['r2a', 'r9b', 'b8a'], { current: 1, discard: ['r9a'], chance: { seat: 3 } }));
  await expect(marco.locator('.un-igual')).toHaveCount(1);
  await expect(carta(marco, 'r9b')).toHaveAttribute('aria-label', '9 rojo. Es idéntica: puedes colarte');
  expect((await marco.locator('.mz-vista').evaluate(() => window.delata)).filter((aviso) => typeof aviso !== 'string' || /idéntica|colar/i.test(aviso))).toEqual([]);
  const { x, y } = await puntaDe(marco, 'r9b');
  await juego.page.mouse.click(x, y, { clickCount: 2 });
  await expect.poll(() => juego.vista().last).toEqual({ seat: 0, type: 'play', cards: ['r9b'] });
  await expect(marco.locator('.un-igual')).toHaveCount(0);
  await expect(carta(marco, 'r2a')).toHaveAttribute('aria-label', '2 rojo');
  expect(envios).toEqual([{ type: 'jump', card: 'r9b', call: true }]);
});

test('a tap that was already on its way when the card lights up does not jump in', async ({ abrir }) => {
  const juego = await abrir('una', { asientos: 4, opciones: CARRERAS });
  const envios = enviosDe(juego);
  await juego.poner(reparte(['r2a', 'r9b', 'b8a'], { current: 1 }));
  await juego.marco.locator('.naipes-mano').evaluate((mano) => new MutationObserver((_cambios, vigia) => {
    const igual = mano.querySelector('.un-igual');
    if (!igual) return;
    vigia.disconnect();
    igual.click();
  }).observe(mano, { subtree: true, attributes: true }));
  await juego.poner(reparte(['r2a', 'r9b', 'b8a'], { current: 1, discard: ['r9a'], chance: { seat: 3 } }));
  await expect(juego.marco.locator('.un-igual')).toHaveCount(1);
  expect(envios).toEqual([]);
});

test('when the turn arrives the card that was lit is only lifted, never played', async ({ abrir }) => {
  const juego = await abrir('una', { asientos: 4, opciones: CARRERAS });
  const envios = enviosDe(juego);
  await juego.poner(reparte(['r2a', 'r9b', 'b8a'], { current: 1, discard: ['r9a'], chance: { seat: 3 } }));
  await juego.poner(reparte(['r2a', 'r9b', 'b8a'], { discard: ['r9a', 'r5b'] }));
  await tocar(juego, 'r9b');
  await expect(carta(juego.marco, 'r9b')).toHaveClass(/naipe-alzado/);
  expect(envios).toEqual([]);
});

test('being late gives a soft notice in every form the server has to say it', async ({ abrir }) => {
  const juego = await abrir('una', { asientos: 4, opciones: CARRERAS });
  const { marco, sala } = juego;
  const aviso = marco.locator('.un-aviso');
  const ocasion = { current: 1, discard: ['r9a'], chance: { seat: 3 } };
  for (const llega of [{ chance: null }, { chance: null, alone: [sola(2)] }, { discard: ['r9a', 'g9a'] }]) {
    await juego.poner(reparte(['r2a', 'r9b', 'b8a'], { ...ocasion, alone: [] }));
    Object.assign(sala.mesa.state, llega);
    await tocar(juego, 'r9b');
    await expect(aviso).toHaveText('Llegaste tarde. No pasa nada.');
    await expect(aviso).toBeHidden({ timeout: 4000 });
  }
  await juego.poner(reparte(['r2a', 'r9b', 'b8a'], ocasion));
  const punto = await puntaDe(marco, 'r9b');
  juego.actuar(1, { type: 'draw' });
  await expect(marco.locator('.un-igual')).toHaveCount(0);
  await juego.page.mouse.click(punto.x, punto.y);
  await expect(aviso).toHaveText('Llegaste tarde. No pasa nada.');
  await expect(marco.locator('.naipes-mano .naipe')).toHaveCount(3);
});

test('whoever keeps one card can be caught, and who did call is told apart only after the tap', async ({ abrir }) => {
  const juego = await abrir('una', { asientos: 4, opciones: { mode: 'classic', call: 'catch' } });
  const { marco } = juego;
  const pastillas = marco.locator('.un-pilla');
  await juego.poner(reparte(['r2a', 'r3a'], { current: 1, alone: [sola(2), sola(3, true)] }));
  await expect(pastillas).toHaveText([/Pillar a Xurxo/, /Pillar a Ana/]);
  for (const medida of await pastillas.evaluateAll((nodos) => nodos.map((nodo) => nodo.offsetHeight))) expect(medida).toBeGreaterThanOrEqual(44);
  await expect(marco.locator('.mz-rivales .un-una')).toHaveText([/^1 carta/, /^1 carta/]);
  await juego.page.waitForTimeout(400);
  await pastillas.last().click();
  await expect(marco.locator('.un-aviso')).toHaveText('Ana sí avisó.');
  await expect(pastillas).toHaveCount(1);
  await juego.page.waitForTimeout(400);
  await pastillas.first().click();
  await expect.poll(() => juego.vista().players.map(({ count }) => count)).toEqual([2, 4, 3, 1]);
  await expect(pastillas).toHaveCount(0);
});

for (const tam of [[360, 640], [390, 844], [768, 1024], [844, 390], [1280, 800]]) {
  test(`no catch button covers a lifted card, an identical one or a panel at ${tam.join('x')}`, async ({ abrir }) => {
    const juego = await abrir('una', { asientos: 6, tam, opciones: CARRERAS });
    const { marco } = juego;
    const mano = ['r9b', 'y9b', 'y3a', 'g1a', 'g2a', 'b2a', 'f1'];
    const alone = [sola(2), sola(3), sola(4)];
    const tapadas = (cuales) => marco.locator('.un').evaluate(async (mesa, selector) => {
      await Promise.allSettled([...mesa.querySelectorAll('.naipe')].flatMap((naipe) => naipe.getAnimations()).map(({ finished }) => finished));
      const pastillas = [...mesa.querySelectorAll('.un-pilla')].map((nodo) => nodo.getBoundingClientRect());
      const nodos = [...mesa.querySelectorAll(selector)].filter((nodo) => nodo.getClientRects().length);
      return { pastillas: pastillas.length, nodos: nodos.length, tapados: nodos.filter((nodo) => { const caja = nodo.getBoundingClientRect(); return pastillas.some((otra) => otra.left < caja.right && otra.right > caja.left && otra.top < caja.bottom && otra.bottom > caja.top); }).map((nodo) => nodo.dataset.carta ?? nodo.className) };
    }, cuales);
    await juego.poner(reparte(mano, { current: 1, discard: ['r9a'], chance: { seat: 5 }, alone }));
    await expect.poll(() => tapadas('.un-igual'), { timeout: 3000 }).toEqual({ pastillas: 3, nodos: 1, tapados: [] });
    await juego.poner(reparte(mano, { alone: [sola(2), sola(3), sola(4)] }));
    await tocar(juego, 'r9b');
    await expect.poll(() => tapadas('.naipe-alzado'), { timeout: 3000 }).toEqual({ pastillas: 3, nodos: 1, tapados: [] });
    await juego.poner(reparte(mano, { phase: 'challenge', debt: 4, debtKind: 'f', discard: ['b3b', 'f2'], claim: { seat: 1, color: 'b', count: 5, guilty: true }, answerUntil: Date.now() + 20000, alone: [sola(2), sola(3), sola(4)] }));
    await expect.poll(() => tapadas('.un-panel button'), { timeout: 3000 }).toEqual({ pastillas: 3, nodos: 2, tapados: [] });
  });
}

test('a tap on a catch button that has just moved under the finger accuses nobody', async ({ abrir }) => {
  const juego = await abrir('una', { asientos: 4, opciones: { mode: 'classic', call: 'catch' } });
  const { marco } = juego;
  const envios = enviosDe(juego);
  await juego.poner(reparte(['r2a', 'r3a'], { current: 1, alone: [sola(2)] }));
  await expect(marco.locator('.un-pilla')).toHaveCount(1);
  await marco.locator('.un-pillar').evaluate((zona) => new MutationObserver(() => zona.lastElementChild.click()).observe(zona, { childList: true }));
  await juego.poner(reparte(['r2a', 'r3a'], { current: 1, alone: [juego.sala.mesa.state.alone[0], sola(3)] }));
  await expect(marco.locator('.un-pilla')).toHaveCount(2);
  await juego.page.waitForTimeout(400);
  expect(envios).toEqual([]);
  await marco.locator('.un-pilla').last().click();
  await expect.poll(() => envios).toEqual([{ type: 'catch', seat: 3 }]);
});

test('the catch button lasts five seconds, and a tap where it was does not draw from the deck', async ({ abrir }) => {
  const juego = await abrir('una', { asientos: 4, opciones: { mode: 'classic', call: 'catch' } });
  const { marco } = juego;
  const envios = enviosDe(juego);
  await juego.poner(reparte(['r2a', 'r3a'], { alone: [{ ...sola(2), until: Date.now() + 2200 }] }));
  await expect(marco.locator('.un-pilla')).toHaveCount(1);
  await marco.locator('.un-pillar').evaluate((zona) => new MutationObserver(() => document.querySelector('.un-mazo').click()).observe(zona, { childList: true }));
  await expect(marco.locator('.un-pilla')).toHaveCount(0);
  await juego.page.waitForTimeout(300);
  expect(envios).toEqual([]);
});

test('who forgot to call still can, and is safe', async ({ abrir }) => {
  const juego = await abrir('una', { asientos: 4, opciones: { mode: 'classic', call: 'catch' } });
  const { marco } = juego;
  const envios = enviosDe(juego);
  await juego.poner(reparte(['r2a', 'r3a']));
  await echar(juego, 'r2a');
  await expect(marco.locator('.naipes-mano .naipe')).toHaveCount(1);
  await expect(ultima(marco)).toBeVisible();
  await expect(marco.locator('.un-pilla')).toHaveCount(0);
  await ultima(marco).click({ force: true, clickCount: 2 });
  await expect.poll(() => juego.vista().alone).toMatchObject([{ seat: 0, called: true }]);
  await expect(ultima(marco)).toBeHidden();
  expect(envios).toEqual([{ type: 'play', cards: ['r2a'] }, { type: 'call' }]);
});

test('two quick taps on a button of the turn send a single move', async ({ abrir }) => {
  for (const opciones of [{}, CARRERAS]) {
    const juego = await abrir('una', { asientos: 4, opciones });
    const envios = enviosDe(juego);
    await juego.poner(reparte(['b2a', 'b3a']));
    await juego.boton('Robar').click({ clickCount: 2 });
    await juego.marco.locator('.un-mazo').click({ force: true });
    await expect(juego.marco.locator('.naipes-mano .naipe')).toHaveCount(3);
    expect(envios).toEqual([{ type: 'draw' }]);
  }
});

test('with reduced motion the table ends in the same place', async ({ abrir, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const juego = await abrir('una');
  await juego.poner(reparte(['r2a', 'b8a', 'b9a']));
  await echar(juego, 'r2a');
  await expect(juego.marco.locator('.un-pila .naipe').last()).toHaveAttribute('data-carta', 'r2a');
  expect(await juego.marco.locator('.un').evaluate((nodo) => nodo.getAnimations({ subtree: true }).length)).toBe(0);
});
