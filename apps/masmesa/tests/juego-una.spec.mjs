import { expect, test } from './mesa-dedo.mjs';

const TAMANOS = [[360, 640], [768, 432], [1280, 800]];
const CARAS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 's', 'v', 'd'];
const MAZO = ['r', 'y', 'g', 'b'].flatMap((color) => CARAS.map((cara) => `${color}${cara}a`));
const OTRA = ['g1b', 'g2b', 'y3b', 'b4b'];
const A_MEDIDA = { mode: 'custom' };

const reparte = (mano, cambio = {}) => (estado) => Object.assign(estado, { phase: 'play', current: 0, direction: 1, color: 'r', discard: ['g5b', 'r7b'], drawn: null, debt: 0, debtKind: null, claim: null, hands: estado.hands.map((_cartas, i) => (i ? [...OTRA] : [...mano])), ...cambio });
const carta = (marco, id) => marco.locator(`.naipes-mano [data-carta="${id}"]`);
const alzada = (marco) => marco.locator('.naipes-mano .naipe-alzado');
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
  for (const [modo, opciones] of [['house', 1], ['custom', 2], ['classic', 1]]) {
    await marco.locator(`[name=mz-o-mode][value=${modo}]`).check({ force: true });
    await expect(marco.locator(`[name=mz-o-mode][value=${modo}]`)).toBeFocused();
    await expect(aviso.locator('input')).toHaveCount(opciones);
    await expect(aviso.locator('input:checked')).toHaveValue('auto');
    await expect(grupo('Cartas al empezar')).toHaveCount(modo === 'custom' ? 1 : 0);
    await expect(marco.locator('.mz-fila [role=switch]')).toHaveCount(modo === 'custom' ? 5 : 0);
    expect(await visibles()).toEqual([modo]);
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
