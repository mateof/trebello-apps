import { expect, test } from '../../../tests/harness/fixtures.mjs';
import { enTexto, familia, hoyEnMadrid, ID, invitado } from './movil.mjs';

const PUNTO = { lat: 42.12345, lon: -8.54321, precision: 12 };
const enMadrid = (instante) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit' }).format(instante);

async function ficha({ trebello, owner }, estado = {}) {
  const casa = await familia(trebello, owner, { vincular: 'movil' });
  const { movil } = casa.moviles;
  await movil.informar(estado);
  const { ui } = trebello.texts(ID);
  const abrir = async () => {
    const { frame } = await trebello.open(casa.slug, `inicio/d/${casa.registros.movil.id}`);
    await expect(frame.locator('[data-foco="d-actividad"]')).toBeVisible();
    return frame;
  };
  const guardado = async () => (await trebello.get(casa.slug, 'dispositivos', casa.registros.movil.id)).data;
  return { ...casa, movil, ui, abrir, guardado };
}

async function confirmar(page, texto) {
  const dialogo = page.getByRole('dialog').or(page.getByRole('alertdialog')).filter({ visible: true }).last();
  await expect(dialogo).toContainText(texto);
  return dialogo;
}

function panelDeOrdenes(trebello, frame) {
  return { zona: (tipo) => frame.locator(`[data-orden="${tipo}"]`), pulsar: (tipo) => trebello.tap(frame.locator(`[data-foco="orden-${tipo}"]`)) };
}

