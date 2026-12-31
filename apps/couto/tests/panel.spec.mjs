import { expect, test } from '../../../tests/harness/fixtures.mjs';
import { CLAVE, enTexto, familia, hoyEnMadrid, ID, invitado, YOUTUBE } from './movil.mjs';

async function abierto({ trebello, owner }, opciones) {
  const casa = await familia(trebello, owner, opciones);
  const { ui } = trebello.texts(ID);
  const tarjeta = (frame, registro) => frame.locator(`[data-dispositivo="${registro.id}"]`);
  return { ...casa, ui, tarjeta };
}

test.describe(`${ID} panel`, () => {
  test('a lock on a phone that is off stays pending, then goes through sent and locked when the phone answers, and never says locked before', async ({ trebello, owner }) => {
    const { slug, registros, moviles, ui, tarjeta } = await abierto({ trebello, owner }, { vincular: 'movil' });
    await moviles.movil.informar();
    const { frame } = await trebello.open(slug, 'inicio');
    const ficha = tarjeta(frame, registros.movil);
    const estado = ficha.locator('.ct-estado');
    await expect(estado).toHaveText(ui('situacion_libre'));
    await trebello.tap(ficha.getByRole('button', { name: enTexto(ui('bloquearA')) }));
    await expect(ficha).toContainText(ui('bloqueando'));
    await expect(estado).toHaveText(ui('situacion_libre'));
    await moviles.movil.contestarBloqueo('recibido');
    await expect(ficha).toContainText(ui('bloqueoRecibido'));
    await expect(estado).toHaveText(ui('situacion_libre'));
    await moviles.movil.contestarBloqueo('aplicado');
    await expect(estado).toHaveText(ui('situacion_bloqueado'));
    await trebello.tap(ficha.getByRole('button', { name: enTexto(ui('desbloquearA')) }));
    await expect(ficha).toContainText(ui('desbloqueando'));
    await expect(estado).toHaveText(ui('situacion_bloqueado'));
    await moviles.movil.contestarBloqueo('aplicado');
    await expect(estado).toHaveText(ui('situacion_libre'));
    await moviles.movil.informar({ bloqueo: null, desbloqueo: { en: Date.now(), motivo: 'descanso', duracion: 'tiempo', minutos: 15, hasta: Date.now() + 900000 } });
    await expect(ficha).toContainText(enTexto(ui('abiertoConPin')));
    await expect(ficha).toContainText(ui('motivo_descanso'));
    trebello.expectNoErrors();
  });

  test('without a connection locking shows an error and leaves nothing waiting to be sent, also with another change queued', async ({ trebello, owner, context, page }) => {
    const { slug, registros, moviles, ui, tarjeta } = await abierto({ trebello, owner }, { vincular: 'movil' });
    await moviles.movil.informar();
    const { frame } = await trebello.open(slug, 'inicio');
    const ficha = tarjeta(frame, registros.movil);
    await expect(ficha.locator('.ct-estado')).toHaveText(ui('situacion_libre'));
    await context.setOffline(true);
    const marco = page.frames().find((item) => item !== page.mainFrame());
    const encolado = await marco.evaluate(([dispositivo]) => trebello.records.create('mensajes', { dispositivo, texto: 'En cola', enviadoEn: Date.now(), de: 'familia' }).then(() => 'encolado', (error) => error.code), [registros.movil.id]);
    expect(encolado).toBe('encolado');
    await trebello.tap(ficha.getByRole('button', { name: enTexto(ui('bloquearA')) }));
    await expect(page.locator('body')).toContainText(ui('sinEnviar'));
    await expect(frame.locator('.ct')).toContainText(ui('padreSinRed'));
    await expect(ficha).not.toContainText(ui('bloqueando'));
    await context.setOffline(false);
    await expect.poll(async () => (await trebello.records(slug, 'mensajes')).length, { timeout: 20000 }).toBe(1);
    expect((await trebello.get(slug, 'dispositivos', registros.movil.id)).version).toBe(registros.movil.version);
  });

  test('when two parents edit the same rule the second one sees the conflict and can load the latest without losing the first change', async ({ trebello, owner }) => {
    const { slug, lua, moviles, ui } = await abierto({ trebello, owner }, { vincular: 'movil' });
    await moviles.movil.guardar('inventarios', 'actual', { apps: [{ paquete: YOUTUBE, nombre: 'YouTube', sistema: false, esencial: false, pendiente: false }], actualizadoEn: Date.now() });
    const regla = await trebello.create(slug, 'reglas', { hijo: lua.id, tipo: 'app', paquete: YOUTUBE, nombre: 'YouTube', acceso: 'permitida' });
    const { frame } = await trebello.open(slug, 'reglas');
    await trebello.tap(frame.locator(`[data-foco="app-${YOUTUBE}"]`));
    await frame.locator('t-sheet').getByText(ui('acceso_bloqueada'), { exact: true }).click();
    const otra = await trebello.update(slug, 'reglas', regla, { acceso: 'siempre' });
    await frame.locator('t-sheet').getByRole('button', { name: ui('guardar') }).click();
    await expect(frame.locator('t-sheet')).toContainText(ui('conflicto'));
    const guardada = await trebello.get(slug, 'reglas', regla.id);
    expect(guardada.data.acceso).toBe('siempre');
    expect(guardada.version).toBe(otra.version);
    await frame.locator('t-sheet').getByRole('button', { name: ui('verUltimo') }).click();
    await expect(frame.locator('t-sheet').getByRole('radio', { name: ui('acceso_siempre') })).toBeChecked();
  });

  test('copying 40 rules that breaks in the second batch says so, and pressing again leaves 40 without duplicates', async ({ trebello, owner, page }) => {
    const { slug, registros, ui } = await abierto({ trebello, owner }, { vincular: false });
    const reglas = Array.from({ length: 40 }, (_, i) => ({ op: 'create', collection: 'reglas', data: { dispositivo: registros.movil.id, tipo: 'app', paquete: `com.example.app${i}`, nombre: `App ${i}`, acceso: 'bloqueada' } }));
    for (let i = 0; i < 40; i += 20) await trebello.api('POST', `/api/a/${slug}/batch`, { ops: reglas.slice(i, i + 20) });
    const { frame } = await trebello.open(slug, `reglas?o=d-${registros.movil.id}`);
    let lotes = 0;
    await page.route('**/batch', (route) => {
      lotes += 1;
      return lotes === 2 ? route.fulfill({ status: 503, contentType: 'application/json', body: '{"error":"storage_unavailable"}' }) : route.continue();
    });
    await trebello.tap(frame.locator('[data-foco="copiar"]'));
    await frame.locator('t-sheet select').selectOption(registros.brais.id);
    const copiar = frame.locator('t-sheet').getByRole('button', { name: ui('copiar'), exact: true });
    await copiar.click();
    await expect(frame.locator('t-sheet')).toContainText(ui('copiaIncompleta'));
    const copiadas = async () => (await trebello.records(slug, 'reglas')).filter((regla) => regla.data.dispositivo === registros.brais.id).map((regla) => regla.data.paquete);
    expect((await copiadas()).length).toBeLessThan(40);
    await copiar.click();
    await expect.poll(async () => (await copiadas()).length).toBe(40);
    expect(new Set(await copiadas()).size).toBe(40);
  });

  test('a request is approved from the panel with other minutes, and what was opened with the PIN or a code is listed in the activity', async ({ trebello, owner }) => {
    const { slug, moviles, ui } = await abierto({ trebello, owner }, { vincular: 'movil' });
    const { movil } = moviles;
    await movil.informar();
    const pedida = await movil.guardar('solicitudes', 's1', { minutos: 30, nombre: 'YouTube', paquete: YOUTUBE, motivo: 'Me falta el final', pedidaEn: Date.now() });
    await movil.guardar('avisos', 'pin', { tipo: 'abierto_pin', ocurridoEn: Date.now(), motivo: 'orden', duracion: 'tiempo', minutos: 15 });
    await movil.guardar('avisos', 'codigo', { tipo: 'abierto_codigo', ocurridoEn: Date.now(), motivo: 'escuela', duracion: 'proximo_horario' });
    const { frame } = await trebello.open(slug, 'inicio');
    await expect(frame.locator(`[data-solicitud="${pedida.id}"]`)).toContainText('Me falta el final');
    await trebello.tap(frame.locator(`[data-foco="si-${pedida.id}-15"]`));
    await expect.poll(async () => (await trebello.get(slug, 'solicitudes', pedida.id)).data).toMatchObject({ estado: 'aprobada', concedidos: 15, concedidoPaquete: YOUTUBE });
    expect((await movil.leer()).body.collections.solicitudes[0].data).toMatchObject({ estado: 'aprobada', concedidos: 15 });
    await trebello.open(slug, 'actividad');
    await frame.locator('t-chips').last().getByRole('radio', { name: ui('pestana_avisos') }).click();
    for (const texto of ['aviso_abierto_pin', 'aviso_abierto_codigo', 'motivo_orden', 'motivo_escuela']) await expect(frame.locator('.ct').last()).toContainText(ui(texto));
    trebello.expectNoErrors();
  });

  test('the unlock code of a phone that is offline is worked out in the panel from its challenge and kept nowhere, and its key goes away when it is unlinked', async ({ trebello, owner, page }) => {
    const { slug, registros, moviles, ui } = await abierto({ trebello, owner }, { vincular: 'movil' });
    const { movil } = moviles;
    await movil.informar({ vistoEn: Date.now() - 10 * 3600000 });
    const { frame } = await trebello.open(slug, 'inicio');
    await trebello.tap(frame.locator(`[data-foco="detalle-${registros.movil.id}"]`));
    const abrir = frame.locator('[data-foco="d-codigo"]');
    await trebello.tap(abrir);
    const hoja = frame.locator('t-sheet').last();
    await expect(hoja).toContainText(ui('codigoSinClave'));
    await expect(hoja.getByRole('textbox')).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(frame.locator('t-sheet')).toHaveCount(0);
    await movil.guardar('claves', 'actual', { clave: CLAVE });
    await trebello.tap(abrir);
    const reto = hoja.getByRole('textbox', { name: ui('codigoReto') });
    await expect(reto).toHaveAttribute('inputmode', 'numeric');
    await reto.fill('48291');
    await expect(hoja.locator('.ct-codigo')).toHaveCount(0);
    await reto.fill('482 913');
    await expect(hoja.locator('.ct-codigo')).toHaveText('8871 6998');
    await hoja.getByRole('radio', { checked: true }).click();
    await expect(hoja.getByRole('radio', { checked: true })).toHaveCount(1);
    await expect(hoja.locator('.ct-codigo')).toHaveText('8871 6998');
    await hoja.getByRole('radio', { name: ui('codigo_again') }).click();
    await expect(hoja.locator('.ct-codigo')).toHaveText('0579 1121');
    await expect(hoja.getByRole('button', { name: ui('codigoCopiar') })).toBeVisible();
    await expect(hoja).toContainText(ui('codigoVale'));
    const guardado = JSON.stringify([await trebello.records(slug, 'dispositivos'), await trebello.records(slug, 'estados'), await trebello.records(slug, 'avisos'), await page.evaluate(() => ({ ...localStorage, ...sessionStorage }))]);
    expect(guardado).not.toMatch(/05791121|88716998/);
    expect(guardado).not.toContain(CLAVE);
    await page.keyboard.press('Escape');
    await expect(frame.locator('t-sheet')).toHaveCount(0);
    await owner.fresh();
    await trebello.api('DELETE', `/api/a/${slug}/devices/${registros.movil.id}/token`, {});
    await trebello.open(slug, 'inicio');
    await expect.poll(() => trebello.records(slug, 'claves')).toEqual([]);
    trebello.expectNoErrors();
  });

  test('opened as an installed app it offers the app manifest and the last button of every screen is not under the bottom bar', async ({ trebello, owner, page }) => {
    const { slug, moviles } = await abierto({ trebello, owner }, { vincular: 'movil' });
    await moviles.movil.informar();
    await page.setViewportSize({ width: 360, height: 740 });
    const frame = page.frameLocator('iframe[title]').first();
    for (const vista of ['inicio', 'reglas', 'actividad']) {
      await page.goto(`/${slug}/${vista}`);
      await expect(frame.locator('.ct').last()).toBeVisible({ timeout: 20000 });
      const manifiesto = await page.evaluate(async () => (await fetch(document.querySelector('link[rel=manifest]').href)).json());
      expect(manifiesto).toMatchObject({ name: 'Couto', display: 'standalone' });
      expect(manifiesto.icons.length).toBeGreaterThan(0);
      const barra = page.locator('nav').filter({ visible: true }).last();
      await expect(frame.locator('[aria-busy]')).toHaveCount(0);
      await page.waitForTimeout(800);
      await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
      await page.waitForTimeout(300);
      const final = await frame.locator('.ct').last().boundingBox();
      const { y } = await barra.boundingBox();
      expect(final.y + final.height, vista).toBeLessThanOrEqual(y);
    }
  });

  test('who can only see gets no buttons that lock a phone or give a code, and who manages does', async ({ trebello, owner, browser, locale }) => {
    const { slug, registros, moviles, ui } = await abierto({ trebello, owner }, { vincular: 'movil' });
    await moviles.movil.informar();
    await moviles.movil.guardar('uso', hoyEnMadrid(), { dia: hoyEnMadrid(), segundos: { [YOUTUBE]: 600 }, total: 600, extra: 0 });
    await moviles.movil.guardar('claves', 'actual', { clave: CLAVE });
    for (const rol of ['ve', 'gestiona']) {
      const persona = await invitado(owner, slug, rol);
      const contexto = await browser.newContext({ storageState: await persona.context.storageState(), viewport: { width: 360, height: 740 }, locale });
      const pagina = await contexto.newPage();
      await pagina.goto(`${persona.origen}/s/${slug}`);
      const frame = pagina.frameLocator('iframe[title]').first();
      const ficha = frame.locator(`[data-dispositivo="${registros.movil.id}"]`);
      await expect(ficha.locator('.ct-estado')).toHaveText(ui('situacion_libre'), { timeout: 20000 });
      const manda = rol === 'gestiona';
      await expect(ficha.getByRole('button', { name: enTexto(ui('bloquearA')) })).toHaveCount(manda ? 1 : 0);
      if (!manda) await expect(frame.locator('.ct')).toContainText(ui('soloLectura'));
      await frame.locator(`[data-foco="detalle-${registros.movil.id}"]`).click();
      await expect(frame.locator('[data-foco="d-actividad"]')).toBeVisible();
      await expect(frame.locator('[data-foco="d-codigo"]')).toHaveCount(manda ? 1 : 0);
      await contexto.close();
      await persona.context.dispose();
    }
  });
});
