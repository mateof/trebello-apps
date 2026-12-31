import { expect, test } from '../../../tests/harness/fixtures.mjs';
import { loadModules } from '../../../tests/harness/modules.mjs';
import { fakeTask } from '../../../tests/harness/task-runtime.mjs';
import { loadApp } from '../../../tools/source.mjs';
import { ID } from './movil.mjs';

const modelo = loadModules(ID, ['code/modelo.js']);
const igual = (valor) => JSON.parse(JSON.stringify(valor));
let siguiente = 0;
const regla = (data, extra = {}) => ({ id: `r${String((siguiente += 1)).padStart(3, '0')}`, version: 1, updatedAt: siguiente, data: { activa: true, ...data }, ...extra });
const MOVIL = { dispositivo: 'movil', hijo: 'lua' };
const aparato = (id, hijo, bloqueo) => ({ id, version: 1, data: { nombre: id, hijo, bloqueo } });
const AHORA = Date.parse('2026-03-04T17:00:00Z');

test.describe(`${ID} modelo`, () => {
  test('the rule of a device wins over the rule of its child for the same app, limit and total, schedules add up and the other child never counts', () => {
    const reglas = [
      regla({ hijo: 'lua', tipo: 'app', paquete: 'a', acceso: 'permitida' }),
      regla({ dispositivo: 'movil', tipo: 'app', paquete: 'a', acceso: 'bloqueada' }),
      regla({ hijo: 'lua', tipo: 'limite', paquete: 'a', laborable: 60 }),
      regla({ hijo: 'lua', tipo: 'total', laborable: 120 }),
      regla({ dispositivo: 'movil', tipo: 'total', laborable: 30 }),
      regla({ hijo: 'lua', tipo: 'horario', clase: 'descanso', empieza: '21:00' }),
      regla({ dispositivo: 'movil', tipo: 'horario', clase: 'escuela', empieza: '09:00' }),
      regla({ hijo: 'brais', tipo: 'app', paquete: 'b', acceso: 'bloqueada' }),
      regla({ dispositivo: 'tableta', tipo: 'total', laborable: 5 }),
    ];
    const efectivas = modelo.reglasEfectivas(reglas, MOVIL);
    expect(efectivas.accesos.get('a').regla.data.acceso).toBe('bloqueada');
    expect(efectivas.accesos.get('a').heredada).toBe(false);
    expect(efectivas.limites.get('a').heredada).toBe(true);
    expect(efectivas.total.regla.data.laborable).toBe(30);
    expect(efectivas.horarios.map((item) => item.regla.data.clase)).toEqual(['escuela', 'descanso']);
    expect(efectivas.accesos.has('b')).toBe(false);
    expect(modelo.reglasEfectivas(reglas, { hijo: 'lua' }).total.regla.data.laborable).toBe(120);
  });

  test('a web rule, which the device does not apply, never counts as a pending change, while any other rule it lacks and any it has to drop do', () => {
    const web = regla({ hijo: 'lua', tipo: 'web', web: {} });
    const total = regla({ hijo: 'lua', tipo: 'total', laborable: 60 });
    const estado = (reglas) => ({ data: { aplicado: { reglas } } });
    expect(modelo.cambiosPendientes([web, total], aparato('movil', 'lua'), estado({ [total.id]: 1 }))).toBe(0);
    expect(modelo.cambiosPendientes([web, total], aparato('movil', 'lua'), estado({}))).toBe(1);
    expect(modelo.cambiosPendientes([web], aparato('movil', 'lua'), estado({ [total.id]: 1 }))).toBe(1);
    expect(modelo.cambiosPendientes([web], aparato('movil', 'lua'), null)).toBeNull();
  });

  test('an order goes from waiting to late, received and done, and one that runs out is only said not done when it surely never arrived', () => {
    const orden = (data) => ({ id: 'o', createdAt: AHORA, data: { tipo: 'sonar', estado: 'creada', pedidaEn: AHORA, vigencia: 600, ...data } });
    const fase = (data, tras = 0) => modelo.faseDeOrden(orden(data), AHORA + tras);
    expect(['', 31000, 601000].map((tras) => fase({}, Number(tras)))).toEqual(['pendiente', 'tarda', 'caducada']);
    expect([fase({ estado: 'enviada' }, 31000), fase({ estado: 'enviada' }, 601000)]).toEqual(['recibida', 'dudosa']);
    expect([fase({ estado: 'confirmada' }, 1e9), fase({ estado: 'fallida' }, 1e9), fase({ estado: 'caducada' })]).toEqual(['hecha', 'fallida', 'caducada']);
    expect([fase({ tipo: 'liberar', estado: 'caducada' }), fase({ tipo: 'liberar', vigencia: 86400 }, 86401000)]).toEqual(['dudosa', 'dudosa']);
  });

  test('lost mode is only on when the device repeats its id, also over a lock, and a device without the new fields has it off', () => {
    const pedido = { activo: true, id: 'p1', desde: AHORA };
    const lua = { ...aparato('movil', 'lua'), data: { nombre: 'movil', perdido: pedido } };
    const estado = (pantalla, extra = {}) => ({ updatedAt: AHORA, data: { pantalla, ...extra } });
    const aviso = (data) => ({ data: { dispositivo: 'movil', motivo: 'perdido', ocurridoEn: AHORA + 1, ...data } });
    const fase = (dispositivo, dice, avisos = []) => modelo.faseDePerdido(dispositivo, dice, avisos).fase;
    expect(fase(lua, estado({ modo: 'perdido', id: 'otro' }))).toBe('pendiente');
    expect(fase(lua, estado({ modo: 'perdido', id: 'p1' }))).toBe('aplicado');
    expect(fase(lua, null)).toBe('pendiente');
    expect(fase(lua, estado({ modo: 'libre' }), [aviso()])).toBe('abierto');
    expect(fase(lua, estado({ modo: 'libre' }), [aviso({ ocurridoEn: AHORA - 1 }), aviso({ dispositivo: 'otro' }), aviso({ motivo: 'orden' })])).toBe('pendiente');
    expect(fase({ data: { perdido: { ...pedido, activo: false } } }, estado({ modo: 'perdido', id: 'p1' }))).toBe('quitando');
    expect([fase(aparato('movil', 'lua'), estado({ modo: 'libre' })), modelo.faseDeSeguimiento(aparato('movil', 'lua'), estado({ modo: 'libre' }, { aplicado: { reglas: {} } }))]).toEqual(['apagado', 'apagado']);
    const bloqueado = { ...lua, data: { ...lua.data, bloqueo: { id: 'b', activo: true, pedidoEn: AHORA } } };
    expect(modelo.situacionDe(bloqueado, estado({ modo: 'perdido', id: 'p1' }, { bloqueo: { id: 'b', estado: 'aplicado', en: AHORA } }), null, AHORA).clave).toBe('perdido');
  });

  test('a device is released from the moment it answers the order, complete or not, until it reports again or is linked again', () => {
    const orden = (data) => ({ id: 'o', updatedAt: AHORA, data: { dispositivo: 'movil', tipo: 'liberar', estado: 'confirmada', ...data } });
    const estado = (updatedAt) => ({ updatedAt, data: { pantalla: { modo: 'perdido', id: 'p1' } } });
    const liberado = (data, visto = estado(AHORA - 1), enlace = null) => modelo.liberacionDe([orden(data)], visto, enlace, 'movil') !== null;
    expect([liberado({}), liberado({}, null), liberado({ estado: 'fallida', error: 'incompleta' })]).toEqual([true, true, true]);
    expect([liberado({ estado: 'fallida', error: 'apps_en_pausa' }), liberado({ estado: 'enviada' }), liberado({ tipo: 'sonar' }), liberado({ dispositivo: 'otro' })]).toEqual([false, false, false, false]);
    expect([liberado({}, estado(AHORA + 1)), liberado({}, null, { pairedAt: AHORA + 1 }), liberado({}, null, { pairedAt: AHORA - 1 })]).toEqual([false, false, true]);
    expect(modelo.situacionDe(aparato('movil', 'lua'), estado(AHORA - 1), null, AHORA, orden({})).clave).toBe('liberado');
  });

  test('tracking and lost mode are turned off together, keeping the rest of each, and nothing is written when both are off', () => {
    const con = (data) => ({ id: 'movil', version: 7, data });
    const [seguimiento, perdido] = [{ activo: true, id: 's', desde: 1 }, { activo: true, id: 'p', desde: 2, mensaje: 'Hola' }];
    expect(igual(modelo.pasosParaApagar(con({ seguimiento, perdido })))).toEqual([{ op: 'update', collection: 'dispositivos', id: 'movil', expectedVersion: 7, data: { seguimiento: { ...seguimiento, activo: false }, perdido: { ...perdido, activo: false } } }]);
    expect(igual(modelo.pasosParaApagar(con({ perdido })))[0].data).toEqual({ perdido: { ...perdido, activo: false } });
    expect(igual([con({}), con({ seguimiento: { ...seguimiento, activo: false } })].flatMap(modelo.pasosParaApagar))).toEqual([]);
  });

  test('in every language the history text also names located positions and a year, and deleting warns of the current hour and of 7 days', () => {
    const { i18n, locales } = loadApp(ID);
    const ano = { es: 'un año', gl: 'un ano', en: 'a year' };
    for (const locale of locales) {
      const { ui, description } = i18n[locale];
      for (const texto of [description, ui.recorridoGuarda]) for (const parte of [ui.orden_ubicar, ano[locale]]) expect(texto, locale).toContain(parte);
      for (const clave of ['borrarDiaPregunta', 'borrarTodoPregunta']) expect(ui[clave], `${locale} ${clave}`).toMatch(/hora en curso.*(localizas|gardando).* 7 d|current hour.*locate it.* 7 d/);
    }
  });

  test('tracking is only on when the device repeats its id, and turning it off waits for the device too', () => {
    const con = (seguimiento) => ({ id: 'movil', data: { seguimiento } });
    const dice = (seguimiento) => ({ data: { aplicado: { seguimiento } } });
    expect([con({ activo: true, id: 's' }), con({ activo: false, id: 's' })].flatMap((dispositivo) => [dice('s'), dice(null)].map((estado) => modelo.faseDeSeguimiento(dispositivo, estado)))).toEqual(['activo', 'pendiente', 'quitando', 'apagado']);
    expect(modelo.faseDeSeguimiento(con({ activo: true, id: 'nuevo' }), dice('s'))).toBe('pendiente');
  });

  test('the message and phone of lost mode pass only what the device accepts, and empty ones are left out', () => {
    const datos = (mensaje, telefono) => igual(modelo.datosDePerdido(mensaje, telefono));
    expect(datos('  Llámame  ', ' +34 (600) 000-000 ')).toEqual({ campos: { mensaje: 'Llámame', telefono: '+34 (600) 000-000' } });
    expect(datos('  ', '')).toEqual({ campos: {} });
    expect(datos('a'.repeat(200), '0'.repeat(20))).toEqual({ campos: { mensaje: 'a'.repeat(200), telefono: '0'.repeat(20) } });
    expect(datos('a'.repeat(201), '')).toEqual({ fallo: 'mensaje' });
    for (const telefono of ['0'.repeat(21), '+-() ', '600x', '600.000', '٦٠٠']) expect(datos('', telefono), telefono).toEqual({ fallo: 'telefono' });
  });

  test('the pieces of a day are joined in order without repeats or broken points, and the last position is the newest of the route and of what was located', () => {
    const punto = (en, lat = 42, lon = -8) => ({ en, lat, lon, precision: 10 });
    const registros = [{ data: { puntos: [punto(3), punto(4)] } }, { data: { puntos: [punto(1), punto(3), punto(2, 95), { en: 5 }] } }, { data: {} }];
    expect(igual(modelo.puntosDe(registros)).map(({ en }) => en)).toEqual([1, 3, 4]);
    const ubicar = (en, extra = {}) => ({ data: { dispositivo: 'movil', tipo: 'ubicar', estado: 'confirmada', resultado: punto(en), ...extra } });
    expect(modelo.ultimaPosicion([punto(4)], [ubicar(9), ubicar(20, { dispositivo: 'otro' }), ubicar(21, { estado: 'fallida' }), ubicar(22, { resultado: null })], 'movil').en).toBe(9);
    expect(modelo.ultimaPosicion([], [], 'movil')).toBeNull();
  });

  test('the drawing keeps distances, north up and everything inside, also with one point, across the date line and with gaps', () => {
    const punto = (minuto, lat, lon, precision = 10) => ({ en: minuto * 60000, lat, lon, precision });
    const plano = modelo.planoDe([punto(0, 42, -8), punto(5, 42.01, -8), punto(40, 42.01, -7.99)], 360, 240, 28);
    const [a, b, c] = plano.colocados;
    expect(b.y).toBeLessThan(a.y);
    expect(c.x).toBeGreaterThan(b.x);
    expect((a.y - b.y) * plano.metrosPorUnidad).toBeCloseTo(1113.2, 0);
    expect((c.x - b.x) * plano.metrosPorUnidad).toBeCloseTo(1113.2 * Math.cos((42 * Math.PI) / 180), 0);
    expect(plano.tramos.map(({ hueco }) => hueco)).toEqual([false, true]);
    for (const { x, y } of plano.colocados) expect(x >= 27.9 && x <= 332.1 && y >= 27.9 && y <= 212.1).toBe(true);
    const solo = modelo.planoDe([punto(0, 42, -8, 2000)], 360, 240, 28);
    expect([solo.colocados[0].x, solo.colocados[0].y]).toEqual([180, 120]);
    expect(2000 / solo.metrosPorUnidad).toBeLessThan(120);
    expect(modelo.planoDe([punto(0, 0, 179.999), punto(1, 0, -179.999)], 360, 240, 28).metrosPorUnidad).toBeLessThan(5);
  });

  test('of two active rules for the same thing the last one changed wins, and a rule that is off does not count', () => {
    const reglas = [regla({ hijo: 'lua', tipo: 'total', laborable: 10 }, { updatedAt: 9 }), regla({ hijo: 'lua', tipo: 'total', laborable: 20 }, { updatedAt: 8 }), regla({ hijo: 'lua', tipo: 'total', laborable: 30, activa: false }, { updatedAt: 99 })];
    expect(modelo.reglasEfectivas(reglas, { hijo: 'lua' }).total.regla.data.laborable).toBe(10);
  });

  test('a phone is locked only when it confirms the same lock, whatever the panel asked for', () => {
    const pedido = { id: 'b1', activo: true, pedidoEn: AHORA - 5000 };
    const dispositivo = aparato('movil', 'lua', pedido);
    const estado = (bloqueo, pantalla = { modo: 'libre' }) => ({ updatedAt: AHORA, data: { bloqueo, pantalla } });
    const fase = (respuesta) => modelo.situacionDe(dispositivo, estado(respuesta), null, AHORA);
    expect(modelo.situacionDe(dispositivo, null, null, AHORA)).toMatchObject({ clave: 'esperando', orden: { fase: 'pendiente' } });
    expect(fase(undefined)).toMatchObject({ clave: 'libre', orden: { fase: 'pendiente', tarda: false } });
    expect(fase({ id: 'viejo', estado: 'aplicado' })).toMatchObject({ clave: 'libre', orden: { fase: 'pendiente' } });
    expect(fase({ id: 'b1', estado: 'recibido' })).toMatchObject({ clave: 'libre', orden: { fase: 'enviado' } });
    expect(fase({ id: 'b1', estado: 'aplicado', en: AHORA })).toMatchObject({ clave: 'bloqueado', orden: { fase: 'bloqueado' } });
    expect(fase({ id: 'b1', estado: 'fallido', error: 'x' })).toMatchObject({ clave: 'libre', orden: { fase: 'fallido', error: 'x' } });
    expect(fase({ id: 'b1', estado: 'abierto_pin' })).toMatchObject({ clave: 'libre', orden: { fase: 'abierto_pin' } });
    expect(modelo.ordenDeBloqueo(dispositivo, null, AHORA + 40000)).toMatchObject({ fase: 'pendiente', tarda: true });
    const hasta = aparato('movil', 'lua', { ...pedido, hasta: AHORA - 1 });
    expect(modelo.ordenDeBloqueo(hasta, null, AHORA).fase).toBe('vencido');
    expect(modelo.ordenDeBloqueo(hasta, estado({ id: 'b1', estado: 'aplicado' }), AHORA).fase).toBe('terminado');
  });

  test('changes wait until the phone reports the version of each rule, and a deleted rule waits until the phone forgets it', () => {
    const reglas = [regla({ hijo: 'lua', tipo: 'total', laborable: 1 }, { id: 'a', version: 3 }), regla({ dispositivo: 'movil', tipo: 'nuevas', nuevas: 'permitir' }, { id: 'b', version: 1 }), regla({ hijo: 'brais', tipo: 'total' }, { id: 'c' })];
    const pendientes = (aplicadas) => modelo.cambiosPendientes(reglas, aparato('movil', 'lua'), { data: { aplicado: { reglas: aplicadas } } });
    expect(modelo.cambiosPendientes(reglas, aparato('movil', 'lua'), null)).toBe(null);
    expect([pendientes({}), pendientes({ a: 2, b: 1 }), pendientes({ a: 3, b: 1 }), pendientes({ a: 3, b: 1, borrada: 4 })]).toEqual([2, 1, 0, 1]);
  });

  test('time left counts the extra minutes and is only shown for the current day of the phone', () => {
    const estado = (tiempo) => ({ data: { zonaHoraria: 'Europe/Madrid', tiempo } });
    expect(modelo.tiempoDeHoy(estado({ dia: '2026-03-04', usado: 3600, limite: 3600, extra: 900 }), AHORA)).toMatchObject({ permitido: 4500, queda: 900 });
    expect(modelo.tiempoDeHoy(estado({ dia: '2026-03-04', usado: 60 }), AHORA)).toMatchObject({ permitido: null, queda: null });
    expect(modelo.tiempoDeHoy(estado({ dia: '2026-03-03', usado: 3600, limite: 3600 }), AHORA)).toBe(null);
    expect(modelo.diaDe(Date.parse('2026-03-04T23:30:00Z'), 'Europe/Madrid')).toBe('2026-03-05');
    expect([modelo.enMinutos(0), modelo.enMinutos(60), modelo.enMinutos(95)]).toEqual(['0 min', '1 h', '1 h 35 min']);
  });

  test('a night schedule ends the next day and overlaps are found across midnight', () => {
    const dormir = { nombre: 'Dormir', dias: [7], empieza: '21:30', termina: '07:30' };
    expect(modelo.acabaAlDiaSiguiente(dormir)).toBe(true);
    expect(igual(modelo.tramosDelDia(dormir, 7))).toEqual([[1290, 1440]]);
    expect(igual(modelo.tramosDelDia(dormir, 1))).toEqual([[0, 450]]);
    expect(igual(modelo.tramosDelDia(dormir, 2))).toEqual([]);
    expect(modelo.primerSolape({ dias: [1], empieza: '07:00', termina: '08:00' }, [dormir])).toMatchObject({ desde: '07:00', hasta: '07:30' });
    expect(modelo.primerSolape({ dias: [2], empieza: '07:00', termina: '08:00' }, [dormir])).toBe(null);
  });

  test('a new app waits for review unless new apps are allowed, and an essential app is never blocked', () => {
    const ver = (app, reglas) => modelo.accesoDe({ paquete: 'a', ...app }, modelo.reglasEfectivas(reglas, MOVIL));
    expect(ver({ pendiente: true }, [])).toBe('revisar');
    expect(ver({ pendiente: true }, [regla({ hijo: 'lua', tipo: 'nuevas', nuevas: 'permitir' })])).toBe('permitida');
    expect(ver({ esencial: true }, [regla({ hijo: 'lua', tipo: 'app', paquete: 'a', acceso: 'bloqueada' })])).toBe('esencial');
  });

  test('saving an app on one device leaves the rule of the child alone, and removing its limit there writes an empty limit instead of bringing back the inherited one', () => {
    const app = { paquete: 'a', nombre: 'A' };
    const reglas = [regla({ hijo: 'lua', tipo: 'app', paquete: 'a', acceso: 'permitida' }), regla({ hijo: 'lua', tipo: 'limite', paquete: 'a', laborable: 60, finde: 60 })];
    expect(igual(modelo.pasosDeApp(reglas, MOVIL, app, { acceso: 'permitida', laborable: 60, finde: 60 }))).toEqual([]);
    const pasos = igual(modelo.pasosDeApp(reglas, MOVIL, app, { acceso: 'permitida', laborable: null, finde: null }));
    expect(pasos).toEqual([{ op: 'create', collection: 'reglas', data: { dispositivo: 'movil', tipo: 'limite', paquete: 'a', nombre: 'A', activa: true, laborable: null, finde: null } }]);
    const guardadas = [...reglas, regla({ ...pasos[0].data })];
    expect(igual(modelo.pasosDeApp(guardadas, MOVIL, app, { acceso: 'permitida', laborable: null, finde: null }))).toEqual([]);
    expect(igual(modelo.pasosDeApp(guardadas, { hijo: 'lua' }, app, { acceso: 'permitida', laborable: null, finde: null })).map((paso) => paso.op)).toEqual(['delete']);
  });

  test('copying 40 rules is split in batches and repeating it after the second batch fails adds only what is missing', () => {
    const origen = Array.from({ length: 40 }, (_, i) => regla({ dispositivo: 'movil', tipo: 'app', paquete: `app${i}`, nombre: `App ${i}`, acceso: 'bloqueada' }));
    const sobra = regla({ dispositivo: 'brais', tipo: 'app', paquete: 'otra', acceso: 'siempre' });
    const cambia = regla({ dispositivo: 'brais', tipo: 'app', paquete: 'app3', acceso: 'siempre' });
    let reglas = [...origen, sobra, cambia];
    const destino = { dispositivo: 'brais', hijo: 'brais' };
    const lotesDe = (plan) => igual(modelo.enLotes([...plan.altas, ...plan.cambios, ...plan.borrados]));
    const primero = modelo.planDeCopia(reglas, MOVIL, destino);
    expect([primero.altas.length, primero.cambios.length, primero.borrados.length]).toEqual([39, 1, 1]);
    const [lote] = lotesDe(primero);
    expect(lote).toHaveLength(25);
    reglas = [...reglas, ...lote.map((paso) => regla(paso.data))];
    const segundo = modelo.planDeCopia(reglas, MOVIL, destino);
    expect([segundo.altas.length, segundo.cambios.length, segundo.borrados.length]).toEqual([14, 1, 1]);
    for (const paso of lotesDe(segundo).flat()) {
      if (paso.op === 'create') reglas.push(regla(paso.data));
      else if (paso.op === 'delete') reglas = reglas.filter((item) => item.id !== paso.id);
      else Object.assign(reglas.find((item) => item.id === paso.id).data, paso.data);
    }
    expect(new Set(modelo.reglasDe(reglas, 'dispositivo', 'brais').map((item) => item.data.paquete)).size).toBe(40);
    expect(modelo.reglasDe(reglas, 'dispositivo', 'brais')).toHaveLength(40);
    expect(igual(modelo.planDeCopia(reglas, MOVIL, destino))).toEqual({ altas: [], cambios: [], borrados: [] });
  });

  test('copying to another device of the same child does not repeat what that device already inherits', () => {
    const reglas = [regla({ hijo: 'lua', tipo: 'total', laborable: 60 }), regla({ dispositivo: 'movil', tipo: 'nuevas', nuevas: 'permitir' })];
    const plan = igual(modelo.planDeCopia(reglas, MOVIL, { dispositivo: 'tableta', hijo: 'lua' }));
    expect(plan.altas.map((paso) => paso.data)).toEqual([{ tipo: 'nuevas', nuevas: 'permitir', dispositivo: 'tableta', activa: true }]);
  });
});