test.describe(`${ID} órdenes, ubicación y modo perdido`, () => {
  test('an order is sent once, waits for the device, shows its result or the reason it refused, also one the panel does not know, and stays in the history', async ({ trebello, owner }) => {
    const { slug, movil, ui, abrir } = await ficha({ trebello, owner });
    const frame = await abrir();
    const { zona, pulsar } = panelDeOrdenes(trebello, frame);
    await pulsar('sonar');
    await expect(zona('sonar')).toContainText(ui('ordenPendiente'));
    await expect(frame.locator('[data-foco="orden-sonar"]')).toBeDisabled();
    await movil.contestarOrden('sonar', { estado: 'enviada' });
    await expect(zona('sonar')).toContainText(ui('ordenRecibida'));
    await movil.contestarOrden('sonar', { estado: 'fallida', error: 'en_llamada' });
    await expect(zona('sonar')).toContainText(ui('fallo_en_llamada'));
    await pulsar('sonar');
    await expect(zona('sonar')).toContainText(ui('ordenPendiente'));
    await movil.contestarOrden('sonar', { estado: 'confirmada' });
    await expect(zona('sonar')).toContainText(enTexto(ui('hecha_sonar')));
    await pulsar('informar');
    await expect(zona('informar')).toContainText(ui('ordenPendiente'));
    await movil.contestarOrden('informar', { estado: 'fallida', error: 'algo_nuevo' });
    await expect(zona('informar')).toContainText(enTexto(ui('fallo_otro')));
    await expect(zona('informar')).toContainText('algo_nuevo');
    expect((await trebello.records(slug, 'ordenes')).map(({ data }) => data.vigencia)).toEqual([600, 600, 600]);
    await trebello.open(slug, 'actividad?p=historial');
    await expect(frame.locator('.ct').last()).toContainText(ui('orden_sonar'));
    trebello.expectNoErrors();
  });

  test('updating says it can take minutes and that a call only delays it, and releasing asks first and is never called undone when it runs out', async ({ trebello, owner, page }) => {
    const { slug, movil, ui, abrir } = await ficha({ trebello, owner });
    const frame = await abrir();
    const { zona, pulsar } = panelDeOrdenes(trebello, frame);
    await pulsar('actualizar');
    await expect(zona('actualizar')).toContainText(ui('ordenPendiente'));
    await movil.contestarOrden('actualizar', { estado: 'enviada' });
    await expect(zona('actualizar')).toContainText(ui('ordenRecibidaLarga'));
    await movil.contestarOrden('actualizar', { estado: 'fallida', error: 'en_llamada' });
    await expect(zona('actualizar')).toContainText(ui('fallo_actualizar_en_llamada'));
    await pulsar('liberar');
    const dialogo = await confirmar(page, enTexto(ui('liberarPregunta')));
    expect((await trebello.records(slug, 'ordenes')).some((orden) => orden.data.tipo === 'liberar')).toBe(false);
    await dialogo.getByRole('button', { name: ui('orden_liberar') }).click();
    await expect(zona('liberar')).toContainText(ui('ordenPendiente'));
    await movil.contestarOrden('liberar', { estado: 'caducada' });
    await expect(zona('liberar')).toContainText(enTexto(ui('ordenDudosa')));
    const vigencias = Object.fromEntries((await trebello.records(slug, 'ordenes')).map(({ data }) => [data.tipo, data.vigencia]));
    expect(vigencias).toEqual({ actualizar: 86400, liberar: 86400 });
    expect(await frame.locator('[data-foco^="orden-"]').evaluateAll((botones) => botones.map((boton) => boton.dataset.foco).sort())).toEqual(['actualizar', 'informar', 'liberar', 'sonar', 'ubicar'].map((tipo) => `orden-${tipo}`));
    trebello.expectNoErrors();
  });

  test('locating shows the position the device answers or why it could not, without asking anything of another host', async ({ trebello, owner, page }) => {
    const ajenas = [];
    page.on('request', (request) => {
      const { protocol, host } = new URL(request.url());
      if (protocol.startsWith('http') && host !== new URL(trebello.base).host) ajenas.push(request.url());
    });
    const { movil, ui, abrir } = await ficha({ trebello, owner });
    const frame = await abrir();
    const seccion = frame.locator('[data-seccion="ubicacion"]');
    await expect(seccion).toContainText(ui('sinPosiciones'));
    await expect(seccion).toContainText(ui('ubicacionSeVe'));
    await trebello.tap(frame.locator('[data-foco="orden-ubicar"]'));
    await expect(seccion).toContainText(ui('ordenPendiente'));
    await movil.contestarOrden('ubicar', { estado: 'fallida', error: 'ubicacion_apagada' });
    await expect(seccion).toContainText(ui('fallo_ubicacion_apagada'));
    await trebello.tap(frame.locator('[data-foco="orden-ubicar"]'));
    await expect(seccion).toContainText(ui('ordenPendiente'));
    await movil.contestarOrden('ubicar', { estado: 'confirmada', resultado: { ...PUNTO, en: Date.now() - 120000, reciente: false } });
    await expect(seccion).toContainText('42.12345, -8.54321');
    await expect(seccion).toContainText(/12\sm/);
    await expect(seccion).toContainText(ui('haceMinutos').replace('{n}', '2'));
    await expect(seccion.getByRole('img', { name: enTexto(ui('planoUltima')) })).toBeVisible();
    await expect(seccion).toContainText(ui('planoSinCalles'));
    expect(ajenas).toEqual([]);
    trebello.expectNoErrors();
  });

  test('tracking is on only once the device repeats its id, and turning it off also waits for the device', async ({ trebello, owner }) => {
    const { movil, ui, abrir, guardado } = await ficha({ trebello, owner });
    const frame = await abrir();
    const seccion = frame.locator('[data-seccion="ubicacion"]');
    const pulsador = frame.locator('[data-foco="d-seguimiento"]');
    await trebello.tap(pulsador);
    await expect(seccion).toContainText(ui('recorridoPendiente'));
    const { seguimiento } = await guardado();
    expect(seguimiento).toEqual({ activo: true, id: expect.stringMatching(/^[0-9a-f]{24}$/), desde: expect.any(Number) });
    expect((await movil.leer()).body.collections.dispositivos[0].data.seguimiento).toEqual(seguimiento);
    await movil.informar({ aplicado: { reglas: {}, solicitudes: [], seguimiento: seguimiento.id } });
    await expect(seccion).toContainText(enTexto(ui('recorridoActivo')));
    await expect(pulsador).toHaveText(ui('recorridoQuitar'));
    await trebello.tap(pulsador);
    await expect(seccion).toContainText(ui('recorridoQuitando'));
    expect((await guardado()).seguimiento).toEqual({ ...seguimiento, activo: false });
    await movil.informar();
    await expect(seccion).not.toContainText(ui('recorridoQuitando'));
    trebello.expectNoErrors();
  });

  test('the route joins the pieces of each day, changes with the day, refreshes by itself, and deleting a day or everything also clears what was located', async ({ trebello, owner, page }) => {
    const { slug, registros, movil, ui, abrir } = await ficha({ trebello, owner });
    const ahora = Date.now();
    const hoy = hoyEnMadrid();
    const ayer = enMadrid(ahora - 86400000);
    const punto = (en, paso = 0) => ({ ...PUNTO, en, lat: PUNTO.lat + paso * 0.001 });
    await movil.situar(hoy, '10-aaaaaa', [punto(ahora - 3000), punto(ahora - 2000, 1)]);
    await movil.situar(hoy, '10-bbbbbb', [punto(ahora - 2000, 1), punto(ahora - 1000, 2)]);
    await movil.situar(ayer, '10-aaaaaa', [punto(ahora - 86400000)]);
    const orden = await trebello.create(slug, 'ordenes', { dispositivo: registros.movil.id, tipo: 'ubicar', pedidaEn: ahora, vigencia: 600 });
    await movil.contestarOrden('ubicar', { estado: 'confirmada', resultado: { ...punto(ahora - 500, 3), reciente: true } });
    const frame = await abrir();
    await trebello.tap(frame.locator('[data-foco="d-recorrido"]'));
    const filas = frame.locator('[data-posicion]');
    await expect(filas).toHaveCount(3);
    await expect(filas.first()).toContainText('42.12545');
    await movil.situar(hoy, '11-aaaaaa', [punto(ahora, 4)]);
    await expect(filas).toHaveCount(4);
    const dia = frame.locator('[data-foco="recorrido-dia"]');
    await dia.selectOption(ayer);
    await expect(filas).toHaveCount(1);
    const borrar = async (foco, pregunta) => {
      await trebello.tap(frame.locator(`[data-foco="${foco}"]`));
      await (await confirmar(page, enTexto(ui(pregunta)))).getByRole('button', { name: ui('borrar'), exact: true }).click();
      await expect(frame.locator('[data-foco="d-actividad"]')).toBeVisible();
    };
    await borrar('borrar-dia', 'borrarDiaPregunta');
    expect(new Set((await trebello.records(slug, 'ubicaciones')).map(({ data }) => data.dia))).toEqual(new Set([hoy]));
    expect((await trebello.get(slug, 'ordenes', orden.id)).data.resultado).toBeTruthy();
    await trebello.tap(frame.locator('[data-foco="d-recorrido"]'));
    await expect(filas).toHaveCount(4);
    await borrar('borrar-todo', 'borrarTodoPregunta');
    expect(await trebello.records(slug, 'ubicaciones')).toEqual([]);
    expect((await trebello.get(slug, 'ordenes', orden.id)).data.resultado ?? null).toBeNull();
    await expect(frame.locator('[data-seccion="ubicacion"]')).toContainText(ui('sinPosiciones'));
    trebello.expectNoErrors();
  });

  test('lost mode refuses a phone number the device would refuse, asks before turning on, waits for the device, says if someone opened it there and can be turned off', async ({ trebello, owner, page }) => {
    const { movil, ui, abrir, guardado } = await ficha({ trebello, owner });
    const frame = await abrir();
    const seccion = frame.locator('[data-seccion="perdido"]');
    await trebello.tap(frame.locator('[data-foco="d-perdido"]'));
    const hoja = frame.locator('t-sheet').last();
    await hoja.getByLabel(ui('perdidoMensaje')).fill('Si lo encuentras, llámame');
    const telefono = hoja.getByLabel(ui('perdidoTelefono'));
    await telefono.fill('600 abc');
    const activar = hoja.locator('[data-foco="perdido-confirmar"]');
    await activar.click();
    await expect(hoja).toContainText(ui('perdidoFallo_telefono'));
    await expect(telefono).toHaveAttribute('aria-invalid');
    expect((await guardado()).perdido ?? null).toBeNull();
    await telefono.fill('+34 600 000 000');
    await activar.click();
    await (await confirmar(page, enTexto(ui('perdidoPregunta')))).getByRole('button', { name: ui('perdidoActivar') }).click();
    await expect(seccion).toContainText(ui('perdidoPendiente'));
    const { perdido } = await guardado();
    expect(perdido).toEqual({ activo: true, id: expect.stringMatching(/^[0-9a-f]{24}$/), desde: expect.any(Number), mensaje: 'Si lo encuentras, llámame', telefono: '+34 600 000 000' });
    expect((await movil.leer()).body.collections.dispositivos[0].data.perdido).toEqual(perdido);
    await movil.informar({ pantalla: { modo: 'perdido', id: perdido.id } });
    await expect(seccion).toContainText(ui('perdidoAplicado'));
    await expect(seccion).toContainText('+34 600 000 000');
    await expect(frame.locator('.ct-estado').first()).toHaveText(ui('situacion_perdido'));
    await expect(frame.locator('.ct-cifra')).toHaveCount(0);
    await expect(frame.locator('.ct').first()).not.toContainText(ui('extraHoy'));
    await expect(frame.locator('[data-seccion="ubicacion"]')).toContainText(ui('recorridoPorPerdido'));
    await movil.informar();
    await movil.guardar('avisos', 'abierto', { tipo: 'abierto_pin', motivo: 'perdido', duracion: 'hasta_bloquear', ocurridoEn: Date.now() });
    await expect(seccion).toContainText(enTexto(ui('perdidoAbierto')));
    await expect(frame.locator('.ct-cifra')).toHaveText(enTexto(ui('quedan')));
    await expect(frame.locator('[data-foco="d-perdido"]')).toHaveText(ui('perdidoOtraVez'));
    await trebello.tap(frame.locator('[data-foco="d-perdido-quitar"]'));
    await expect(frame.locator('[data-foco="d-perdido"]')).toHaveText(ui('perdidoActivar'));
    expect((await guardado()).perdido).toEqual({ ...perdido, activo: false });
    trebello.expectNoErrors();
  });

  test('unlinking a lost device warns first, cancelling changes nothing, and going on ends lost mode and tracking in one write', async ({ trebello, owner, page }) => {
    const { slug, registros, movil, ui, abrir, guardado } = await ficha({ trebello, owner });
    const [perdido, seguimiento] = ['p1', 's1'].map((id) => ({ activo: true, id, desde: Date.now() - 1000 }));
    const { version } = await trebello.update(slug, 'dispositivos', registros.movil, { perdido, seguimiento });
    await movil.informar({ pantalla: { modo: 'perdido', id: 'p1' } });
    const frame = await abrir();
    const vinculados = async () => (await trebello.api('GET', `/api/a/${slug}/devices`)).items.length;
    await trebello.tap(frame.locator('[data-foco="d-desvincular"]'));
    await (await confirmar(page, enTexto(ui('desvincularPerdido')))).getByRole('button').first().click();
    await page.waitForTimeout(500);
    expect(await vinculados()).toBe(1);
    expect((await guardado()).perdido).toEqual(perdido);
    await owner.fresh();
    await trebello.tap(frame.locator('[data-foco="d-desvincular"]'));
    await (await confirmar(page, enTexto(ui('desvincularPerdido')))).getByRole('button', { name: ui('desvincular'), exact: true }).click();
    const segunda = page.getByRole('dialog').or(page.getByRole('alertdialog')).filter({ visible: true }).last();
    await expect(segunda).not.toContainText(enTexto(ui('desvincularPerdido')));
    await segunda.getByRole('button').last().click();
    await expect.poll(vinculados).toBe(0);
    await expect.poll(async () => (await guardado()).perdido.activo).toBe(false);
    const apagado = await trebello.get(slug, 'dispositivos', registros.movil.id);
    expect(apagado.version).toBe(version + 1);
    expect(apagado.data).toMatchObject({ perdido: { ...perdido, activo: false }, seguimiento: { ...seguimiento, activo: false } });
  });

  const activos = () => ({ seguimiento: { activo: true, id: 's1', desde: Date.now() - 1000 }, perdido: { activo: true, id: 'p1', desde: Date.now() - 1000 } });
  const encendidos = ({ seguimiento, perdido }) => [seguimiento.activo, perdido.activo];

  for (const [caso, respuesta, texto] of [['released', { estado: 'confirmada' }, 'hecha_liberar'], ['released with a step that failed', { estado: 'fallida', error: 'incompleta' }, 'fallo_incompleta']]) {
    test(`a lost device that answers it was ${caso} is shown as released in its card and its page, with nothing left on, until it reports again`, async ({ trebello, owner, page }) => {
      const { slug, registros, movil, ui, abrir, guardado } = await ficha({ trebello, owner }, { pantalla: { modo: 'perdido', id: 'p1' } });
      await trebello.update(slug, 'dispositivos', registros.movil, activos());
      const frame = await abrir();
      await expect(frame.locator('.ct-estado').first()).toHaveText(ui('situacion_perdido'));
      await trebello.tap(frame.locator('[data-foco="orden-liberar"]'));
      await (await confirmar(page, enTexto(ui('liberarPregunta')))).getByRole('button', { name: ui('orden_liberar') }).click();
      await expect(frame.locator('[data-orden="liberar"]')).toContainText(ui('ordenPendiente'));
      await movil.contestarOrden('liberar', respuesta);
      const comprobar = async (zona) => {
        await expect(zona.locator('.ct-estado')).toHaveText(ui('situacion_liberado'));
        await expect(zona).toContainText(enTexto(ui(texto)));
        await expect(zona.locator('[data-foco^="bloqueo-"], [data-foco^="duracion-"], .ct-cifra')).toHaveCount(0);
        for (const falso of ['reglasAplicadas', 'perdidoAplicado', 'extraHoy']) await expect(zona).not.toContainText(ui(falso));
      };
      await comprobar(frame.locator(`section[data-dispositivo="${registros.movil.id}"]`));
      await expect(frame.locator('[data-foco^="orden-"], [data-foco="d-codigo"], [data-seccion="perdido"]')).toHaveCount(0);
      await expect(frame.locator('.ct')).not.toContainText(ui('saludProteccion'));
      await expect.poll(async () => encendidos(await guardado())).toEqual([false, false]);
      await trebello.open(slug, 'inicio');
      await comprobar(frame.locator(`article[data-dispositivo="${registros.movil.id}"]`));
      await movil.sincronizar();
      const tarjeta = frame.locator(`article[data-dispositivo="${registros.movil.id}"]`);
      await expect(tarjeta.locator('.ct-estado')).toHaveText(ui('situacion_libre'));
      await expect(tarjeta.locator(`[data-foco="bloqueo-${registros.movil.id}"]`)).toBeVisible();
      await expect(tarjeta).toContainText(ui('reglasAplicadas'));
      trebello.expectNoErrors();
    });
  }

  for (const caso of ['from the Trebello panel', 'by the device itself']) {
    test(`a device unlinked ${caso} loses tracking and lost mode when the app opens, and reads both off when it is linked again`, async ({ trebello, owner }) => {
      const { slug, registros, movil, abrir, guardado } = await ficha({ trebello, owner });
      await trebello.update(slug, 'dispositivos', registros.movil, activos());
      if (caso === 'by the device itself') expect((await movil.pedir('DELETE', 'me', { data: {} })).status).toBeLessThan(300);
      else await trebello.api('DELETE', `/api/a/${slug}/devices/${registros.movil.id}/token`, {});
      expect(encendidos(await guardado())).toEqual([true, true]);
      const frame = await abrir();
      await expect.poll(async () => encendidos(await guardado())).toEqual([false, false]);
      await expect(frame.locator(`[data-foco="vincular-${registros.movil.id}"]`)).toBeVisible();
      movil.token = null;
      await movil.vincular(owner, slug);
      expect(encendidos((await movil.leer()).body.collections.dispositivos[0].data)).toEqual([false, false]);
    });
  }

  test('with the connection cut right after unlinking, both can still be turned off by hand, no code is shown while that write fails, and it is shown once they are off', async ({ trebello, owner, page }) => {
    const { slug, registros, movil, ui, abrir, guardado } = await ficha({ trebello, owner });
    await trebello.update(slug, 'dispositivos', registros.movil, activos());
    const frame = await abrir();
    await page.route('**/batch', (route) => route.abort());
    await owner.fresh();
    await trebello.tap(frame.locator('[data-foco="d-desvincular"]'));
    await (await confirmar(page, enTexto(ui('desvincularPerdido')))).getByRole('button', { name: ui('desvincular'), exact: true }).click();
    const segunda = page.getByRole('dialog').or(page.getByRole('alertdialog')).filter({ visible: true }).last();
    await expect(segunda).not.toContainText(enTexto(ui('desvincularPerdido')));
    await segunda.getByRole('button').last().click();
    await expect.poll(async () => (await trebello.api('GET', `/api/a/${slug}/devices`)).items.length).toBe(0);
    await expect(frame.locator('[data-foco="d-borrar"]')).toBeVisible();
    expect(encendidos(await guardado())).toEqual([true, true]);
    await expect(frame.locator('[data-foco="d-perdido-quitar"]')).toBeVisible();
    await expect(frame.locator('[data-foco="d-seguimiento"]')).toHaveText(ui('recorridoQuitar'));
    const codigos = [];
    page.on('request', (request) => {
      if (request.method() === 'POST' && request.url().endsWith('/code')) codigos.push(request.url());
    });
    await trebello.open(slug, `inicio/anadir?d=${registros.movil.id}&paso=vincular`);
    await trebello.tap(frame.locator('[data-foco="alta-codigo"]'));
    await page.waitForTimeout(1500);
    await expect(page.getByRole('dialog').filter({ visible: true })).toHaveCount(0);
    expect(codigos).toEqual([]);
    await page.unroute('**/batch');
    await trebello.tap(frame.locator('[data-foco="alta-codigo"]'));
    await expect(page.getByRole('dialog').filter({ visible: true })).toHaveCount(1);
    expect(encendidos(await guardado())).toEqual([false, false]);
    movil.token = null;
    await movil.vincular(owner, slug);
    expect(encendidos((await movil.leer()).body.collections.dispositivos[0].data)).toEqual([false, false]);
  });

  test('lost mode and tracking left on can be turned off by hand in a device that is not linked', async ({ trebello, owner, page }) => {
    const { slug, registros, abrir, guardado } = await ficha({ trebello, owner });
    await trebello.update(slug, 'dispositivos', registros.movil, activos());
    await trebello.api('DELETE', `/api/a/${slug}/devices/${registros.movil.id}/token`, {});
    await page.route('**/batch', (route) => route.abort());
    const frame = await abrir();
    await expect(frame.locator('[data-foco="d-perdido-quitar"]')).toBeVisible();
    await page.waitForTimeout(1000);
    await page.unroute('**/batch');
    await trebello.tap(frame.locator('[data-foco="d-perdido-quitar"]'));
    await expect.poll(async () => encendidos(await guardado())).toEqual([true, false]);
    await trebello.tap(frame.locator('[data-foco="d-seguimiento"]'));
    await expect.poll(async () => encendidos(await guardado())).toEqual([false, false]);
    await expect(frame.locator('[data-foco="d-perdido"]')).toHaveCount(0);
    await expect(frame.locator('[data-foco="d-seguimiento"]')).toHaveCount(0);
  });

  test('deleting every position also clears a located one older than the 200 orders the page loads', async ({ trebello, owner, page }) => {
    const { slug, registros, movil, ui, abrir } = await ficha({ trebello, owner });
    const orden = (tipo, extra = {}) => ({ dispositivo: registros.movil.id, tipo, pedidaEn: Date.now(), vigencia: 600, ...extra });
    const antigua = await trebello.create(slug, 'ordenes', orden('ubicar', { estado: 'confirmada', resultado: { ...PUNTO, en: Date.now() } }));
    for (let lote = 0; lote < 9; lote += 1) await trebello.api('POST', `/api/a/${slug}/batch`, { ops: Array.from({ length: 25 }, () => ({ op: 'create', collection: 'ordenes', data: orden('sonar', { estado: 'confirmada' }) })) });
    await movil.situar(hoyEnMadrid(), '10-aaaaaa', [{ ...PUNTO, en: Date.now() }]);
    const frame = await abrir();
    await trebello.tap(frame.locator('[data-foco="d-recorrido"]'));
    await trebello.tap(frame.locator('[data-foco="borrar-todo"]'));
    await (await confirmar(page, enTexto(ui('borrarTodoPregunta')))).getByRole('button', { name: ui('borrar'), exact: true }).click();
    await expect(frame.locator('[data-foco="d-actividad"]')).toBeVisible();
    expect(await trebello.records(slug, 'ubicaciones')).toEqual([]);
    expect((await trebello.get(slug, 'ordenes', antigua.id)).data.resultado ?? null).toBeNull();
  });

  test('data from version 1.0.0, with no tracking or lost mode and one route per day, opens without errors', async ({ trebello, owner }) => {
    const { movil, ui, abrir } = await ficha({ trebello, owner });
    await movil.guardar('ubicaciones', hoyEnMadrid(), { dia: hoyEnMadrid(), puntos: [{ ...PUNTO, en: Date.now() }] });
    const frame = await abrir();
    await expect(frame.locator('[data-seccion="ubicacion"]')).toContainText('42.12345, -8.54321');
    await expect(frame.locator('[data-foco="d-seguimiento"]')).toHaveText(ui('recorridoActivar'));
    await expect(frame.locator('[data-foco="d-perdido"]')).toHaveText(ui('perdidoActivar'));
    trebello.expectNoErrors();
  });

  test('who can only see opens the page of a lost device without location, orders or buttons', async ({ trebello, owner, browser, locale }) => {
    const { slug, registros, movil, ui } = await ficha({ trebello, owner }, { pantalla: { modo: 'perdido', id: 'p1' } });
    await trebello.update(slug, 'dispositivos', registros.movil, { perdido: { activo: true, id: 'p1', desde: Date.now() } });
    await movil.situar(hoyEnMadrid(), '10-aaaaaa', [{ ...PUNTO, en: Date.now() }]);
    const persona = await invitado(owner, slug, 've');
    const contexto = await browser.newContext({ storageState: await persona.context.storageState(), viewport: { width: 360, height: 740 }, locale });
    const pagina = await contexto.newPage();
    await pagina.goto(`${persona.origen}/s/${slug}`);
    const frame = pagina.frameLocator('iframe[title]').first();
    await frame.locator(`[data-foco="detalle-${registros.movil.id}"]`).click({ timeout: 20000 });
    await expect(frame.locator('[data-seccion="perdido"]')).toContainText(ui('perdidoAplicado'));
    for (const oculto of ['[data-seccion="ubicacion"]', '[data-seccion="ordenes"]', '[data-foco^="orden-"]', '[data-foco^="d-perdido"]', '[data-foco="d-seguimiento"]', '[data-foco="d-desvincular"]']) await expect(frame.locator(oculto)).toHaveCount(0);
    await expect(frame.locator('.ct')).not.toContainText('42.12345');
    await contexto.close();
    await persona.context.dispose();
  });
});
