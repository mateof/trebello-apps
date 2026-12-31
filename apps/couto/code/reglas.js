const PAGINA = 50;
const filtros = el('div', { class: 'ct-grupo' });
const lienzo = el('div', { class: 'ct' });
const buscador = el('input', { class: 'ct-campo', type: 'search', placeholder: T.buscarApp, 'aria-label': T.buscarApp });
const lugarBuscador = el('div', { class: 'ct-grupo' }, buscador);
const consultaInicial = (ctx.nav && ctx.nav.query) || {};
let objetivo = null;
let pestana = ['apps', 'horarios', 'total'].includes(consultaInicial.p) ? consultaInicial.p : 'apps';
let filtro = 'todas';
let visibles = PAGINA;
let huellaDeFiltros = '';

const claveDeObjetivo = (valor) => (valor.dispositivo ? `d-${valor.dispositivo}` : `h-${valor.hijo}`);
const editable = () => puede('reglas', 'create') && puede('reglas', 'update') && puede('reglas', 'delete');
const dispositivosDe = (valor) => datos.dispositivos.filter((dispositivo) => (valor.dispositivo ? dispositivo.id === valor.dispositivo : dispositivo.data.hijo === valor.hijo));

function objetivoDe(clave) {
  const id = String(clave || '').slice(2);
  if (String(clave).startsWith('d-')) {
    const dispositivo = porId('dispositivos', id);
    return dispositivo ? { dispositivo: id, hijo: dispositivo.data.hijo } : null;
  }
  return String(clave).startsWith('h-') && porId('hijos', id) ? { hijo: id } : null;
}

function nombreDeObjetivo(valor) {
  return valor.dispositivo ? nombreDe('dispositivos', valor.dispositivo) : rellenar(T.todoDe, { nombre: nombreDe('hijos', valor.hijo) });
}

function objetivosPosibles() {
  return datos.hijos.flatMap((hijo) => {
    const suyos = datos.dispositivos.filter((dispositivo) => dispositivo.data.hijo === hijo.id);
    if (!suyos.length) return [];
    return [{ value: `h-${hijo.id}`, label: rellenar(T.todoDe, { nombre: hijo.data.nombre }), icon: 'user-round' }, ...suyos.map((dispositivo) => ({ value: `d-${dispositivo.id}`, label: dispositivo.data.nombre, icon: dispositivo.data.tipo === 'tableta' ? 'tablet' : 'smartphone' }))];
  });
}

function pintarFiltros() {
  const opciones = objetivosPosibles();
  const huella = JSON.stringify([opciones, claveDeObjetivo(objetivo), pestana]);
  if (huella === huellaDeFiltros) return;
  huellaDeFiltros = huella;
  filtros.replaceChildren(
    ...[
      datos.dispositivos.length > 1
        ? chips(T.paraQuien, opciones, claveDeObjetivo(objetivo), (valor) => {
            objetivo = objetivoDe(valor);
            visibles = PAGINA;
            void recordar('objetivo', valor);
            pintar();
          }, { required: true, scroll: true })
        : null,
      segmentos(T.tipoDeRegla, [{ value: 'apps', label: T.pestanaApps }, { value: 'horarios', label: T.pestanaHorarios }, { value: 'total', label: T.pestanaTotal }], pestana, (valor) => {
        pestana = valor;
        pintar();
      }),
    ].filter(Boolean),
  );
}

function origenDe(item) {
  return item && item.heredada ? rellenar(T.reglaDe, { nombre: nombreDe('hijos', objetivo.hijo) }) : '';
}

function cabeEnLimite(pasos) {
  const altas = pasos.filter((paso) => paso.op === 'create').length;
  const bajas = pasos.filter((paso) => paso.op === 'delete').length;
  return altas <= bajas || dispositivosDe(objetivo).every((dispositivo) => reglasQueRecibe(datos.reglas, dispositivo).length + altas - bajas <= REGLAS_MAXIMAS);
}