test.describe(`${ID} tareas`, () => {
  const DIA = 86400000;
  const sembrar = (task, collection, data, createdAt = AHORA) => Object.assign(task.records.seed(collection, data), { createdAt, updatedAt: createdAt });

  test('the daily task deletes locations and messages after 30 days and the rest after 90, expires old orders and removes what a deleted device left', async () => {
    const task = fakeTask(ID, 'limpiar', { now: AHORA });
    const lua = sembrar(task, 'hijos', { nombre: 'Lúa' }, AHORA - 400 * DIA);
    const movil = sembrar(task, 'dispositivos', { nombre: 'Móvil', hijo: lua.id }, AHORA - 400 * DIA);
    const de = { dispositivo: movil.id };
    for (const dias of [29, 31]) {
      sembrar(task, 'ubicaciones', { ...de, dia: `u${dias}` }, AHORA - dias * DIA);
      sembrar(task, 'mensajes', { ...de, texto: `m${dias}` }, AHORA - dias * DIA);
    }
    for (const dias of [31, 89, 91]) {
      sembrar(task, 'uso', { ...de, dia: `d${dias}` }, AHORA - dias * DIA);
      sembrar(task, 'avisos', { ...de, tipo: 'pin_fallos', nombre: `a${dias}` }, AHORA - dias * DIA);
      sembrar(task, 'solicitudes', { ...de, minutos: dias }, AHORA - dias * DIA);
    }
    sembrar(task, 'estados', de, AHORA - 300 * DIA);
    sembrar(task, 'estados', { dispositivo: 'borrado' });
    sembrar(task, 'ordenes', { ...de, tipo: 'sonar', estado: 'creada', vigencia: 600 }, AHORA - 2 * DIA);
    sembrar(task, 'ordenes', { ...de, tipo: 'sonar', estado: 'creada', vigencia: 600 }, AHORA - DIA / 2);
    sembrar(task, 'ordenes', { ...de, tipo: 'ubicar', estado: 'confirmada', vigencia: 600, resultado: {} }, AHORA - 31 * DIA);
    sembrar(task, 'ordenes', { ...de, tipo: 'ubicar', estado: 'confirmada', vigencia: 600, resultado: {} }, AHORA - 29 * DIA);
    sembrar(task, 'reglas', { hijo: lua.id, tipo: 'total' }, AHORA - 300 * DIA);
    sembrar(task, 'reglas', { dispositivo: 'borrado', tipo: 'total' });
    expect(await task.run()).toEqual({ borrados: 8, caducadas: 1 });
    expect(task.records.data('ubicaciones').map((item) => item.dia)).toEqual(['u29']);
    expect(task.records.data('mensajes').map((item) => item.texto)).toEqual(['m29']);
    expect(task.records.data('uso').map((item) => item.dia)).toEqual(['d31', 'd89']);
    expect(task.records.data('avisos')).toHaveLength(2);
    expect(task.records.data('solicitudes')).toHaveLength(2);
    expect(task.records.data('estados')).toEqual([de]);
    expect(task.records.data('ordenes').map((item) => item.estado)).toEqual(['caducada', 'creada', 'confirmada']);
    expect(task.records.data('reglas')).toEqual([{ hijo: lua.id, tipo: 'total' }]);
  });

  test('the daily task keeps the doubt of an order the device did receive, and keeps the release of a device that never reports again', async () => {
    const task = fakeTask(ID, 'limpiar', { now: AHORA });
    const lua = sembrar(task, 'hijos', { nombre: 'Lúa' });
    const movil = sembrar(task, 'dispositivos', { nombre: 'Móvil', hijo: lua.id });
    const orden = (tipo, estado, dias) => sembrar(task, 'ordenes', { dispositivo: movil.id, tipo, estado, pedidaEn: AHORA - dias * DIA, vigencia: 600 }, AHORA - dias * DIA);
    const recibida = orden('sonar', 'enviada', 2);
    orden('sonar', 'confirmada', 91);
    orden('liberar', 'confirmada', 400);
    expect(await task.run()).toEqual({ borrados: 1, caducadas: 0 });
    expect(task.records.data('ordenes').map(({ tipo, estado }) => [tipo, estado])).toEqual([['sonar', 'enviada'], ['liberar', 'confirmada']]);
    expect(modelo.faseDeOrden(recibida, AHORA)).toBe('dudosa');
  });

  test('a released phone gives no offline alert, one whose release failed does, and so does one that reported after being released', async () => {
    const task = fakeTask(ID, 'vigilar', { now: AHORA });
    const HORA = 3600000;
    const callado = (nombre, data, contestada) => {
      const { id } = sembrar(task, 'dispositivos', { nombre });
      sembrar(task, 'estados', { dispositivo: id }, AHORA - 3 * HORA);
      sembrar(task, 'ordenes', { dispositivo: id, tipo: 'liberar', vigencia: 86400, ...data }, contestada);
    };
    callado('Liberado', { estado: 'confirmada' }, AHORA - 3 * HORA + 1000);
    callado('A medias', { estado: 'fallida', error: 'incompleta' }, AHORA - 3 * HORA + 1000);
    callado('En pausa', { estado: 'fallida', error: 'apps_en_pausa' }, AHORA - 3 * HORA + 1000);
    callado('De vuelta', { estado: 'confirmada' }, AHORA - 9 * HORA);
    expect(await task.run()).toEqual({ avisados: 2 });
    expect(task.records.data('avisos').map((aviso) => aviso.nombre)).toEqual(['En pausa', 'De vuelta']);
  });

  test('a phone silent for over two hours gives one alert per disconnection', async () => {
    const task = fakeTask(ID, 'vigilar', { now: AHORA });
    const movil = sembrar(task, 'dispositivos', { nombre: 'Móvil de Lúa' });
    const callado = sembrar(task, 'estados', { dispositivo: movil.id }, AHORA - 3 * 3600000);
    sembrar(task, 'estados', { dispositivo: sembrar(task, 'dispositivos', { nombre: 'Otro' }).id }, AHORA - 3600000);
    expect([await task.run(), await task.run()]).toEqual([{ avisados: 1 }, { avisados: 0 }]);
    expect(task.records.data('avisos')).toEqual([{ dispositivo: movil.id, tipo: 'sin_conexion', nombre: 'Móvil de Lúa', ocurridoEn: callado.updatedAt }]);
    callado.updatedAt += 1800000;
    callado.updatedAt = Math.min(callado.updatedAt, AHORA - 2 * 3600000);
    expect(await task.run()).toEqual({ avisados: 1 });
  });
});
