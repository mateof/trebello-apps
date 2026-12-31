const ACCIONES = [
  ['sonar', 'bell-ring'],
  ['informar', 'refresh-cw'],
  ['actualizar', 'download'],
  ['liberar', 'lock-open'],
];

async function pedirCambio(id, campo, valor) {
  const dispositivo = porId('dispositivos', id);
  const clave = `${campo}-${id}`;
  if (!dispositivo || enviando.has(clave)) return { hecho: false };
  enviando.add(clave);
  pintar();
  const resultado = await enviarYAvisar([{ op: 'update', collection: 'dispositivos', id, expectedVersion: dispositivo.version, data: { [campo]: valor } }]);
  enviando.delete(clave);
  pintar();
  return resultado;
}

async function pedirOrden(id, tipo) {
  const clave = `${tipo}-${id}`;
  if (enviando.has(clave)) return;
  if (tipo === 'liberar' && !(await trebello.ui.confirm(rellenar(T.liberarPregunta, { nombre: nombreDe('dispositivos', id) }), { tone: 'danger', confirm: T.orden_liberar }))) return;
  enviando.add(clave);
  pintar();
  await enviarYAvisar([{ op: 'create', collection: 'ordenes', data: { dispositivo: id, tipo, pedidaEn: Date.now(), vigencia: VIGENCIAS[tipo] } }]);
  enviando.delete(clave);
  pintar();
}

function motivoDeFallo({ tipo, error }, estado) {
  const texto = T[`fallo_${tipo}_${error}`] || T[`fallo_${error}`];
  if (!texto) return rellenar(T.fallo_otro, { codigo: error || '?' });
  return rellenar(texto, { version: (estado && estado.data.versionApp) || '?' });
}

function lineaDeAccion(id, tipo) {
  const orden = ordenDeTipo(datos.ordenes, id, tipo);
  if (!orden) return null;
  const { data } = orden;
  const estado = estadoDe(id);
  const fase = faseDeOrden(orden, Date.now());
  const hasta = cuando(data.pedidaEn + data.vigencia * 1000);
  if (fase === 'pendiente') return nota('send', T.ordenPendiente, 'pendiente', 'status');
  if (fase === 'tarda') return nota('send', rellenar(T.ordenSinRespuesta, { hora: hasta }), 'pendiente', 'status');
  if (fase === 'recibida') return nota('clock', tipo === 'actualizar' ? T.ordenRecibidaLarga : T.ordenRecibida, 'pendiente', 'status');
  if (fase === 'hecha') return nota('check', rellenar(T[`hecha_${tipo}`], { hora: cuando(data.hechaEn || orden.updatedAt), version: (estado && estado.data.versionApp) || '?' }), 'bien', 'status');
  if (fase === 'fallida') return nota('octagon-exclamation-point', rellenar(T.ordenFallida, { hora: cuando(data.hechaEn || orden.updatedAt), motivo: motivoDeFallo(data, estado) }), 'fallo', 'status');
  return nota('clock', rellenar(fase === 'dudosa' ? T.ordenDudosa : T.ordenCaducada, { hora: cuando(data.pedidaEn) }), 'pendiente', 'status');
}

function botonDeOrden(id, tipo, simbolo, clase = '') {
  const inactivo = enviando.has(`${tipo}-${id}`) || ordenEnMarcha(ordenDeTipo(datos.ordenes, id, tipo), Date.now());
  return boton(T[`orden_${tipo}`], () => void pedirOrden(id, tipo), { clase, simbolo, foco: `orden-${tipo}`, inactivo });
}

const liberacionPara = (id) => liberacionDe(datos.ordenes, estadoDe(id), enlaceDe(id), id);
const responde = (id) => enlaceDe(id) !== null && !liberacionPara(id);
const puedeOrdenar = (id) => puede('ordenes', 'create') && responde(id);

function seccionDeOrdenes(id) {
  if (!puedeOrdenar(id)) return null;
  return el(
    'section',
    { class: 'ct-tarjeta', 'data-seccion': 'ordenes' },
    el('h3', {}, T.ordenes),
    ACCIONES.map(([tipo, simbolo]) => el('div', { class: 'ct-grupo ct-orden', 'data-orden': tipo }, botonDeOrden(id, tipo, simbolo, tipo === 'liberar' ? 'peligro' : ''), el('p', { class: 'ct-apoyo' }, T[`explica_${tipo}`]), lineaDeAccion(id, tipo))),
  );
}
