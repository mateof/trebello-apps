const POR_PAGINA = 30;
const REGLAS_CON_HISTORIAL = 12;
const ORDENES_CON_HISTORIAL = 12;
const PESTANAS = ['solicitudes', 'avisos', 'uso', 'historial'];
const filtros = el('div', { class: 'ct-grupo' });
const lienzo = el('div', { class: 'ct' });
const consultaInicial = (ctx.nav && ctx.nav.query) || {};
let pestana = PESTANAS.includes(consultaInicial.p) ? consultaInicial.p : 'solicitudes';
let elegido = consultaInicial.d || '';
let periodo = 'semana';
let visibles = POR_PAGINA;
let huellaDeFiltros = '';
let historial = null;
let pidiendoHistorial = false;

const GRAVEDADES = {
  pin_fallos: ['key-round', 'fallo'],
  app_nueva: ['sparkles', 'pendiente'],
  app_no_bloqueada: ['octagon-exclamation-point', 'fallo'],
  regla_ignorada: ['octagon-exclamation-point', 'fallo'],
  abierto_pin: ['lock-open', 'pendiente'],
  abierto_codigo: ['lock-open', 'pendiente'],
  permiso_uso: ['shield-exclamation-point', 'fallo'],
  hora_cambiada: ['clock', 'fallo'],
  fallos_app: ['octagon-exclamation-point', 'fallo'],
  codigo_usado: ['key-round', 'pendiente'],
  sin_conexion: ['cloud-off', 'pendiente'],
  sin_espacio: ['octagon-exclamation-point', 'fallo'],
  datos_recuperados: ['rotate-ccw-clock', 'pendiente'],
  datos_perdidos: ['octagon-exclamation-point', 'fallo'],
  reglas_perdidas: ['octagon-exclamation-point', 'fallo'],
  funcion_no_cambiada: ['octagon-exclamation-point', 'fallo'],
  paso_fallido: ['octagon-exclamation-point', 'fallo'],
  liberacion_cortada: ['shield-exclamation-point', 'fallo'],
  datos_mas_nuevos: ['octagon-exclamation-point', 'pendiente'],
  zona_entra: ['map-pin', ''],
  zona_sale: ['map-pin', ''],
};

const delElegido = (registro) => !elegido || registro.data.dispositivo === elegido;
const sinLeer = () => datos.avisos.filter((aviso) => !aviso.data.leido && delElegido(aviso));

function pintarFiltros() {
  const opciones = [{ value: '', label: T.todos }, ...dispositivosEnOrden().map((dispositivo) => ({ value: dispositivo.id, label: dispositivo.data.nombre, icon: dispositivo.data.tipo === 'tableta' ? 'tablet' : 'smartphone' }))];
  const huella = JSON.stringify([opciones, elegido, pestana]);
  if (huella === huellaDeFiltros) return;
  huellaDeFiltros = huella;
  filtros.replaceChildren(
    ...[
      datos.dispositivos.length > 1
        ? chips(T.paraQuien, opciones, elegido, (valor) => {
            elegido = valor || '';
            visibles = POR_PAGINA;
            historial = null;
            pintar();
          }, { required: true, scroll: true })
        : null,
      chips(T.queVer, PESTANAS.map((clave) => ({ value: clave, label: T[`pestana_${clave}`] })), pestana, (valor) => {
        pestana = valor;
        visibles = POR_PAGINA;
        pintar();
      }, { required: true, scroll: true }),
    ].filter(Boolean),
  );
}

function vacio(simbolo, titulo, texto) {
  return el('section', { class: 'ct-tarjeta' }, icono(simbolo, 32), el('h2', {}, titulo), el('p', { class: 'ct-apoyo' }, texto));
}

function verMas(cuantas) {
  return cuantas > visibles
    ? boton(T.verMas, () => {
        visibles += POR_PAGINA;
        pintar();
      }, { clase: 'ancho', foco: 'mas' })
    : null;
}