async function guardarRegla(panel, pasos, aviso, recargar) {
  if (!pasos.length) return cerrarHoja(panel);
  if (!cabeEnLimite(pasos)) return aviso.replaceChildren(nota('octagon-exclamation-point', T.demasiadasReglas, 'fallo', 'alert'));
  const resultado = await enviar(pasos);
  if (!resultado.hecho) {
    aviso.replaceChildren(nota('octagon-exclamation-point', resultado.texto, 'fallo', 'alert'), ...(resultado.conflicto ? [boton(T.verUltimo, recargar, { simbolo: 'refresh-cw' })] : []));
    return pintar();
  }
  await cerrarHoja(panel);
  trebello.ui.toast(T.guardadoPendiente, 'success');
  return pintar();
}

const ACCESOS = { siempre: 'star', permitida: 'check', bloqueada: 'ban', esencial: 'lock', revisar: 'sparkles' };

function minutosUsados(paquete) {
  const [dispositivo] = dispositivosDe(objetivo);
  if (!objetivo.dispositivo && dispositivosDe(objetivo).length > 1) return null;
  const estado = estadoDe(dispositivo.id);
  const [hoy] = usoDeDias(datos.uso, dispositivo.id, diaDe(Date.now(), estado ? estado.data.zonaHoraria : undefined), 1);
  return hoy.datos && hoy.datos.segundos ? minutosDeSegundos(hoy.datos.segundos[paquete]) : null;
}

function filaDeApp(app, efectivas) {
  const acceso = accesoDe(app, efectivas);
  const limite = efectivas.limites.get(app.paquete);
  const conLimite = limite && textoDeLimite(limite.regla.data) !== T.sinLimite && acceso === 'permitida';
  const usados = minutosUsados(app.paquete);
  const detalle = [conLimite ? textoDeLimite(limite.regla.data) : T[`acceso_${acceso}`], usados === null ? '' : rellenar(T.usadosHoy, { t: enMinutos(usados) }), origenDe(conLimite ? limite : efectivas.accesos.get(app.paquete))].filter(Boolean).join(' · ');
  const nombre = app.nombre || app.paquete;
  return el(
    'li',
    { 'data-paquete': app.paquete },
    el(
      'button',
      { type: 'button', class: 'ct-app', onclick: () => abrirApp(app.paquete), 'data-foco': `app-${app.paquete}` },
      el('span', { class: 'ct-inicial', 'aria-hidden': 'true' }, nombre.slice(0, 1).toUpperCase()),
      el('span', { class: 'ct-textos' }, el('strong', {}, nombre), el('span', { class: 'ct-apoyo' }, detalle)),
      icono(conLimite ? 'hourglass' : ACCESOS[acceso]),
    ),
    acceso === 'revisar' && editable()
      ? el('div', { class: 'ct-opciones' }, boton(T.permitir, () => void revisar(app.paquete, 'permitida'), { clase: 'suave', nombre: `${T.permitir}: ${nombre}`, foco: `si-${app.paquete}` }), boton(T.bloquear, () => void revisar(app.paquete, 'bloqueada'), { nombre: `${T.bloquear}: ${nombre}`, foco: `no-${app.paquete}` }))
      : null,
  );
}

const appDe = (paquete) => aplicacionesDe(datos.inventarios, dispositivosDe(objetivo)).find((app) => app.paquete === paquete);

function limiteActual(efectivas, paquete) {
  const limite = efectivas.limites.get(paquete);
  return { laborable: limite ? limite.regla.data.laborable ?? null : null, finde: limite ? limite.regla.data.finde ?? null : null };
}

async function revisar(paquete, acceso) {
  const pasos = pasosDeApp(datos.reglas, objetivo, appDe(paquete), { acceso, ...limiteActual(reglasEfectivas(datos.reglas, objetivo), paquete) });
  if (!cabeEnLimite(pasos)) trebello.ui.toast(T.demasiadasReglas, 'danger');
  else await enviarYAvisar(pasos, T.guardadoPendiente);
  pintar();
}

