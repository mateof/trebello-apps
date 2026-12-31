const Pasatiempos = (() => {
  const { el, svg, dibujo, texto, cuantos, hay, anunciar, rico } = Nucleo;
  const ORDEN = ['sudoku', 'nonogramas', 'buscaminas', 'dosmil', 'parejas', 'klondike', 'spider', 'cartablanca', 'palabradia', 'sopa'];
  const PESTANAS = [['jugar', 'rejilla'], ['hoy', 'calendario'], ['tabla', 'trofeo'], ['mias', 'estrella']];
  const PERIODOS = ['hoy', 'semana', 'siempre'];
  const PENALIZACION = 20000;
  const FORMATO = 1;
  const TOPE_DE_FICHA = 700;
  const ICONOS = {
    rejilla: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
    calendario: '<rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16"/><path d="M8.5 3.5v4"/><path d="M15.5 3.5v4"/><path d="m9 15 2.2 2.2L15.5 13"/>',
    estrella: '<path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9l-5.2 2.8 1-5.9L3.5 9.7l5.9-.8z"/>',
    fuego: '<path d="M12 3c.5 3.5 5.5 5.5 5.5 11a5.5 5.5 0 0 1-11 0c0-2 .8-3.4 2-4.5.3 1.4 1 2.2 1.9 2.5C10.2 9 10.5 5.5 12 3z"/>',
    deshacer: '<path d="M8.5 5 4 9.5 8.5 14"/><path d="M4 9.5h9.5a5.5 5.5 0 0 1 0 11H9"/>',
    lapiz: '<path d="m5 19 1-4.5L16.5 4 20 7.5 9.5 18z"/><path d="m14 6.5 3.5 3.5"/>',
    goma: '<path d="m8.5 19-4.3-4.3a1.5 1.5 0 0 1 0-2.1L12.7 4.2a1.5 1.5 0 0 1 2.1 0l5 5a1.5 1.5 0 0 1 0 2.1L12 19z"/><path d="m8.5 8.5 7 7"/><path d="M8.5 19H20"/>',
    aspa: '<path d="m6 6 12 12"/><path d="M18 6 6 18"/>',
    bloque: '<rect x="5" y="5" width="14" height="14" rx="2" fill="currentColor"/>',
    pala: '<path d="M12 3v10"/><path d="M9 3h6"/><path d="M7.5 13h9v3a4.5 4.5 0 0 1-9 0z" fill="currentColor"/>',
    lupa: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/>',
    varita: '<path d="m5 19 9-9"/><path d="M16 3.5v4"/><path d="M14 5.5h4"/><path d="M19.5 10.5v3"/><path d="M18 12h3"/><path d="M8.5 5v2.5"/><path d="M7.2 6.2h2.6"/>',
  };
  const complementos = new Map();
  let raiz = null;
  let pantalla = null;
  let partida = null;
  let plena = false;
  let hoy = Azar.dia();
  let retos = {};
  let rachaGuardada = null;
  let retosAlDia = Promise.resolve();
  let abriendoFicha = false;
  let diasHechos = new Set();
  let ajustes = {};
  let niveles = new Map();
  let pestana = 'jugar';
  let filtro = { juego: null, periodo: 'hoy' };
  const guardadas = new Map();

  const icono = (nombre, opciones = {}) => {
    if (!ICONOS[nombre]) return Nucleo.icono(nombre, opciones);
    const { tam = 20, grosor = 2 } = opciones;
    return dibujo(`<svg viewBox="0 0 24 24" width="${tam}" height="${tam}" fill="none" stroke="currentColor" stroke-width="${grosor}" stroke-linecap="round" stroke-linejoin="round" class="mz-ico" aria-hidden="true">${ICONOS[nombre]}</svg>`);
  };

  const de = (juego) => complementos.get(juego);
  const juegos = () => [...ORDEN.filter((id) => complementos.has(id)), ...[...complementos.keys()].filter((id) => !ORDEN.includes(id))];
  const titulo = (juego) => texto(`${juego}.titulo`);
  const nivelDe = (juego, nivel) => de(juego)?.niveles.find((uno) => uno.id === nivel);
  const rotuloDeNivel = (juego, nivel) => nivelDe(juego, nivel)?.etiqueta ?? texto(`p.nivel.${nivel}`);
  const medidaDe = (juego) => ({ por: 'tiempo', ...(de(juego)?.medida ?? {}) });
  const nivelDelReto = (juego, dia = hoy) => {
    const { diario, niveles: posibles } = de(juego);
    return (typeof diario === 'function' ? diario(dia, Azar.diaDeLaSemana(dia)) : diario) ?? posibles[0].id;
  };
  const idiomaDe = (juego) => (de(juego).porIdioma ? texto('p.idioma') : undefined);
  const versionDe = (juego) => `${FORMATO}.${de(juego).version ?? 1}`;
  const conColor = (juego) => ({ '--j': de(juego)?.color ?? '#3b6fd4' });

  function registrar(id, complemento) {
    complementos.set(id, complemento);
  }

  function escribirMedida(juego, valor) {
    if (valor === null || valor === undefined) return texto('p.sindato');
    const medida = medidaDe(juego);
    if (medida.formato) return medida.formato(valor);
    return medida.por === 'tiempo' ? Reloj.formato(valor * 1000) : trebello.format.number(valor);
  }

  function portada(juego) {
    if (!guardadas.has(juego)) guardadas.set(juego, `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240" width="640" height="480">${de(juego).portada()}</svg>`)}`);
    return el('img', { src: guardadas.get(juego), alt: '', draggable: 'false', width: 320, height: 240 });
  }

  const boton = ({ etiqueta, dibujo: nombre, clase = '', alPulsar, ...resto }) => el('button', { type: 'button', class: `mz-boton ${clase}`, onclick: alPulsar, ...resto }, nombre ? icono(nombre) : null, etiqueta);

  function avisar(mensaje, tono = 'info') {
    anunciar(mensaje, tono === 'danger');
    Promise.resolve(trebello.ui.toast(mensaje, tono)).catch(() => {});
  }

  async function entrarPlena() {
    if (plena || !trebello.sdk?.has?.('ui.overlay')) return;
    const alto = document.body.getBoundingClientRect().height;
    try {
      if ((await trebello.ui.overlay(true)) === false) return;
    } catch {
      return;
    }
    document.body.style.minHeight = `${Math.round(alto)}px`;
    ponerPlena(true);
  }

  function ponerPlena(valor) {
    plena = valor;
    raiz.classList.toggle('pt-plena', valor);
    if (!valor) document.body.style.minHeight = '';
    medir();
  }

  function salirPlena() {
    if (!plena) return;
    ponerPlena(false);
    Promise.resolve(trebello.ui.overlay(false)).catch(() => {});
  }

  function medir() {
    const vista = trebello.viewport?.();
    const alto = vista ? vista.viewHeight - vista.insetTop - vista.insetBottom : 660;
    raiz.style.setProperty('--pt-alto', `${Math.round(Math.min(860, Math.max(340, alto - 16)))}px`);
  }

  function cambiar(nueva) {
    pantalla?.quitar?.();
    pantalla = nueva;
    document.querySelectorAll('.mz-hoja').forEach((abierta) => abierta.close());
    raiz.className = `mz pt ${plena ? 'pt-plena' : ''}`;
    const antes = raiz.querySelector(':scope > .pt-vista');
    nueva.nodo.classList.add('pt-vista');
    raiz.prepend(nueva.nodo);
    antes?.remove();
    if (antes) Nucleo.enfocar(nueva.foco);
    void Efectos.animar(nueva.nodo, [{ opacity: 0, translate: '0 10px' }, { opacity: 1, translate: '0 0' }], { ms: 260 });
  }

  function hoja(opciones, juego = partida?.api.id) {
    const abierta = Nucleo.hoja(opciones);
    if (juego) abierta.nodo.style.setProperty('--j', de(juego).color);
    if (!partida) return abierta;
    const { reloj } = partida;
    const motivo = `hoja-${Math.random()}`;
    reloj.parar(motivo);
    void abierta.respuesta.then(() => reloj.seguir(motivo));
    return abierta;
  }

  const confirmar = ({ titulo: rotulo, detalle, aceptar, cancelar = texto('m.cancelar'), peligro = false }, juego) =>
    hoja(
      {
        titulo: rotulo,
        clase: 'mz-hoja-corta',
        contenido: detalle ? el('p', {}, detalle) : null,
        acciones: [{ etiqueta: cancelar, valor: false, foco: true }, { etiqueta: aceptar, valor: true, primaria: !peligro, peligro }],
      },
      juego,
    ).respuesta.then(Boolean);

  function elegir({ titulo: rotulo, opciones, obligatorio = false }) {
    let abierta;
    const botones = opciones.map((opcion) =>
      el('button', { type: 'button', class: 'mz-opcion', disabled: opcion.inactiva, onclick: () => abierta.cerrar(opcion.valor) }, opcion.dibujo ? el('span', { 'aria-hidden': 'true' }, opcion.dibujo) : null, el('span', {}, opcion.etiqueta), opcion.detalle ? el('small', {}, opcion.detalle) : null),
    );
    abierta = hoja({ titulo: rotulo, contenido: el('div', { class: 'mz-elegir' }, botones), cierre: !obligatorio, clase: 'mz-hoja-corta' });
    return abierta.respuesta;
  }

  function verAyuda(juego) {
    const pasos = de(juego).ayuda ?? [];
    return hoja(
      {
        titulo: texto('p.ayuda.de', { juego: titulo(juego) }),
        contenido: [
          el(
            'ol',
            { class: 'pt-ayuda' },
            pasos.map((paso) => el('li', {}, paso.figura ? el('figure', { 'aria-hidden': 'true' }, paso.figura()) : null, el('div', {}, paso.titulo ? el('h3', {}, paso.titulo) : null, rico(paso.texto)))),
          ),
          el('p', { class: 'pt-nota' }, medidaDe(juego).por === 'tiempo' ? `${texto('p.ayuda.pistas')} ` : null, texto('p.ayuda.marcas')),
        ],
        acciones: [{ etiqueta: texto('p.entendido'), primaria: true, foco: true }],
      },
      juego,
    );
  }

  function interruptor({ etiqueta, ayuda, valor, alCambiar }) {
    const entrada = el('input', { type: 'checkbox', role: 'switch', checked: valor, onchange: () => alCambiar(entrada.checked) });
    return el('label', { class: 'pt-fila' }, el('span', {}, etiqueta, ayuda ? el('small', {}, ayuda) : null), entrada, el('i', { class: 'pt-palanca', 'aria-hidden': 'true' }));
  }

  const ajusteDe = (juego, id) => ajustes[juego]?.[id] ?? de(juego).ajustes?.find((uno) => uno.id === id)?.inicial;

  function ponerAjuste(juego, id, valor) {
    ajustes = { ...ajustes, [juego]: { ...ajustes[juego], [id]: valor } };
    Guardado.ponerAjuste(juego, id, valor);
  }

  function segmentos({ nombre, opciones, valor, alElegir, etiqueta }) {
    return el(
      'fieldset',
      { class: 'pt-segmentos', 'aria-label': etiqueta },
      opciones.map((opcion) =>
        el(
          'label',
          { class: 'pt-segmento' },
          el('input', { type: 'radio', name: nombre, value: opcion.valor, checked: opcion.valor === valor, onchange: () => alElegir(opcion.valor) }),
          el('span', {}, el('b', {}, opcion.etiqueta), opcion.detalle ? el('small', {}, opcion.detalle) : null),
        ),
      ),
    );
  }

  const enCurso = (juego, diario) => Guardado.partida(juego, diario).then((previa) => (previa && (!diario || previa.dia === hoy) ? previa : null));

  async function abrirFicha(juego) {
    if (abriendoFicha) return;
    abriendoFicha = true;
    await ponerseAlDia({ tope: TOPE_DE_FICHA }).finally(() => (abriendoFicha = false));
    const { niveles: posibles } = de(juego);
    const [libre, reto] = await Promise.all([enCurso(juego, false), enCurso(juego, true)]);
    let nivel = nivelDe(juego, ajustes[juego]?.nivel)?.id ?? de(juego).nivelInicial ?? posibles[0].id;
    const marca = el('p', { class: 'pt-ficha-marca' });
    const pintarMarca = () => {
      const mia = niveles.get(`${juego}|${nivel}`);
      const medida = medidaDe(juego);
      const mejor = medida.por === 'tiempo' ? mia?.tiempo : medida.mayorEsMejor ? mia?.mas : mia?.menos;
      marca.replaceChildren(icono('estrella', { tam: 16 }), mejor === null || mejor === undefined ? texto('p.ficha.sinmarca') : texto('p.ficha.mejor', { marca: escribirMedida(juego, mejor) }));
    };
    pintarMarca();
    let abierta;
    const ir = (opciones) => {
      abierta.cerrar(null);
      void entrarPlena();
      void jugar(juego, opciones);
    };
    const nueva = async () => {
      if (libre && !(await confirmar({ titulo: texto('p.nueva.titulo'), detalle: texto('p.nueva.detalle', { nivel: rotuloDeNivel(juego, libre.nivel) }), aceptar: texto('p.nueva.si') }, juego))) return;
      ponerAjuste(juego, 'nivel', nivel);
      ir({ nivel, nueva: true });
    };
    const hecho = retos[juego];
    const contenido = el(
      'div',
      { class: 'pt-ficha' },
      el('div', { class: 'pt-ficha-cab' }, portada(juego), el('p', {}, texto(`${juego}.lema`))),
      libre ? boton({ clase: 'mz-primario mz-grande', dibujo: 'jugar', etiqueta: texto('p.ficha.seguir', { nivel: rotuloDeNivel(juego, libre.nivel), tiempo: Reloj.formato(libre.ms ?? 0) }), alPulsar: () => ir({}), 'data-foco': '' }) : null,
      el('h3', {}, texto('p.ficha.nivel')),
      segmentos({
        nombre: `nivel-${juego}`,
        etiqueta: texto('p.ficha.nivel'),
        opciones: posibles.map((uno) => ({ valor: uno.id, etiqueta: uno.etiqueta, detalle: uno.detalle })),
        valor: nivel,
        alElegir: (valor) => {
          nivel = valor;
          pintarMarca();
        },
      }),
      marca,
      boton({ clase: `mz-grande ${libre ? '' : 'mz-primario'}`, dibujo: libre ? 'mas' : 'jugar', etiqueta: texto('p.ficha.empezar'), alPulsar: nueva, 'data-foco': libre ? null : '' }),
      el(
        'div',
        { class: 'pt-dos' },
        boton({ dibujo: 'calendario', etiqueta: texto(hecho ? 'p.ficha.retohecho' : reto ? 'p.ficha.retoseguir' : 'p.ficha.reto'), alPulsar: () => (hecho ? (abierta.cerrar(null), verReto(juego)) : ir({ diario: true })) }),
        boton({ dibujo: 'reglas', etiqueta: texto('p.ayuda'), alPulsar: () => verAyuda(juego) }),
      ),
    );
    abierta = hoja({ titulo: titulo(juego), contenido }, juego);
  }

  function verReto(juego) {
    filtro = { juego, periodo: 'hoy' };
    pestana = 'tabla';
    irAlSalon();
  }

  const minutero = (parte) => el('span', { class: 'pt-avance', style: { '--parte': `${Math.round(Math.min(1, Math.max(0, parte ?? 0)) * 100)}%` }, 'aria-hidden': 'true' });

  function tarjetaEnCurso(previa) {
    const { juego, nivel, diario, ms, progreso } = previa;
    const detalle = [diario ? texto('p.reto') : rotuloDeNivel(juego, nivel), Reloj.formato(ms ?? 0)].join(' · ');
    return el(
      'li',
      {},
      el(
        'button',
        { type: 'button', class: 'pt-sigue', style: conColor(juego), 'aria-label': texto('p.sigue.a', { juego: titulo(juego), detalle }), onclick: () => (void entrarPlena(), void jugar(juego, { diario })) },
        portada(juego),
        el('span', {}, el('strong', {}, titulo(juego)), el('small', {}, detalle), minutero(progreso)),
        icono('jugar', { tam: 22 }),
      ),
    );
  }

  const hechosHoy = () => juegos().filter((juego) => retos[juego]).length;

  function bandaDelReto() {
    const total = juegos().length;
    const hechos = hechosHoy();
    return el(
      'button',
      { type: 'button', class: 'pt-banda', onclick: () => abrirPestana('hoy') },
      el('span', { class: 'pt-banda-hoja', 'aria-hidden': 'true' }, el('b', {}, String(Azar.leerDia(hoy).getDate())), el('i', {})),
      el('span', { class: 'pt-banda-texto' }, el('strong', {}, texto('p.reto')), el('small', {}, hechos === total ? texto('p.retos.todos') : texto('p.retos.van', { hechos, total }))),
      icono('flecha', { tam: 22 }),
    );
  }

  function tarjeta(juego) {
    const hecho = retos[juego];
    return el(
      'li',
      {},
      el(
        'button',
        { type: 'button', class: 'pt-tarjeta', style: conColor(juego), 'data-juego': juego, onclick: () => void abrirFicha(juego) },
        portada(juego),
        el('span', { class: 'pt-tarjeta-pie' }, el('strong', {}, titulo(juego)), el('small', {}, texto(`${juego}.corto`))),
        hecho ? el('span', { class: 'pt-sello', role: 'img', 'aria-label': texto(hecho.ganada ? 'p.reto.superado' : 'p.reto.fallado') }, icono(hecho.ganada ? 'visto' : 'cerrar', { tam: 18, grosor: 3 })) : null,
      ),
    );
  }

  async function panelJugar(zona) {
    const vivas = (await Guardado.partidas(juegos(), hoy)).filter((previa) => complementos.has(previa.juego));
    zona.replaceChildren(
      ...[
        avisoDePermiso(),
        vivas.length ? el('section', {}, el('h2', {}, texto('p.continuar')), el('ul', { class: 'pt-siguen' }, vivas.map(tarjetaEnCurso))) : null,
        juegos().length ? bandaDelReto() : el('p', { class: 'pt-nada' }, texto('p.vacio')),
        el('ul', { class: 'pt-tarjetas' }, juegos().map(tarjeta)),
      ].filter(Boolean),
    );
  }

  function avisoDePermiso() {
    if (Marcas.permiso().guardar && Guardado.disponible()) return null;
    return el('p', { class: 'pt-aviso', role: 'note' }, icono('candado', { tam: 18 }), texto(Guardado.disponible() ? 'p.sinpermiso' : 'p.singuardar'));
  }

  function racha() {
    const { actual, mejor } = Azar.racha(diasHechos, hoy);
    return { actual, mejor: Math.max(mejor, rachaGuardada?.mejor ?? 0) };
  }

  function semana() {
    const lunes = Azar.sumarDias(hoy, -Azar.diaDeLaSemana(hoy));
    const letras = texto('p.semana').split(' ');
    return el(
      'ol',
      { class: 'pt-semana' },
      letras.map((letra, i) => {
        const dia = Azar.sumarDias(lunes, i);
        const hecho = diasHechos.has(dia);
        return el('li', { class: `${hecho ? 'pt-hecho' : ''} ${dia === hoy ? 'pt-hoy' : ''}`, 'aria-label': `${texto('p.dias').split(' ')[i]}: ${texto(hecho ? 'p.dia.hecho' : dia > hoy ? 'p.dia.falta' : 'p.dia.no')}` }, el('span', { 'aria-hidden': 'true' }, letra), el('i', { 'aria-hidden': 'true' }, hecho ? icono('visto', { tam: 16, grosor: 3 }) : null));
      }),
    );
  }

  async function panelHoy(zona) {
    const filas = await Promise.all(
      juegos().map(async (juego) => {
        const nivel = nivelDelReto(juego);
        const hecho = retos[juego];
        const previa = hecho ? null : await enCurso(juego, true);
        const estado = hecho ? (hecho.ganada ? texto('p.reto.superado') : texto('p.reto.fallado')) : previa ? texto('p.reto.amedias') : rotuloDeNivel(juego, nivel);
        const valor = hecho?.ganada ? escribirMedida(juego, hecho[medidaDe(juego).por]) : previa ? Reloj.formato(previa.ms ?? 0) : null;
        return el(
          'li',
          {},
          el(
            'button',
            { type: 'button', class: `pt-reto ${hecho ? 'pt-reto-hecho' : ''}`, style: conColor(juego), 'data-reto': juego, onclick: () => (hecho ? verReto(juego) : (void entrarPlena(), void jugar(juego, { diario: true }))) },
            portada(juego),
            el('span', {}, el('strong', {}, titulo(juego)), el('small', {}, estado)),
            valor ? el('b', {}, valor) : null,
            el('span', { class: 'pt-reto-ico' }, icono(hecho ? (hecho.ganada ? 'visto' : 'cerrar') : 'jugar', { tam: 20, grosor: hecho ? 3 : 2 })),
          ),
        );
      }),
    );
    const { actual, mejor } = racha();
    zona.replaceChildren(
      ...[
        avisoDePermiso(),
        el(
          'section',
          { class: 'pt-racha' },
          el('div', { class: 'pt-racha-llama', 'aria-hidden': 'true' }, icono('fuego', { tam: 34 })),
          el('div', {}, el('h2', {}, actual ? cuantos('p.racha', actual) : texto('p.racha.nada')), el('p', {}, mejor > actual ? cuantos('p.racha.mejor', mejor) : texto('p.racha.lema'))),
          semana(),
        ),
        el('ul', { class: 'pt-retos' }, filas),
        el('p', { class: 'pt-nota' }, texto('p.reto.explica')),
      ].filter(Boolean),
    );
  }

  const inicialesDe = (nombre) => el('span', { class: 'pt-cara', style: { '--tono': String([...String(nombre)].reduce((suma, letra) => suma + letra.codePointAt(0) * 37, 0) % 360) }, 'aria-hidden': 'true' }, Nucleo.iniciales(nombre));
  const soyYo = (persona) => persona === Marcas.yo()?.id;

  function filaDePersona({ puesto, persona, nombre, valor, detalle }) {
    return el('li', { class: soyYo(persona) ? 'pt-yo' : '' }, el('b', { class: 'pt-puesto', data: { puesto } }, puesto ? String(puesto) : '-'), inicialesDe(nombre), el('span', {}, el('strong', {}, nombre), detalle ? el('small', {}, detalle) : null), el('span', { class: 'pt-valor' }, valor));
  }

  const notaDeIdioma = (idioma) => el('p', { class: 'pt-nota' }, texto('p.tabla.idioma', { idioma: texto(`p.idioma.${idioma}`) }));

  async function tablas(juego, periodo) {
    const idioma = juego ? idiomaDe(juego) : undefined;
    const partes = idioma ? [notaDeIdioma(idioma)] : [];
    if (juego && periodo === 'hoy') {
      const filas = await Marcas.retoDeHoy({ juego, dia: hoy, medida: medidaDe(juego), idioma });
      partes.push(
        el('h2', {}, texto('p.tabla.reto', { nivel: rotuloDeNivel(juego, nivelDelReto(juego)) })),
        filas.length
          ? el('ol', { class: 'pt-lista' }, filas.map((fila) => filaDePersona({ ...fila, puesto: fila.ganada ? fila.puesto : null, valor: fila.ganada ? escribirMedida(juego, fila[medidaDe(juego).por]) : texto('p.reto.fallado'), detalle: fila.pistas ? cuantos('p.pistas', fila.pistas) : null })))
          : el('p', { class: 'pt-nada' }, texto('p.tabla.nadie')),
      );
      return partes;
    }
    const retosHechos = await Marcas.retosSuperados({ juego, periodo, hoy, idioma });
    partes.push(el('h2', {}, texto('p.tabla.retos')), retosHechos.length ? el('ol', { class: 'pt-lista' }, retosHechos.map((fila) => filaDePersona({ ...fila, valor: String(fila.total) }))) : el('p', { class: 'pt-nada' }, texto('p.tabla.nadie')));
    if (!juego) return partes;
    const [porNivel, nombres] = await Promise.all([Marcas.mejoresPorNivel({ juego, periodo, hoy, medida: medidaDe(juego), idioma }), Marcas.nombres()]);
    for (const { persona, nombre } of retosHechos) if (!nombres.has(persona)) nombres.set(persona, nombre);
    for (const { id } of de(juego).niveles) {
      const filas = (porNivel.get(id) ?? []).slice(0, 3);
      if (!filas.length) continue;
      partes.push(
        el('h2', {}, texto('p.tabla.mejores', { nivel: rotuloDeNivel(juego, id) })),
        el('ol', { class: 'pt-lista' }, Marcas.puestos(filas, (fila) => fila.valor).map((fila) => filaDePersona({ ...fila, nombre: nombres.get(fila.persona) ?? texto('p.alguien'), valor: escribirMedida(juego, fila.valor) }))),
      );
    }
    return partes;
  }

  const reintento = (mensaje, alPulsar, etiqueta = texto('p.reintentar')) => el('div', { class: 'pt-nada' }, el('p', {}, mensaje), boton({ dibujo: 'repetir', etiqueta, alPulsar }));

  async function panelTabla(zona) {
    if (!Marcas.permiso().leer) {
      zona.replaceChildren(el('p', { class: 'pt-nada' }, texto('p.tabla.sinpermiso')));
      return;
    }
    const cuerpo = el('div', { class: 'pt-tabla', 'aria-live': 'polite' }, el('p', { class: 'pt-nada' }, texto('p.cargando')));
    let turno = 0;
    const pintar = async () => {
      turno += 1;
      const mio = turno;
      try {
        const partes = await tablas(filtro.juego, filtro.periodo);
        if (mio === turno) cuerpo.replaceChildren(...partes);
      } catch {
        if (mio === turno) cuerpo.replaceChildren(reintento(texto('p.tabla.fallo'), pintar));
      }
    };
    const lista = el(
      'select',
      { class: 'pt-lista-juegos', 'aria-label': texto('p.tabla.juego'), onchange: () => ((filtro = { ...filtro, juego: lista.value || null }), void pintar()) },
      el('option', { value: '' }, texto('p.tabla.todos')),
      juegos().map((juego) => el('option', { value: juego, selected: juego === filtro.juego }, titulo(juego))),
    );
    zona.replaceChildren(
      el(
        'div',
        { class: 'pt-filtros' },
        segmentos({ nombre: 'periodo', etiqueta: texto('p.tabla.periodo'), opciones: PERIODOS.map((valor) => ({ valor, etiqueta: texto(`p.periodo.${valor}`) })), valor: filtro.periodo, alElegir: (valor) => ((filtro = { ...filtro, periodo: valor }), void pintar()) }),
        lista,
      ),
      cuerpo,
      el('p', { class: 'pt-nota' }, texto('p.ayuda.marcas')),
    );
    await pintar();
  }

  function mapaDeDias(dias) {
    const primero = Azar.sumarDias(hoy, -Azar.diaDeLaSemana(hoy) - 28);
    const celdas = Array.from({ length: 35 }, (_nada, i) => Azar.sumarDias(primero, i));
    return el(
      'div',
      { class: 'pt-mapa', role: 'img', 'aria-label': texto('p.mias.mapa', { dias: celdas.filter((dia) => dias.has(dia)).length }) },
      celdas.map((dia) => el('i', { class: `${dia > hoy ? 'pt-futuro' : ''} ${dia === hoy ? 'pt-hoy' : ''}`, style: { '--grado': String(Math.min(4, dias.get(dia) ?? 0)) } }, String(Azar.leerDia(dia).getDate()))),
    );
  }

  async function panelMias(zona) {
    if (!Marcas.permiso().guardar || !Marcas.permiso().leer) {
      zona.replaceChildren(el('p', { class: 'pt-nada' }, texto('p.mias.sinpermiso')));
      return;
    }
    let datos;
    try {
      datos = await leerMias();
    } catch {
      zona.replaceChildren(reintento(texto('p.tabla.fallo'), () => void panelMias(zona)));
      return;
    }
    const todas = [...datos.niveles.values()];
    const total = (campo) => todas.reduce((suma, fila) => suma + fila[campo], 0);
    const { actual, mejor } = racha();
    const cifras = [[total('ganadas'), 'p.mias.resueltos'], [actual, 'p.mias.racha'], [mejor, 'p.mias.mejorracha']];
    const secciones = juegos()
      .map((juego) => ({ juego, filas: de(juego).niveles.map(({ id }) => datos.niveles.get(`${juego}|${id}`)).filter(Boolean) }))
      .filter(({ filas }) => filas.length);
    const mejorDe = (juego, fila) => (medidaDe(juego).por === 'tiempo' ? fila.tiempo : medidaDe(juego).mayorEsMejor ? fila.mas : fila.menos);
    zona.replaceChildren(
      el('dl', { class: 'pt-cifras' }, cifras.map(([numero, clave]) => el('div', {}, el('dt', {}, texto(clave)), el('dd', {}, String(numero))))),
      el('section', { class: 'pt-caja' }, el('h2', {}, texto('p.mias.semanas')), mapaDeDias(datos.dias)),
      ...(secciones.length
        ? secciones.map(({ juego, filas }) =>
            el(
              'section',
              { class: 'pt-caja pt-mia', style: conColor(juego) },
              el('h2', {}, portada(juego), titulo(juego)),
              el(
                'table',
                {},
                el('thead', {}, el('tr', {}, ['p.ficha.nivel', 'p.mias.ganadas', 'p.mias.mejor', 'p.mias.media'].map((clave) => el('th', { scope: 'col' }, texto(clave))))),
                el('tbody', {}, filas.map((fila) => el('tr', {}, el('th', { scope: 'row' }, rotuloDeNivel(juego, fila.nivel)), el('td', {}, `${fila.ganadas}/${fila.jugadas}`), el('td', {}, escribirMedida(juego, mejorDe(juego, fila))), el('td', {}, fila.media === null || fila.media === undefined ? texto('p.sindato') : Reloj.formato(fila.media * 1000))))),
              ),
            ),
          )
        : [el('p', { class: 'pt-nada' }, texto('p.mias.nada'))]),
    );
  }

  const PANELES = { jugar: panelJugar, hoy: panelHoy, tabla: panelTabla, mias: panelMias };

  function botonDeSonido() {
    const nodo = el('button', {
      type: 'button',
      class: 'mz-redondo',
      onclick: () => {
        Sonido.callar(!Sonido.callado());
        pintar();
        if (!Sonido.callado()) Sonido.tocar('listo');
      },
    });
    const pintar = () => {
      nodo.replaceChildren(icono(Sonido.callado() ? 'silencio' : 'sonido'));
      nodo.setAttribute('aria-label', texto(Sonido.callado() ? 'p.sonido.poner' : 'p.sonido.quitar'));
    };
    pintar();
    return nodo;
  }

  const LAPIZ = '<svg viewBox="0 0 150 60" class="pt-lapiz" aria-hidden="true"><path d="M8 48c18-9 26 7 44-1s30-6 44-2" fill="none" stroke="#e5484d" stroke-width="4" stroke-linecap="round"/><g transform="rotate(-24 100 40)"><path d="M96 34h40v13H96z" fill="#ffc93c"/><path d="M96 38.3h40v4.3H96z" fill="#f2a71b"/><path d="M96 34v13l-15-6.5z" fill="#f7dcb4"/><path d="M86 38.4v4.3l-5-2.2z" fill="#1b2340"/><path d="M136 34h6v13h-6z" fill="#b9c3d6"/><path d="M142 34h5a4 4 0 0 1 4 4v5a4 4 0 0 1-4 4h-5z" fill="#ff8fa3"/></g></svg>';

  function salon() {
    const { actual } = racha();
    const zona = el('div', { class: 'pt-panel', role: 'tabpanel', id: 'pt-panel', tabindex: '-1' });
    const tiras = PESTANAS.map(([id, dibujado]) => el('button', { type: 'button', role: 'tab', class: 'pt-tira', id: `pt-tira-${id}`, 'aria-controls': 'pt-panel', 'data-pestana': id, onclick: () => abrirPestana(id) }, icono(dibujado, { tam: 21 }), el('span', {}, texto(`p.tira.${id}`))));
    const alTeclear = (evento) => {
      const paso = { ArrowRight: 1, ArrowLeft: -1 }[evento.key];
      if (!paso) return;
      evento.preventDefault();
      const siguiente = PESTANAS[(PESTANAS.findIndex(([id]) => id === pestana) + paso + PESTANAS.length) % PESTANAS.length][0];
      abrirPestana(siguiente);
      raiz.querySelector(`#pt-tira-${siguiente}`)?.focus();
    };
    const nodo = el(
      'main',
      { class: 'pt-salon' },
      el(
        'header',
        { class: 'pt-cabecera' },
        el('div', { class: 'pt-anillas', 'aria-hidden': 'true' }),
        el('div', { class: 'pt-rotulo' }, el('h1', {}, texto('p.titulo')), el('p', {}, texto('p.lema'))),
        dibujo(LAPIZ),
        el('div', { class: 'pt-cabecera-pie' }, actual ? el('span', { class: 'pt-chip', role: 'img', 'aria-label': cuantos('p.racha', actual) }, icono('fuego', { tam: 18 }), String(actual)) : null, botonDeSonido()),
      ),
      el('div', { class: 'pt-tiras', role: 'tablist', 'aria-label': texto('p.secciones'), onkeydown: alTeclear }, tiras),
      zona,
    );
    const pintar = () => {
      for (const tira of tiras) {
        const suya = tira.dataset.pestana === pestana;
        tira.setAttribute('aria-selected', String(suya));
        tira.tabIndex = suya ? 0 : -1;
      }
      zona.setAttribute('aria-labelledby', `pt-tira-${pestana}`);
      return PANELES[pestana](zona);
    };
    return { nodo, pintar, foco: zona, salon: true };
  }

  function abrirPestana(id) {
    pestana = id;
    if (pantalla?.salon) {
      void pantalla.pintar();
      void Efectos.animar(pantalla.nodo.querySelector('.pt-panel'), [{ opacity: 0, translate: '0 8px' }, { opacity: 1, translate: '0 0' }], { ms: 220 });
    } else irAlSalon();
  }

  function irAlSalon() {
    partida = null;
    salirPlena();
    const cambiaElDia = revisarDia();
    const nuevo = salon();
    cambiar(nuevo);
    void nuevo.pintar();
    if (cambiaElDia) void retosAlDia.then(() => pantalla === nuevo && irAlSalon());
    if (trebello.context.nav?.query?.juego) Promise.resolve(trebello.nav?.set?.({ query: {} })).catch(() => {});
  }

  function crearHerramientas(pie) {
    const nodos = new Map();
    return (lista) => {
      const vistas = new Set();
      for (const { id, icono: nombre, etiqueta, alPulsar, inactiva = false, activa, cuenta, primaria = false } of lista) {
        vistas.add(id);
        let puesta = nodos.get(id);
        if (!puesta) {
          const nodo = el('button', { type: 'button', class: 'pt-util', 'data-util': id, onclick: () => nodos.get(id).alPulsar?.() }, el('span', { class: 'pt-util-ico' }), el('span', { class: 'pt-util-texto' }));
          puesta = { nodo, dibujada: null };
          nodos.set(id, puesta);
        }
        puesta.alPulsar = alPulsar;
        const { nodo } = puesta;
        if (puesta.dibujada !== nombre) nodo.firstChild.replaceChildren(typeof nombre === 'string' ? icono(nombre, { tam: 22 }) : nombre);
        puesta.dibujada = nombre;
        if (nodo.lastChild.textContent !== etiqueta) nodo.lastChild.textContent = etiqueta;
        nodo.disabled = inactiva;
        nodo.classList.toggle('pt-util-primaria', primaria);
        if (activa === undefined) nodo.removeAttribute('aria-pressed');
        else nodo.setAttribute('aria-pressed', String(activa));
        if (cuenta === undefined || cuenta === null) delete nodo.dataset.cuenta;
        else nodo.dataset.cuenta = String(cuenta);
        if (nodo.parentNode !== pie) pie.append(nodo);
      }
      for (const [id, { nodo }] of nodos) {
        if (vistas.has(id)) continue;
        nodo.remove();
        nodos.delete(id);
      }
    };
  }

  async function ponerseAlDia(opciones) {
    revisarDia();
    const distinto = await Guardado.releer(opciones);
    await retosAlDia;
    ajustes = (await Guardado.leer('ajustes')) ?? {};
    return distinto;
  }

  async function jugar(juego, { nivel, diario = false, nueva = false, repetido = null, arrastre = null } = {}) {
    await ponerseAlDia();
    const complemento = de(juego);
    const guardada = await Guardado.abrirPartida(juego, diario);
    const repite = repetido === hoy;
    const previa = nueva || (diario && guardada?.dia !== hoy) ? null : guardada;
    const sigue = arrastre?.dia === hoy ? arrastre : null;
    const datos = previa ?? {
      juego,
      diario,
      v: versionDe(juego),
      dia: hoy,
      nivel: diario ? nivelDelReto(juego) : (nivel ?? complemento.nivelInicial ?? complemento.niveles[0].id),
      ...(complemento.porIdioma ? { idioma: idiomaDe(juego) } : {}),
      fecha: guardada?.fecha ?? 0,
      ms: sigue?.ms ?? 0,
      progreso: 0,
      pistas: sigue?.pistas ?? 0,
      estado: null,
      antes: [],
    };
    if (!datos.semilla) datos.semilla = diario ? Azar.semillaDelReto(juego, datos.dia, datos.nivel) : Azar.semillaNueva();
    const cuenta = previa?.decidida?.cuenta ?? (!diario || !(retos[juego] || repite));
    abrirPartida({ complemento, datos: { ...datos, antes: datos.antes ?? [] }, cuenta });
  }

  function abrirPartida({ complemento, datos, cuenta }) {
    const { juego, nivel, diario } = datos;
    let instancia = null;
    let terminada = false;
    let viva = true;
    const retomada = datos.estado !== null;
    const deOtraVersion = retomada && (datos.v ?? versionDe(juego)) !== versionDe(juego);
    const cifras = el('span', { class: 'pt-tiempo' });
    const reloj = Reloj.crear({
      inicial: datos.ms ?? 0,
      alTic: (ms) => {
        const escrito = Reloj.formato(ms);
        if (cifras.textContent !== escrito) cifras.textContent = escrito;
      },
    });
    const pie = el('div', { class: 'pt-pie', role: 'toolbar', 'aria-label': texto('p.herramientas') });
    const cinta = el('div', { class: 'pt-cinta', 'aria-hidden': 'true' });
    const pausa = el('div', { class: 'pt-pausa', hidden: true }, el('h2', {}, texto('p.enpausa')), boton({ clase: 'mz-primario mz-grande', dibujo: 'jugar', etiqueta: texto('p.seguir'), alPulsar: () => pausar(false) }));
    const rotulo = diario ? texto('p.reto') : rotuloDeNivel(juego, nivel);
    const escena = el('div', { class: 'pt-escena', role: 'group', tabindex: '-1', 'aria-label': `${titulo(juego)}, ${rotulo}` });
    const barra = el(
      'header',
      { class: 'pt-barra' },
      el('button', { type: 'button', class: 'mz-redondo', 'aria-label': texto('m.volver'), 'data-salir': '', onclick: () => irAlSalon() }, icono('volver')),
      el('button', { type: 'button', class: 'pt-nombre', 'aria-label': texto('p.pausar.a', { juego: titulo(juego), nivel: rotulo }), onclick: () => pausar(true) }, el('strong', {}, titulo(juego)), el('small', {}, el('span', {}, rotulo), icono('reloj', { tam: 14, grosor: 2.4 }), cifras)),
      el('button', { type: 'button', class: 'mz-redondo', 'aria-label': texto('p.menu'), 'data-menu': '', onclick: () => menu() }, icono('puntos')),
    );
    const nodo = el('main', { class: 'pt-partida', style: conColor(juego), 'data-juego': juego }, barra, el('div', { class: 'pt-hueco' }, escena, cinta, pausa), pie);
    nodo.addEventListener('pointerdown', () => cinta.replaceChildren());
    const herramientas = crearHerramientas(pie);

    const guardarReloj = () => {
      if (terminada || !viva || datos.estado === null || deOtraVersion) return;
      datos.ms = Math.round(reloj.ms());
      Guardado.ponerReloj(datos);
    };

    const guardar = () => {
      if (terminada || !viva || datos.estado === null) return;
      datos.ms = Math.round(reloj.ms());
      datos.fecha = Math.max(Date.now(), (datos.fecha ?? 0) + 1);
      if (!Guardado.ponerPartida(datos)) avisar(texto('p.nocabe'), 'danger');
    };

    function pausar(valor) {
      if (terminada) return;
      pausa.hidden = !valor;
      escena.inert = valor;
      escena.classList.toggle('pt-tapada', valor);
      if (valor) {
        reloj.parar('pausa');
        guardarReloj();
        Nucleo.enfocar(pausa.querySelector('button'));
      } else reloj.seguir('pausa');
    }

    function menu() {
      let abierta;
      const cerrarY = (hacer) => () => {
        abierta.cerrar(null);
        hacer();
      };
      const opcion = (dibujado, etiqueta, alPulsar, clase = '') => el('button', { type: 'button', class: clase, onclick: alPulsar }, icono(dibujado), etiqueta);
      const empezarOtra = async () => {
        if (datos.estado !== null && !terminada && !datos.decidida && !(await confirmar({ titulo: texto('p.reiniciar.titulo'), detalle: texto(diario ? 'p.reiniciar.reto' : 'p.reiniciar.detalle'), aceptar: texto('p.reiniciar.si') }))) return;
        otraVez();
      };
      const cuerpo = el(
        'div',
        { class: 'pt-menu' },
        opcion('reglas', texto('p.ayuda'), cerrarY(() => void verAyuda(juego))),
        diario && cuenta && complemento.sinReinicio ? null : opcion('repetir', texto('p.reiniciar'), cerrarY(() => void empezarOtra())),
        !plena && trebello.sdk?.has?.('ui.overlay') ? opcion('ampliar', texto('p.pantalla'), cerrarY(() => void entrarPlena())) : null,
        (complemento.ajustes ?? []).map((ajuste) =>
          interruptor({
            etiqueta: ajuste.etiqueta,
            ayuda: ajuste.ayuda,
            valor: Boolean(ajusteDe(juego, ajuste.id)),
            alCambiar: (valor) => {
              ponerAjuste(juego, ajuste.id, valor);
              instancia?.alAjustar?.(ajuste.id, valor);
            },
          }),
        ),
        interruptor({ etiqueta: texto('p.sonido'), valor: !Sonido.callado(), alCambiar: (valor) => Sonido.callar(!valor) }),
        opcion('salir', texto('p.salir'), cerrarY(() => irAlSalon())),
      );
      abierta = hoja({ titulo: titulo(juego), contenido: cuerpo, clase: 'mz-hoja-corta' });
    }

    function otraVez() {
      const acabada = terminada || Boolean(datos.decidida);
      if (datos.decidida) void apuntarLaMarca();
      const arrastre = acabada ? null : { dia: datos.dia, ms: Math.round(reloj.ms()), pistas: datos.pistas };
      const repetido = acabada || !cuenta ? datos.dia : null;
      terminada = true;
      if (diario) {
        void jugar(juego, { diario: true, nueva: true, repetido, arrastre });
        return;
      }
      Guardado.quitarPartida(datos);
      void jugar(juego, { nivel, nueva: true });
    }

    async function seguirLaMasReciente() {
      if (terminada || !viva) return;
      terminada = true;
      await jugar(juego, { diario });
      avisar(texto('p.otrositio'));
    }

    async function dejarlaPorAcabada() {
      if (terminada || !viva || datos.decidida) return;
      terminada = true;
      await leerRetos().catch(() => avisar(texto('p.tabla.fallo'), 'danger'));
      if (!viva) return;
      irAlSalon();
      avisar(texto('p.acabadafuera'));
    }

    async function compararConLaGuardada() {
      if (await Guardado.acabadaEnOtroSitio(datos)) {
        await dejarlaPorAcabada();
        return;
      }
      const guardada = await Guardado.partida(juego, diario);
      if (guardada && guardada.dia === (diario ? datos.dia : guardada.dia) && guardada.fecha > (datos.fecha ?? 0)) await seguirLaMasReciente();
    }

    let relojCinta = null;
    function mensaje(contenido, { ms = 2600, tono = '', evita } = {}) {
      clearTimeout(relojCinta);
      const hueco = cinta.parentNode.getBoundingClientRect();
      const tapado = evita?.getBoundingClientRect();
      cinta.classList.toggle('pt-cinta-baja', Boolean(tapado) && tapado.top + tapado.height / 2 < hueco.top + hueco.height * 0.38);
      cinta.replaceChildren(el('p', { class: tono ? `pt-cinta-${tono}` : '' }, contenido));
      anunciar(contenido);
      void Efectos.animar(cinta.firstChild, [{ opacity: 0, translate: '0 -14px' }, { opacity: 1, translate: '0 0' }], { muelle: 'vivo' });
      relojCinta = setTimeout(() => cinta.replaceChildren(), ms);
    }

    async function trabajar(generador, { mensaje: rotuloDeEspera = texto('p.preparando') } = {}) {
      const cortina = el('div', { class: 'pt-espera', role: 'status' }, el('i', { 'aria-hidden': 'true' }), el('p', {}, rotuloDeEspera));
      const asomar = setTimeout(() => escena.append(cortina), 160);
      reloj.parar('trabajo');
      const valor = await Azar.aRatos(generador, { seguir: () => viva });
      clearTimeout(asomar);
      cortina.remove();
      reloj.seguir('trabajo');
      return valor;
    }

    function fijarResultado({ ganada = true, tiempo, puntos } = {}) {
      if (datos.decidida) return;
      reloj.parar('fin');
      const segundos = tiempo ?? Math.max(1, Math.round(reloj.ms() / 1000));
      const marca = { juego, nivel, dia: datos.dia, diario: diario && cuenta, fecha: Date.now(), ganada, tiempo: segundos, pistas: datos.pistas, ...(puntos === undefined ? {} : { puntos: Math.round(puntos) }), ...(complemento.porIdioma ? { idioma: api.idioma } : {}) };
      datos.decidida = { marca: Marcas.firmar(marca), cuenta };
      datos.antes = [];
    }

    let apunte = null;
    function apuntarLaMarca() {
      apunte ??= cuenta ? apuntarDecidida(datos) : Promise.resolve({ estado: 'repetido', marca: datos.decidida.marca });
      return apunte;
    }

    function decidir(resultado) {
      if (terminada || !viva || datos.decidida) return;
      fijarResultado(resultado);
      guardar();
      void Guardado.escribirYa();
    }

    async function terminar({ detalles = [], titular, mensaje: frase, lamina, ...resultado } = {}) {
      if (terminada || !viva) return;
      fijarResultado(resultado);
      reloj.parar('fin');
      terminada = true;
      herramientas([]);
      noDormir(false);
      Guardado.quitarPartida(datos);
      const { marca } = datos.decidida;
      const antes = niveles.get(`${juego}|${nivel}`);
      const apuntada = apuntarLaMarca();
      const { ganada } = marca;
      if (ganada) {
        Sonido.tocar('victoria');
        Efectos.fiesta();
      } else Sonido.tocar('derrota');
      anotarEnMemoria(marca);
      await Efectos.pausa(ganada ? 700 : 500);
      await new Promise((listo) => setTimeout(listo, 0));
      if (viva) verFinal({ complemento, marca, antes, apuntada, detalles, titular, frase, lamina, cuenta, otraVez });
    }

    const api = {
      id: juego,
      nivel,
      diario,
      dia: datos.dia,
      idioma: datos.idioma ?? texto('p.idioma'),
      semilla: datos.semilla,
      azar: Azar.crear(datos.semilla),
      get estado() {
        return datos.estado;
      },
      get fijo() {
        return datos.fijo ?? null;
      },
      fijar(valor) {
        datos.fijo = valor;
      },
      get pistas() {
        return datos.pistas;
      },
      get terminada() {
        return terminada;
      },
      guardar(estado, { progreso } = {}) {
        const nueva = JSON.stringify([estado, progreso ?? datos.progreso]) !== JSON.stringify([datos.estado, datos.progreso]);
        datos.estado = estado;
        if (progreso !== undefined) datos.progreso = progreso;
        if (nueva) guardar();
        else guardarReloj();
      },
      apuntar(estado, opciones) {
        if (datos.estado !== null) datos.antes = [...datos.antes, datos.estado].slice(-300);
        api.guardar(estado, opciones);
      },
      puedeDeshacer: () => datos.antes.length > 0 && !datos.decidida,
      deshacer() {
        if (!datos.antes.length || datos.decidida) return null;
        datos.estado = datos.antes.at(-1);
        datos.antes = datos.antes.slice(0, -1);
        guardar();
        return datos.estado;
      },
      reloj: { ms: reloj.ms, arrancar: reloj.arrancar, parar: () => reloj.parar('juego'), seguir: () => reloj.seguir('juego') },
      pista({ coste = PENALIZACION } = {}) {
        datos.pistas += 1;
        if (coste) {
          reloj.sumar(coste);
          void Efectos.latir(cifras.parentNode, 0.14);
        }
        guardar();
      },
      ajuste: (id) => ajusteDe(juego, id),
      ponerAjuste: (id, valor) => ponerAjuste(juego, id, valor),
      decidir,
      terminar,
      trabajar,
      mensaje,
      herramientas: (lista) => !terminada && herramientas(lista),
      hoja,
      confirmar,
      elegir,
      ayuda: () => verAyuda(juego),
      sonar: Sonido.tocar,
      vibrar: Sonido.vibrar,
      fx: Efectos,
      anunciar,
      el,
      svg,
      dibujo,
      icono,
      texto,
      cuantos,
    };

    const alVerse = () => {
      if (document.hidden) {
        reloj.parar('oculta');
        guardarReloj();
        void Guardado.escribirYa();
      } else reloj.seguir('oculta');
    };
    document.addEventListener('visibilitychange', alVerse);
    const medidor = new ResizeObserver(() => instancia?.redimensionar?.());
    cambiar({
      nodo,
      foco: escena,
      quitar() {
        guardarReloj();
        if (datos.decidida && !terminada) void apuntarLaMarca();
        viva = false;
        noDormir(false);
        clearTimeout(relojCinta);
        medidor.disconnect();
        document.removeEventListener('visibilitychange', alVerse);
        reloj.quitar();
        instancia?.destruir?.();
        void Guardado.escribirYa();
      },
    });
    partida = { reloj, api, juego, diario, semilla: datos.semilla, compararConLaGuardada, seguirLaMasReciente, dejarlaPorAcabada };
    reloj.repasar();
    alVerse();
    noDormir(true);
    const noSePuede = (mensajeDeFallo) => {
      herramientas([]);
      escena.replaceChildren(reintento(texto(mensajeDeFallo), otraVez, texto(retomada ? 'p.reiniciar' : 'p.reintentar')));
    };
    if (deOtraVersion) {
      noSePuede('p.otraversion');
      return;
    }
    new Promise((listo) => listo(complemento.montar(escena, api))).then(
      (montada) => {
        if (!viva) {
          montada?.destruir?.();
          return;
        }
        instancia = montada ?? {};
        medidor.observe(escena);
        if (!complemento.relojAlJugar || datos.ms > 0) reloj.arrancar();
      },
      (error) => {
        console.error(error);
        if (viva) noSePuede(retomada ? 'p.rota' : 'p.fallo');
      },
    );
  }

  const noDormir = (encendida) => void Promise.resolve(trebello.ui.keepAwake?.(encendida)).catch(() => {});

  function anotarEnMemoria(marca) {
    const clave = `${marca.juego}|${marca.nivel}`;
    const previa = niveles.get(clave) ?? { juego: marca.juego, nivel: marca.nivel, jugadas: 0, ganadas: 0, tiempo: null, media: null, menos: null, mas: null };
    const mejor = (elegida, valor, anterior) => (valor === undefined ? anterior : anterior === null || anterior === undefined ? valor : elegida(valor, anterior));
    niveles.set(clave, {
      ...previa,
      jugadas: previa.jugadas + 1,
      ...(marca.ganada
        ? { ganadas: previa.ganadas + 1, tiempo: mejor(Math.min, marca.tiempo, previa.tiempo), menos: mejor(Math.min, marca.puntos, previa.menos), mas: mejor(Math.max, marca.puntos, previa.mas), media: ((previa.media ?? 0) * previa.ganadas + marca.tiempo) / (previa.ganadas + 1) }
        : {}),
    });
  }

  const resumenDe = ({ nivel, ganada, tiempo, pistas, puntos }) => ({ nivel, ganada, tiempo, pistas, ...(puntos === undefined ? {} : { puntos }) });

  function ponerReto(marca) {
    if (marca.dia === hoy) retos = { ...retos, [marca.juego]: resumenDe(marca) };
  }

  function confirmarReto(respuesta) {
    const { estado, marca } = respuesta;
    if (!marca.diario) return respuesta;
    if (estado === 'rechazada') {
      if (marca.dia === hoy) retos = Object.fromEntries(Object.entries(retos).filter(([juego]) => juego !== marca.juego));
      Guardado.cambiar('retos', (guardados) => {
        if (guardados?.dia !== marca.dia) return guardados;
        return { ...guardados, hechos: Object.fromEntries(Object.entries(guardados.hechos).filter(([juego]) => juego !== marca.juego)) };
      });
      return respuesta;
    }
    ponerReto(marca);
    Guardado.cambiar('retos', (guardados) => {
      if (guardados?.dia > marca.dia) return guardados;
      return { dia: marca.dia, hechos: { ...(guardados?.dia === marca.dia ? guardados.hechos : {}), [marca.juego]: resumenDe(marca) } };
    });
    if (marca.ganada) {
      diasHechos.add(marca.dia);
      if (estado !== 'pendiente') guardarRacha();
    }
    return respuesta;
  }

  function guardarRacha() {
    const ultimo = [...diasHechos].sort().at(-1);
    const { actual: dias, mejor } = Azar.racha(diasHechos, ultimo);
    rachaGuardada = { ultimo, dias, mejor: Math.max(mejor, rachaGuardada?.mejor ?? 0) };
    const mia = rachaGuardada;
    Guardado.cambiar('racha', (guardada) => ({ ...(guardada?.ultimo > mia.ultimo ? guardada : mia), mejor: Math.max(mia.mejor, guardada?.mejor ?? 0) }));
  }

  const esMejor = (juego, valor, previa) => {
    const { por, mayorEsMejor } = medidaDe(juego);
    const antes = !previa ? null : por === 'tiempo' ? previa.tiempo : mayorEsMejor ? previa.mas : previa.menos;
    if (valor === undefined) return false;
    return antes === null || antes === undefined || (mayorEsMejor ? valor > antes : valor < antes);
  };

  function siguienteReto(juego) {
    const lista = juegos();
    const desde = lista.indexOf(juego);
    return [...lista.slice(desde + 1), ...lista.slice(0, desde)].find((uno) => !retos[uno]) ?? null;
  }

  const claveDelFinal = { pendiente: 'p.final.pendiente', repetida: 'p.final.yacontaba', repetido: 'p.final.yacontaba', rechazada: 'p.final.rechazada', sin_permiso: 'p.sinpermiso' };

  function verFinal({ marca, antes, apuntada, detalles, titular, frase, lamina, cuenta, otraVez }) {
    const { juego, ganada, diario } = marca;
    const medida = medidaDe(juego);
    const nueva = ganada && esMejor(juego, marca[medida.por], antes);
    const fichas = [[texto('p.final.tiempo'), Reloj.formato(marca.tiempo * 1000)], ...(marca.puntos === undefined || medida.por !== 'puntos' ? [] : [[texto('p.final.puntos'), escribirMedida(juego, marca.puntos)]]), ...(marca.pistas ? [[texto('p.final.pistas'), String(marca.pistas)]] : []), ...detalles];
    const zona = el('div', { class: 'pt-final-familia' });
    const aviso = el('p', { class: 'pt-nota', role: 'status' });
    const reto = diario || !cuenta;
    const siguiente = reto ? siguienteReto(juego) : null;
    const llama = reto ? el('p', { class: 'pt-chip pt-chip-ancha', hidden: true }) : null;
    const pintarRacha = () => {
      const { actual } = racha();
      llama.replaceChildren(icono('fuego', { tam: 18 }), actual ? cuantos('p.racha', actual) : texto('p.racha.nada'));
      llama.hidden = false;
    };
    let abierta;
    const luego = (hacer) => () => {
      abierta.cerrar('sigue');
      hacer();
    };
    const contenido = el(
      'div',
      { class: `pt-final ${ganada ? 'pt-final-bien' : ''}` },
      el('div', { class: 'pt-final-lamina' }, lamina ?? portada(juego), el('span', { class: 'pt-sello', 'aria-hidden': 'true' }, icono(ganada ? 'visto' : 'cerrar', { tam: 26, grosor: 3 }))),
      frase ? el('p', { class: 'pt-final-frase' }, frase) : null,
      nueva && antes ? el('p', { class: 'pt-record' }, icono('estrella', { tam: 18 }), texto('p.final.record')) : null,
      el('dl', { class: 'pt-cifras' }, fichas.map(([rotulo, valor]) => el('div', {}, el('dt', {}, rotulo), el('dd', {}, valor)))),
      llama,
      zona,
      aviso,
      siguiente ? boton({ dibujo: 'repetir', etiqueta: texto('p.final.repetir'), alPulsar: luego(otraVez) }) : null,
    );
    const acciones = [
      { etiqueta: texto(reto ? 'p.final.volver' : 'p.salir'), alPulsar: luego(irAlSalon) },
      reto && siguiente
        ? { etiqueta: texto('p.final.siguiente', { juego: titulo(siguiente) }), primaria: true, foco: true, alPulsar: luego(() => void jugar(siguiente, { diario: true })) }
        : { etiqueta: texto(reto ? 'p.final.repetir' : 'p.final.otra'), primaria: true, foco: true, alPulsar: luego(otraVez) },
    ];
    abierta = hoja({ titulo: titular ?? texto(ganada ? 'p.final.bien' : 'p.final.mal'), contenido, acciones, clase: 'mz-hoja-corta', alCerrar: (valor) => valor !== 'sigue' && setTimeout(() => !pantalla.salon && irAlSalon(), 0) }, juego);
    void apuntada.then(async ({ estado }) => {
      if (claveDelFinal[estado]) aviso.textContent = texto(claveDelFinal[estado]);
      if (reto) pintarRacha();
      if (!reto || !Marcas.permiso().leer) return;
      try {
        const filas = await Marcas.retoDeHoy({ juego, dia: marca.dia, medida, idioma: marca.idioma });
        if (filas.length) zona.append(el('h3', {}, texto('p.final.familia')), el('ol', { class: 'pt-lista' }, filas.slice(0, 5).map((fila) => filaDePersona({ ...fila, puesto: fila.ganada ? fila.puesto : null, valor: fila.ganada ? escribirMedida(juego, fila[medida.por]) : texto('p.reto.fallado') }))), ...(marca.idioma ? [notaDeIdioma(marca.idioma)] : []));
      } catch {
        zona.append(el('p', { class: 'pt-nota' }, texto('p.tabla.fallo')));
      }
    });
  }

  function revisarDia() {
    const ahora = Azar.dia();
    if (ahora === hoy) return false;
    hoy = ahora;
    retos = {};
    retosAlDia = leerRetos().catch(() => avisar(texto('p.tabla.fallo'), 'danger'));
    return true;
  }

  async function leerRetos() {
    const dia = hoy;
    const deHoy = (marcas) => marcas.filter((marca) => marca.diario && marca.dia === dia).map((marca) => [marca.juego, resumenDe(marca)]);
    const guardados = await Guardado.leer('retos');
    const enEspera = await Marcas.enEspera();
    retos = { ...(guardados?.dia === dia ? guardados.hechos : {}), ...Object.fromEntries(deHoy(enEspera)) };
    const apuntadas = await Marcas.misRetosDe(dia);
    if (dia === hoy) retos = { ...retos, ...Object.fromEntries(deHoy(apuntadas)) };
  }

  const diasDeLaRacha = ({ ultimo, dias } = {}) => Array.from({ length: Math.min(dias ?? 0, 3650) }, (_nada, i) => Azar.sumarDias(ultimo, -i));

  async function leerMias() {
    const datos = await Marcas.mias(hoy);
    if (!datos) return null;
    niveles = datos.niveles;
    const leidos = [...datos.dias.keys()];
    const primero = [...leidos].sort()[0];
    const anteriores = datos.faltanDias ? diasDeLaRacha(rachaGuardada ?? {}).filter((dia) => dia < primero) : [];
    const enEspera = (await Marcas.enEspera()).filter((marca) => marca.diario && marca.ganada).map(({ dia }) => dia);
    diasHechos = new Set([...leidos, ...anteriores, ...enEspera]);
    return datos;
  }

  async function recordar() {
    ajustes = (await Guardado.leer('ajustes')) ?? {};
    rachaGuardada = await Guardado.leer('racha');
    diasHechos = new Set(diasDeLaRacha(rachaGuardada ?? {}));
    try {
      await Promise.all([leerMias(), leerRetos()]);
    } catch {
      avisar(texto('p.tabla.fallo'), 'danger');
    }
  }

  async function apuntarDecidida(previa) {
    const { marca, estado } = previa.decidida;
    if (estado) return { estado, marca };
    if (marca.diario) ponerReto(marca);
    const respuesta = confirmarReto(await Marcas.guardar(marca));
    Guardado.anotarApunte(previa, respuesta);
    return respuesta;
  }

  async function recogerDecididas() {
    for (const previa of await Guardado.decididas(juegos())) {
      if (previa.decidida.cuenta) await apuntarDecidida(previa);
      if (previa.diario && previa.dia !== hoy) Guardado.quitarPartida(previa);
    }
  }

  async function volver() {
    const distinto = await ponerseAlDia({ tope: null, aFondo: Boolean(partida) });
    void recogerDecididas();
    void Guardado.escribirYa();
    void Marcas.reintentar();
    if (partida) {
      await partida.compararConLaGuardada();
      return;
    }
    if (!distinto || !pantalla?.salon) return;
    await leerRetos().catch(() => avisar(texto('p.tabla.fallo'), 'danger'));
    if (pantalla?.salon && ['jugar', 'hoy'].includes(pestana)) void pantalla.pintar();
  }

  async function alRecuperarMarcas(respuestas) {
    respuestas.forEach(confirmarReto);
    await leerMias().catch(() => avisar(texto('p.tabla.fallo'), 'danger'));
    const cuantas = respuestas.filter(({ estado }) => estado === 'guardada').length;
    if (cuantas) avisar(cuantos('p.recuperadas', cuantas), 'success');
    if (pantalla?.salon) void pantalla.pintar();
  }

  function porEnlace(nav) {
    const juego = nav?.query?.juego;
    if (juego && complementos.has(juego) && !partida) void abrirFicha(juego);
  }

  async function iniciar() {
    Nucleo.estilo('pt-estilo', `${Efectos.css}${PasatiemposEstilos}`);
    raiz = el('div', { class: 'mz pt' });
    trebello.root.replaceChildren(raiz);
    medir();
    trebello.on('viewport', medir);
    trebello.on('overlay', ({ open }) => !open && plena && ponerPlena(false));
    trebello.on('nav', porEnlace);
    trebello.on('change', (cambio) => {
      if (cambio?.collection === Marcas.COLECCION && pantalla?.salon && ['tabla', 'mias'].includes(pestana)) void pantalla.pintar();
    });
    Guardado.vigilar({
      alFallar: () => avisar(texto('p.singuardar'), 'danger'),
      alRecuperar: () => void Marcas.reintentar(),
      alAdelantarse: ({ juego, diario, semilla }, guardada) => {
        if (partida?.juego !== juego || partida.diario !== diario) return;
        if (guardada) void partida.seguirLaMasReciente();
        else if (partida.semilla === semilla) void partida.dejarlaPorAcabada();
      },
    });
    await Promise.all([Sonido.recordar(), Marcas.iniciar(Guardado, { alRecuperar: alRecuperarMarcas }), Guardado.releer()]);
    await recordar();
    document.addEventListener('visibilitychange', () => !document.hidden && void volver());
    window.addEventListener('focus', () => void volver());
    const llegada = trebello.context.nav;
    irAlSalon();
    void recogerDecididas();
    void Marcas.reintentar();
    porEnlace(llegada);
  }

  return { registrar, iniciar, icono, complementos, ORDEN };
})();
