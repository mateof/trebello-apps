const lienzo = el('div', { class: 'ct' });
let ruta = { path: (ctx.nav && ctx.nav.path) || '', query: (ctx.nav && ctx.nav.query) || {} };
const enviando = new Set();
const ESPERA_PARA_RECOGER = 30000;
let sueltosRevisados = null;

const SITUACIONES = {
  libre: ['libre', 'circle-check'],
  bloqueado: ['bloqueado', 'lock'],
  descanso: ['descanso', 'moon'],
  escuela: ['escuela', 'school'],
  limite: ['limite', 'hourglass'],
  perdido: ['perdido', 'map-pinned'],
  liberado: ['', 'lock-open'],
  esperando: ['', 'clock'],
  antiguo: ['', 'clock'],
};

async function abrir(path, query = {}) {
  ruta = { path, query };
  pintar();
  await irA(path, query);
}

function cabecera(titulo, destino = '') {
  return el('header', { class: 'ct-fila' }, boton(T.volver, () => void abrir(destino), { clase: 'icono', simbolo: 'chevron-left', foco: 'volver' }), el('h2', { class: 'ct-crece ct-nombre' }, titulo));
}

function textoDeSituacion(situacion) {
  const texto = T[`situacion_${situacion.clave}`];
  return situacion.hasta ? rellenar(T.hasta, { estado: texto, hora: cuando(situacion.hasta) }) : texto;
}

function lineaDeOrden(dispositivo, orden) {
  if (!orden) return null;
  const { fase, activo } = orden;
  if (fase === 'pendiente') return nota('send', orden.tarda ? T.ordenTarda : activo ? T.bloqueando : T.desbloqueando, 'pendiente', 'status');
  if (fase === 'enviado') return nota('send', activo ? T.bloqueoRecibido : T.desbloqueoRecibido, 'pendiente', 'status');
  if (fase === 'bloqueado') return nota('check', rellenar(T.bloqueadoA, { hora: cuando(orden.en) }), 'bien', 'status');
  if (fase === 'fallido') return nota('octagon-exclamation-point', rellenar(activo ? T.noBloqueado : T.noDesbloqueado, { motivo: orden.error || T.motivoDesconocido }), 'fallo', 'alert');
  if (fase === 'vencido') return nota('clock', T.bloqueoVencido);
  if (fase === 'terminado') return nota('clock', T.bloqueoTerminado);
  return null;
}

function lineaDePin(estado) {
  const apertura = aperturaConPin(estado, Date.now());
  if (!apertura) return null;
  return nota('key-round', rellenar(apertura.con === 'codigo' ? T.abiertoConCodigo : T.abiertoConPin, { hora: cuando(apertura.en), detalle: [textoDeDuracion(apertura.duracion, apertura.minutos), textoDeMotivo(apertura.motivo)].filter(Boolean).join(' · ') }), 'pendiente');
}

function lineaDeConexion(estado, conexion) {
  if (!conexion.visto) return null;
  if (!conexion.conectado) return nota('cloud-off', rellenar(T.sinConexionDesde, { hora: cuando(conexion.visto) }), 'pendiente');
  const { bateria, cargando } = estado ? estado.data : {};
  const energia = bateria === undefined || bateria === null ? null : el('span', { class: 'ct-fila' }, icono(cargando ? 'battery-charging' : 'battery-medium', 16), el('span', {}, el('span', { class: 'ct-oculto' }, `${T.bateria} `), `${bateria} %`));
  return el('div', { class: 'ct-fila ct-apoyo envuelve' }, energia, el('span', {}, haceCuanto(conexion.visto)));
}

function lineaDeReglas(dispositivo, estado) {
  const pendientes = cambiosPendientes(datos.reglas, dispositivo, estado);
  if (pendientes === null) return null;
  return pendientes ? nota('clock', plural(pendientes, T.unCambio, T.variosCambios), 'pendiente') : nota('check', T.reglasAplicadas, 'bien');
}