function abrirApp(paquete) {
  const lugar = el('div', { class: 'ct-form' });
  const app = appDe(paquete);
  const panel = hoja(app.nombre || paquete, lugar);
  const pintarHoja = () => {
    const base = datos.reglas;
    const efectivas = reglasEfectivas(base, objetivo);
    const inicial = accesoDe(app, efectivas);
    if (inicial === 'esencial') {
      lugar.replaceChildren(nota('lock', T.appEsencial), el('p', { class: 'ct-apoyo' }, paquete));
      return;
    }
    const ajuste = { acceso: inicial === 'revisar' ? 'bloqueada' : inicial, ...limiteActual(efectivas, paquete) };
    const aviso = el('div', { class: 'ct-grupo' });
    const heredados = [efectivas.accesos.get(paquete), efectivas.limites.get(paquete)].filter((item) => item && item.heredada);
    const propias = objetivo.dispositivo ? reglasDe(base, 'dispositivo', objetivo.dispositivo).filter((regla) => regla.data.paquete === paquete) : [];
    const detalle = el('p', { class: 'ct-apoyo' });
    const explicar = () => (detalle.textContent = T[`explica_${ajuste.acceso}`]);
    explicar();
    lugar.replaceChildren(
      ...[
        heredados.length ? nota('user-round', rellenar(T.vieneDe, { nombre: nombreDe('hijos', objetivo.hijo) })) : null,
        editable()
          ? segmentos(T.acceso, [{ value: 'siempre', label: T.acceso_siempre }, { value: 'permitida', label: T.acceso_permitida }, { value: 'bloqueada', label: T.acceso_bloqueada }], ajuste.acceso, (valor) => {
              ajuste.acceso = valor;
              explicar();
            })
          : el('p', {}, T[`acceso_${inicial}`]),
        detalle,
        editable() ? campoDeLimite(T.limitarTiempo, ajuste, (valor) => Object.assign(ajuste, valor)) : el('p', {}, textoDeLimite(ajuste)),
        aviso,
        editable() ? boton(T.guardar, () => void guardarRegla(panel, pasosDeApp(base, objetivo, app, ajuste), aviso, pintarHoja), { clase: 'principal ancho' }) : null,
        editable() && propias.length ? boton(rellenar(T.usarReglaDe, { nombre: nombreDe('hijos', objetivo.hijo) }), () => void guardarRegla(panel, propias.map((regla) => ({ op: 'delete', collection: 'reglas', id: regla.id, expectedVersion: regla.version })), aviso, pintarHoja), { simbolo: 'undo-2' }) : null,
        puede('solicitudes', 'create') ? el('div', { class: 'ct-grupo' }, el('h3', {}, T.extraHoy), dispositivosDe(objetivo).map((dispositivo) => el('div', { class: 'ct-grupo' }, dispositivosDe(objetivo).length > 1 ? el('p', { class: 'ct-apoyo' }, dispositivo.data.nombre) : null, botonesDeExtra(dispositivo, app)))) : null,
        el('p', { class: 'ct-apoyo' }, paquete),
      ].filter(Boolean),
    );
  };
  pintarHoja();
}

function vistaDeApps(efectivas) {
  const apps = aplicacionesDe(datos.inventarios, dispositivosDe(objetivo));
  if (!apps.length) return [el('section', { class: 'ct-tarjeta' }, icono('app-window', 32), el('h2', {}, T.sinInventario), el('p', { class: 'ct-apoyo' }, T.sinInventarioTexto))];
  const con = apps.map((app) => ({ app, acceso: accesoDe(app, efectivas), limite: efectivas.limites.has(app.paquete) && textoDeLimite(efectivas.limites.get(app.paquete).regla.data) !== T.sinLimite }));
  const grupos = {
    todas: () => true,
    revisar: (item) => item.acceso === 'revisar',
    limite: (item) => item.limite && item.acceso === 'permitida',
    bloqueada: (item) => item.acceso === 'bloqueada',
    siempre: (item) => item.acceso === 'siempre' || item.acceso === 'esencial',
  };
  const texto = buscador.value.trim().toLocaleLowerCase(ctx.locale);
  const orden = { revisar: 0, permitida: 1, bloqueada: 2, siempre: 3, esencial: 4 };
  const lista = con.filter(grupos[filtro]).filter(({ app }) => !texto || `${app.nombre} ${app.paquete}`.toLocaleLowerCase(ctx.locale).includes(texto)).sort((a, b) => orden[a.acceso] - orden[b.acceso] || Number(b.limite) - Number(a.limite));
  return [
    el(
      'div',
      { class: 'ct-fila envuelve', role: 'group', 'aria-label': T.filtrar },
      Object.keys(grupos).map((clave) => {
        const cuantas = con.filter(grupos[clave]).length;
        const pulsador = boton(`${T[`filtro_${clave}`]} ${cuantas}`, () => {
          filtro = clave;
          visibles = PAGINA;
          pintar();
        }, { clase: filtro === clave ? 'principal' : '', foco: `filtro-${clave}` });
        pulsador.setAttribute('aria-pressed', String(filtro === clave));
        return pulsador;
      }),
    ),
    lista.length ? el('ul', { class: 'ct-lista ct-tarjeta' }, lista.slice(0, visibles).map(({ app }) => filaDeApp(app, efectivas))) : el('p', { class: 'ct-apoyo', role: 'status' }, texto ? rellenar(T.ningunaCoincide, { texto: buscador.value.trim() }) : T.ningunaAqui),
    lista.length > visibles ? boton(T.verMas, () => {
      visibles += PAGINA;
      pintar();
    }, { clase: 'ancho', foco: 'mas' }) : null,
  ];
}

