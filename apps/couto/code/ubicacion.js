const DIAS_DE_RECORRIDO = 40;
const POSICIONES_POR_PAGINA = 20;
const PLANO = { ancho: 360, alto: 210, margen: 20, pie: 34 };
let sitio = null;
let esperaDeSitio;
let posicionesVisibles = POSICIONES_POR_PAGINA;

const enDistancia = (metros) => (metros < 1000 ? `${Math.round(metros)}\u00a0m` : `${new Intl.NumberFormat(IDIOMAS, { maximumFractionDigits: 1 }).format(metros / 1000)}\u00a0km`);

async function cargarSitio(destino) {
  try {
    const { groups } = await trebello.records.aggregate('ubicaciones', { where: { dispositivo: destino.id }, groupBy: ['dia'], order: '-key', limit: DIAS_DE_RECORRIDO });
    const dias = groups.map(({ key }) => key.dia);
    const dia = destino.pedido || dias[0] || null;
    const registros = dia ? await trebello.records.listAll('ubicaciones', { where: { dispositivo: destino.id, dia } }) : [];
    Object.assign(destino, { dias, dia, registros, puntos: puntosDe(registros), fallo: null });
  } catch (error) {
    console.warn(error.code || error.message);
    destino.fallo = error.code === 'network_error' ? T.padreSinRed : T.noCarga;
  }
  if (sitio === destino) pintar();
}

function sitioDe(id, pedido = null) {
  if (!sitio || sitio.id !== id || sitio.pedido !== pedido) {
    sitio = { id, pedido, dia: pedido, dias: [], registros: [], puntos: null, fallo: null };
    posicionesVisibles = POSICIONES_POR_PAGINA;
    void cargarSitio(sitio);
  }
  return sitio;
}

function olvidarSitio() {
  sitio = null;
}

function dibujar(etiqueta, atributos, ...hijos) {
  const nodo = document.createElementNS('http://www.w3.org/2000/svg', etiqueta);
  for (const [clave, valor] of Object.entries(atributos)) nodo.setAttribute(clave, valor);
  nodo.append(...hijos.flat());
  return nodo;
}

function planoDePuntos(puntos, descripcion) {
  const { ancho, alto, margen, pie } = PLANO;
  const { colocados, metrosPorUnidad, tramos, escala } = planoDe(puntos, ancho, alto, margen);
  const primero = colocados[0];
  const ultimo = colocados[colocados.length - 1];
  const largo = escala / metrosPorUnidad;
  const enTexto = (valor) => valor.toFixed(1);
  return el(
    'figure',
    { class: 'ct-figura' },
    dibujar(
      'svg',
      { class: 'ct-plano', viewBox: `0 0 ${ancho} ${alto + pie}`, role: 'img', 'aria-label': descripcion },
      dibujar('circle', { class: 'margen', cx: enTexto(ultimo.x), cy: enTexto(ultimo.y), r: enTexto((ultimo.punto.precision || 0) / metrosPorUnidad) }),
      tramos.map(({ hueco, puntos: seguidos }) => dibujar('polyline', { class: hueco ? 'hueco' : 'tramo', points: seguidos.map(({ x, y }) => `${enTexto(x)},${enTexto(y)}`).join(' ') })),
      colocados.length > 1 ? dibujar('circle', { class: 'inicio', cx: enTexto(primero.x), cy: enTexto(primero.y), r: '5' }) : [],
      dibujar('circle', { class: 'fin', cx: enTexto(ultimo.x), cy: enTexto(ultimo.y), r: '7' }),
      dibujar('path', { class: 'regla', d: `M12 ${alto + 16}v6h${enTexto(largo)}v-6` }),
      dibujar('text', { x: enTexto(largo + 20), y: String(alto + 23) }, enDistancia(escala)),
      dibujar('path', { class: 'regla', d: `M${ancho - 18} ${alto + 24}v-18l-4 5m4-5 4 5` }),
      dibujar('text', { x: String(ancho - 28), y: String(alto + 23), 'text-anchor': 'end' }, T.norte),
    ),
    el('figcaption', { class: 'ct-apoyo' }, T.planoSinCalles),
  );
}

function textoDePosicion(punto) {
  const momento = cuando(punto.en);
  const hace = haceCuanto(punto.en);
  return [momento, hace === momento ? null : hace, Number.isFinite(punto.precision) ? rellenar(T.precision, { m: enDistancia(punto.precision) }) : null].filter(Boolean).join(' · ');
}