function bloqueDeTiempo(dispositivo, estado) {
  const tiempo = tiempoDeHoy(estado, Date.now());
  if (!tiempo) return null;
  const usado = enMinutos(minutosDeSegundos(tiempo.usado));
  if (tiempo.permitido === null) return el('p', {}, rellenar(T.usadosHoy, { t: usado }));
  const queda = minutosDeSegundos(tiempo.queda);
  const parte = tiempo.permitido ? Math.min(100, Math.round((tiempo.usado / tiempo.permitido) * 100)) : 100;
  return el(
    'div',
    { class: 'ct-grupo' },
    el('p', { class: 'ct-cifra' }, rellenar(T.quedan, { t: enMinutos(queda) })),
    el('div', { class: 'ct-barra', role: 'progressbar', 'aria-label': T.usoDeHoy, 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(parte), 'aria-valuetext': rellenar(T.usadosDe, { t: usado, total: enMinutos(minutosDeSegundos(tiempo.permitido)) }) }, el('i', { style: `width:${parte}%` })),
    el('p', { class: 'ct-apoyo' }, rellenar(T.usadosDe, { t: usado, total: enMinutos(minutosDeSegundos(tiempo.permitido)) })),
  );
}

function lineaDeExtraPendiente(dispositivo, estado) {
  if (!estado) return null;
  const recibidas = (estado.data.aplicado && estado.data.aplicado.solicitudes) || [];
  const hoy = diaDe(Date.now(), estado.data.zonaHoraria);
  const faltan = datos.solicitudes.filter(({ id, data }) => data.dispositivo === dispositivo.id && data.estado === 'aprobada' && diaDe(data.contestadaEn, estado.data.zonaHoraria) === hoy && !recibidas.includes(id));
  if (!faltan.length) return null;
  return nota('send', rellenar(T.extraPendiente, { t: enMinutos(faltan.reduce((suma, { data }) => suma + data.concedidos, 0)) }), 'pendiente', 'status');
}

async function pedirBloqueo(id, activo, hasta = null) {
  const dispositivo = porId('dispositivos', id);
  if (!dispositivo || enviando.has(id)) return;
  enviando.add(id);
  pintar();
  const pedido = { id: nuevoId(), activo, ...(activo && hasta ? { hasta } : {}), pedidoEn: Date.now() };
  await enviarYAvisar([{ op: 'update', collection: 'dispositivos', id, expectedVersion: dispositivo.version, data: { bloqueo: pedido } }]);
  enviando.delete(id);
  pintar();
}