const SEMANA = ['2024-01-01', '2024-01-02', '2024-01-03', '2024-01-04', '2024-01-05', '2024-01-06', '2024-01-07'];
const nombreDeDia = (dia, estiloDeDia) => new Intl.DateTimeFormat(IDIOMAS, { weekday: estiloDeDia, timeZone: 'UTC' }).format(Date.parse(SEMANA[dia - 1]));

function textoDeDias(dias) {
  if (dias.length === 7) return T.todosLosDias;
  if (dias.length === 5 && !dias.includes(6) && !dias.includes(7)) return T.lunesAViernes;
  if (dias.length === 2 && dias.includes(6) && dias.includes(7)) return T.finDeSemana;
  return new Intl.ListFormat(IDIOMAS).format([...dias].sort((a, b) => a - b).map((dia) => nombreDeDia(dia, 'short')));
}

function vistaDeHorarios(efectivas) {
  const hoy = diaSemana(diaDe(Date.now()));
  const { horarios } = efectivas;
  const tramos = horarios.flatMap(({ regla }) => tramosDelDia(regla.data, hoy).map(([desde, hasta]) => el('i', { class: regla.data.clase, style: `left:${(desde / 14.4).toFixed(2)}%;width:${((hasta - desde) / 14.4).toFixed(2)}%` })));
  return [
    horarios.length
      ? el('section', { class: 'ct-grupo' }, el('h3', {}, T.horariosHoy), el('div', { class: 'ct-dia', role: 'img', 'aria-label': horarios.map(({ regla }) => nombreDeRegla(regla.data)).join('. ') }, tramos), el('div', { class: 'ct-horas', 'aria-hidden': 'true' }, ['00:00', '06:00', '12:00', '18:00', '24:00'].map((texto) => el('span', {}, texto))))
      : el('section', { class: 'ct-tarjeta' }, icono('moon', 32), el('h2', {}, T.sinHorarios), el('p', { class: 'ct-apoyo' }, T.sinHorariosTexto)),
    horarios.length
      ? el(
          'div',
          { class: 'ct-columnas' },
          horarios.map((item) => {
            const { id, data } = item.regla;
            const solape = primerSolape(data, horarios.filter((otro) => otro.regla.id !== id).map((otro) => otro.regla.data));
            return el(
              'article',
              { class: 'ct-tarjeta', 'data-horario': id },
              el('div', { class: 'ct-fila envuelve' }, el('h3', { class: 'ct-crece ct-nombre' }, data.nombre || T[`clase_${data.clase}`]), etiquetaDeEstado(data.clase, data.clase === 'escuela' ? 'school' : 'moon', T[`clase_${data.clase}`])),
              el('p', { class: 'ct-cifra' }, `${data.empieza}–${data.termina}`),
              el('p', { class: 'ct-apoyo' }, [textoDeDias(data.dias || []), acabaAlDiaSiguiente(data) ? T.diaSiguiente : '', origenDe(item)].filter(Boolean).join(' · ')),
              solape ? nota('calendar-clock', textoDeSolape(solape), 'pendiente') : null,
              editable() && !item.heredada ? boton(T.cambiar, () => abrirHorario(id), { simbolo: 'pencil', nombre: `${T.cambiar}: ${data.nombre || T[`clase_${data.clase}`]}`, foco: `horario-${id}` }) : null,
            );
          }),
        )
      : null,
    editable() ? boton(T.nuevoHorario, () => abrirHorario(null), { clase: 'ancho', simbolo: 'plus', foco: 'horario-nuevo' }) : null,
  ];
}

