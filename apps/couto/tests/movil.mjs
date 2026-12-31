import { randomUUID } from 'node:crypto';
import { request as playwrightRequest } from '@playwright/test';
import { caller, expect, test } from '../../../tests/harness/fixtures.mjs';

export const ID = 'couto';
export const ZONA = 'Europe/Madrid';
export const YOUTUBE = 'com.google.android.youtube';
export const JUEGO = 'com.example.bloques';
export const CLAVE = '000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f';
export const hoyEnMadrid = () => new Intl.DateTimeFormat('en-CA', { timeZone: ZONA, year: 'numeric', month: '2-digit', day: '2-digit' }).format(Date.now());

export class Movil {
  constructor(base, record) {
    this.base = base;
    this.record = record;
  }

  async esperar(segundos) {
    test.info().setTimeout(test.info().timeout + segundos * 1000);
    await new Promise((seguir) => setTimeout(seguir, segundos * 1000));
  }

  async pedir(method, path, { data, headers = {} } = {}) {
    const response = await fetch(`${this.base}/api/devices/v1/${path}`, {
      method,
      headers: { ...(this.token ? { Authorization: `Bearer ${this.token}` } : {}), ...(data ? { 'Content-Type': 'application/json' } : {}), ...headers },
      ...(data ? { body: JSON.stringify(data) } : {}),
    });
    const text = await response.text();
    if (response.status === 429) {
      await this.esperar(JSON.parse(text).details.retryAfterSeconds);
      return this.pedir(method, path, { data, headers });
    }
    return { status: response.status, etag: response.headers.get('etag'), body: text ? JSON.parse(text) : null };
  }

  async vincular(owner, slug) {
    await owner.fresh();
    let code;
    try {
      ({ code } = await owner.call('POST', `/api/a/${slug}/devices/${this.record}/code`, {}));
    } catch (error) {
      if (error.status !== 429) throw error;
      await this.esperar(error.body.details.retryAfterSeconds);
      return this.vincular(owner, slug);
    }
    const { status, body } = await this.pedir('POST', 'pair', { data: { code, name: 'Móvil simulado', model: 'Modelo de prueba', platform: 'android', appVersion: '1.0.0' } });
    expect(status, JSON.stringify(body)).toBe(201);
    this.token = body.token;
    return this;
  }

  async leer(headers) {
    return this.pedir('GET', 'state', { headers });
  }

  async escribir(ops) {
    const { status, body } = await this.pedir('POST', 'batch', { data: { ops } });
    expect(status, JSON.stringify(body)).toBe(200);
    const frenada = body.results.find((result) => result.error === 'rate_limited');
    if (frenada && ops.length === 1) {
      await this.esperar(frenada.details.retryAfterSeconds);
      return this.escribir(ops);
    }
    return body.results;
  }

  async guardar(collection, key, data) {
    const [result] = await this.escribir([{ op: 'put', collection, key, data }]);
    expect(result, `${collection}/${key}`).toEqual(expect.objectContaining({ ok: true }));
    return result;
  }

  async informar(extra = {}) {
    return this.guardar('estados', 'actual', {
      vistoEn: Date.now(),
      versionApp: '1.0.0',
      android: '15',
      modelo: 'Modelo de prueba',
      zonaHoraria: ZONA,
      bateria: 78,
      cargando: false,
      red: 'wifi',
      permisos: { propietario: 'ok', uso: 'ok', notificaciones: 'ok', bateria: 'ok', ubicacion: 'no_disponible' },
      pantalla: { modo: 'libre' },
      tiempo: { dia: hoyEnMadrid(), usado: 4800, limite: 7200, extra: 0 },
      aplicado: { reglas: {}, solicitudes: [] },
      errores: [],
      ...extra,
    });
  }

  async sincronizar(extra = {}) {
    const { body } = await this.leer();
    const { reglas, solicitudes } = body.collections;
    await this.informar({ aplicado: { reglas: Object.fromEntries(reglas.map((regla) => [regla.id, regla.version])), solicitudes: solicitudes.filter((item) => item.data.estado === 'aprobada').map((item) => item.id) }, ...extra });
    return body.collections;
  }

  async contestarBloqueo(estado, extra = {}) {
    const { body } = await this.leer();
    const { bloqueo } = body.collections.dispositivos[0].data;
    const bloqueado = estado === 'aplicado' && bloqueo.activo;
    await this.informar({ bloqueo: { id: bloqueo.id, estado, en: Date.now(), ...extra }, pantalla: { modo: bloqueado ? 'orden' : 'libre' } });
    return bloqueo;
  }

  async contestarOrden(tipo, data) {
    const { body } = await this.leer();
    const orden = body.collections.ordenes.find((item) => item.data.tipo === tipo);
    expect(orden, tipo).toBeTruthy();
    const [result] = await this.escribir([{ op: 'patch', collection: 'ordenes', id: orden.id, data: { ...(data.estado === 'enviada' ? {} : { hechaEn: Date.now() }), ...data } }]);
    expect(result, tipo).toEqual(expect.objectContaining({ ok: true }));
    return orden;
  }

  async situar(dia, tramo, puntos) {
    return this.guardar('ubicaciones', `${dia}T${tramo}`, { dia, puntos });
  }
}

export const enTexto = (texto) => new RegExp(texto.split(/\{\w+\}/).map((parte) => parte.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('.*'));

export async function familia(trebello, owner, { vincular = true } = {}) {
  const slug = await trebello.install(ID);
  const lua = await trebello.create(slug, 'hijos', { nombre: 'Lúa', notas: 'Nota solo para la familia' });
  const brais = await trebello.create(slug, 'hijos', { nombre: 'Brais' });
  const crear = (nombre, hijo, tipo) => trebello.create(slug, 'dispositivos', { nombre, hijo: hijo.id, tipo });
  const registros = { movil: await crear('Móvil de Lúa', lua, 'movil'), tableta: await crear('Tableta de Lúa', lua, 'tableta'), brais: await crear('Móvil de Brais', brais, 'movil') };
  const moviles = {};
  for (const [clave, registro] of Object.entries(registros)) {
    moviles[clave] = new Movil(trebello.base, registro.id);
    if (vincular === true || vincular === clave) await moviles[clave].vincular(owner, slug);
  }
  return { slug, lua, brais, registros, moviles };
}

export async function invitado(owner, slug, role) {
  await owner.fresh();
  const { invite } = await owner.call('POST', `/api/a/${slug}/share/participants`, { name: `Persona ${randomUUID().slice(0, 4)}`, role });
  const context = await playwrightRequest.newContext();
  const enlace = new URL(invite.url);
  const call = caller(context, enlace.origin);
  await call('POST', `/api/s/${slug}/invite/accept`, { token: enlace.hash.slice(1), pin: '482913' });
  return { call, context, origen: enlace.origin };
}

export async function estadoHttp(promesa) {
  return promesa.then(() => 200, (error) => error.status);
}