function nuevoId() {
  return [...crypto.getRandomValues(new Uint8Array(12))].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function elegirDuracion(id) {
  const dispositivo = porId('dispositivos', id);
  const ahora = Date.now();
  const opciones = [
    [enMinutos(30), ahora + 30 * MINUTO],
    [enMinutos(60), ahora + HORA],
    [enMinutos(120), ahora + 2 * HORA],
    [rellenar(T.hastaManana, { hora: hora(mananaALasSiete(ahora)) }), mananaALasSiete(ahora)],
    [T.hastaQuitarlo, null],
  ];
  const panel = hoja(rellenar(T.bloquearA, { nombre: dispositivo.data.nombre }), el('div', { class: 'ct-form' }, el('p', { class: 'ct-apoyo' }, T.siempreLlamadas), opciones.map(([texto, hasta]) => boton(texto, () => void cerrarHoja(panel).then(() => pedirBloqueo(id, true, hasta)), { clase: 'ancho' }))));
}

function botonesDeBloqueo(dispositivo, orden) {
  const { id } = dispositivo;
  const { nombre } = dispositivo.data;
  const inactivo = enviando.has(id);
  if (orden && orden.fase === 'fallido') return boton(T.reintentar, () => void pedirBloqueo(id, orden.activo, orden.hasta), { clase: 'principal ancho', simbolo: 'refresh-cw', nombre: `${T.reintentar}: ${nombre}`, foco: `bloqueo-${id}`, inactivo });
  if (orden && orden.activo && ['pendiente', 'enviado'].includes(orden.fase)) return boton(T.cancelarBloqueo, () => void pedirBloqueo(id, false), { clase: 'ancho', simbolo: 'x', nombre: `${T.cancelarBloqueo}: ${nombre}`, foco: `bloqueo-${id}`, inactivo });
  if (bloqueoPedido(orden)) return boton(T.desbloquear, () => void pedirBloqueo(id, false), { clase: 'principal ancho', simbolo: 'lock-open', nombre: rellenar(T.desbloquearA, { nombre }), foco: `bloqueo-${id}`, inactivo });
  return el(
    'div',
    { class: 'ct-partido' },
    boton(T.bloquear, () => void pedirBloqueo(id, true), { clase: 'principal', simbolo: 'lock', nombre: rellenar(T.bloquearA, { nombre }), foco: `bloqueo-${id}`, inactivo }),
    boton(rellenar(T.elegirDuracion, { nombre }), () => elegirDuracion(id), { clase: 'principal icono', simbolo: 'chevron-down', foco: `duracion-${id}`, inactivo }),
  );
}

function avisoDePermisos(estado) {
  const faltan = permisosQueFaltan(estado);
  if (!faltan.length) return null;
  return el('div', { class: 'ct-aviso fallo', role: 'status' }, faltan.map((permiso) => nota('shield-exclamation-point', T[`falta_${permiso}`], 'fallo')));
}

function resumenDe(dispositivo) {
  const estado = estadoDe(dispositivo.id);
  const enlace = enlaceDe(dispositivo.id);
  const liberacion = liberacionPara(dispositivo.id);
  return { estado, enlace, liberacion, situacion: situacionDe(dispositivo, estado, enlace, Date.now(), liberacion) };
}

function botonDeVincular(dispositivo) {
  return puede('dispositivos', 'update') ? boton(T.vincular, () => void abrir('anadir', { d: dispositivo.id, paso: 'instalar' }), { clase: 'principal ancho', simbolo: 'link', foco: `vincular-${dispositivo.id}` }) : null;
}

function lineaDeLiberacion({ data, updatedAt }) {
  if (data.estado === 'fallida') return nota('octagon-exclamation-point', T.fallo_incompleta, 'fallo', 'status');
  return nota('check', rellenar(T.hecha_liberar, { hora: cuando(data.hechaEn || updatedAt) }), 'bien', 'status');
}

function cuerpoDeDispositivo(dispositivo) {
  const { estado, enlace, liberacion, situacion } = resumenDe(dispositivo);
  if (enlace === null && !estado) return [nota('link-off', T.sinVincular, 'pendiente'), botonDeVincular(dispositivo)];
  const [clase, simbolo] = SITUACIONES[situacion.clave];
  if (liberacion) return [el('div', { class: 'ct-fila' }, etiquetaDeEstado(clase, simbolo, textoDeSituacion(situacion))), lineaDeLiberacion(liberacion), enlace === null ? botonDeVincular(dispositivo) : null];
  const conTiempo = situacion.clave !== 'perdido';
  const conLimite = estado && estado.data.tiempo && estado.data.tiempo.limite !== undefined && estado.data.tiempo.limite !== null;
  return [
    el('div', { class: 'ct-fila envuelve' }, etiquetaDeEstado(clase, simbolo, textoDeSituacion(situacion)), lineaDeConexion(estado, situacion.conexion)),
    enlace === null ? nota('link-off', T.desvinculado, 'fallo') : null,
    enlace === null ? botonDeVincular(dispositivo) : null,
    lineaDePerdido(dispositivo),
    lineaDePin(estado),
    avisoDePermisos(estado),
    conTiempo ? bloqueDeTiempo(dispositivo, estado) : null,
    lineaDeOrden(dispositivo, situacion.orden),
    puede('dispositivos', 'update') && enlace !== null ? botonesDeBloqueo(dispositivo, situacion.orden) : null,
    conTiempo && conLimite && puede('solicitudes', 'create') ? el('div', { class: 'ct-grupo' }, el('p', { class: 'ct-apoyo' }, T.extraHoy), botonesDeExtra(dispositivo)) : null,
    conTiempo ? lineaDeExtraPendiente(dispositivo, estado) : null,
    lineaDeReglas(dispositivo, estado),
  ];
}

function gravedad(dispositivo) {
  const { estado, situacion } = resumenDe(dispositivo);
  if (situacion.clave === 'liberado') return 3;
  if (situacion.clave === 'perdido') return 0;
  if (permisosQueFaltan(estado).length) return 1;
  return situacion.orden && situacion.orden.fase === 'fallido' ? 2 : 3;
}

function tarjeta(dispositivo) {
  const { situacion } = resumenDe(dispositivo);
  return el(
    'article',
    { class: `ct-tarjeta ${situacion.clave === 'perdido' ? 'perdido' : ''}`.trim(), 'data-dispositivo': dispositivo.id },
    el(
      'div',
      { class: 'ct-fila' },
      icono(dispositivo.data.tipo === 'tableta' ? 'tablet' : 'smartphone', 22),
      el('h3', { class: 'ct-crece ct-nombre' }, dispositivo.data.nombre),
      boton(rellenar(T.verDetalle, { nombre: dispositivo.data.nombre }), () => void abrir(`d/${dispositivo.id}`), { clase: 'icono', simbolo: 'chevron-right', foco: `detalle-${dispositivo.id}` }),
    ),
    cuerpoDeDispositivo(dispositivo),
  );
}

function vistaPrincipal() {
  const pendientes = datos.solicitudes.filter((solicitud) => solicitud.data.estado === 'pendiente').reverse();
  const crear = puede('dispositivos', 'create') && puede('hijos', 'create');
  if (!datos.dispositivos.length) {
    return [
      sinConexion(),
      el('section', { class: 'ct-tarjeta' }, icono('smartphone', 36), el('h2', {}, T.sinDispositivos), el('p', { class: 'ct-apoyo' }, T.sinDispositivosTexto), crear ? boton(T.anadir, () => void abrir('anadir'), { clase: 'principal ancho', simbolo: 'plus', foco: 'anadir' }) : null),
    ];
  }
  return [
    sinConexion(),
    pendientes.length ? el('section', { class: 'ct-grupo' }, el('h2', {}, plural(pendientes.length, T.unaSolicitud, T.variasSolicitudes)), el('div', { class: 'ct-columnas' }, pendientes.map(tarjetaDeSolicitud))) : null,
    datos.hijos.map((hijo) => {
      const suyos = datos.dispositivos.filter((dispositivo) => dispositivo.data.hijo === hijo.id).sort((a, b) => gravedad(a) - gravedad(b));
      if (!suyos.length) return null;
      return el(
        'section',
        { class: 'ct-grupo', 'data-hijo': hijo.id },
        el('div', { class: 'ct-fila' }, el('h2', { class: 'ct-crece ct-nombre' }, hijo.data.nombre), puede('hijos', 'update') ? boton(rellenar(T.cambiarNombreDe, { nombre: hijo.data.nombre }), () => void cambiarNombre('hijos', hijo.id), { clase: 'icono', simbolo: 'pencil', foco: `hijo-${hijo.id}` }) : null),
        el('div', { class: 'ct-columnas' }, suyos.map(tarjeta)),
      );
    }),
    puede('dispositivos', 'update') ? null : nota('eye', T.soloLectura),
    crear ? boton(T.anadir, () => void abrir('anadir'), { clase: 'ancho', simbolo: 'plus', foco: 'anadir' }) : null,
  ];
}

function listaDePermisos(dispositivo) {
  const permisos = estadoDe(dispositivo.id).data.permisos || {};
  const simbolos = { ok: ['check', 'bien'], falta: ['x', 'fallo'], no_disponible: ['eye', ''] };
  return el(
    'ul',
    { class: 'ct-grupo' },
    PERMISOS.map((permiso) => {
      const valor = permisos[permiso] || 'no_disponible';
      const [simbolo, tono] = simbolos[valor] || simbolos.no_disponible;
      return el('li', {}, nota(simbolo, valor === 'falta' ? T[`falta_${permiso}`] : `${T[`permiso_${permiso}`]}: ${valor === 'ok' ? T.permisoBien : T.permisoSinDatos}`, tono));
    }),
  );
}

function vistaDeDispositivo(id) {
  const dispositivo = porId('dispositivos', id);
  if (!dispositivo) return [cabecera(T.yaNoExiste), el('p', { class: 'ct-apoyo' }, T.dispositivoBorrado)];
  const { estado, liberacion } = resumenDe(dispositivo);
  const hoy = usoDeDias(datos.uso, id, diaDe(Date.now(), estado ? estado.data.zonaHoraria : undefined), 1);
  const usadas = masUsadas(hoy, nombresDeApps(), 5);
  return [
    cabecera(dispositivo.data.nombre),
    sinConexion(),
    el(
      'div',
      { class: 'ct-mosaico' },
      el('section', { class: 'ct-tarjeta', 'data-dispositivo': id }, el('p', { class: 'ct-apoyo' }, nombreDe('hijos', dispositivo.data.hijo)), cuerpoDeDispositivo(dispositivo)),
      enlaceDe(id) === null && !estado && !pasosParaApagar(dispositivo).length ? null : [seccionDeUbicacion(dispositivo), seccionDeOrdenes(id), seccionDePerdido(dispositivo)],
      usadas.length ? el('section', { class: 'ct-tarjeta' }, el('h3', {}, T.masUsadasHoy), listaDeUso(usadas)) : null,
      estado && !liberacion
        ? el(
            'section',
            { class: 'ct-tarjeta' },
            el('h3', {}, T.saludProteccion),
            listaDePermisos(dispositivo),
            (estado.data.errores || []).map((error) => nota('octagon-exclamation-point', String(error.texto || error), 'fallo')),
            el('p', { class: 'ct-apoyo' }, [estado.data.modelo, estado.data.android ? `Android ${estado.data.android}` : '', estado.data.versionApp ? `Couto ${estado.data.versionApp}` : ''].filter(Boolean).join(' · ')),
          )
        : null,
      el(
        'section',
        { class: 'ct-tarjeta' },
        el('h3', {}, T.ajustes),
        boton(T.verReglas, () => void trebello.nav.view('reglas', { query: { o: `d-${id}` } }), { simbolo: 'list-checks', foco: 'd-reglas' }),
        boton(T.verActividad, () => void trebello.nav.view('actividad', { query: { d: id } }), { simbolo: 'activity', foco: 'd-actividad' }),
        puede('claves', 'read') && responde(id) ? boton(T.codigoAbrir, () => void pedirCodigo(id), { simbolo: 'key-round', foco: 'd-codigo' }) : null,
        puede('dispositivos', 'update') ? boton(T.cambiarNombre, () => void cambiarNombre('dispositivos', id), { simbolo: 'pencil', foco: 'd-nombre' }) : null,
        puede('dispositivos', 'update') && enlaceDe(id) ? boton(T.desvincular, () => void desvincular(id), { clase: 'peligro', simbolo: 'link-off', foco: 'd-desvincular' }) : null,
        puede('dispositivos', 'delete') && enlaceDe(id) === null ? boton(T.borrarDispositivo, () => void borrarDispositivo(id), { clase: 'peligro', simbolo: 'trash', foco: 'd-borrar' }) : null,
      ),
    ),
  ];
}

function listaDeUso(usadas) {
  return el('ul', { class: 'ct-lista' }, usadas.map((app) => el('li', { class: 'ct-app' }, el('span', { class: 'ct-inicial', 'aria-hidden': 'true' }, app.nombre.slice(0, 1).toUpperCase()), el('span', { class: 'ct-textos' }, app.nombre), el('strong', {}, enMinutos(minutosDeSegundos(app.segundos))))));
}

async function clavesDe(ids) {
  return ids.length ? trebello.records.listAll('claves', { where: { dispositivo: { $in: ids } }, order: '-updatedAt' }) : [];
}

function borradoDeClaves(claves) {
  return claves.map(({ id }) => ({ op: 'delete', collection: 'claves', id }));
}

async function pedirCodigo(id) {
  let clave;
  try {
    [clave] = await clavesDe([id]);
  } catch (error) {
    trebello.ui.toast(error.code === 'network_error' ? T.codigoSinRed : T.noCarga, 'danger');
    return;
  }
  hoja(rellenar(T.codigoTitulo, { nombre: porId('dispositivos', id).data.nombre }), clave && claveValida(clave.data.clave) ? formularioDeCodigo(clave.data.clave) : nota('clock', T.codigoSinClave, 'pendiente'));
}

function formularioDeCodigo(clave) {
  let opcion = OPCIONES_DE_CODIGO[0];
  const reto = el('input', { type: 'text', inputmode: 'numeric', autocomplete: 'off', maxlength: '7', class: 'ct-campo ct-reto', 'aria-describedby': 'ct-reto-ayuda', oninput: () => mostrar() });
  const resultado = el('div', { class: 'ct-grupo', 'aria-live': 'polite' });
  const mostrar = () => {
    const cifras = reto.value.replace(/\D/g, '');
    const codigo = codigoDeDesbloqueo(clave, cifras, opcion);
    resultado.replaceChildren(
      ...(codigo
        ? [
            el('p', { class: 'ct-apoyo' }, T.codigoResultado),
            el('p', { class: 'ct-codigo' }, el('span', {}, codigo.slice(0, 4)), ' ', el('span', {}, codigo.slice(4))),
            boton(T.codigoCopiar, () => void trebello.ui.copy(codigo), { clase: 'principal ancho', simbolo: 'copy' }),
          ]
        : []),
    );
  };
  const duraciones = OPCIONES_DE_CODIGO.map((value) => ({ value, label: value === 'again' ? T.codigo_again : enMinutos(Number(value)) }));
  return el(
    'div',
    { class: 'ct-form' },
    el('p', {}, T.codigoPasos),
    el('label', { class: 'ct-etiqueta' }, el('span', {}, T.codigoReto), reto, el('span', { class: 'ct-apoyo', id: 'ct-reto-ayuda' }, T.codigoFaltan)),
    chips(T.codigoCuanto, duraciones, opcion, (valor) => {
      opcion = valor;
      mostrar();
    }, { required: true }),
    resultado,
    el('p', { class: 'ct-apoyo' }, T.codigoVale),
  );
}

async function recogerLoQueNoResponde() {
  if (!datos.enlaces) return;
  const apagados = () => (puede('dispositivos', 'update') ? datos.dispositivos.filter(({ id }) => !responde(id)).flatMap(pasosParaApagar) : []);
  const sueltos = puede('claves', 'delete') ? datos.dispositivos.filter(({ id }) => enlaceDe(id) === null).map(({ id }) => id) : [];
  const huella = JSON.stringify([sueltos, apagados().map(({ id }) => id)]);
  if (huella === sueltosRevisados) return;
  sueltosRevisados = huella;
  try {
    const claves = await clavesDe(sueltos);
    if (!claves.length && !apagados().length) return;
    datos.enlaces = await trebello.devices.list();
    for (const lote of enLotes([...apagados(), ...borradoDeClaves(claves.filter(({ data }) => enlaceDe(data.dispositivo) === null))])) await trebello.records.batch(lote);
  } catch (error) {
    console.warn(error.code || error.message);
    setTimeout(() => (sueltosRevisados = null), ESPERA_PARA_RECOGER);
  }
}

async function cambiarNombre(coleccion, id) {
  const { version, data } = porId(coleccion, id);
  const nombre = await trebello.ui.prompt(T.nombreNuevo, { title: rellenar(T.cambiarNombreDe, { nombre: data.nombre }), value: data.nombre });
  if (!nombre || !nombre.trim() || nombre.trim() === data.nombre) return;
  await enviarYAvisar([{ op: 'update', collection: coleccion, id, expectedVersion: version, data: { nombre: nombre.trim().slice(0, 60) } }], T.guardado);
  pintar();
}

async function desvincular(id) {
  const { data } = porId('dispositivos', id);
  const perdido = Boolean(data.perdido && data.perdido.activo);
  if (perdido && !(await trebello.ui.confirm(rellenar(T.desvincularPerdido, { nombre: data.nombre }), { tone: 'danger', confirm: T.desvincular }))) return;
  try {
    if (!(await trebello.devices.revoke(id))) return;
  } catch (error) {
    trebello.ui.toast(textoDeFallo(error), 'danger');
    return;
  }
  const estado = estadoDe(id);
  await cargarEnlaces();
  const pasos = [...(estado ? [{ op: 'delete', collection: 'estados', id: estado.id }] : []), ...pasosParaApagar(porId('dispositivos', id))];
  if (pasos.length) await enviarYAvisar(pasos);
  await recogerLoQueNoResponde();
  pintar();
}

async function borrarDispositivo(id) {
  const dispositivo = porId('dispositivos', id);
  if (!(await trebello.ui.confirm(rellenar(T.borrarPregunta, { nombre: dispositivo.data.nombre }), { tone: 'danger', confirm: T.borrarDispositivo }))) return;
  const reglas = reglasDe(datos.reglas, 'dispositivo', id).map((regla) => ({ op: 'delete', collection: 'reglas', id: regla.id }));
  let claves;
  try {
    claves = borradoDeClaves(await clavesDe([id]));
  } catch (error) {
    trebello.ui.toast(textoDeFallo(error), 'danger');
    return;
  }
  for (const lote of enLotes([...claves, ...reglas, { op: 'delete', collection: 'dispositivos', id, expectedVersion: dispositivo.version }])) if (!(await enviarYAvisar(lote)).hecho) return;
  await abrir('');
}

function pintar() {
  const { path, query } = ruta;
  const [seccion, id, parte] = path.split('/');
  if (seccion !== 'd') olvidarSitio();
  if (path === 'anadir') pintarEn(lienzo, ...vistaDeAlta(query).flat(3).filter(Boolean));
  else if (seccion === 'd') pintarEn(lienzo, ...(parte === 'recorrido' ? vistaDeRecorrido(id, query.dia) : vistaDeDispositivo(id)).flat(3).filter(Boolean));
  else pintarEn(lienzo, ...vistaPrincipal().flat(3).filter(Boolean));
}

trebello.on('nav', (nav) => {
  ruta = { path: nav.path || '', query: nav.query || {} };
  pintar();
});

void arrancar(
  ['hijos', 'dispositivos', 'reglas', 'estados', 'inventarios', 'uso', 'solicitudes', 'avisos', ...(puede('ordenes', 'read') ? ['ordenes'] : [])],
  () => {
    if (!lienzo.isConnected) trebello.root.replaceChildren(lienzo);
    pintar();
    void recogerLoQueNoResponde();
  },
  { enlaces: true },
);