const textoDeSolape = ({ otro, desde, hasta }) => rellenar(T.solape, { nombre: otro.nombre || T[`clase_${otro.clase}`], desde, hasta });

function abrirHorario(id) {
  const lugar = el('div', { class: 'ct-form' });
  const panel = hoja(id ? T.cambiarHorario : T.nuevoHorario, lugar);
  const pintarHoja = () => {
    const regla = id ? porId('reglas', id) : null;
    if (id && !regla) return lugar.replaceChildren(nota('octagon-exclamation-point', T.reglaBorrada, 'fallo', 'alert'));
    const previo = regla ? regla.data : { clase: 'descanso', dias: [1, 2, 3, 4, 5, 6, 7], empieza: '21:30', termina: '07:30', permitidas: [] };
    const ajuste = { nombre: previo.nombre || '', clase: previo.clase, dias: [...(previo.dias || [])], empieza: previo.empieza, termina: previo.termina, permitidas: [...(previo.permitidas || [])] };
    const aviso = el('div', { class: 'ct-grupo' });
    const consejo = el('div', { class: 'ct-grupo', role: 'status' });
    const aconsejar = () => {
      if (!ajuste.empieza || !ajuste.termina) return consejo.replaceChildren();
      const otros = reglasEfectivas(datos.reglas, objetivo).horarios.filter((item) => item.regla.id !== id).map((item) => item.regla.data);
      const solape = primerSolape(ajuste, otros);
      return consejo.replaceChildren(...[acabaAlDiaSiguiente(ajuste) ? nota('moon', T.diaSiguiente) : null, solape ? nota('calendar-clock', textoDeSolape(solape), 'pendiente') : null].filter(Boolean));
    };
    const nombre = el('input', { class: 'ct-campo', value: ajuste.nombre, maxlength: '60', placeholder: T.ejemploHorario, oninput: () => (ajuste.nombre = nombre.value) });
    const campoDeHora = (texto, campo) => {
      const control = el('input', { class: 'ct-campo', type: 'time', value: ajuste[campo], required: true, oninput: () => {
        ajuste[campo] = control.value;
        aconsejar();
      } });
      return el('label', { class: 'ct-etiqueta' }, texto, control);
    };
    const dias = chips(T.dias, [1, 2, 3, 4, 5, 6, 7].map((dia) => ({ value: String(dia), label: nombreDeDia(dia, 'short') })), ajuste.dias.map(String), (valor) => {
      ajuste.dias = valor.map(Number).sort((a, b) => a - b);
      aconsejar();
    }, { multiple: true });
    const guardar = () => {
      if (!ajuste.dias.length) return aviso.replaceChildren(nota('octagon-exclamation-point', T.faltaDia, 'fallo', 'alert'));
      if (!ajuste.empieza || !ajuste.termina) return aviso.replaceChildren(nota('octagon-exclamation-point', T.faltaHora, 'fallo', 'alert'));
      const contenido = { ...ajuste, nombre: ajuste.nombre.trim() || T[`clase_${ajuste.clase}`] };
      const paso = regla ? { op: 'update', collection: 'reglas', id, expectedVersion: regla.version, data: contenido } : { op: 'create', collection: 'reglas', data: { ...contenido, tipo: 'horario', activa: true, ...ambitoDe(objetivo) } };
      return void guardarRegla(panel, [paso], aviso, pintarHoja);
    };
    const apps = aplicacionesDe(datos.inventarios, dispositivosDe(objetivo)).filter((app) => !app.esencial);
    aconsejar();
    return lugar.replaceChildren(
      ...[
        segmentos(T.claseDeHorario, [{ value: 'descanso', label: T.clase_descanso, icon: 'moon' }, { value: 'escuela', label: T.clase_escuela, icon: 'school' }], ajuste.clase, (valor) => (ajuste.clase = valor)),
        el('label', { class: 'ct-etiqueta' }, T.nombreHorario, nombre),
        el('div', { class: 'ct-etiqueta' }, T.dias, dias),
        el('div', { class: 'ct-dos' }, campoDeHora(T.empieza, 'empieza'), campoDeHora(T.termina, 'termina')),
        consejo,
        nota('shield-check', T.siempreLlamadas),
        apps.length ? el('details', {}, el('summary', { class: 'ct-casilla' }, T.appsPermitidas), apps.map((app) => casilla(app.nombre || app.paquete, ajuste.permitidas.includes(app.paquete), (si) => (ajuste.permitidas = si ? [...ajuste.permitidas, app.paquete] : ajuste.permitidas.filter((otra) => otra !== app.paquete))))) : null,
        aviso,
        boton(T.guardar, guardar, { clase: 'principal ancho' }),
        regla ? boton(T.borrarHorario, () => void guardarRegla(panel, [{ op: 'delete', collection: 'reglas', id, expectedVersion: regla.version }], aviso, pintarHoja), { clase: 'peligro', simbolo: 'trash' }) : null,
      ].filter(Boolean),
    );
  };
  pintarHoja();
}

