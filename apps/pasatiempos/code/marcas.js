const Marcas = (() => {
  const COLECCION = 'marcas';
  const PENDIENTES = 12;
  const MAX_GRUPOS = 200;
  const ENTRE_INTENTOS = 60000;
  const REPETIDA = /exist|unique|constraint|conflict|duplicate/;
  const SIN_CONEXION = /network|timeout|offline|unavailable|rate|busy|internal/;
  let yo = null;
  let permiso = { leer: false, guardar: false };
  const enviando = new Set();
  let cajon = null;
  let reintento = null;
  let proximo = null;
  let alRecuperar = () => {};

  async function iniciar(suCajon, { alRecuperar: avisar = alRecuperar } = {}) {
    cajon = suCajon;
    alRecuperar = avisar;
    const { viewer, collections } = trebello.context;
    const puede = collections?.[COLECCION]?.can ?? {};
    const conNombre = viewer?.kind !== 'link';
    try {
      yo = conNombre ? await trebello.people.me() : null;
    } catch {
      yo = null;
    }
    permiso = { leer: Boolean(puede.read), guardar: Boolean(puede.create && yo) };
  }

  const enEspera = () => cajon.leer('pendientes').then((lista) => (Array.isArray(lista) ? lista : []));

  function cambiarEspera(hacer) {
    cajon.cambiar('pendientes', (lista) => {
      const quedan = hacer(Array.isArray(lista) ? lista : []);
      return quedan.length ? quedan : null;
    });
  }

  const sinLa = (lista, clave) => lista.filter((marca) => marca.clave !== clave);
  const encolar = (marca) => cambiarEspera((lista) => [...sinLa(lista, marca.clave), marca].slice(-PENDIENTES));
  const desencolar = ({ clave }) => cambiarEspera((lista) => sinLa(lista, clave));

  const claveDe = (marca) => (marca.diario ? `reto|${marca.dia}|${marca.juego}|${marca.nivel}|${yo.id}` : `libre|${marca.fecha.toString(36)}|${Math.floor(Math.random() * 1e9).toString(36)}|${yo.id}`);

  async function crear(marca) {
    if (cajon.sinRed()) return { estado: 'pendiente', marca };
    try {
      await trebello.records.create(COLECCION, marca);
      return { estado: 'guardada', marca };
    } catch (error) {
      const codigo = String(error?.code ?? error?.message ?? '');
      const esRepetida = REPETIDA.test(codigo);
      if (!esRepetida && error?.status >= 400 && error.status < 500 && error.status !== 429 && !SIN_CONEXION.test(codigo)) return { estado: 'rechazada', marca };
      const previa = await apuntada(marca.clave);
      if (previa) return { estado: previa.fecha === marca.fecha ? 'guardada' : 'repetida', marca: previa };
      return { estado: esRepetida ? 'repetida' : 'pendiente', marca };
    }
  }

  async function apuntada(clave) {
    if (!permiso.leer) return null;
    try {
      const { items } = await trebello.records.list(COLECCION, { where: { clave }, limit: 1 });
      return items[0]?.data ?? null;
    } catch {
      return null;
    }
  }

  async function enviar(marca) {
    enviando.add(marca.clave);
    const respuesta = await crear(marca);
    enviando.delete(marca.clave);
    if (respuesta.estado === 'pendiente') insistir();
    else desencolar(marca);
    return respuesta;
  }

  function firmar(datos) {
    if (!permiso.guardar) return datos;
    const marca = { ...datos, persona: yo.id, nombre: yo.name };
    return { ...marca, clave: claveDe(marca) };
  }

  async function guardar(datos) {
    if (!permiso.guardar) return { estado: 'sin_permiso', marca: datos };
    const marca = datos.clave ? datos : firmar(datos);
    encolar(marca);
    return enviar(marca);
  }

  async function vaciarEspera() {
    const resueltas = [];
    for (const marca of await enEspera()) {
      if (enviando.has(marca.clave)) continue;
      const respuesta = await enviar(marca);
      if (respuesta.estado !== 'pendiente') resueltas.push(respuesta);
    }
    if (resueltas.length) alRecuperar(resueltas);
  }

  function insistir() {
    clearTimeout(proximo);
    proximo = setTimeout(reintentar, ENTRE_INTENTOS);
  }

  function reintentar() {
    if (!permiso.guardar) return Promise.resolve();
    reintento ??= vaciarEspera().finally(() => (reintento = null));
    return reintento;
  }

  const agrupar = async (consulta) => (await trebello.records.aggregate(COLECCION, { limit: MAX_GRUPOS, ...consulta })).groups;

  function juntarPersonas(grupos) {
    const personas = new Map();
    for (const { key, count } of grupos) {
      const previa = personas.get(key.persona);
      personas.set(key.persona, { persona: key.persona, nombre: !previa || count > previa.mayor ? key.nombre : previa.nombre, total: (previa?.total ?? 0) + count, mayor: Math.max(count, previa?.mayor ?? 0) });
    }
    return [...personas.values()].sort((a, b) => b.total - a.total || String(a.nombre).localeCompare(String(b.nombre)));
  }

  function puestos(filas, valor) {
    let puesto = 0;
    return filas.map((fila, indice) => {
      if (!indice || valor(fila) !== valor(filas[indice - 1])) puesto = indice + 1;
      return { ...fila, puesto };
    });
  }

  const desdeDe = (periodo, hoy) => (periodo === 'hoy' ? hoy : periodo === 'semana' ? Azar.sumarDias(hoy, -Azar.diaDeLaSemana(hoy)) : null);

  const enIdioma = (idioma) => (idioma ? { idioma } : {});

  async function retosSuperados({ juego, periodo, hoy, idioma }) {
    const desde = desdeDe(periodo, hoy);
    const grupos = await agrupar({ where: { diario: true, ganada: true, ...(juego ? { juego } : {}), ...enIdioma(idioma), ...(desde ? { dia: { $gte: desde } } : {}) }, groupBy: ['persona', 'nombre'] });
    return puestos(juntarPersonas(grupos), (fila) => fila.total);
  }

  function comparar(medida) {
    const valor = (marca) => Number(marca[medida.por] ?? 0) * (medida.mayorEsMejor ? -1 : 1);
    return (a, b) => Number(b.ganada) - Number(a.ganada) || valor(a) - valor(b) || (a.tiempo ?? 0) - (b.tiempo ?? 0) || (a.fecha ?? 0) - (b.fecha ?? 0);
  }

  async function retoDeHoy({ juego, dia, medida, idioma }) {
    const { items } = await trebello.records.list(COLECCION, { where: { juego, dia, diario: true, ...enIdioma(idioma) }, limit: 100 });
    const orden = comparar(medida);
    return puestos(items.map(({ data }) => data).sort(orden), (fila) => (fila.ganada ? `${fila[medida.por]}` : 'no'));
  }

  const metricaDe = (medida) => `${medida.mayorEsMejor ? 'max' : 'min'}:${medida.por}`;

  async function mejoresPorNivel({ juego, periodo, hoy, medida, idioma }) {
    const desde = desdeDe(periodo, hoy);
    const metrica = metricaDe(medida);
    const grupos = await agrupar({ where: { juego, ganada: true, ...enIdioma(idioma), ...(desde ? { dia: { $gte: desde } } : {}) }, groupBy: ['persona', 'nivel'], metrics: [metrica] });
    const porNivel = new Map();
    for (const { key, metrics } of grupos) {
      if (metrics[metrica] === null || metrics[metrica] === undefined) continue;
      if (!porNivel.has(key.nivel)) porNivel.set(key.nivel, []);
      porNivel.get(key.nivel).push({ persona: key.persona, valor: metrics[metrica] });
    }
    for (const filas of porNivel.values()) filas.sort((a, b) => (medida.mayorEsMejor ? b.valor - a.valor : a.valor - b.valor));
    return porNivel;
  }

  async function mias(hoy) {
    if (!permiso.guardar || !permiso.leer) return null;
    const [todas, ganadas, dias] = await Promise.all([
      agrupar({ where: { persona: yo.id }, groupBy: ['juego', 'nivel'] }),
      agrupar({ where: { persona: yo.id, ganada: true }, groupBy: ['juego', 'nivel'], metrics: ['min:tiempo', 'avg:tiempo', 'min:puntos', 'max:puntos'] }),
      agrupar({ where: { persona: yo.id, diario: true, ganada: true, dia: { $lte: hoy } }, groupBy: ['dia'], order: '-key' }),
    ]);
    const niveles = new Map(todas.map(({ key, count }) => [`${key.juego}|${key.nivel}`, { juego: key.juego, nivel: key.nivel, jugadas: count, ganadas: 0, tiempo: null, media: null, menos: null, mas: null }]));
    for (const { key, count, metrics } of ganadas) Object.assign(niveles.get(`${key.juego}|${key.nivel}`) ?? {}, { ganadas: count, tiempo: metrics['min:tiempo'], media: metrics['avg:tiempo'], menos: metrics['min:puntos'], mas: metrics['max:puntos'] });
    return { niveles, dias: new Map(dias.map(({ key, count }) => [key.dia, count])), faltanDias: dias.length === MAX_GRUPOS };
  }

  async function misRetosDe(dia) {
    if (!permiso.guardar || !permiso.leer) return [];
    const { items } = await trebello.records.list(COLECCION, { where: { persona: yo.id, dia, diario: true }, limit: 50 });
    return items.map(({ data }) => data);
  }

  async function nombres() {
    try {
      return new Map((await trebello.people.list()).map((persona) => [persona.id, persona.name]));
    } catch {
      return new Map();
    }
  }

  return { iniciar, firmar, guardar, reintentar, enEspera, retosSuperados, retoDeHoy, mejoresPorNivel, mias, misRetosDe, nombres, comparar, puestos, juntarPersonas, yo: () => yo, permiso: () => permiso, COLECCION };
})();
