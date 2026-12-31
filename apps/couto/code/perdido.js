function lineaDePerdido(dispositivo) {
  const { fase, en } = faseDePerdido(dispositivo, estadoDe(dispositivo.id), datos.avisos);
  if (!responde(dispositivo.id) && (fase === 'quitando' || liberacionPara(dispositivo.id))) return null;
  if (fase === 'pendiente') return nota('send', T.perdidoPendiente, 'pendiente', 'status');
  if (fase === 'aplicado') return nota('map-pinned', T.perdidoAplicado, 'fallo', 'status');
  if (fase === 'abierto') return nota('lock-open', rellenar(T.perdidoAbierto, { hora: cuando(en) }), 'pendiente', 'status');
  return fase === 'quitando' ? nota('send', T.perdidoQuitando, 'pendiente', 'status') : null;
}

function quitarPerdido(id) {
  return pedirCambio(id, 'perdido', { ...porId('dispositivos', id).data.perdido, activo: false });
}

function pedirPerdido(id) {
  const { nombre } = porId('dispositivos', id).data;
  const mensaje = el('textarea', { class: 'ct-campo', rows: '3', maxlength: String(MENSAJE_MAXIMO), 'aria-describedby': 'ct-perdido-mensaje' });
  const telefono = el('input', { class: 'ct-campo', type: 'tel', inputmode: 'tel', autocomplete: 'off', maxlength: String(TELEFONO_MAXIMO), 'aria-describedby': 'ct-perdido-telefono' });
  const fallo = el('div', { 'aria-live': 'assertive' });
  const activar = async () => {
    const { campos, fallo: campo } = datosDePerdido(mensaje.value, telefono.value);
    mensaje.toggleAttribute('aria-invalid', campo === 'mensaje');
    telefono.toggleAttribute('aria-invalid', campo === 'telefono');
    fallo.replaceChildren(...(campo ? [nota('octagon-exclamation-point', T[`perdidoFallo_${campo}`], 'fallo')] : []));
    if (campo) return (campo === 'mensaje' ? mensaje : telefono).focus();
    if (!(await trebello.ui.confirm(rellenar(T.perdidoPregunta, { nombre }), { tone: 'danger', confirm: T.perdidoActivar }))) return;
    const { hecho } = await pedirCambio(id, 'perdido', { activo: true, id: nuevoId(), desde: Date.now(), ...campos });
    if (hecho) await cerrarHoja(panel);
  };
  const panel = hoja(
    rellenar(T.perdidoTitulo, { nombre }),
    el(
      'div',
      { class: 'ct-form' },
      el('p', {}, T.perdidoTexto),
      el('label', { class: 'ct-etiqueta' }, el('span', {}, T.perdidoMensaje), mensaje, el('span', { class: 'ct-apoyo', id: 'ct-perdido-mensaje' }, T.perdidoMensajeAyuda)),
      el('label', { class: 'ct-etiqueta' }, el('span', {}, T.perdidoTelefono), telefono, el('span', { class: 'ct-apoyo', id: 'ct-perdido-telefono' }, T.perdidoTelefonoAyuda)),
      nota('eye', T.perdidoSeVe),
      fallo,
      boton(T.perdidoActivar, () => void activar(), { clase: 'peligro ancho', simbolo: 'map-pinned', foco: 'perdido-confirmar' }),
    ),
  );
}

function seccionDePerdido(dispositivo) {
  const { id } = dispositivo;
  const { fase } = faseDePerdido(dispositivo, estadoDe(id), datos.avisos);
  const edita = puede('dispositivos', 'update');
  const manda = edita && responde(id);
  const encendido = ['pendiente', 'aplicado', 'abierto'].includes(fase);
  if (!encendido && !manda && (fase === 'apagado' || !responde(id))) return null;
  const { mensaje, telefono } = dispositivo.data.perdido || {};
  const inactivo = enviando.has(`perdido-${id}`);
  return el(
    'section',
    { class: `ct-tarjeta ${fase === 'aplicado' ? 'perdido' : ''}`.trim(), 'data-seccion': 'perdido' },
    el('h3', {}, T.situacion_perdido),
    encendido ? null : el('p', { class: 'ct-apoyo' }, T.perdidoTexto),
    lineaDePerdido(dispositivo),
    encendido && mensaje ? el('p', { class: 'ct-largo' }, `«${mensaje}»`) : null,
    encendido && telefono ? el('p', {}, telefono) : null,
    edita && encendido ? boton(T.perdidoQuitar, () => void quitarPerdido(id), { clase: 'principal', simbolo: 'check', foco: 'd-perdido-quitar', inactivo }) : null,
    manda && (!encendido || fase === 'abierto') ? boton(fase === 'abierto' ? T.perdidoOtraVez : T.perdidoActivar, () => pedirPerdido(id), { clase: 'peligro', simbolo: 'map-pinned', foco: 'd-perdido', inactivo }) : null,
  );
}