const ambitoDe = (valor) => (valor.dispositivo ? { dispositivo: valor.dispositivo } : { hijo: valor.hijo });

function pasoDeRegla(item, tipo, contenido) {
  if (item && !item.heredada) return { op: 'update', collection: 'reglas', id: item.regla.id, expectedVersion: item.regla.version, data: contenido };
  return { op: 'create', collection: 'reglas', data: { ...ambitoDe(objetivo), tipo, activa: true, ...contenido } };
}

function abrirTotal() {
  const lugar = el('div', { class: 'ct-form' });
  const panel = hoja(T.tiempoTotal, lugar);
  const pintarHoja = () => {
    const { total } = reglasEfectivas(datos.reglas, objetivo);
    const ajuste = { laborable: total ? total.regla.data.laborable ?? null : null, finde: total ? total.regla.data.finde ?? null : null };
    const aviso = el('div', { class: 'ct-grupo' });
    lugar.replaceChildren(
      ...[
        el('p', { class: 'ct-apoyo' }, T.totalTexto),
        campoDeLimite(T.limitarTiempo, ajuste, (valor) => Object.assign(ajuste, valor)),
        aviso,
        boton(T.guardar, () => void guardarRegla(panel, [pasoDeRegla(total, 'total', { ...ajuste })], aviso, pintarHoja), { clase: 'principal ancho' }),
        objetivo.dispositivo && total && !total.heredada ? boton(rellenar(T.usarReglaDe, { nombre: nombreDe('hijos', objetivo.hijo) }), () => void guardarRegla(panel, [{ op: 'delete', collection: 'reglas', id: total.regla.id, expectedVersion: total.regla.version }], aviso, pintarHoja), { simbolo: 'undo-2' }) : null,
      ].filter(Boolean),
    );
  };
  pintarHoja();
}

async function cambiarNuevas(valor) {
  const { nuevas } = reglasEfectivas(datos.reglas, objetivo);
  await enviarYAvisar([pasoDeRegla(nuevas, 'nuevas', { nuevas: valor })], T.guardadoPendiente);
  pintar();
}