function filaDeSolicitud({ id, data }) {
  const simbolos = { aprobada: ['check', 'bien'], rechazada: ['x', ''] };
  const [simbolo, tono] = simbolos[data.estado];
  const texto = data.estado === 'rechazada' ? rellenar(T.rechazadaDe, { t: enMinutos(data.minutos) }) : rellenar(data.origen === 'panel' ? T.regalados : T.aprobadaDe, { t: enMinutos(data.concedidos) });
  const paraQue = data.nombre || data.paquete || T.tiempoTotal;
  return el('li', { class: 'ct-app', 'data-solicitud': id }, el('span', { class: 'ct-textos' }, nota(simbolo, texto, tono), el('span', { class: 'ct-apoyo' }, `${paraQue} · ${nombreDe('dispositivos', data.dispositivo)} · ${cuando(data.contestadaEn || data.pedidaEn)}`), data.motivo ? el('span', { class: 'ct-apoyo' }, `«${data.motivo}»`) : null));
}

function vistaDeSolicitudes() {
  const lista = datos.solicitudes.filter(delElegido);
  const pendientes = lista.filter((solicitud) => solicitud.data.estado === 'pendiente').reverse();
  const contestadas = lista.filter((solicitud) => solicitud.data.estado !== 'pendiente');
  if (!lista.length) return [vacio('hand', T.sinSolicitudes, T.sinSolicitudesTexto)];
  return [
    pendientes.length ? el('div', { class: 'ct-columnas' }, pendientes.map(tarjetaDeSolicitud)) : nota('check', T.todoContestado, 'bien'),
    contestadas.length ? el('h3', {}, T.contestadas) : null,
    contestadas.length ? el('ul', { class: 'ct-lista ct-tarjeta' }, contestadas.slice(0, visibles).map(filaDeSolicitud)) : null,
    verMas(contestadas.length),
  ];
}

function detalleDeAviso(data) {
  const partes = [nombreDe('dispositivos', data.dispositivo), cuando(data.ocurridoEn)];
  if (data.tipo === 'abierto_pin' || data.tipo === 'abierto_codigo') return [data.motivo === 'perdido' ? '' : textoDeDuracion(data.duracion, data.minutos), textoDeMotivo(data.motivo), ...partes].filter(Boolean).join(' · ');
  return [data.detalle, ...partes].filter(Boolean).join(' · ');
}

function filaDeAviso({ id, data }) {
  const [simbolo, tono] = GRAVEDADES[data.tipo];
  return el(
    'li',
    { class: 'ct-app', 'data-aviso': data.tipo, 'data-id': id },
    el('span', { class: 'ct-textos' }, nota(simbolo, rellenar(T[`aviso_${data.tipo}`], { nombre: data.nombre || data.paquete || '' }), tono), el('span', { class: 'ct-apoyo' }, detalleDeAviso(data))),
    data.leido ? null : etiquetaDeEstado('pendiente', 'bell', T.nuevo),
  );
}

async function marcarLeidos() {
  const pasos = sinLeer().map(({ id, version }) => ({ op: 'update', collection: 'avisos', id, expectedVersion: version, data: { leido: true } }));
  for (const lote of enLotes(pasos)) if (!(await enviarYAvisar(lote)).hecho) break;
  pintar();
}

function vistaDeAvisos() {
  const lista = datos.avisos.filter(delElegido);
  if (!lista.length) return [vacio('bell', T.sinAvisos, T.sinAvisosTexto)];
  return [
    sinLeer().length && puede('avisos', 'update') ? boton(T.marcarLeidos, () => void marcarLeidos(), { simbolo: 'check', foco: 'leidos' }) : null,
    el('ul', { class: 'ct-lista ct-tarjeta' }, lista.slice(0, visibles).map(filaDeAviso)),
    verMas(lista.length),
  ];
}

