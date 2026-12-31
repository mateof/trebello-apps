const COLORES = ['teal', 'sky', 'violet', 'amber', 'rose', 'green'];
const alta = { hijo: '', nombreHijo: '', nombre: '', tipo: 'movil', error: '', ocupado: false };

function pasoDeAlta(consulta) {
  if (!consulta.d || !porId('dispositivos', consulta.d)) return 0;
  const paso = { instalar: 1, vincular: 2, listo: 3 }[consulta.paso];
  return paso || 1;
}

function vistaDeAlta(consulta) {
  const paso = pasoDeAlta(consulta);
  const dispositivo = porId('dispositivos', consulta.d);
  const titulos = [T.pasoQuien, T.pasoInstalar, T.pasoVincular, T.pasoListo];
  const cuerpos = [altaQuien, altaInstalar, altaVincular, altaListo];
  return [
    cabecera(T.anadir),
    el('ol', { class: 'ct-asistente' }, titulos.map((titulo, indice) => el('li', { class: indice < paso ? 'hecho' : indice === paso ? 'ahora' : '', 'aria-current': indice === paso ? 'step' : undefined }, titulo))),
    el('section', { class: 'ct-tarjeta' }, cuerpos[paso](dispositivo)),
  ];
}

function altaQuien() {
  if (!alta.hijo && datos.hijos.length && !alta.nombreHijo) alta.hijo = datos.hijos[0].id;
  const nombreHijo = el('input', { class: 'ct-campo', value: alta.nombreHijo, maxlength: '60', autocomplete: 'off', oninput: () => (alta.nombreHijo = nombreHijo.value), 'data-foco': 'alta-hijo' });
  const nombre = el('input', { class: 'ct-campo', value: alta.nombre, maxlength: '60', autocomplete: 'off', placeholder: alta.tipo === 'movil' ? T.ejemploMovil : T.ejemploTableta, oninput: () => (alta.nombre = nombre.value), 'data-foco': 'alta-nombre' });
  const elegir = el('select', { class: 'ct-campo', onchange: () => {
    alta.hijo = elegir.value;
    pintar();
  }, 'data-foco': 'alta-elegir' }, datos.hijos.map((hijo) => el('option', { value: hijo.id, selected: hijo.id === alta.hijo }, hijo.data.nombre)), el('option', { value: '', selected: !alta.hijo }, T.otroHijo));
  const tipo = el('select', { class: 'ct-campo', onchange: () => {
    alta.tipo = tipo.value;
    pintar();
  }, 'data-foco': 'alta-tipo' }, ['movil', 'tableta'].map((valor) => el('option', { value: valor, selected: valor === alta.tipo }, T[`tipo_${valor}`])));
  return [
    el('h2', {}, T.quienTitulo),
    datos.hijos.length ? el('label', { class: 'ct-etiqueta' }, T.quienUsa, elegir) : null,
    alta.hijo ? null : el('label', { class: 'ct-etiqueta' }, T.nombreHijo, nombreHijo),
    el('label', { class: 'ct-etiqueta' }, T.queEs, tipo),
    el('label', { class: 'ct-etiqueta' }, T.nombreDispositivo, nombre),
    alta.error ? nota('circle-question-mark', alta.error, 'fallo', 'alert') : null,
    boton(T.siguiente, () => void crearDispositivo(), { clase: 'principal ancho', foco: 'alta-siguiente', inactivo: alta.ocupado }),
  ];
}

async function crearDispositivo() {
  const nombre = alta.nombre.trim();
  if (!nombre || (!alta.hijo && !alta.nombreHijo.trim())) {
    alta.error = T.faltanNombres;
    return pintar();
  }
  alta.error = '';
  alta.ocupado = true;
  pintar();
  try {
    if (!alta.hijo) {
      const hijo = await enviar([{ op: 'create', collection: 'hijos', data: { nombre: alta.nombreHijo.trim(), color: COLORES[datos.hijos.length % COLORES.length] } }]);
      if (!hijo.hecho) return (alta.error = hijo.texto);
      alta.hijo = hijo.results[0].id;
    }
    const creado = await enviar([{ op: 'create', collection: 'dispositivos', data: { nombre, hijo: alta.hijo, tipo: alta.tipo } }]);
    if (!creado.hecho) return (alta.error = creado.texto);
    Object.assign(alta, { hijo: '', nombreHijo: '', nombre: '', tipo: 'movil' });
    await abrir('anadir', { d: creado.results[0].id, paso: 'instalar' });
  } finally {
    alta.ocupado = false;
    pintar();
  }
}

function altaInstalar(dispositivo) {
  return [
    el('h2', {}, rellenar(T.instalarTitulo, { nombre: dispositivo.data.nombre })),
    nota('shield-check', T.instalarAntes),
    el('ol', { class: 'ct-numeros' }, [T.instalar1, T.instalar2, T.instalar3, T.instalar4].map((texto) => el('li', {}, el('span', {}, texto)))),
    el('div', { class: 'ct-aviso' }, nota('octagon-exclamation-point', T.instalarCopia, 'pendiente')),
    boton(T.yaInstalada, () => void abrir('anadir', { d: dispositivo.id, paso: 'vincular' }), { clase: 'principal ancho', foco: 'alta-instalada' }),
  ];
}

function altaVincular(dispositivo) {
  return [
    el('h2', {}, rellenar(T.vincularTitulo, { nombre: dispositivo.data.nombre })),
    el('p', {}, T.vincularTexto),
    nota('clock', T.vincularCaduca),
    boton(T.verCodigo, () => void vincular(dispositivo.id), { clase: 'principal ancho', simbolo: 'link', foco: 'alta-codigo' }),
    boton(T.atras, () => void abrir('anadir', { d: dispositivo.id, paso: 'instalar' }), { foco: 'alta-atras' }),
  ];
}

async function apagarAntesDeVincular(id) {
  try {
    const registro = await trebello.records.get('dispositivos', id);
    const pasos = registro ? pasosParaApagar(registro) : [];
    return !pasos.length || (await enviarYAvisar(pasos)).hecho;
  } catch (error) {
    trebello.ui.toast(textoDeFallo(error), 'danger');
    return false;
  }
}

async function vincular(id) {
  if (!(await apagarAntesDeVincular(id))) return;
  try {
    const { status } = await trebello.devices.pair(id);
    if (status === 'linked') {
      await cargarEnlaces();
      await abrir('anadir', { d: id, paso: 'listo' });
    } else if (status === 'expired') trebello.ui.toast(T.codigoCaducado, 'danger');
  } catch (error) {
    trebello.ui.toast(error.code === 'forbidden' ? T.sinPermiso : T.noVinculado, 'danger');
  }
}

function altaListo(dispositivo) {
  return [
    el('h2', {}, rellenar(T.listoTitulo, { nombre: dispositivo.data.nombre })),
    estadoDe(dispositivo.id) ? listaDePermisos(dispositivo) : nota('clock', T.esperandoMovil, 'pendiente', 'status'),
    nota('sparkles', T.listoReglas),
    boton(T.ponerReglas, () => void trebello.nav.view('reglas', { query: { o: `d-${dispositivo.id}` } }), { clase: 'principal ancho', simbolo: 'list-checks', foco: 'alta-reglas' }),
    boton(T.irInicio, () => void abrir(''), { foco: 'alta-inicio' }),
  ];
}
