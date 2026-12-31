const Guardado = (() => {
  const ESPERA = 900;
  const ESPERAS_TRAS_FALLO = [1000, 3000, 10000, 30000];
  const ESPERA_AL_VOLVER_LA_RED = 1500;
  const FRESCO = 10000;
  const ASIENTO = 40;
  const TOPE_AL_RELEER = 1500;
  const BYTES_PARTIDA = 1400;
  const BYTES_VALOR = 4000;
  const REINTENTOS = 8;
  const PAUSA_POR_PRISA = 300;
  const DIAS_DE_UN_RETO = 1;
  let valores = new Map();
  const cambios = new Map();
  const enVuelo = new Set();
  const atascadas = new Set();
  const conocidas = new Map();
  let cargado = null;
  let consulta = null;
  let contacto = -Infinity;
  let turno = null;
  let ultima = -Infinity;
  let fallos = 0;
  let disponible = true;
  let conPrisa = false;
  let fila = Promise.resolve();
  let cerrandose = false;
  let avisos = { alFallar() {}, alRecuperar() {}, alAdelantarse() {} };

  const pausa = (ms) => new Promise((listo) => setTimeout(listo, ms));
  const sinRed = () => globalThis.navigator?.onLine === false;
  const iguales = (uno, otro) => JSON.stringify(uno ?? null) === JSON.stringify(otro ?? null);
  const aplicar = (lote, valor) => lote.reduce((previo, { hacer }) => hacer(previo), valor ?? null);

  async function pedir(clave) {
    for (let intento = 1; ; intento += 1) {
      try {
        return (await trebello.prefs.get(clave)) ?? null;
      } catch (error) {
        if (error?.code !== 'rate_limited' || intento === REINTENTOS) throw error;
        await pausa(PAUSA_POR_PRISA);
      }
    }
  }

  async function traer() {
    const todo = (await pedir()) ?? {};
    const nuevos = new Map(Object.entries(todo));
    for (const [clave, lote] of cambios) nuevos.set(clave, aplicar(lote, todo[clave]));
    const distinto = [...new Set([...valores.keys(), ...nuevos.keys()])].some((clave) => !iguales(valores.get(clave), nuevos.get(clave)));
    valores = nuevos;
    return distinto;
  }

  async function leer(clave) {
    cargado ??= traer().catch(fallo);
    await cargado;
    return valores.get(clave) ?? null;
  }

  function enFila(tarea) {
    if (cerrandose) return tarea();
    const hecha = fila.then(tarea);
    fila = hecha.catch(() => {});
    return hecha;
  }

  function recuperarse() {
    const vuelve = !disponible;
    disponible = true;
    fallos = 0;
    if (vuelve) avisos.alRecuperar();
  }

  function exito() {
    contacto = performance.now();
    if (!cambios.size) recuperarse();
  }

  function fallo(error) {
    const primera = disponible;
    disponible = false;
    if (primera) avisos.alFallar(error);
    return false;
  }

  async function preguntarAlServidor() {
    if (sinRed()) return;
    await enFila(() => trebello.prefs.set('repaso', null));
    exito();
    await pausa(ASIENTO);
  }

  async function repasar({ aFondo = false } = {}) {
    if (aFondo || performance.now() - contacto > FRESCO) {
      consulta ??= preguntarAlServidor().finally(() => (consulta = null));
      await consulta;
    }
    return traer();
  }

  function releer({ tope = TOPE_AL_RELEER, aFondo = false } = {}) {
    const leido = repasar({ aFondo }).catch(fallo);
    return tope === null ? leido : Promise.race([leido, pausa(tope).then(() => false)]);
  }

  const sinRemedio = ({ code, status } = {}) => code === 'too_large' || (status >= 400 && status < 500 && ![401, 408, 409, 429].includes(status));

  function descontar(clave, lote) {
    const quedan = (cambios.get(clave) ?? []).filter((cambio) => !lote.includes(cambio));
    if (quedan.length) cambios.set(clave, quedan);
    else cambios.delete(clave);
    return quedan;
  }

  async function mandar(clave, lote) {
    const guardado = await pedir(clave);
    const valor = aplicar(lote, guardado);
    if (!iguales(valor, guardado)) {
      await trebello.prefs.set(clave, valor);
      exito();
      await pausa(ASIENTO);
    }
    return valor;
  }

  async function escribir(clave) {
    const lote = cambios.get(clave);
    enVuelo.add(clave);
    try {
      const aFondo = lote.some((cambio) => !cambio.partida);
      const decidida = lote.some(({ partida }) => partida?.decidida);
      if (!decidida && (aFondo || performance.now() - contacto > FRESCO)) await repasar({ aFondo });
      const valor = await enFila(() => mandar(clave, lote));
      atascadas.delete(clave);
      const jugada = lote.find(({ partida }) => partida)?.partida;
      const quitada = lote.some(({ quita }) => quita);
      if (jugada && (valor ? valor.fecha !== jugada.fecha : !quitada)) {
        cambios.delete(clave);
        valores.set(clave, valor);
        avisos.alAdelantarse(jugada, valor);
        return true;
      }
      if (jugada && !quitada) conocidas.set(clave, jugada);
      valores.set(clave, aplicar(descontar(clave, lote), valor));
      return true;
    } catch (error) {
      const sinArreglo = sinRemedio(error);
      if (sinArreglo) {
        descontar(clave, lote);
        atascadas.delete(clave);
      } else atascadas.add(clave);
      fallo(error);
      return sinArreglo;
    } finally {
      enVuelo.delete(clave);
    }
  }

  const marcasPrimero = (una, otra) => Number(otra === 'pendientes') - Number(una === 'pendientes');

  async function escribirYa() {
    clearTimeout(turno);
    turno = null;
    const claves = [...cambios.keys()].filter((clave) => !enVuelo.has(clave)).sort(marcasPrimero);
    conPrisa ||= claves.length < cambios.size;
    if (!claves.length) return;
    if (sinRed()) {
      fallo();
      return;
    }
    const inicio = performance.now();
    ultima = inicio;
    const resueltas = await Promise.all(claves.map(escribir));
    if (resueltas.includes(false)) fallos += 1;
    else if (!atascadas.size && contacto >= inicio) recuperarse();
    programar();
  }

  function programar() {
    if (turno || !cambios.size) return;
    if (conPrisa && !fallos) {
      if (enVuelo.size) return;
      conPrisa = false;
      void escribirYa();
      return;
    }
    const falta = fallos ? ESPERAS_TRAS_FALLO[Math.min(fallos, ESPERAS_TRAS_FALLO.length) - 1] : ultima + ESPERA - performance.now();
    if (falta <= 0) void escribirYa();
    else turno = setTimeout(escribirYa, falta);
  }

  function anotar(clave, lote) {
    const nuevo = lote.at(-1);
    valores.set(clave, nuevo.hacer(valores.get(clave) ?? null));
    cambios.set(clave, lote);
    programar();
  }

  const cambiar = (clave, hacer) => anotar(clave, [...(cambios.get(clave) ?? []), { hacer }]);

  function encoger(partida) {
    const pesa = (valor) => JSON.stringify(valor).length;
    let base = { ...partida, antes: [] };
    if (pesa(base) > BYTES_VALOR) return null;
    for (const previo of [...(partida.antes ?? [])].reverse()) {
      const probada = { ...base, antes: [previo, ...base.antes] };
      if (pesa(probada) > BYTES_PARTIDA) break;
      base = probada;
    }
    return base;
  }

  const claveDe = (juego, diario) => `${diario ? 'reto' : 'libre'}.${juego}`;
  const mismaPartida = (una, otra) => una.semilla === otra.semilla && una.dia === otra.dia;
  const acabadaFuera = (guardada, conocida, mia) => !guardada && Boolean(conocida) && mismaPartida(conocida, mia);

  function mandaLaGuardada(guardada, { conocida, primera, fecha }) {
    if (!guardada || !(guardada.fecha > conocida)) return false;
    return guardada.fecha < primera || guardada.fecha > fecha;
  }

  function ponerPartida(partida) {
    const mia = encoger(partida);
    if (!mia) return false;
    const clave = claveDe(mia.juego, mia.diario);
    const primera = cambios.get(clave)?.find((cambio) => cambio.partida)?.primera ?? mia.fecha;
    const hacer = (guardada) => {
      const conocida = conocidas.get(clave);
      const manda = acabadaFuera(guardada, conocida, mia) || mandaLaGuardada(guardada, { conocida: conocida?.fecha ?? 0, primera, fecha: mia.fecha });
      return manda && !mia.decidida ? guardada : mia;
    };
    valores.set(clave, mia);
    cambios.set(clave, [{ hacer, partida: mia, primera }]);
    programar();
    return true;
  }

  function ponerReloj({ juego, diario, fecha, semilla, dia, ms }) {
    const clave = claveDe(juego, diario);
    const hacer = (guardada) => (guardada?.fecha === fecha && mismaPartida(guardada, { semilla, dia }) && (guardada.ms ?? 0) < ms ? { ...guardada, ms } : guardada);
    if (iguales(hacer(valores.get(clave) ?? null), valores.get(clave))) return;
    anotar(clave, [...(cambios.get(clave) ?? []).filter(({ reloj }) => !reloj), { hacer, reloj: true }]);
  }

  function unirAjuste(id, guardado, valor) {
    if (guardado === undefined || guardado === null) return valor;
    if (id === 'vistos') return [...new Set(`${guardado} ${valor}`.split(' ').filter(Boolean))].join(' ');
    return id.startsWith('mejor') ? Math.max(guardado, valor) : valor;
  }

  const ponerAjuste = (juego, id, valor) => cambiar('ajustes', (guardados) => ({ ...guardados, [juego]: { ...guardados?.[juego], [id]: unirAjuste(id, guardados?.[juego]?.[id], valor) } }));

  function quitarPartida(partida) {
    const clave = claveDe(partida.juego, partida.diario);
    conocidas.set(clave, { fecha: partida.fecha });
    anotar(clave, [...(cambios.get(clave) ?? []), { hacer: (guardada) => (guardada && !mismaPartida(guardada, partida) ? guardada : null), quita: true }]);
  }

  const anotarApunte = (partida, { estado, marca }) =>
    cambiar(claveDe(partida.juego, partida.diario), (guardada) => (guardada?.decidida && mismaPartida(guardada, partida) ? { ...guardada, decidida: { ...guardada.decidida, estado, marca } } : guardada));

  async function partidas(juegos, hoy) {
    const vivas = [];
    for (const juego of juegos) {
      const [libre, reto] = [await leer(claveDe(juego, false)), await leer(claveDe(juego, true))];
      if (libre?.juego === juego) vivas.push(libre);
      if (reto?.juego !== juego) continue;
      if (reto.dia === hoy) vivas.push(reto);
      else if (!reto.decidida && reto.dia < Azar.sumarDias(hoy, -DIAS_DE_UN_RETO)) quitarPartida(reto);
    }
    return vivas.sort((a, b) => (b.fecha ?? 0) - (a.fecha ?? 0));
  }

  const partida = (juego, diario) => leer(claveDe(juego, diario));

  async function decididas(juegos) {
    const lista = [];
    for (const juego of juegos) for (const diario of [false, true]) lista.push(await partida(juego, diario));
    return lista.filter((una) => una?.decidida);
  }

  async function abrirPartida(juego, diario) {
    const guardada = await partida(juego, diario);
    const clave = claveDe(juego, diario);
    if (!cambios.has(clave)) conocidas.set(clave, guardada);
    return guardada;
  }

  async function acabadaEnOtroSitio(mia) {
    const clave = claveDe(mia.juego, mia.diario);
    return acabadaFuera(await leer(clave), conocidas.get(clave), mia);
  }

  function vigilar(quien) {
    avisos = { ...avisos, ...quien };
    document.addEventListener('visibilitychange', () => document.hidden && void escribirYa());
    window.addEventListener('pagehide', () => {
      cerrandose = true;
      void escribirYa();
    });
    window.addEventListener('pageshow', () => (cerrandose = false));
    window.addEventListener('online', () => {
      clearTimeout(turno);
      fallos = 0;
      turno = setTimeout(() => {
        if (cambios.size) void escribirYa();
        else void preguntarAlServidor().catch(fallo);
      }, ESPERA_AL_VOLVER_LA_RED);
    });
  }

  return { leer, releer, cambiar, ponerAjuste, escribirYa, ponerPartida, ponerReloj, quitarPartida, anotarApunte, unirAjuste, partidas, decididas, partida, abrirPartida, acabadaEnOtroSitio, encoger, vigilar, sinRed, disponible: () => disponible, BYTES_PARTIDA };
})();