function tarjetaDeUso(dispositivo) {
  const estado = estadoDe(dispositivo.id);
  const hoy = diaDe(Date.now(), estado ? estado.data.zonaHoraria : undefined);
  const semana = usoDeDias(datos.uso, dispositivo.id, hoy, 7);
  const conDatos = semana.filter(({ datos: uso }) => uso);
  const mayor = Math.max(1, ...conDatos.map(({ datos: uso }) => uso.total || 0));
  const mirados = periodo === 'semana' ? semana : semana.slice(-1);
  const total = mirados.reduce((suma, { datos: uso }) => suma + ((uso && uso.total) || 0), 0);
  const divisor = periodo === 'semana' ? Math.max(1, conDatos.length) : 1;
  const usadas = masUsadas(mirados, nombresDeApps(), 8);
  return el(
    'section',
    { class: 'ct-tarjeta', 'data-uso': dispositivo.id },
    el('h3', { class: 'ct-nombre' }, dispositivo.data.nombre),
    conDatos.length
      ? [
          el('div', {}, el('p', { class: 'ct-cifra' }, enMinutos(minutosDeSegundos(total / divisor))), el('p', { class: 'ct-apoyo' }, periodo === 'semana' ? T.mediaDiaria : T.usoDeHoy)),
          periodo === 'semana'
            ? el('ol', { class: 'ct-semana' }, semana.map(({ dia, datos: uso }) => el('li', { class: dia === hoy ? 'hoy' : '' }, el('span', { 'aria-hidden': 'true' }, uso ? `${(uso.total / 3600).toLocaleString(IDIOMAS, { maximumFractionDigits: 1 })} h` : '·'), el('span', { class: 'col', 'aria-hidden': 'true' }, uso ? el('i', { style: `height:${Math.round((uso.total / mayor) * 100)}%` }) : null), el('span', { 'aria-hidden': 'true' }, diaCorto(dia)), el('span', { class: 'ct-oculto' }, `${diaLargo(dia)}: ${uso ? enMinutos(minutosDeSegundos(uso.total)) : T.sinDatos}`))))
            : null,
          usadas.length ? el('ul', { class: 'ct-lista' }, usadas.map((app) => el('li', { class: 'ct-app' }, el('span', { class: 'ct-inicial', 'aria-hidden': 'true' }, app.nombre.slice(0, 1).toUpperCase()), el('span', { class: 'ct-textos' }, app.nombre), el('strong', {}, enMinutos(minutosDeSegundos(app.segundos)))))) : null,
        ]
      : el('p', { class: 'ct-apoyo' }, T.sinUso),
  );
}

function vistaDeUso() {
  const lista = dispositivosEnOrden().filter((dispositivo) => !elegido || dispositivo.id === elegido);
  return [
    el(
      'div',
      { class: 'ct-fila', role: 'group', 'aria-label': T.periodo },
      ['hoy', 'semana'].map((clave) => {
        const pulsador = boton(T[`periodo_${clave}`], () => {
          periodo = clave;
          pintar();
        }, { clase: periodo === clave ? 'principal' : '', foco: `periodo-${clave}` });
        pulsador.setAttribute('aria-pressed', String(periodo === clave));
        return pulsador;
      }),
    ),
    el('div', { class: 'ct-columnas' }, lista.map(tarjetaDeUso)),
  ];
}

function textoDeBloqueo(cambio) {
  const pedido = cambio.after;
  if (!pedido || !pedido.id) return null;
  if (!pedido.activo) return ['lock-open', T.pidioDesbloquear];
  return ['lock', pedido.hasta ? rellenar(T.pidioBloquearHasta, { hora: cuando(pedido.hasta) }) : T.pidioBloquear];
}

function textoDeCambio({ field, after }, op) {
  if (field === 'bloqueo') return textoDeBloqueo({ after });
  if (field === 'perdido' && after) return ['map-pinned', after.activo ? T.pidioPerdido : T.pidioQuitarPerdido];
  if (field === 'seguimiento' && after) return ['route', after.activo ? T.pidioRecorrido : T.pidioQuitarRecorrido];
  return field === 'nombre' && op === 'update' ? ['pencil', T.cambioNombre] : null;
}