function vistaDeTotal(efectivas) {
  const { total, nuevas } = efectivas;
  const valor = nuevas ? nuevas.regla.data.nuevas : 'bloquear';
  return [
    el(
      'div',
      { class: 'ct-columnas' },
      el(
        'section',
        { class: 'ct-tarjeta' },
        el('h3', {}, T.tiempoTotal),
        el('p', { class: 'ct-cifra' }, total ? textoDeLimiteCorto(total.regla.data) : T.sinLimite),
        total && total.regla.data.laborable !== total.regla.data.finde ? el('p', {}, textoDeLimite(total.regla.data)) : null,
        el('p', { class: 'ct-apoyo' }, [T.totalTexto, origenDe(total)].filter(Boolean).join(' ')),
        editable() ? boton(T.cambiar, abrirTotal, { simbolo: 'pencil', nombre: `${T.cambiar}: ${T.tiempoTotal}`, foco: 'total' }) : null,
      ),
      el(
        'section',
        { class: 'ct-tarjeta' },
        el('h3', {}, T.appsNuevas),
        etiquetaDeEstado(valor === 'bloquear' ? 'pendiente' : 'libre', valor === 'bloquear' ? 'shield-check' : 'check', T[`nuevas_${valor}`]),
        el('p', { class: 'ct-apoyo' }, [T[`explica_nuevas_${valor}`], origenDe(nuevas)].filter(Boolean).join(' ')),
        editable() ? boton(valor === 'bloquear' ? T.permitirNuevas : T.bloquearNuevas, () => void cambiarNuevas(valor === 'bloquear' ? 'permitir' : 'bloquear'), { foco: 'nuevas' }) : null,
      ),
    ),
  ];
}

function textoDeLimiteCorto(regla) {
  const hoy = limiteDelDia(regla, diaDe(Date.now()));
  return hoy === null ? T.sinLimite : enMinutos(hoy);
}

function pintar() {
  if (!datos.dispositivos.length) {
    filtros.replaceChildren();
    huellaDeFiltros = '';
    lugarBuscador.hidden = true;
    pintarEn(lienzo, el('section', { class: 'ct-tarjeta' }, icono('list-checks', 32), el('h2', {}, T.sinDispositivos), el('p', { class: 'ct-apoyo' }, T.sinDispositivosTexto), boton(T.irInicio, () => void trebello.nav.view('inicio'), { foco: 'inicio' })));
    return;
  }
  objetivo = (objetivo && objetivoDe(claveDeObjetivo(objetivo))) || objetivoDe(datos.dispositivos.length > 1 ? `h-${dispositivosEnOrden()[0].data.hijo}` : `d-${datos.dispositivos[0].id}`);
  pintarFiltros();
  const efectivas = reglasEfectivas(datos.reglas, objetivo);
  lugarBuscador.hidden = pestana !== 'apps' || !aplicacionesDe(datos.inventarios, dispositivosDe(objetivo)).length;
  const vistas = { apps: vistaDeApps, horarios: vistaDeHorarios, total: vistaDeTotal };
  const pendientes = dispositivosDe(objetivo).filter((dispositivo) => cambiosPendientes(datos.reglas, dispositivo, estadoDe(dispositivo.id)));
  pintarEn(
    lienzo,
    ...[
      sinConexion(),
      ...pendientes.map((dispositivo) => nota('clock', `${dispositivo.data.nombre}: ${plural(cambiosPendientes(datos.reglas, dispositivo, estadoDe(dispositivo.id)), T.unCambio, T.variosCambios)}`, 'pendiente', 'status')),
      editable() ? null : nota('eye', T.soloLectura),
      ...vistas[pestana](efectivas),
      editable() && efectivas.lista.length && datos.dispositivos.length > 1 ? boton(T.copiarTitulo, () => abrirCopia(objetivo), { clase: 'ancho', simbolo: 'copy', foco: 'copiar' }) : null,
    ].filter(Boolean),
  );
}

buscador.addEventListener('input', () => {
  visibles = PAGINA;
  pintar();
});

void arrancar(['hijos', 'dispositivos', 'reglas', 'estados', 'inventarios', 'uso'], () => {
  if (!lienzo.isConnected) trebello.root.replaceChildren(el('div', { class: 'ct' }, filtros, lugarBuscador, lienzo));
  pintar();
}).then(async () => {
  const guardado = consultaInicial.o || (await trebello.prefs.get('objetivo').catch(() => null));
  const elegido = objetivoDe(guardado);
  if (!elegido) return;
  objetivo = elegido;
  pintar();
});