function botonDeCopiar(punto, foco) {
  return boton(rellenar(T.copiarCoordenadas, { hora: cuando(punto.en) }), () => void trebello.ui.copy(coordenadas(punto)), { clase: 'icono', simbolo: 'copy', foco });
}

function bloqueDeUltima(punto) {
  return [
    planoDePuntos([punto], rellenar(T.planoUltima, { hora: cuando(punto.en) })),
    el('div', { class: 'ct-fila' }, el('div', { class: 'ct-textos' }, el('strong', {}, textoDePosicion(punto)), el('span', { class: 'ct-apoyo', translate: 'no' }, coordenadas(punto))), botonDeCopiar(punto, 'copiar-ultima')),
  ];
}

function lineaDeSeguimiento(dispositivo, estado, perdido) {
  if (!responde(dispositivo.id)) return null;
  if (perdido) return nota('route', T.recorridoPorPerdido, '', 'status');
  const fase = faseDeSeguimiento(dispositivo, estado);
  if (fase === 'activo') return nota('route', rellenar(T.recorridoActivo, { hora: cuando(dispositivo.data.seguimiento.desde) }), 'bien', 'status');
  if (fase === 'pendiente') return nota('send', T.recorridoPendiente, 'pendiente', 'status');
  return fase === 'quitando' ? nota('send', T.recorridoQuitando, 'pendiente', 'status') : null;
}

function botonDeSeguimiento(dispositivo) {
  const { id } = dispositivo;
  const anterior = dispositivo.data.seguimiento;
  const activo = Boolean(anterior && anterior.activo);
  const pedido = activo ? { ...anterior, activo: false } : { activo: true, id: nuevoId(), desde: Date.now() };
  return boton(activo ? T.recorridoQuitar : T.recorridoActivar, () => void pedirCambio(id, 'seguimiento', pedido), { simbolo: 'route', foco: 'd-seguimiento', inactivo: enviando.has(`seguimiento-${id}`) });
}

function avisoDeCarga(actual) {
  if (actual.fallo) return el('div', { class: 'ct-grupo', role: 'alert' }, nota('cloud-off', actual.fallo, 'pendiente'), boton(T.reintentar, () => void cargarSitio(actual), { simbolo: 'refresh-cw', foco: 'sitio-reintentar' }));
  return actual.puntos ? null : el('p', { class: 'ct-apoyo', role: 'status' }, T.cargando);
}

function seccionDeUbicacion(dispositivo) {
  const { id } = dispositivo;
  if (!puede('ubicaciones', 'read')) return null;
  const actual = sitioDe(id);
  const estado = estadoDe(id);
  const punto = ultimaPosicion(actual.puntos || [], datos.ordenes, id);
  const perdido = faseDePerdido(dispositivo, estado, datos.avisos).fase === 'aplicado';
  const ordena = puedeOrdenar(id);
  const guarda = Boolean(dispositivo.data.seguimiento && dispositivo.data.seguimiento.activo);
  return el(
    'section',
    { class: 'ct-tarjeta', 'data-seccion': 'ubicacion' },
    el('h3', {}, T.permiso_ubicacion),
    punto ? bloqueDeUltima(punto) : null,
    avisoDeCarga(actual) || (punto ? null : nota('map-pin', T.sinPosiciones)),
    ordena ? el('div', { class: 'ct-grupo', 'data-orden': 'ubicar' }, botonDeOrden(id, 'ubicar', 'locate-fixed', 'principal'), lineaDeAccion(id, 'ubicar')) : null,
    lineaDeSeguimiento(dispositivo, estado, perdido),
    ordena || (guarda && puede('dispositivos', 'update')) ? botonDeSeguimiento(dispositivo) : null,
    actual.dias.length ? boton(T.verRecorrido, () => void abrir(`d/${id}/recorrido`), { simbolo: 'calendar', foco: 'd-recorrido' }) : null,
    nota('eye', T.ubicacionSeVe),
  );
}

async function resultadosPorBorrar(id, dia) {
  if (!puede('ordenes', 'update')) return [];
  const estado = estadoDe(id);
  const zona = estado ? estado.data.zonaHoraria : undefined;
  const localizadas = await trebello.records.listAll('ordenes', { where: { dispositivo: id, tipo: 'ubicar' } });
  return localizadas
    .filter(({ data }) => posicionValida(data.resultado) && (!dia || diaDe(data.resultado.en, zona) === dia))
    .map((orden) => ({ op: 'update', collection: 'ordenes', id: orden.id, expectedVersion: orden.version, data: { resultado: null } }));
}

