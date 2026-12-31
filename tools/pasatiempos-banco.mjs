import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { agregar, esquemasReales, listar, revisar } from './juegos-contrato.mjs';
import { loadApp, moduleSource } from './source.mjs';

const AQUI = join(dirname(fileURLToPath(import.meta.url)), 'pasatiempos-banco');
const APP = 'pasatiempos';
const GENTE = [['owner', 'Sabela Rey'], ['participant:ana', 'Ana Belén'], ['participant:iago', 'Iago Souto'], ['participant:lola', 'Lola Ferreiro'], ['participant:xurxo', 'Xurxo']];
const YO = GENTE[0][0];
const PREFS = { valor: 4096, total: 32 * 1024, claves: 50 };
const CONFLICTO = { intentos: 3, demora: 8 };
const DIA = 86400000;
const DE_PALABRAS = ['palabradia', 'sopa'];
const TIPOS = { string: 'string', enum: 'string', boolean: 'boolean', integer: 'number', datetime: 'number' };

const diaLocal = (ms) => new Date(ms - new Date(ms).getTimezoneOffset() * 60000).toISOString().slice(0, 10);

export function historial(juegos, ahora = Date.now(), idioma = 'es') {
  const filas = [];
  for (let atras = 0; atras < 16; atras += 1) {
    GENTE.forEach(([persona, nombre], j) => {
      juegos.forEach((juego, k) => {
        const suerte = (atras * 7 + j * 5 + k * 3) % 11;
        if (suerte > 7 - j || (atras === 0 && j === 0)) return;
        const fecha = ahora - atras * DIA - (j * 13 + k * 7) * 60000;
        const dia = diaLocal(ahora - atras * DIA);
        filas.push({ juego, nivel: 'normal', persona, nombre, fecha, dia, diario: true, ganada: suerte !== 4, tiempo: 95 + suerte * 41 + j * 23, puntos: 900 + suerte * 310, pistas: suerte % 3, clave: `reto|${dia}|${juego}|normal|${persona}`, ...(DE_PALABRAS.includes(juego) ? { idioma } : {}) });
      });
    });
  }
  return filas;
}

export class BancoDePasatiempos {
  constructor(opciones = {}) {
    this.opciones = { idioma: 'es', vacio: false, prueba: false, ...opciones };
    this.rechazos = [];
    this.cortes = new Set();
    this.reales = null;
    this.prefs = {};
    this.versionDePrefs = 0;
    this.conflictos = 0;
    this.entrada = loadApp(APP);
    this.vista = this.entrada.definition.views.find((vista) => vista.type === 'custom');
    this.campos = this.entrada.definition.collections.marcas.fields;
    this.marcas = this.opciones.vacio ? [] : historial(this.campos.juego.values, Date.now(), this.opciones.idioma);
  }

  codigo(idioma, prueba) {
    const modulos = new Map(this.entrada.definition.code.map((modulo) => [modulo.id, modulo]));
    const fuentes = this.vista.include.map((id) => moduleSource(this.entrada, modulos.get(id), idioma));
    if (prueba) fuentes.push(readFileSync(join(AQUI, 'prueba.js'), 'utf8'));
    return [...fuentes, moduleSource(this.entrada, modulos.get(this.vista.module), idioma)].join('\n;\n');
  }

  pagina(datos) {
    const idioma = datos.get('idioma') ?? this.opciones.idioma;
    const seguro = (valor) => JSON.stringify(valor).replaceAll('</', '<\\/');
    this.opciones.prueba ||= Boolean(datos.get('prueba'));
    const codigo = this.codigo(idioma, this.opciones.prueba).replaceAll('</script', '<\\/script');
    return `<!doctype html><html lang="${idioma}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Pasatiempos</title><script>window.BANCO=${seguro({ vista: this.vista.id, idioma, nombre: this.entrada.i18n[idioma].name, prefs: this.prefs })};</script></head><body><div id="app"></div><script>${readFileSync(join(AQUI, 'trebello.js'), 'utf8')}</script><script>(async () => {\n${codigo}\n})();</script></body></html>`;
  }

  rechazar(code, detail, status = 400) {
    this.rechazos.push(detail);
    throw Object.assign(new Error(detail), { code, detail, status });
  }

  crear(data, acceso) {
    if (acceso !== 'jugador') this.rechazar('forbidden', `un acceso de tipo ${acceso} no puede guardar marcas`, 403);
    for (const [campo, valor] of Object.entries(data)) {
      const regla = this.campos[campo];
      if (!regla) this.rechazar('invalid_record', `no existe el campo ${campo}`);
      if (typeof valor !== TIPOS[regla.type] || (regla.type === 'integer' && !Number.isInteger(valor)) || (regla.values && !regla.values.includes(valor) && !this.opciones.prueba)) this.rechazar('invalid_record', `${campo} no admite ${JSON.stringify(valor)}`);
    }
    for (const [campo, regla] of Object.entries(this.campos)) if (regla.required && data[campo] === undefined) this.rechazar('invalid_record', `falta ${campo}`);
    if (data.persona !== YO || !data.clave.includes(YO)) this.rechazar('forbidden', 'cada persona solo guarda sus marcas', 403);
    if (this.marcas.some(({ clave }) => clave === data.clave)) throw Object.assign(new Error('storage_unavailable'), { code: 'storage_unavailable', status: 502 });
    this.marcas.push(data);
    return { id: `m${this.marcas.length}`, version: 1, data };
  }

