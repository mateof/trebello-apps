const Guardado = (() => {
  const ESPERA = 900;
  const BYTES_PARTIDA = 1400;
  const BYTES_VALOR = 4000;
  const REINTENTOS = 8;
  const PAUSA_POR_PRISA = 300;
  const valores = new Map();
  const porEscribir = new Map();
  let turno = null;
  let ultima = -Infinity;
  let disponible = true;
  let alFallar = () => {};

  async function pedir(clave) {
    for (let intento = 1; ; intento += 1) {
      try {
        return (await trebello.prefs.get(clave)) ?? null;
      } catch (error) {
        if (error?.code !== 'rate_limited' || intento === REINTENTOS) throw error;
        await new Promise((listo) => setTimeout(listo, PAUSA_POR_PRISA));
      }
    }
  }

  async function leer(clave) {
    if (valores.has(clave)) return valores.get(clave);
    let valor = null;
    try {
      valor = await pedir(clave);
    } catch {
      disponible = false;
    }
    if (!valores.has(clave)) valores.set(clave, valor);
    return valores.get(clave);
  }

  function fallo(error) {
    const primera = disponible;
    disponible = false;
    if (primera) alFallar(error);
  }

  function escribirYa() {
    clearTimeout(turno);
    turno = null;
    if (!porEscribir.size) return Promise.resolve();
    ultima = performance.now();
    const lote = [...porEscribir];
    porEscribir.clear();
    return Promise.all(
      lote.map(([clave, valor]) =>
        Promise.resolve(trebello.prefs.set(clave, valor)).then(
          () => (disponible = true),
          (error) => fallo(error),
        ),
      ),
    );
  }

  function poner(clave, valor) {
    valores.set(clave, valor);
    porEscribir.set(clave, valor);
    if (turno) return;
    const falta = ultima + ESPERA - performance.now();
    if (falta <= 0) void escribirYa();
    else turno = setTimeout(escribirYa, falta);
  }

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

  function ponerPartida(partida) {
    const cabe = encoger(partida);
    if (cabe) poner(claveDe(partida.juego, partida.diario), cabe);
    return Boolean(cabe);
  }

  const quitarPartida = (juego, diario) => poner(claveDe(juego, diario), null);

  async function partidas(juegos, hoy) {
    const todas = [];
    for (const juego of juegos) todas.push(await leer(claveDe(juego, false)), await leer(claveDe(juego, true)));
    const vivas = [];
    for (const partida of todas) {
      if (!partida || typeof partida !== 'object') continue;
      if (partida.diario && partida.dia !== hoy) quitarPartida(partida.juego, true);
      else vivas.push(partida);
    }
    return vivas.sort((a, b) => (b.fecha ?? 0) - (a.fecha ?? 0));
  }

  const partida = (juego, diario) => leer(claveDe(juego, diario));

  function vigilar(avisar) {
    alFallar = avisar;
    document.addEventListener('visibilitychange', () => document.hidden && void escribirYa());
    window.addEventListener('pagehide', () => void escribirYa());
  }

  return { leer, poner, escribirYa, ponerPartida, quitarPartida, partidas, partida, encoger, vigilar, disponible: () => disponible, BYTES_PARTIDA };
})();
