import { expect, test } from '../../../tests/harness/fixtures.mjs';
import { CLAVE, estadoHttp, familia, hoyEnMadrid, ID, invitado, YOUTUBE } from './movil.mjs';

const nombres = (coleccion) => coleccion.map((item) => item.data.nombre).sort();

test.describe(`${ID} dispositivos`, () => {
  test('two children with three devices never mix: a rule for a child reaches both of its devices and no other, a device rule only its device, and no phone gets notes or data of the other child', async ({ trebello, owner }) => {
    const { slug, lua, brais, registros, moviles } = await familia(trebello, owner);
    await trebello.create(slug, 'reglas', { hijo: lua.id, tipo: 'total', nombre: 'Lúa', laborable: 60 });
    await trebello.create(slug, 'reglas', { dispositivo: registros.tableta.id, tipo: 'app', nombre: 'Tableta', paquete: YOUTUBE, acceso: 'bloqueada' });
    await trebello.create(slug, 'reglas', { hijo: brais.id, tipo: 'total', nombre: 'Brais', laborable: 90 });
    await trebello.create(slug, 'reglas', { hijo: lua.id, tipo: 'nuevas', nombre: 'Apagada', nuevas: 'permitir', activa: false });
    await trebello.create(slug, 'zonas', { hijo: brais.id, nombre: 'Casa', lat: 42, lon: -8 });
    await moviles.brais.informar();
    await moviles.brais.guardar('solicitudes', 's1', { minutos: 15, pedidaEn: Date.now(), motivo: 'Motivo de Brais' });
    const visto = {};
    for (const [clave, movil] of Object.entries(moviles)) visto[clave] = (await movil.leer()).body;
    expect(nombres(visto.movil.collections.reglas)).toEqual(['Lúa']);
    expect(nombres(visto.tableta.collections.reglas)).toEqual(['Lúa', 'Tableta']);
    expect(nombres(visto.brais.collections.reglas)).toEqual(['Brais']);
    expect(nombres(visto.brais.collections.zonas)).toEqual(['Casa']);
    expect(visto.movil.collections.dispositivos.map((item) => item.id)).toEqual([registros.movil.id]);
    expect(Object.keys(visto.movil.collections).sort()).toEqual(['dispositivos', 'mensajes', 'ordenes', 'reglas', 'solicitudes', 'zonas']);
    for (const ajeno of [visto.movil, visto.tableta]) expect(JSON.stringify(ajeno)).not.toMatch(/Brais|Casa|Nota solo para la familia/);
    expect(JSON.stringify(visto)).not.toMatch(/Nota solo|Motivo de Brais/);
    expect(visto.brais.collections.solicitudes[0].data).toMatchObject({ minutos: 15, estado: 'pendiente', origen: 'movil' });
  });

  test('a phone cannot approve its own request, change a rule, its lock or its record, answer an order of another phone, or write what only a person decides', async ({ trebello, owner }) => {
    const { slug, lua, registros, moviles } = await familia(trebello, owner);
    const { movil, brais } = moviles;
    const regla = await trebello.create(slug, 'reglas', { hijo: lua.id, tipo: 'total', laborable: 60 });
    const orden = await trebello.create(slug, 'ordenes', { dispositivo: registros.brais.id, tipo: 'sonar', pedidaEn: Date.now(), vigencia: 600 });
    const pedida = await movil.guardar('solicitudes', 's1', { minutos: 30, paquete: YOUTUBE, pedidaEn: Date.now() });
    const datos = { minutos: 30, pedidaEn: Date.now() };
    const intentos = [
      { op: 'put', collection: 'solicitudes', key: 's1', data: { ...datos, estado: 'aprobada' } },
      { op: 'put', collection: 'solicitudes', key: 's2', data: { ...datos, concedidos: 600 } },
      { op: 'put', collection: 'solicitudes', key: 's2', data: { ...datos, origen: 'panel' } },
      { op: 'put', collection: 'solicitudes', key: 's2', data: { ...datos, contestadaEn: Date.now() } },
      { op: 'put', collection: 'solicitudes', key: 's2', data: { ...datos, dispositivo: registros.brais.id } },
      { op: 'patch', collection: 'solicitudes', id: pedida.id, data: { estado: 'aprobada' } },
      { op: 'patch', collection: 'reglas', id: regla.id, data: { laborable: 1440 } },
      { op: 'put', collection: 'reglas', key: 'r', data: { tipo: 'total', laborable: 1440 } },
      { op: 'patch', collection: 'dispositivos', id: registros.movil.id, data: { bloqueo: { id: 'x', activo: false } } },
      { op: 'patch', collection: 'dispositivos', id: registros.movil.id, data: { nombre: 'Otro' } },
      { op: 'put', collection: 'mensajes', key: 'm', data: { texto: 'Hola', enviadoEn: 1, de: 'familia' } },
      { op: 'put', collection: 'avisos', key: 'a', data: { tipo: 'pin_fallos', ocurridoEn: 1, leido: true } },
      { op: 'patch', collection: 'ordenes', id: orden.id, data: { estado: 'confirmada' } },
      { op: 'put', collection: 'hijos', key: 'h', data: { nombre: 'Nuevo' } },
    ];
    const resultados = await movil.escribir(intentos);
    expect(resultados.map((resultado) => resultado.ok)).toEqual(intentos.map(() => false));
    expect((await trebello.get(slug, 'solicitudes', pedida.id)).data).toMatchObject({ estado: 'pendiente' });
    expect((await trebello.get(slug, 'reglas', regla.id)).data.laborable).toBe(60);
    expect((await trebello.get(slug, 'dispositivos', registros.movil.id)).version).toBe(registros.movil.version);
    await trebello.action(slug, 'aprobar', pedida.id);
    await movil.guardar('solicitudes', 's1', { minutos: 1000, paquete: null, pedidaEn: Date.now() });
    expect((await trebello.get(slug, 'solicitudes', pedida.id)).data).toMatchObject({ estado: 'aprobada', concedidos: 30, concedidoPaquete: YOUTUBE });
    const [hecha] = await brais.escribir([{ op: 'patch', collection: 'ordenes', id: orden.id, data: { estado: 'confirmada', hechaEn: Date.now() } }]);
    expect(hecha.ok).toBe(true);
    expect((await brais.leer()).body.collections.ordenes).toEqual([]);
  });

  test('requests and alerts reach the owner through the notification rules, while status, usage and locations leave no history', async ({ trebello, owner }) => {
    const { slug, moviles } = await familia(trebello, owner, { vincular: 'movil' });
    const { movil } = moviles;
    const uso = await movil.guardar('uso', hoyEnMadrid(), { dia: hoyEnMadrid(), segundos: { [YOUTUBE]: 60 }, total: 60, extra: 0 });
    await movil.guardar('uso', hoyEnMadrid(), { dia: hoyEnMadrid(), segundos: { [YOUTUBE]: 120 }, total: 120, extra: 0 });
    const sitio = await movil.guardar('ubicaciones', hoyEnMadrid(), { dia: hoyEnMadrid(), puntos: [{ en: Date.now(), lat: 42, lon: -8, precision: 12 }] });
    const estado = await movil.informar();
    await movil.guardar('solicitudes', 's1', { minutos: 30, nombre: 'YouTube', pedidaEn: Date.now() });
    const tipos = { newApp: 'app_nueva', pinFailed: 'pin_fallos', pinOpened: 'abierto_pin' };
    for (const tipo of Object.values(tipos)) await movil.guardar('avisos', tipo, { tipo, nombre: 'Prueba', ocurridoEn: Date.now() });
    const historia = async (coleccion, id) => (await trebello.api('GET', `/api/a/${slug}/c/${coleccion}/${id}/history`)).items.length;
    expect([await historia('uso', uso.id), await historia('ubicaciones', sitio.id), await historia('estados', estado.id)]).toEqual([0, 0, 0]);
    expect((await trebello.records(slug, 'uso')).map((item) => item.data.total)).toEqual([120]);
    for (const id of ['request', ...Object.keys(tipos)]) await expect.poll(async () => (await trebello.api('GET', `/api/a/${slug}/rules/pkg-${id}/history`)).items.length, { message: id }).toBe(1);
    expect((await trebello.api('GET', `/api/a/${slug}/rules/pkg-offline/history`)).items).toHaveLength(0);
  });

  test('someone who can only see gets 403 when locking, answering, ordering or changing rules through the API, and a manager can do it', async ({ trebello, owner }) => {
    const { slug, lua, registros, moviles } = await familia(trebello, owner, { vincular: 'movil' });
    const pedida = await moviles.movil.guardar('solicitudes', 's1', { minutos: 30, pedidaEn: Date.now() });
    const ve = await invitado(owner, slug, 've');
    const gestiona = await invitado(owner, slug, 'gestiona');
    const intentos = (call) => [
      call('POST', `/api/a/${slug}/c/ordenes`, { data: { dispositivo: registros.movil.id, tipo: 'sonar', pedidaEn: Date.now(), vigencia: 600 } }),
      call('POST', `/api/a/${slug}/batch`, { ops: [{ op: 'update', collection: 'dispositivos', id: registros.movil.id, data: { bloqueo: { id: 'x', activo: true } } }] }),
      call('POST', `/api/a/${slug}/c/reglas`, { data: { hijo: lua.id, tipo: 'total', laborable: 1 } }),
      call('POST', `/api/a/${slug}/actions/aprobar`, { recordId: pedida.id }),
    ];
    for (const intento of intentos(ve.call)) expect(await estadoHttp(intento)).toBe(403);
    expect(await estadoHttp(ve.call('POST', `/api/a/${slug}/c/solicitudes`, { data: { dispositivo: registros.movil.id, minutos: 60, concedidos: 60, estado: 'aprobada', pedidaEn: 1 } }))).toBe(403);
    expect(await estadoHttp(ve.call('PATCH', `/api/a/${slug}/c/solicitudes/${pedida.id}`, { data: { estado: 'aprobada' }, expectedVersion: pedida.version }))).toBe(403);
    expect([403, 404]).toContain(await estadoHttp(ve.call('POST', `/api/a/${slug}/devices/${registros.movil.id}/code`, {})));
    expect((await ve.call('POST', `/api/a/${slug}/c/reglas/query`, {})).items).toEqual([]);
    expect((await trebello.get(slug, 'solicitudes', pedida.id)).data.estado).toBe('pendiente');
    for (const intento of intentos(gestiona.call)) expect(await estadoHttp(intento)).toBe(200);
    expect(await estadoHttp(gestiona.call('GET', `/api/a/${slug}/devices`))).toBe(200);
    expect(await estadoHttp(gestiona.call('POST', `/api/a/${slug}/devices/${registros.movil.id}/code`, {}))).toBe(200);
    await Promise.all([ve.context.dispose(), gestiona.context.dispose()]);
  });

  test('the key of a phone is read only by who manages: not by who can only see, not by the phone, not in the history when the phone writes it, and a new link replaces it', async ({ trebello, owner }) => {
    const { slug, registros, moviles } = await familia(trebello, owner, { vincular: 'movil' });
    const { movil } = moviles;
    const guardada = await movil.guardar('claves', 'actual', { clave: CLAVE });
    const ve = await invitado(owner, slug, 've');
    const gestiona = await invitado(owner, slug, 'gestiona');
    const ruta = `/api/a/${slug}/c/claves`;
    const lecturas = (call) => [call('POST', `${ruta}/query`, {}), call('GET', `${ruta}/${guardada.id}`), call('GET', `${ruta}/${guardada.id}/history`), call('GET', `${ruta}/export.csv`), call('POST', `${ruta}/aggregate`, { groupBy: ['clave'], metrics: ['count'] })];
    for (const [i, lectura] of lecturas(ve.call).entries()) expect([403, 404], `lectura ${i}`).toContain(await estadoHttp(lectura));
    expect(await estadoHttp(ve.call('POST', `/api/a/${slug}/batch`, { ops: [{ op: 'delete', collection: 'claves', id: guardada.id }] }))).toBe(403);
    expect((await gestiona.call('POST', `${ruta}/query`, {})).items.map((item) => item.data)).toEqual([{ dispositivo: registros.movil.id, clave: CLAVE }]);
    expect((await gestiona.call('GET', `${ruta}/${guardada.id}/history`)).items).toEqual([]);
    expect(await estadoHttp(gestiona.call('PATCH', `${ruta}/${guardada.id}`, { data: { clave: 'f'.repeat(64) }, expectedVersion: guardada.version }))).toBe(403);
    const csv = await owner.api.get(`${trebello.base}${ruta}/export.csv`);
    expect(csv.status()).toBe(200);
    expect(await csv.text()).not.toContain(CLAVE);
    const anonimo = await fetch(`${trebello.base}${ruta}/query`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
    expect([401, 403, 404]).toContain(anonimo.status);
    const visto = (await movil.leer()).body;
    expect(Object.keys(visto.collections)).not.toContain('claves');
    expect(JSON.stringify(visto)).not.toContain(CLAVE);
    const rechazadas = await movil.escribir([{ op: 'patch', collection: 'claves', id: guardada.id, data: { clave: CLAVE } }, { op: 'put', collection: 'claves', key: 'actual', data: { clave: 'abc' } }]);
    expect(rechazadas.map((item) => item.ok)).toEqual([false, false]);
    await movil.vincular(owner, slug);
    const nueva = 'ab'.repeat(32);
    expect((await movil.guardar('claves', 'actual', { clave: nueva })).id).toBe(guardada.id);
    expect((await trebello.records(slug, 'claves')).map((item) => item.data.clave)).toEqual([nueva]);
    expect((await trebello.api('GET', `${ruta}/${guardada.id}/history`)).items).toEqual([]);
    await Promise.all([ve.context.dispose(), gestiona.context.dispose()]);
  });

  test('a list of 400 apps and a report of 200 rules fit in what a phone may send', async ({ trebello, owner }) => {
    const { moviles } = await familia(trebello, owner, { vincular: 'movil' });
    const apps = Array.from({ length: 400 }, (_, i) => ({ paquete: `com.example.aplicacion.numero${i}`, nombre: `Aplicación de prueba ${i}`, sistema: false, esencial: false, pendiente: false, instaladaEn: Date.now() }));
    await moviles.movil.guardar('inventarios', 'actual', { apps, actualizadoEn: Date.now() });
    await moviles.movil.informar({ aplicado: { reglas: Object.fromEntries(Array.from({ length: 200 }, (_, i) => [`regla-con-id-largo-${i}`, i])), solicitudes: [] } });
  });
});
