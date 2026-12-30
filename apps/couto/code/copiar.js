function abrirCopia(origen) {
  const destinos = dispositivosEnOrden().filter((dispositivo) => dispositivo.id !== origen.dispositivo);
  let elegido = destinos[0];
  let copiando = false;
  let fallo = '';
  const lugar = el('div', { class: 'ct-form' });
  const panel = hoja(T.copiarTitulo, lugar);
  const objetivoDe = (dispositivo) => ({ dispositivo: dispositivo.id, hijo: dispositivo.data.hijo });
  const copiar = async () => {
    copiando = true;
    fallo = '';
    pintarCopia();
    const { altas, cambios, borrados } = planDeCopia(datos.reglas, origen, objetivoDe(elegido));
    for (const lote of enLotes([...altas, ...cambios, ...borrados])) {
      const resultado = await enviar(lote);
      if (!resultado.hecho) {
        copiando = false;
        fallo = `${resultado.texto} ${T.copiaIncompleta}`;
        return pintarCopia();
      }
    }
    const { nombre } = elegido.data;
    await cerrarHoja(panel);
    trebello.ui.toast(rellenar(T.copiaHecha, { nombre }), 'success');
    return pintar();
  };
  const pintarCopia = () => {
    const plan = planDeCopia(datos.reglas, origen, objetivoDe(elegido));
    const elegir = el('select', { class: 'ct-campo', disabled: copiando, onchange: () => {
      elegido = porId('dispositivos', elegir.value);
      pintarCopia();
    } }, destinos.map((dispositivo) => el('option', { value: dispositivo.id, selected: dispositivo.id === elegido.id }, `${nombreDe('hijos', dispositivo.data.hijo)} · ${dispositivo.data.nombre}`)));
    const grupo = (titulo, reglas) => (reglas.length ? el('details', {}, el('summary', { class: 'ct-casilla' }, `${titulo} (${reglas.length})`), el('ul', { class: 'ct-apoyo' }, reglas.map((regla) => el('li', {}, nombreDeRegla(regla))))) : null);
    const total = plan.altas.length + plan.cambios.length + plan.borrados.length;
    const quedarian = reglasQueRecibe(datos.reglas, elegido).length + plan.altas.length - plan.borrados.length;
    const lleno = quedarian > REGLAS_MAXIMAS;
    lugar.replaceChildren(
      ...[
        el('p', {}, rellenar(T.copiarDesde, { nombre: nombreDeObjetivo(origen) })),
        el('label', { class: 'ct-etiqueta' }, T.copiarA, elegir),
        grupo(T.seAnaden, plan.altas.map((paso) => paso.data)),
        grupo(T.seCambian, plan.cambios.map((paso) => paso.data)),
        grupo(T.seBorran, plan.borrados.map((paso) => porId('reglas', paso.id).data)),
        total ? null : nota('check', T.yaIguales, 'bien'),
        lleno ? nota('octagon-exclamation-point', T.demasiadasReglas, 'fallo') : null,
        fallo ? nota('octagon-exclamation-point', fallo, 'fallo', 'alert') : null,
        boton(copiando ? T.copiando : T.copiar, () => void copiar(), { clase: 'principal ancho', simbolo: 'copy', inactivo: copiando || !total || lleno }),
      ].filter(Boolean),
    );
  };
  pintarCopia();
}