async function borrarPosiciones(id, dia) {
  const pregunta = rellenar(dia ? T.borrarDiaPregunta : T.borrarTodoPregunta, { nombre: nombreDe('dispositivos', id), dia: dia ? diaLargo(dia) : '' });
  if (!(await trebello.ui.confirm(pregunta, { tone: 'danger', confirm: T.borrar }))) return;
  let registros;
  let resultados;
  try {
    resultados = await resultadosPorBorrar(id, dia);
    registros = await trebello.records.listAll('ubicaciones', { where: { dispositivo: id, ...(dia ? { dia } : {}) } });
  } catch (error) {
    trebello.ui.toast(textoDeFallo(error), 'danger');
    return;
  }
  const pasos = [...registros.map((registro) => ({ op: 'delete', collection: 'ubicaciones', id: registro.id })), ...resultados];
  for (const lote of enLotes(pasos)) if (!(await enviarYAvisar(lote)).hecho) break;
  olvidarSitio();
  await abrir(`d/${id}`);
}

function vistaDeRecorrido(id, pedido) {
  const dispositivo = porId('dispositivos', id);
  if (!dispositivo || !puede('ubicaciones', 'read')) return vistaDeDispositivo(id);
  const actual = sitioDe(id, pedido || null);
  const { puntos, dia, dias } = actual;
  const elegir = el('select', { class: 'ct-campo', onchange: () => void abrir(`d/${id}/recorrido`, { dia: elegir.value }), 'data-foco': 'recorrido-dia' }, [...new Set([...(dia ? [dia] : []), ...dias])].sort().reverse().map((valor) => el('option', { value: valor, selected: valor === dia }, diaLargo(valor))));
  const recientes = [...(puntos || [])].reverse();
  const resumen = recientes.length ? rellenar(T.recorridoResumen, { desde: hora(puntos[0].en), hasta: hora(recientes[0].en), n: puntos.length }) : '';
  return [
    cabecera(rellenar(T.recorridoDe, { nombre: dispositivo.data.nombre }), `d/${id}`),
    sinConexion(),
    dia ? el('label', { class: 'ct-etiqueta' }, T.dia, elegir) : null,
    avisoDeCarga(actual),
    puntos && !puntos.length ? nota('map-pin', T.sinPosiciones) : null,
    recientes.length
      ? [
          el('section', { class: 'ct-tarjeta' }, planoDePuntos(puntos, resumen), el('p', {}, resumen), nota('route', T.recorridoLeyenda)),
          el('h3', {}, T.posiciones),
          el('ul', { class: 'ct-lista ct-tarjeta' }, recientes.slice(0, posicionesVisibles).map((punto) => el('li', { class: 'ct-app', 'data-posicion': punto.en }, el('span', { class: 'ct-textos' }, el('span', {}, [hora(punto.en), Number.isFinite(punto.precision) ? rellenar(T.precision, { m: enDistancia(punto.precision) }) : null].filter(Boolean).join(' · ')), el('span', { class: 'ct-apoyo', translate: 'no' }, coordenadas(punto))), botonDeCopiar(punto, `copiar-${punto.en}`)))),
          recientes.length > posicionesVisibles
            ? boton(T.verMas, () => {
                posicionesVisibles += POSICIONES_POR_PAGINA;
                pintar();
              }, { clase: 'ancho', foco: 'mas' })
            : null,
        ]
      : null,
    puede('ubicaciones', 'delete') && dias.length
      ? el(
          'section',
          { class: 'ct-tarjeta' },
          nota('clock', T.recorridoGuarda),
          recientes.length ? boton(T.borrarDia, () => void borrarPosiciones(id, dia), { clase: 'peligro', simbolo: 'trash', foco: 'borrar-dia' }) : null,
          boton(T.borrarTodo, () => void borrarPosiciones(id, null), { clase: 'peligro', simbolo: 'trash', foco: 'borrar-todo' }),
        )
      : null,
  ];
}

trebello.on('change', ({ collection }) => {
  if (collection !== 'ubicaciones') return;
  clearTimeout(esperaDeSitio);
  esperaDeSitio = setTimeout(() => {
    if (sitio) void cargarSitio(sitio);
  }, 500);
});