  async ponerPrefSinPisar(clave, valor) {
    for (let intento = 1; intento <= CONFLICTO.intentos; intento += 1) {
      const leida = this.versionDePrefs;
      await new Promise((listo) => setTimeout(listo, CONFLICTO.demora));
      if (leida !== this.versionDePrefs) continue;
      this.versionDePrefs += 1;
      return this.ponerPref(clave, valor);
    }
    this.conflictos += 1;
    throw Object.assign(new Error('conflict'), { code: 'conflict', status: 409 });
  }

  ponerPref(clave, valor) {
    if (!/^[A-Za-z][A-Za-z0-9_.-]{0,63}$/.test(clave)) this.rechazar('invalid_message', `la clave ${clave} no vale`);
    if (JSON.stringify(valor).length > PREFS.valor) this.rechazar('too_large', `la preferencia ${clave} ocupa demasiado`);
    const nuevas = { ...this.prefs, [clave]: valor };
    if (valor === null) delete nuevas[clave];
    if (Object.keys(nuevas).length > PREFS.claves || JSON.stringify(nuevas).length > PREFS.total) this.rechazar('too_large', 'las preferencias ocupan demasiado');
    this.prefs = nuevas;
    return nuevas;
  }

  llamar(op, args, acceso) {
    if (this.cortes.has(op)) throw Object.assign(new Error('network_error'), { code: 'network_error', status: 503 });
    const motivo = revisar(op, args, { reales: this.reales, colecciones: this.entrada.definition.collections });
    if (motivo) this.rechazar(motivo.code, motivo.detail);
    const ops = {
      'records.list': () => ({ items: listar(this.marcas, args.consulta).map((data, i) => ({ id: `m${i}`, version: 1, createdBy: data.persona, data })), cursor: null }),
      'records.aggregate': () => agregar(this.marcas, args.consulta),
      'records.create': () => this.crear(args.data, acceso),
      'people.list': () => (acceso === 'enlace' ? this.rechazar('not_found', 'un enlace no ve personas', 404) : GENTE.map(([id, name]) => ({ id, name, initials: name.slice(0, 2), me: id === YO }))),
      'prefs.set': () => this.ponerPrefSinPisar(args.clave, args.valor),
    };
    if (!ops[op]) this.rechazar('invalid_message', `no existe ${op}`);
    return ops[op]();
  }

  atender(peticion, respuesta) {
    const url = new URL(peticion.url, 'http://banco.local');
    const enviar = (cuerpo, tipo = 'application/json', estado = 200) => {
      respuesta.writeHead(estado, { 'Content-Type': `${tipo}; charset=utf-8`, 'Cache-Control': 'no-store' });
      respuesta.end(typeof cuerpo === 'string' ? cuerpo : JSON.stringify(cuerpo));
    };
    if (url.pathname === '/') return enviar(this.pagina(url.searchParams), 'text/html');
    if (url.pathname !== '/api') return enviar({ code: 'not_found' }, 'application/json', url.pathname === '/favicon.ico' ? 204 : 404);
    let cuerpo = '';
    peticion.on('data', (trozo) => (cuerpo += trozo));
    peticion.on('end', async () => {
      try {
        const { op, args, acceso } = JSON.parse(cuerpo);
        enviar({ valor: await this.llamar(op, args, acceso) });
      } catch (fallo) {
        if (!fallo.code) console.error(fallo);
        enviar({ code: fallo.code ?? 'internal', detail: fallo.detail }, 'application/json', fallo.status ?? 500);
      }
    });
    return undefined;
  }

  async escuchar(puerto = 0) {
    this.reales = await esquemasReales();
    this.servidor = createServer((peticion, respuesta) => this.atender(peticion, respuesta));
    return new Promise((listo) => this.servidor.listen(puerto, '127.0.0.1', () => listo(this.servidor.address().port)));
  }

  async cerrar() {
    this.servidor?.closeAllConnections();
    await new Promise((listo) => this.servidor.close(listo));
    if (this.rechazos.length) throw new Error(`Trebello no admite estas llamadas:\n${this.rechazos.join('\n')}`);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const puerto = args.includes('--puerto') ? Number(args[args.indexOf('--puerto') + 1]) : 4180;
  const abierto = await new BancoDePasatiempos({ vacio: args.includes('--vacio') }).escuchar(puerto);
  console.log(`Banco de pasatiempos en http://localhost:${abierto}/?idioma=es&tema=claro&acceso=jugador&prueba=1`);
}