function lineasDeHistorial(coleccion, registro, entradas) {
  return entradas.flatMap((entrada) => {
    const base = { en: entrada.at, quien: entrada.actor.name || (entrada.actor.kind === 'owner' ? T.titular : T.alguien) };
    if (coleccion === 'ordenes') return entrada.op === 'create' ? [{ ...base, simbolo: 'send', texto: rellenar(T.pidioOrden, { orden: T[`orden_${registro.data.tipo}`] || registro.data.tipo }), donde: nombreDe('dispositivos', registro.data.dispositivo) }] : [];
    if (coleccion === 'dispositivos') {
      return entrada.changes.flatMap((cambio) => {
        const texto = textoDeCambio(cambio, entrada.op);
        return texto ? [{ ...base, simbolo: texto[0], texto: texto[1], donde: registro.data.nombre }] : [];
      });
    }
    const donde = registro.data.dispositivo ? nombreDe('dispositivos', registro.data.dispositivo) : nombreDe('hijos', registro.data.hijo);
    return [{ ...base, simbolo: 'list-checks', texto: rellenar(entrada.op === 'create' ? T.pusoRegla : T.cambioRegla, { regla: nombreDeRegla({ ...registro.data, ...Object.fromEntries(entrada.changes.map((cambio) => [cambio.field, cambio.after])) }) }), donde }];
  });
}

async function pedirHistorial() {
  if (pidiendoHistorial) return;
  pidiendoHistorial = true;
  const dispositivos = datos.dispositivos.filter((dispositivo) => !elegido || dispositivo.id === elegido);
  const hijos = new Set(dispositivos.map((dispositivo) => dispositivo.data.hijo));
  const reglas = datos.reglas.filter((regla) => !elegido || regla.data.dispositivo === elegido || hijos.has(regla.data.hijo)).sort((a, b) => b.updatedAt - a.updatedAt).slice(0, REGLAS_CON_HISTORIAL);
  const ordenes = datos.ordenes.filter(delElegido).slice(0, ORDENES_CON_HISTORIAL);
  const lineas = [];
  try {
    for (const [coleccion, registros] of [['dispositivos', dispositivos], ['reglas', reglas], ['ordenes', ordenes]]) {
      for (const registro of registros) {
        const { items } = await trebello.records.history(coleccion, registro.id);
        lineas.push(...lineasDeHistorial(coleccion, registro, items));
      }
    }
    historial = lineas.sort((a, b) => b.en - a.en);
  } catch (error) {
    avisarDeCarga(error);
    historial = lineas.sort((a, b) => b.en - a.en);
  } finally {
    pidiendoHistorial = false;
    pintar();
  }
}

function vistaDeHistorial() {
  if (!historial) {
    void pedirHistorial();
    return [el('p', { class: 'ct-apoyo', role: 'status' }, T.cargando)];
  }
  if (!historial.length) return [vacio('rotate-ccw-clock', T.sinHistorial, T.sinHistorialTexto)];
  return [
    el('p', { class: 'ct-apoyo' }, T.historialTexto),
    el('ul', { class: 'ct-lista ct-tarjeta' }, historial.slice(0, visibles).map((linea) => el('li', { class: 'ct-app' }, el('span', { class: 'ct-textos' }, nota(linea.simbolo, linea.texto), el('span', { class: 'ct-apoyo' }, `${linea.quien} · ${linea.donde} · ${cuando(linea.en)}`))))),
    verMas(historial.length),
  ];
}

function pintar() {
  if (elegido && !porId('dispositivos', elegido)) elegido = '';
  pintarFiltros();
  if (pestana !== 'historial') historial = null;
  const vistas = { solicitudes: vistaDeSolicitudes, avisos: vistaDeAvisos, uso: vistaDeUso, historial: vistaDeHistorial };
  pintarEn(lienzo, ...[sinConexion(), ...vistas[pestana]()].flat(3).filter(Boolean));
}

void arrancar(['hijos', 'dispositivos', 'reglas', 'estados', 'inventarios', 'uso', 'avisos', 'solicitudes', ...(puede('ordenes', 'read') ? ['ordenes'] : [])], () => {
  if (!lienzo.isConnected) trebello.root.replaceChildren(el('div', { class: 'ct' }, filtros, lienzo));
  pintar();
});
