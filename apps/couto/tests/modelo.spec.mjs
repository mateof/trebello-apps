import { expect, test } from '../../../tests/harness/fixtures.mjs';
import { loadModules } from '../../../tests/harness/modules.mjs';
import { fakeTask } from '../../../tests/harness/task-runtime.mjs';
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
    sembrar(task, 'reglas', { hijo: lua.id, tipo: 'total' }, AHORA - 300 * DIA);
    sembrar(task, 'reglas', { dispositivo: 'borrado', tipo: 'total' });
    expect(await task.run()).toEqual({ borrados: 7, caducadas: 1 });
    expect(task.records.data('ubicaciones').map((item) => item.dia)).toEqual(['u29']);
    expect(task.records.data('mensajes').map((item) => item.texto)).toEqual(['m29']);
    expect(task.records.data('uso').map((item) => item.dia)).toEqual(['d31', 'd89']);
    expect(task.records.data('avisos')).toHaveLength(2);
    expect(task.records.data('solicitudes')).toHaveLength(2);
    expect(task.records.data('estados')).toEqual([de]);
    expect(task.records.data('ordenes').map((item) => item.estado)).toEqual(['caducada', 'creada']);
    expect(task.records.data('reglas')).toEqual([{ hijo: lua.id, tipo: 'total' }]);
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
