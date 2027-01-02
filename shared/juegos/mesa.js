const Mesa = (() => {
  const { el, svg, icono, texto, cuantos, hay, anunciar, hoja, confirmar, elegir, rico, iniciales, poner } = Nucleo;
  const COLORES = ['#d5432f', '#2f74c8', '#2b9159', '#c98211', '#8446b8', '#14838c', '#c23f7c', '#5b6472', '#8a5a2b', '#5f7a1f'];
  const REACCIONES = { like: '👍', clap: '👏', laugh: '😂', wow: '😮', sad: '😢', angry: '😠', heart: '❤️', fire: '🔥' };
  const BANDOS = ['A', 'B', 'C', 'D'];
  const complementos = new Map();
  let ajustes = { tema: 'baraja', titulo: '', lema: '', antihorario: true, resultados: 'resultados' };
  let raiz = null;
  let juegos = [];
  let permiso = { play: false, watch: true, guest: false, name: null };
  let sala = null;
  let plena = false;
  let pantalla = null;
  let nombreInvitado = '';
  let clasificacionActiva = null;
  let codigoPuesto = null;
  let codigosDeSala = new Set();
  let hojaViva = null;
  let porContar = null;
  let vecesPlena = 0;
  let invitadaPlena = false;
  let guiasVistas = new Set();

  const recordado = async (clave) => {
    try {
      return await trebello.prefs.get(clave);
    } catch {
      return null;
    }
  };

  const guardar = async (clave, valor) => {
    try {
      await trebello.prefs.set(clave, valor);
    } catch {
      return;
    }
  };

  function registrar(id, complemento) {
    complementos.set(id, complemento);
  }

  const complementoDe = (id) => complementos.get(id) ?? {};
  const juegoDe = (id) => juegos.find((juego) => juego.id === id) ?? { id, name: id, description: '', minPlayers: 2, maxPlayers: 2 };
  const laminas = () => ({ ...(typeof PortadasBaraja === 'undefined' ? {} : PortadasBaraja), ...(typeof PortadasTablero === 'undefined' ? {} : PortadasTablero) });
  const colorDe = (id) => complementoDe(id).color ?? laminas()[id]?.color ?? '#4b4db5';
  const guardadas = new Map();

  function fuente(id) {
    if (guardadas.has(id)) return guardadas.get(id);
    const lamina = complementoDe(id).portada ?? laminas()[id]?.dibujo;
    const dibujo = lamina ? lamina() : '';
    const marcado = laminas()[id]?.suelto ? dibujo : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400" width="600" height="800"><rect width="300" height="400" fill="${colorDe(id)}"/>${dibujo}</svg>`;
    const url = `data:image/svg+xml,${encodeURIComponent(marcado)}`;
    guardadas.set(id, url);
    return url;
  }

  const hayMaquinas = () => typeof Maquinas !== 'undefined' && Boolean(trebello.sdk?.has?.('rooms.bots'));
  const nivelesDe = (juego) => (hayMaquinas() ? (juego.botLevels ?? []) : []);
  const esMaquina = (dato) => Boolean(dato?.bot);
  const pintaMaquina = (dato) => esMaquina(dato) && hayMaquinas();
  const nombreCon = (dato) => (esMaquina(dato) ? texto('m.maq.entre', { nombre: dato.name }) : dato.name);
  const seSienta = (foto) => foto.me !== null && foto.me !== undefined;
  const cuentaPara = (foto) => foto.counts !== false && !foto.seats.some((dato) => dato?.guest || esMaquina(dato));

  const conPersonajes = () => Boolean(trebello.sdk?.has?.('rooms.avatars'));

  function retrato(dato, { tam = 44, plain = tam <= 25 } = {}) {
    if (pintaMaquina(dato)) return Maquinas.cara(dato);
    if (dato?.avatar && conPersonajes()) return trebello.rooms.avatar(dato.avatar, { size: tam, plain });
    return document.createTextNode(dato ? dato.initials || iniciales(dato.name) : '');
  }

  function galeria() {
    const colgados = new Map();
    const colgado = (sitio, dato, medidas) => {
      const clave = [dato?.bot ? 'maquina' : '', dato?.avatar, dato?.initials, dato?.name].join('|');
      if (colgados.get(sitio)?.clave !== clave) colgados.set(sitio, { clave, nodo: retrato(dato, medidas) });
      return colgados.get(sitio).nodo;
    };
    colgado.conservar = (salas) => [...colgados.keys()].forEach((sitio) => salas.has(sitio.split('|')[0]) || colgados.delete(sitio));
    return colgado;
  }

  const colgar = (hueco, nodo) => nodo.parentNode === hueco || hueco.replaceChildren(nodo);

  async function elegirPersonaje() {
    try {
      const avatar = await trebello.rooms.chooseAvatar();
      if (!avatar) return;
      permiso = { ...permiso, avatar };
      pantalla?.alElegirPersonaje?.();
    } catch (error) {
      if (error?.code !== 'busy') fallo(error);
    }
  }

  function botonPersonaje(clase) {
    if (!conPersonajes()) return null;
    const hueco = el('span', { class: 'mz-mi-cara', 'aria-hidden': 'true' });
    const cuelga = galeria();
    return {
      nodo: el('button', { type: 'button', class: `mz-boton mz-personaje ${clase}`, 'aria-label': texto('m.personaje'), title: texto('m.personaje'), onclick: () => void elegirPersonaje() }, hueco, el('span', {}, texto('m.personaje'))),
      pintar(avatar = permiso.avatar, color = '#ffd668') {
        hueco.style.setProperty('--a', color);
        if (avatar) colgar(hueco, cuelga('yo', { avatar }, { tam: 32, plain: false }));
        else if (!hueco.firstChild) hueco.append(icono('persona', { tam: 18 }));
      },
    };
  }

  const portada = (id) => el('img', { src: fuente(id), alt: '', loading: 'lazy', draggable: 'false' });
  const conColor = (id) => ({ '--j': colorDe(id) });

  function fallo(error) {
    const codigo = String(error?.code ?? error?.message ?? 'error');
    const detalle = error?.detail ?? error?.details?.detail;
    const propio = detalle && complementoDe(sala?.snapshot?.game).errores?.[detalle];
    const clave = `m.error.${codigo}`;
    const mensaje = propio || (detalle && hay(`m.error.${detalle}`) ? texto(`m.error.${detalle}`) : hay(clave) ? texto(clave) : texto('m.error.general'));
    Sonido.tocar('error');
    anunciar(mensaje, true);
    Promise.resolve(trebello.ui.toast(mensaje, 'danger')).catch(() => {});
    return codigo;
  }

  async function entrarPlena() {
    if (plena || !trebello.sdk?.has?.('ui.overlay')) return;
    try {
      const alto = document.body.getBoundingClientRect().height;
      if ((await trebello.ui.overlay(true)) === false) return;
      document.body.style.minHeight = `${Math.round(alto)}px`;
      ponerPlena(true);
    } catch {
      return;
    }
  }

  function ponerPlena(valor) {
    plena = valor;
    raiz.classList.toggle('mz-plena', valor);
    if (!valor) document.body.style.minHeight = '';
    pantalla?.alCambiarPlena?.(valor);
  }

  function salirPlena() {
    if (!plena) return;
    ponerPlena(false);
    void Promise.resolve(trebello.ui.overlay(false)).catch(() => {});
  }

  let altoPuesto = 0;
  function medir() {
    raiz.style.setProperty('--mz-teclado', `${Nucleo.teclado()}px`);
    if (document.activeElement?.matches?.('input[type=text],input:not([type])') && Nucleo.visible().alto < altoPuesto) return;
    const vista = trebello.viewport?.();
    const alto = vista ? vista.viewHeight - vista.insetTop - vista.insetBottom : 660;
    const limite = vista ? Math.round(Math.min(860, Math.max(340, alto - 20))) : 660;
    if (Math.abs(limite - altoPuesto) < 28) return;
    altoPuesto = limite;
    raiz.style.setProperty('--mz-alto', `${limite}px`);
  }

  function cambiar(nueva) {
    pantalla?.quitar?.();
    pantalla = nueva;
    document.querySelectorAll(nueva.estado ? '.mz-hoja:not(.mz-guia)' : '.mz-hoja').forEach((abierta) => abierta.close());
    raiz.className = `mz ${plena ? 'mz-plena' : ''} ${nueva.clase ?? ''}`;
    const antes = raiz.querySelector(':scope > .mz-vista');
    raiz.prepend(nueva.nodo);
    nueva.nodo.classList.add('mz-vista');
    antes?.remove();
    void Efectos.animar(nueva.nodo, [{ opacity: 0, scale: nueva.clase ? 1.03 : 0.985 }, { opacity: 1, scale: 1 }], { ms: 320 });
    nueva.alMontar?.();
  }

  async function pedirNombre() {
    if (!permiso.guest || permiso.name || nombreInvitado) return true;
    const campo = el('input', { class: 'mz-campo', id: 'mz-nombre', maxlength: '24', autocomplete: 'nickname', 'data-foco': '', placeholder: texto('m.nombre.ejemplo') });
    const error = el('small', { role: 'alert' });
    let abierta;
    const aceptar = (cerrar) => {
      const valor = campo.value.trim().replace(/\s+/g, ' ');
      if (valor.length < 2) {
        error.textContent = texto('m.nombre.corto');
        campo.focus();
        void Efectos.sacudir(campo);
        return;
      }
      cerrar(valor);
    };
    campo.addEventListener('keydown', (evento) => evento.key === 'Enter' && aceptar(abierta.cerrar));
    abierta = hoja({
      titulo: texto('m.nombre.titulo'),
      clase: 'mz-hoja-corta',
      contenido: [el('p', {}, texto('m.nombre.detalle')), el('div', { class: 'mz-grupo' }, el('label', { for: 'mz-nombre', class: 'mz-etiqueta' }, texto('m.nombre.campo')), campo, error)],
      acciones: [{ etiqueta: texto('m.nombre.seguir'), primaria: true, alPulsar: aceptar }],
    });
    const valor = await abierta.respuesta;
    if (!valor) return false;
    nombreInvitado = valor;
    guardar('nombre', valor);
    return true;
  }

  const conNombre = (datos = {}) => (permiso.guest && nombreInvitado ? { ...datos, name: nombreInvitado } : datos);
  let entrando = false;

  async function sillaDeAntes(code) {
    if (!permiso.guest || permiso.name || nombreInvitado) return null;
    try {
      for (const { id } of await trebello.rooms.list({ scope: 'mine' })) {
        const mia = await trebello.rooms.open(id);
        if (mia.snapshot.code === code) {
          nombreInvitado = mia.snapshot.seats[mia.snapshot.me]?.name ?? '';
          return mia;
        }
        mia.close();
      }
    } catch {
      return null;
    }
    return null;
  }

  async function entrar(accion, code) {
    if (entrando) return null;
    entrando = true;
    try {
      const deAntes = code ? await sillaDeAntes(code) : null;
      if (!deAntes && !(await pedirNombre())) return null;
      const nueva = deAntes ?? (await accion());
      abrirSala(nueva);
      return nueva;
    } catch (error) {
      if (!avisarPerdida(code, error)) fallo(error);
      return null;
    } finally {
      entrando = false;
    }
  }

  async function jugarContra(peticion) {
    const plenaPedida = entrarPlena();
    const nueva = await entrar(() => trebello.rooms.create(conNombre(peticion)));
    if (nueva) return true;
    await plenaPedida;
    salirPlena();
    return false;
  }

  const PERDIDA = ['room_not_found', 'room_closed', 'not_member'];

  function avisarPerdida(code, error) {
    const perdida = hayMaquinas() && permiso.guest && PERDIDA.includes(error?.code) ? Maquinas.mesaPerdida(code) : null;
    if (perdida) avisarCaducada(perdida);
    return Boolean(perdida);
  }

  function avisarCaducada({ code, juego, peticion }) {
    Maquinas.olvidarMesa(code);
    Maquinas.caducada({ color: colorDe(juego), otra: peticion && permiso.play ? () => jugarContra(peticion) : null });
  }

  const TARDE = ['room_full', 'room_started', 'not_open', 'conflict', 'already_started'];

  async function unirse(donde, pedidas = {}) {
    const opciones = !permiso.play && permiso.watch ? { ...pedidas, spectate: true } : pedidas;
    try {
      return await trebello.rooms.join(donde, conNombre(opciones));
    } catch (error) {
      if (opciones.spectate || !TARDE.includes(error?.code)) throw error;
      if (!(await confirmar({ titulo: texto(error.code === 'room_full' ? 'm.llena' : 'm.empezada'), detalle: texto('m.llena.detalle'), aceptar: texto('m.mirar') }))) throw error;
      return trebello.rooms.join(donde, conNombre({ spectate: true }));
    }
  }

  function botonSonido(clase = 'mz-redondo') {
    const boton = el('button', { type: 'button', class: clase, onclick: () => pulsar() });
    const pintar = () => {
      const callado = Sonido.callado();
      boton.replaceChildren(icono(callado ? 'silencio' : 'sonido'));
      boton.setAttribute('aria-label', texto(callado ? 'm.sonido.poner' : 'm.sonido.quitar'));
      boton.setAttribute('title', texto(callado ? 'm.sonido.poner' : 'm.sonido.quitar'));
    };
    const pulsar = () => {
      Sonido.callar(!Sonido.callado());
      pintar();
      Sonido.tocar('turno');
    };
    pintar();
    return boton;
  }

  function puestosDe(resumen, retratar) {
    return el('span', { class: 'mz-puestos', 'aria-hidden': 'true' }, resumen.seats.map((asiento, i) => el('i', { class: asiento ? '' : 'mz-hueco', style: { '--a': COLORES[i % COLORES.length] } }, asiento ? retratar(`${resumen.id}|${i}`, asiento, { tam: 25 }) : '')));
  }

  function fichaSala(resumen, { aMedias = false, retratar = galeria() } = {}) {
    const juego = juegoDe(resumen.game);
    const nombres = resumen.seats.filter(Boolean).map(nombreCon).join(', ');
    const libres = resumen.seats.filter((asiento) => !asiento).length;
    const cede = !libres && resumen.canJoin && resumen.seats.some(esMaquina);
    const situacion = aMedias ? texto('m.maq.medias') : resumen.status === 'lobby' ? (cede ? texto('m.maq.cede') : cuantos('m.libres', libres)) : texto(resumen.status === 'finished' ? 'm.acabada' : 'm.jugando');
    const accion = resumen.mine
      ? { etiqueta: texto(aMedias ? 'm.maq.retomar' : 'm.volver'), hacer: () => trebello.rooms.open(resumen.id) }
      : resumen.canJoin
        ? { etiqueta: texto('m.sentarse'), hacer: () => unirse({ id: resumen.id }) }
        : { etiqueta: texto('m.mirar'), hacer: () => unirse({ id: resumen.id }, { spectate: true }), suave: true };
    return el(
      'li',
      { class: `mz-ficha ${aMedias ? 'mz-sigue' : ''}`, style: conColor(resumen.game) },
      portada(resumen.game),
      el('strong', {}, juego.name),
      el('span', { class: 'mz-ficha-gente' }, puestosDe(resumen, retratar), el('span', {}, situacion), el('span', { class: 'mz-voz' }, nombres)),
      el('button', { type: 'button', class: `mz-boton ${accion.suave ? '' : 'mz-primario'}`, 'aria-label': `${accion.etiqueta}: ${juego.name}, ${nombres}`, disabled: !resumen.mine && (accion.suave ? resumen.canWatch === false : !permiso.play), onclick: () => { void entrarPlena(); void entrar(accion.hacer); } }, accion.etiqueta),
    );
  }

  function inclinar(tarjeta) {
    if (!window.matchMedia?.('(hover: hover)').matches || Efectos.reducido()) return;
    tarjeta.addEventListener('pointermove', (evento) => {
      const caja = tarjeta.getBoundingClientRect();
      tarjeta.style.setProperty('--gx', (((evento.clientX - caja.left) / caja.width - 0.5) * 13).toFixed(1));
      tarjeta.style.setProperty('--gy', ((0.5 - (evento.clientY - caja.top) / caja.height) * 11).toFixed(1));
    });
    tarjeta.addEventListener('pointerleave', () => {
      tarjeta.style.setProperty('--gx', '0');
      tarjeta.style.setProperty('--gy', '0');
    });
  }

  const cuantosJuegan = (juego) => {
    const lista = juego.players?.length ? juego.players : [juego.minPlayers, juego.maxPlayers];
    const [menos, mas] = [Math.min(...lista), Math.max(...lista)];
    return menos === mas ? String(menos) : texto(lista.length === 2 && (juego.players?.length || mas - menos === 1) ? 'm.o' : 'm.entre', { a: menos, b: mas });
  };

  const ESTADO_SALON = { tira: 'juegos' };

  function salon() {
    const vistas = { open: [], playing: [], mine: [] };
    const contador = el('b', { hidden: true });
    const paneles = {};
    const tiras = [
      ['juegos', texto('m.tira.juegos')],
      ['mesas', texto('m.tira.mesas'), contador],
      ['clasificacion', texto('m.tira.clasificacion')],
    ].filter(([id]) => id !== 'clasificacion' || trebello.context.collections?.[ajustes.resultados]?.can?.read !== false);
    const lista = el('div', { class: 'mz-tiras', role: 'tablist', 'aria-label': texto('m.secciones') });
    const mostrarTira = (id) => {
      ESTADO_SALON.tira = id;
      for (const boton of lista.children) {
        const activa = boton.dataset.tira === id;
        boton.setAttribute('aria-selected', String(activa));
        boton.tabIndex = activa ? 0 : -1;
      }
      for (const [clave, panel] of Object.entries(paneles)) panel.hidden = clave !== id;
      if (id === 'clasificacion') void pintarClasificacion(paneles.clasificacion);
      void Efectos.animar(paneles[id], [{ opacity: 0, translate: '0px 10px' }, { opacity: 1, translate: '0px 0px' }], { ms: 240 });
    };
    for (const [id, etiqueta, extra] of tiras) {
      lista.append(el('button', { type: 'button', role: 'tab', class: 'mz-tira', id: `mz-tira-${id}`, 'aria-controls': `mz-panel-${id}`, data: { tira: id }, onclick: () => mostrarTira(id) }, etiqueta, extra));
      paneles[id] = el('section', { class: 'mz-panel', role: 'tabpanel', id: `mz-panel-${id}`, 'aria-labelledby': `mz-tira-${id}` });
    }
    lista.addEventListener('keydown', (evento) => {
      const paso = { ArrowRight: 1, ArrowLeft: -1 }[evento.key];
      if (!paso) return;
      const botones = [...lista.children];
      const destino = botones[(botones.indexOf(document.activeElement) + paso + botones.length) % botones.length];
      mostrarTira(destino.dataset.tira);
      destino.focus();
    });

    const codigo = el('input', { type: 'text', 'aria-label': texto('m.codigo'), placeholder: texto('m.codigo.entrar'), maxlength: '12', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false' });
    const irCodigo = () => {
      const valor = codigo.value.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (!valor) {
        codigo.focus();
        void Efectos.sacudir(codigo.parentElement);
        return;
      }
      void entrarPlena();
      void entrar(() => unirse({ code: valor }));
    };
    codigo.addEventListener('keydown', (evento) => evento.key === 'Enter' && irCodigo());

    const adorno = el('div', { class: 'mz-adorno', 'aria-hidden': 'true' });
    if (ajustes.adorno) adorno.append(ajustes.adorno());
    else if (ajustes.tema === 'baraja' && typeof Baraja !== 'undefined') adorno.append(...['b1', 'e11', 'c12', 'o1'].map((carta) => Baraja.carta(carta, { clave: false })));
    else if (laminas().adorno) adorno.append(portada('adorno'));

    const quien = permiso.guest && !permiso.name
      ? el('button', { type: 'button', class: 'mz-boton mz-cristal mz-yo-chip', 'aria-label': texto('m.nombre.cambiar'), onclick: async () => { const antes = nombreInvitado; nombreInvitado = ''; if (!(await pedirNombre())) nombreInvitado = antes; quien.querySelector('span').textContent = nombreInvitado || texto('m.invitado'); } }, icono('persona', { tam: 18 }), el('span', {}, nombreInvitado || texto('m.invitado')))
      : null;

    const personaje = botonPersonaje('mz-cristal');
    personaje?.pintar();
    const retratar = galeria();

    const mesasAbiertas = () => vistas.mine.filter((resumen) => resumen.status !== 'finished');
    const cuantasMias = el('b', { 'aria-hidden': 'true' });
    let hojaMesas = null;
    const abrirMesas = () => {
      hojaMesas = verMisMesas(mesasAbiertas);
      void hojaMesas.respuesta.then(() => {
        hojaMesas = null;
        if (botonMesas.hidden) Nucleo.enfocar(lista.querySelector('[aria-selected=true]'));
      });
    };
    const botonMesas = el('button', { type: 'button', class: 'mz-boton mz-cristal mz-mismesas', hidden: true, onclick: abrirMesas }, icono('silla', { tam: 18 }), texto('m.mismesas'), cuantasMias);
    const rejilla = el('ul', { class: 'mz-rejilla' });
    const vivas = new Map();
    juegos.forEach((juego, i) => {
      const viva = el('span', { class: 'mz-viva', hidden: true });
      vivas.set(juego.id, viva);
      const tarjeta = el(
        'button',
        { type: 'button', class: 'mz-portada', style: conColor(juego.id), data: { juego: juego.id }, onclick: () => abrirJuego(juego, vistas) },
        portada(juego.id),
        viva,
        el('span', { class: 'mz-portada-pie' }, el('strong', {}, juego.name), el('small', {}, icono('gente', { tam: 15 }), el('span', { class: 'mz-voz' }, texto('m.jugadores')), cuantosJuegan(juego))),
      );
      inclinar(tarjeta);
      rejilla.append(el('li', {}, tarjeta));
      void Efectos.animar(tarjeta, [{ opacity: 0, translate: '0px 26px', rotate: `${i % 2 ? 4 : -4}deg` }, { opacity: 1, translate: '0px 0px', rotate: '0deg' }], { muelle: 'suave', retraso: 40 * i });
    });
    paneles.juegos.append(rejilla);

    const abiertas = el('div', { class: 'mz-pila' });
    const enJuego = el('div', { class: 'mz-pila' });
    paneles.mesas.append(abiertas, enJuego);

    const pintarVivas = () => {
      const mias = mesasAbiertas().length;
      cuantasMias.textContent = String(mias);
      botonMesas.setAttribute('aria-label', cuantos('m.mismesas.abiertas', mias));
      botonMesas.hidden = !mias;
      hojaMesas?.repasar();
      const libres = vistas.open.filter((resumen) => !resumen.mine);
      contador.textContent = String(libres.length);
      contador.hidden = !libres.length;
      abiertas.replaceChildren(
        el('h2', { class: 'mz-titulillo' }, texto('m.abiertas')),
        libres.length
          ? el('ul', { class: 'mz-lista' }, libres.map((resumen) => fichaSala(resumen, { retratar })))
          : el('div', { class: 'mz-nada' }, juegos[0] ? portada(juegos[Math.floor(juegos.length / 2)].id) : null, el('p', {}, texto('m.abiertas.nada'))),
      );
      const curso = vistas.playing.filter((resumen) => !resumen.mine && resumen.canWatch !== false);
      enJuego.replaceChildren(...(curso.length ? [el('h2', { class: 'mz-titulillo' }, texto('m.encurso')), el('ul', { class: 'mz-lista' }, curso.map((resumen) => fichaSala(resumen, { retratar })))] : []));
      retratar.conservar(new Set([...libres, ...curso].map(({ id }) => id)));
      for (const [id, viva] of vivas) {
        const total = [...vistas.open, ...vistas.playing].filter((resumen) => resumen.game === id).length;
        viva.hidden = !total;
        viva.textContent = cuantos('m.mesas', total);
      }
    };
    const paradas = ['open', 'playing', 'mine'].map((scope) => {
      try {
        return trebello.rooms.watch({ scope }, (salas) => {
          vistas[scope] = salas;
          pintarVivas();
        });
      } catch {
        return null;
      }
    });
    pintarVivas();

    const nodo = el(
      'div',
      { class: 'mz-salon' },
      el(
        'header',
        { class: 'mz-cartel', style: { '--j': ajustes.color ?? (ajustes.tema === 'baraja' ? '#1e6b57' : '#85502c') } },
        adorno,
        el('div', { class: 'mz-cartel-texto' }, el('h1', {}, ajustes.titulo || trebello.context.app?.name || ''), ajustes.lema ? el('p', {}, ajustes.lema) : null),
        el('div', { class: 'mz-cartel-pie' }, el('div', { class: 'mz-codigo-entrada' }, codigo, el('button', { type: 'button', class: 'mz-boton mz-oro', onclick: irCodigo }, texto('m.entrar'))), quien, personaje?.nodo, botonMesas, botonSonido('mz-redondo mz-cristal')),
      ),
      permiso.play ? null : el('p', { class: 'mz-aviso' }, icono('ojo', { tam: 16 }), texto('m.solomirar')),
      lista,
      Object.values(paneles),
    );
    if (!paneles[ESTADO_SALON.tira]) ESTADO_SALON.tira = 'juegos';
    return {
      nodo,
      alMontar: () => mostrarTira(ESTADO_SALON.tira),
      quitar: () => paradas.forEach((parar) => parar?.()),
      vistas,
      alElegirPersonaje() {
        personaje.pintar();
        if (paneles.clasificacion && !paneles.clasificacion.hidden) void pintarClasificacion(paneles.clasificacion);
      },
    };
  }

  const acompanada = (foto) => foto.seats.some((dato, i) => dato && i !== foto.me && !dato.bot && !dato.left);

  function comoCerrar(foto) {
    if (!seSienta(foto)) return { modo: 'salir', detalle: 'm.mismesas.salir.mirar' };
    const juega = foto.status === 'playing';
    return acompanada(foto) ? { modo: 'salir', detalle: juega ? 'm.mismesas.salir.partida' : 'm.mismesas.salir.espera' } : { modo: 'cerrar', detalle: juega ? 'm.maq.abandonar.d' : 'm.mismesas.cerrar.espera' };
  }

  function verMisMesas(dame) {
    const vistas = new Map();
    const cerradas = new Set();
    const cerrando = new Set();
    const lista = el('ul', { class: 'mz-lista' });
    const nada = el('p', { class: 'mz-mirones-nadie', tabindex: '-1' }, texto('m.mismesas.nada'));
    let viva = true;

    const soltar = (id) => {
      const vista = vistas.get(id);
      vistas.delete(id);
      vista?.parar?.();
      return vista?.mesa ?? null;
    };
    const dejar = (mesa) => {
      if (mesa && mesa !== sala) mesa.close();
    };

    async function mirarMesa(id) {
      const vista = { mesa: null, parar: null };
      vistas.set(id, vista);
      try {
        const mesa = await trebello.rooms.open(id);
        if (!viva || vistas.get(id) !== vista) {
          dejar(mesa);
          return;
        }
        vista.mesa = mesa;
        vista.parar = mesa.on('update', pintar);
        pintar();
      } catch {
        return;
      }
    }

    function situacion(resumen, foto) {
      if (foto && !seSienta(foto)) return texto('m.mirando');
      if (resumen.status === 'lobby') {
        const libres = resumen.seats.filter((dato) => !dato).length;
        return libres ? cuantos('m.libres', libres) : texto('m.mismesas.completa');
      }
      if (foto?.status !== 'playing') return texto('m.jugando');
      if (foto.turn.includes(foto.me)) return texto('m.tetoca');
      return foto.turn.length === 1 ? texto('m.turno', { nombre: foto.seats[foto.turn[0]].name }) : texto('m.jugando');
    }

    function conQuien(resumen, foto) {
      const otros = foto ? foto.seats.filter((dato, i) => dato && i !== foto.me) : resumen.seats.filter(Boolean);
      return otros.length ? texto('m.mismesas.con', { nombres: otros.map(nombreCon).join(', ') }) : texto('m.mismesas.sola');
    }

    async function preguntarCierre(resumen, avisado = null) {
      const mesa = await trebello.rooms.open(resumen.id);
      const { modo, detalle } = comoCerrar(mesa.snapshot);
      if (detalle === avisado) return { mesa, modo };
      const cual = el('strong', { style: { display: 'block' } }, `${juegoDe(resumen.game).name}. ${conQuien(resumen, mesa.snapshot)}.`);
      const acepta = await confirmar({ titulo: texto(`m.mismesas.${modo}.titulo`), detalle: [cual, texto(detalle)], aceptar: texto(modo === 'salir' ? 'm.salir' : 'm.mismesas.cerrar.si'), peligro: true });
      return acepta ? preguntarCierre(resumen, detalle) : null;
    }

    async function cerrarMesa(resumen) {
      if (cerrando.has(resumen.id)) return;
      cerrando.add(resumen.id);
      try {
        const respuesta = await preguntarCierre(resumen);
        if (!respuesta) return;
        const { mesa, modo } = respuesta;
        const { code } = mesa.snapshot;
        const lugar = dame().findIndex(({ id }) => id === resumen.id);
        await mesa.leave();
        if (hayMaquinas()) Maquinas.olvidarMesa(code);
        soltar(resumen.id);
        cerradas.add(resumen.id);
        pintar();
        anunciar(texto(modo === 'salir' ? 'm.cierre.left' : 'm.cierre.closed'));
        const siguientes = lista.querySelectorAll('.mz-mia-cerrar');
        Nucleo.enfocar(siguientes[Math.min(lugar, siguientes.length - 1)] ?? nada);
      } catch (error) {
        fallo(error);
      } finally {
        cerrando.delete(resumen.id);
      }
    }

    function volver(resumen) {
      soltar(resumen.id);
      abierta.cerrar(null);
      void entrarPlena();
      void entrar(() => trebello.rooms.open(resumen.id));
    }

    function ficha(resumen) {
      const foto = vistas.get(resumen.id)?.mesa?.snapshot;
      const { name } = juegoDe(resumen.game);
      const quien = conQuien(resumen, foto);
      const toca = foto?.status === 'playing' && foto.turn.includes(foto.me);
      const sale = foto ? comoCerrar(foto).modo === 'salir' : resumen.seats.filter((dato) => dato && !dato.bot).length > 1;
      const boton = (accion, clase, rotulo, alPulsar) => el('button', { type: 'button', class: `mz-boton ${clase}`, data: { mesa: `${accion}-${resumen.id}` }, 'aria-label': `${rotulo}: ${name}, ${quien}`, onclick: alPulsar }, rotulo);
      return el(
        'li',
        { class: 'mz-ficha mz-mia', style: conColor(resumen.game) },
        portada(resumen.game),
        el('strong', {}, name),
        el('span', { class: 'mz-ficha-gente' }, el('span', { class: 'mz-mia-quien' }, quien), el('span', { class: `mz-aviso ${toca ? 'mz-mia-toca' : ''}` }, situacion(resumen, foto))),
        el('div', { class: 'mz-dos' }, boton('volver', 'mz-primario', texto('m.volver'), () => volver(resumen)), boton('cerrar', 'mz-mia-cerrar', texto(sale ? 'm.mismesas.salir' : 'm.mismesas.cerrar'), () => void cerrarMesa(resumen))),
      );
    }

    function pintar() {
      const abiertas = dame().filter(({ id }) => !cerradas.has(id));
      const enfocado = lista.contains(document.activeElement) ? document.activeElement.dataset.mesa : null;
      for (const id of [...vistas.keys()]) if (!abiertas.some((resumen) => resumen.id === id)) dejar(soltar(id));
      lista.replaceChildren(...abiertas.map(ficha));
      lista.hidden = !abiertas.length;
      nada.hidden = Boolean(abiertas.length);
      if (enfocado) Nucleo.enfocar([...lista.querySelectorAll('button')].find((boton) => boton.dataset.mesa === enfocado) ?? lista.querySelector('button') ?? nada);
      for (const { id } of abiertas) if (!vistas.has(id)) void mirarMesa(id);
    }

    const abierta = hoja({
      titulo: texto('m.mismesas'),
      contenido: [lista, nada],
      alCerrar: () => {
        viva = false;
        for (const id of [...vistas.keys()]) dejar(soltar(id));
      },
    });
    pintar();
    return { ...abierta, repasar: pintar };
  }

  function segmentos(nombre, etiqueta, valores, elegido, alCambiar, ayuda) {
    return el(
      'fieldset',
      { class: 'mz-grupo' },
      el('legend', {}, etiqueta),
      el('div', { class: 'mz-segmentos' }, valores.map(({ valor, etiqueta: rotulo }) => {
        const boton = el('input', { type: 'radio', name: nombre, value: String(valor), onchange: () => alCambiar(valor) });
        boton.checked = valor === elegido;
        return el('label', { class: 'mz-segmento' }, boton, el('span', {}, rotulo));
      })),
      ayuda ? el('small', {}, ayuda) : null,
    );
  }

  function interruptor(etiqueta, valor, alCambiar, ayuda) {
    const boton = el('input', { type: 'checkbox', role: 'switch', onchange: () => alCambiar(boton.checked) });
    boton.checked = Boolean(valor);
    return el('label', { class: 'mz-fila' }, el('span', {}, etiqueta, ayuda ? el('small', {}, ayuda) : null), boton, el('span', { class: 'mz-palanca', 'aria-hidden': 'true' }));
  }

  const deTiempo = (segundos) => (!segundos ? texto('m.tiempo.sin') : segundos % 60 ? texto('m.tiempo.s', { n: segundos }) : texto('m.tiempo.min', { n: segundos / 60 }));
  const opcionesDe = (id) => complementoDe(id).opciones ?? [];
  const valorDe = (opcion, valores) => (valores && valores[opcion.id] !== undefined ? valores[opcion.id] : typeof opcion.inicial === 'function' ? opcion.inicial(valores ?? {}) : opcion.inicial);

  const opcionesIniciales = (id, valores) => Object.fromEntries(opcionesDe(id).map((opcion) => [opcion.id, valorDe(opcion, valores)]));

  function configurador(juego, inicial, { asientos = true, minimo = 0, maquina = null, conSillas = false } = {}) {
    const lista = maquina ? Maquinas.asientosDe(juego) : juego.players?.length ? juego.players : Array.from({ length: juego.maxPlayers - juego.minPlayers + 1 }, (_nada, i) => juego.minPlayers + i);
    const estado = { seats: inicial?.seats ?? lista[0], turnSeconds: inicial?.turnSeconds ?? juego.turnSeconds?.[0] ?? 0, ...(maquina ? { pace: inicial.pace } : { visibility: inicial?.visibility ?? 'public' }), options: opcionesIniciales(juego.id, inicial?.options) };
    const nodo = el('div', { class: 'mz-pila', style: { gap: '1.15rem' } });
    const maquinas = conSillas ? Maquinas.enSillas({ niveles: juego.botLevels, azar: complementoDe(juego.id).azar, segmentos, alCambiar: () => pintar() }) : null;
    const pintar = () => {
      const activa = document.activeElement?.name ? [document.activeElement.name, document.activeElement.value] : null;
      nodo.replaceChildren(
        ...[
          asientos && lista.length > 1 ? segmentos('mz-asientos', texto('m.cuantos'), lista.map((n) => ({ valor: n, etiqueta: String(n) })), estado.seats, (valor) => { estado.seats = valor; pintar(); }) : null,
          ...(maquinas?.pintar(estado.seats) ?? []),
          ...opcionesDe(juego.id)
            .filter((opcion) => !opcion.si || opcion.si(estado.options, estado.seats))
            .map((opcion) => {
              const cambio = (valor) => { estado.options[opcion.id] = valor; pintar(); };
              return opcion.tipo === 'interruptor' ? interruptor(opcion.etiqueta, estado.options[opcion.id], cambio, opcion.ayuda) : segmentos(`mz-o-${opcion.id}`, opcion.etiqueta, (maquina && estado.seats === 2 && opcion.contraMaquina) || opcion.valores, estado.options[opcion.id], cambio, opcion.ayuda);
            }),
          (juego.turnSeconds?.length ?? 0) > 1 ? segmentos('mz-tiempo', texto('m.tiempo'), juego.turnSeconds.map((n) => ({ valor: n, etiqueta: deTiempo(n) })), estado.turnSeconds, (valor) => { estado.turnSeconds = valor; }) : null,
          maquina ? segmentos('mz-ritmo', texto('m.maq.ritmo'), Maquinas.ritmos(), estado.pace, (valor) => { estado.pace = valor; }, texto('m.maq.limpia')) : segmentos('mz-visible', texto('m.quien'), [{ valor: 'public', etiqueta: texto('m.publica') }, { valor: 'private', etiqueta: texto('m.privada') }], estado.visibility, (valor) => { estado.visibility = valor; pintar(); }, texto(estado.visibility === 'public' ? 'm.publica.ayuda' : 'm.privada.ayuda')),
        ].filter(Boolean),
      );
      if (minimo) for (const boton of nodo.querySelectorAll('input[name=mz-asientos]')) boton.disabled = Number(boton.value) < minimo;
      if (activa) [...nodo.querySelectorAll('input')].find((campo) => campo.name === activa[0] && campo.value === activa[1])?.focus({ preventScroll: true });
    };
    pintar();
    const limpio = () => ({ ...estado, options: Object.fromEntries(opcionesDe(juego.id).filter((opcion) => !opcion.si || opcion.si(estado.options, estado.seats)).map((opcion) => [opcion.id, estado.options[opcion.id]])), ...maquinas?.peticion(estado.seats) });
    return { nodo, valor: limpio };
  }

  const conGuia = (id) => typeof Guia !== 'undefined' && Boolean(Guia.de(id));

  function recordarGuia(id) {
    if (guiasVistas.has(id)) return;
    guiasVistas.add(id);
    guardar('guias', [...guiasVistas]);
  }

  function verGuia(id, foto) {
    const juego = juegoDe(id);
    const guia = Guia.crear(id, { foto, asientos: juego.players?.[0] ?? juego.minPlayers, segundos: juego.turnSeconds?.[0] ?? 0, deTiempo, alJugar: () => abierta.cerrar(null) });
    const titulo = el('span', {}, el('span', { class: 'gu-antes' }, texto('m.reglas.de', { juego: '' })), juego.name);
    const abierta = hoja({ titulo, clase: 'mz-guia', contenido: guia.contenido, alCerrar: guia.quitar });
    poner(abierta.nodo, { style: conColor(id) });
    abierta.nodo.querySelector('.mz-hoja-cab').append(guia.tiras);
    abierta.nodo.querySelector('.mz-hoja-cab').after(guia.aviso);
    if (!foto) return;
    guia.repasar(foto);
    atenderHoja(abierta, guia.repasar);
  }

  function verReglas(id, foto = null) {
    if (conGuia(id)) {
      recordarGuia(id);
      verGuia(id, foto);
      return;
    }
    const juego = juegoDe(id);
    const reglas = complementoDe(id).reglas;
    const abierta = hoja({ titulo: texto('m.reglas.de', { juego: juego.name }), contenido: typeof reglas === 'function' ? reglas() : reglas ? rico(reglas) : el('p', {}, juego.description || texto('m.reglas.nada')) });
    poner(abierta.nodo, { style: conColor(id) });
  }

  function abrirJuego(juego, vistas) {
    const cuerpo = el('div', { class: 'mz-pila', style: { gap: '1rem' } });
    let abierta;
    const irse = (accion) => {
      void entrarPlena();
      abierta.cerrar(null);
      void entrar(accion);
    };
    const mesas = vistas.open.filter((resumen) => resumen.game === juego.id && !resumen.mine);
    const conMaquina = permiso.play && nivelesDe(juego).length > 0;
    const estado = conMaquina ? { nivel: Maquinas.nivelPara(juego.botLevels), ajuste: Maquinas.deInicio(juego) } : null;
    if (hayMaquinas()) Maquinas.paraJuego(nivelesDe(juego));
    const enPareja = () => Boolean(complementoDe(juego.id).equipos) && bandosDe({ game: juego.id, me: 0, seats: Array(estado.ajuste.seats), options: estado.ajuste.options ?? opcionesIniciales(juego.id) }, 0).bando !== undefined;
    const cerrarAlEntrar = (ficha) => {
      ficha.querySelector('button').addEventListener('click', () => abierta.cerrar(null));
      return ficha;
    };
    const aMedias = conMaquina ? vistas.mine.filter((resumen) => resumen.game === juego.id && resumen.status === 'playing' && resumen.seats.some(esMaquina) && resumen.seats.filter((dato) => dato && !dato.bot).length === 1) : [];
    const contraMaquina = () => [
      ...(aMedias.length ? [el('ul', { class: 'mz-lista' }, aMedias.map((resumen) => cerrarAlEntrar(fichaSala(resumen, { aMedias: true }))))] : []),
      Maquinas.bloque({ juego, estado, azar: complementoDe(juego.id).azar, enPareja: enPareja(), deTiempo, conResultados: Boolean(trebello.context.collections?.[ajustes.resultados]), jugar: jugarContra, ajustar }),
      el(
        'section',
        { class: 'mq-bloque', 'aria-label': texto('m.maq.personas') },
        el('h3', {}, texto('m.maq.personas')),
        el(
          'div',
          { class: 'mz-dos' },
          el('button', { type: 'button', class: `mz-boton ${mesas.length ? 'mz-primario' : ''}`, onclick: () => irse(() => trebello.rooms.quick(conNombre({ game: juego.id }))) }, icono('rayo'), texto('m.rapida')),
          el('button', { type: 'button', class: `mz-boton ${mesas.length ? 'mz-primario' : ''}`, onclick: crear }, icono('mas'), texto('m.crear')),
          el('button', { type: 'button', class: 'mz-boton', onclick: () => verReglas(juego.id) }, icono('reglas'), texto('m.reglas')),
        ),
      ),
    ];
    const inicio = () => {
      cuerpo.classList.toggle('mq-con', conMaquina);
      cuerpo.replaceChildren(
        el(
          'div',
          { class: 'mz-presenta' },
          portada(juego.id),
          el('div', {}, el('p', {}, juego.description), el('div', { class: 'mz-datos' }, el('span', { class: 'mz-aviso' }, icono('gente', { tam: 15 }), cuantosJuegan(juego)), opcionesDe(juego.id).length ? el('span', { class: 'mz-aviso' }, icono('ajustes', { tam: 15 }), cuantos('m.opciones', opcionesDe(juego.id).length)) : null)),
        ),
        ...(conMaquina ? contraMaquina() : [el(
          'div',
          { class: 'mz-pila' },
          el('button', { type: 'button', class: 'mz-boton mz-primario mz-grande', 'data-foco': '', disabled: !permiso.play, onclick: () => irse(() => trebello.rooms.quick(conNombre({ game: juego.id }))) }, icono('rayo'), texto('m.rapida')),
          el('div', { class: 'mz-dos' }, el('button', { type: 'button', class: 'mz-boton', disabled: !permiso.play, onclick: crear }, icono('mas'), texto('m.crear')), el('button', { type: 'button', class: 'mz-boton', onclick: () => verReglas(juego.id) }, icono('reglas'), texto('m.reglas'))),
          el('small', { style: { color: 'var(--letra-2)' } }, texto('m.rapida.ayuda')),
        )]),
        ...(mesas.length ? [el('h3', {}, texto('m.abiertas')), el('ul', { class: 'mz-lista' }, mesas.map((resumen) => cerrarAlEntrar(fichaSala(resumen))))] : []),
      );
    };
    const alPanel = (panel, alVolver, principal) => {
      cuerpo.classList.remove('mq-con');
      cuerpo.replaceChildren(panel.nodo, el('div', { class: 'mz-mando-filas' }, el('button', { type: 'button', class: 'mz-boton', 'aria-label': texto('m.atras'), style: { flex: '0 0 auto' }, onclick: alVolver }, icono('volver')), principal));
      void Efectos.animar(cuerpo, [{ opacity: 0, translate: '26px 0px' }, { opacity: 1, translate: '0px 0px' }], { ms: 240 });
      cuerpo.querySelector('input')?.focus({ preventScroll: true });
    };
    const crear = () => {
      const panel = configurador(juego, null, { conSillas: conMaquina });
      alPanel(panel, inicio, el('button', { type: 'button', class: 'mz-boton mz-primario', onclick: () => irse(() => trebello.rooms.create(conNombre({ game: juego.id, ...panel.valor() }))) }, texto('m.crear.ya')));
    };
    const ajustar = () => {
      const panel = configurador(juego, estado.ajuste, { maquina: true });
      const recoger = () => {
        estado.ajuste = panel.valor();
        Maquinas.apuntar({ ritmo: estado.ajuste.pace });
      };
      const volver = () => {
        recoger();
        inicio();
        cuerpo.querySelector('.mq-datos button').focus({ preventScroll: true });
      };
      alPanel(panel, volver, Maquinas.botonJugar(texto('m.maq.jugar.ya'), () => {
        recoger();
        return jugarContra(Maquinas.peticion(juego, estado.nivel, estado.ajuste));
      }));
    };
    inicio();
    abierta = hoja({ titulo: juego.name, contenido: cuerpo, clase: conMaquina ? 'mq-ficha' : '' });
    poner(abierta.nodo, { style: conColor(juego.id) });
  }

  const TOPE_GRUPOS = 200;

  async function sumar(donde, campo) {
    const todos = [];
    for (let desde = null; ; ) {
      const where = { ...donde, ...(desde && { persona: desde }) };
      const { groups = [], truncated } = await trebello.records.aggregate(ajustes.resultados, { ...(Object.keys(where).length && { where }), groupBy: ['persona', campo], metrics: ['max:fecha'], order: 'key', limit: TOPE_GRUPOS });
      if (!truncated || !groups.length) return [...todos, ...groups];
      const ultima = groups.at(-1).key.persona ?? null;
      const enteras = groups.filter(({ key }) => (key.persona ?? null) !== ultima);
      todos.push(...(enteras.length ? enteras : groups));
      desde = ultima === null ? { $gte: '' } : { [enteras.length ? '$gte' : '$gt']: ultima };
    }
  }

  function conSuNombre(grupos, nombres) {
    const ultimos = new Map();
    for (const { key, metrics } of nombres) {
      const fecha = Number(metrics?.['max:fecha'] ?? 0);
      if (!(ultimos.get(key.persona)?.fecha > fecha)) ultimos.set(key.persona, { fecha, nombre: key.nombre });
    }
    return grupos.map((grupo) => ({ ...grupo, key: { ...grupo.key, nombre: ultimos.get(grupo.key.persona)?.nombre } }));
  }

  function ordenar(grupos) {
    const gente = new Map();
    for (const { key, count } of grupos) {
      const nombre = String(key.nombre ?? '?');
      const clave = String(key.persona ?? nombre);
      const fila = gente.get(clave) ?? { persona: key.persona, nombre, ganadas: 0, jugadas: 0 };
      fila.jugadas += count;
      if (key.ganada === true || key.ganada === 'true' || key.ganada === 1) fila.ganadas += count;
      gente.set(clave, fila);
    }
    return [...gente.values()].sort((a, b) => b.ganadas - a.ganadas || a.jugadas - b.jugadas || a.nombre.localeCompare(b.nombre));
  }

  const TOPE_PERSONAJES = 50;

  async function personajesDe(filas) {
    const personas = filas.slice(0, TOPE_PERSONAJES).flatMap(({ persona }) => persona ?? []);
    if (!conPersonajes() || !personas.length) return {};
    try {
      return await trebello.rooms.avatars(personas);
    } catch {
      return personajesVistos;
    }
  }

  let repaso = null;
  let pintada = 0;
  let personajesVistos = {};

  function avisoFalla(panel) {
    const boton = el('button', { type: 'button', class: 'mz-boton', onclick: () => { boton.disabled = true; void pintarClasificacion(panel); } }, icono('repetir'), texto('m.reintentar'));
    return el('div', { class: 'mz-nada', role: 'alert' }, icono('sinred', { tam: 54, grosor: 1.5 }), el('p', {}, texto('m.clasificacion.falla')), boton);
  }

  async function pintarClasificacion(panel) {
    clasificacionActiva = panel;
    const vez = (pintada += 1);
    const filtro = panel.dataset.filtro ?? '';
    const donde = filtro ? { juego: filtro } : {};
    const filtros = el('div', { class: 'mz-filtros', role: 'group', 'aria-label': texto('m.filtro') }, [{ id: '', name: texto('m.todos') }, ...juegos].map((juego) => el('button', { type: 'button', class: 'mz-filtro', 'aria-pressed': String(juego.id === filtro), style: juego.id ? conColor(juego.id) : {}, onclick: () => { panel.dataset.filtro = juego.id; void pintarClasificacion(panel); } }, juego.name)));
    let filas = [];
    let ultimas = [];
    let falla = false;
    try {
      const [ganadas, nombres, lista] = await Promise.all([sumar(donde, 'ganada'), sumar(donde, 'nombre'), trebello.records.list(ajustes.resultados, { ...(filtro && { where: donde }), order: '-fecha', limit: 240 })]);
      filas = ordenar(conSuNombre(ganadas, nombres));
      ultimas = lista.items ?? [];
    } catch {
      falla = true;
    }
    if (vez !== pintada) return;
    const caras = [];
    const caraDe = ({ persona, nombre }, color, tam) => {
      const pinta = (avatar) => retrato({ name: nombre, avatar }, { tam });
      const hueco = el('span', { class: 'mz-cara', style: { '--r': `${tam}px`, '--a': COLORES[color % COLORES.length] }, 'aria-hidden': 'true' }, pinta(personajesVistos[persona]));
      caras.push({ hueco, persona, pinta });
      return hueco;
    };
    const partidas = new Map();
    for (const { data } of ultimas) {
      const clave = data.sala ? `${data.sala}|${data.fecha}` : `${data.juego}|${data.fecha}`;
      const partida = partidas.get(clave) ?? { juego: data.juego, fecha: data.fecha, gente: [] };
      partida.gente.push(data);
      partidas.set(clave, partida);
    }
    if (porContar && (Date.now() + diferencia - porContar.fecha > 120000 || ultimas.some(({ data }) => data.sala === porContar.sala && Number(data.fecha) === porContar.fecha))) porContar = null;
    const espera = porContar && (!filtro || filtro === porContar.juego);
    clearTimeout(repaso);
    if (porContar) repaso = setTimeout(() => clasificacionActiva === panel && panel.isConnected && !panel.hidden && void pintarClasificacion(panel), 15000);
    const desplazado = panel.querySelector('.mz-filtros')?.scrollLeft ?? 0;
    panel.replaceChildren(
      filtros,
      ...(espera ? [el('p', { class: 'mz-porcontar', role: 'status' }, icono('reloj', { tam: 17 }), texto('m.clasificacion.espera'))] : []),
      ...(filas.length
        ? [
            el('ol', { class: 'mz-podio' }, filas.slice(0, 3).map((fila, i) => el('li', {}, caraDe(fila, i, i ? 46 : 58), el('strong', {}, fila.nombre), el('div', { class: 'mz-peldano' }, el('b', {}, String(i + 1)), el('span', {}, cuantos('m.victorias', fila.ganadas)), el('br'), el('small', {}, cuantos('m.partidas', fila.jugadas)))))),
            filas.length > 3
              ? el('table', { class: 'mz-tabla' }, el('thead', {}, el('tr', {}, ['#', texto('m.persona'), texto('m.ganadas'), texto('m.jugadas'), '%'].map((titulo) => el('th', { scope: 'col' }, titulo)))), el('tbody', {}, filas.slice(3).map((fila, i) => el('tr', {}, el('td', {}, String(i + 4)), el('td', {}, conPersonajes() ? caraDe(fila, i + 3, 26) : null, fila.nombre), el('td', {}, String(fila.ganadas)), el('td', {}, String(fila.jugadas)), el('td', {}, `${Math.round((fila.ganadas / fila.jugadas) * 100)}`)))))
              : null,
          ].filter(Boolean)
        : falla ? [avisoFalla(panel)] : espera ? [] : [el('div', { class: 'mz-nada' }, icono('trofeo', { tam: 54, grosor: 1.5 }), el('p', {}, texto('m.clasificacion.nada')))]),
      ...(partidas.size
        ? [
            el('h2', { class: 'mz-titulillo' }, texto('m.ultimas')),
            el('ol', { class: 'mz-historia' }, [...partidas.values()].slice(0, 20).map((partida) => {
              const ganan = partida.gente.filter((dato) => dato.ganada).map((dato) => dato.nombre);
              const todos = partida.gente.map((dato) => dato.nombre).join(', ');
              return el('li', { style: conColor(partida.juego) }, portada(partida.juego), el('p', {}, el('strong', {}, ganan.length ? cuantos('m.gana', ganan.length, { nombres: ganan.join(', ') }) : texto(partida.gente.some((dato) => dato.empate) ? 'm.empate' : 'm.perdio')), el('br'), el('small', {}, `${juegoDe(partida.juego).name} · ${todos}`)), el('small', {}, trebello.format.relative(partida.fecha)));
            })),
          ]
        : []),
    );
    panel.querySelector('.mz-filtros').scrollLeft = desplazado;
    const personajes = await personajesDe(filas);
    if (vez !== pintada) return;
    for (const { hueco, persona, pinta } of caras) if (personajes[persona] !== personajesVistos[persona]) hueco.replaceChildren(pinta(personajes[persona]));
    personajesVistos = personajes;
  }

  function abrirSala(nueva) {
    if (sala && sala !== nueva) dejarDeEscuchar();
    sala = nueva;
    const paradas = [
      nueva.on('update', (foto, eventos) => alActualizar(foto, eventos ?? [])),
      nueva.on('message', (mensaje) => pantalla?.alMensaje?.(mensaje)),
      nueva.on('connection', (enLinea) => pantalla?.alConectar?.(enLinea)),
      nueva.on('closed', (motivo) => alCerrarse(motivo)),
    ];
    escuchas = paradas;
    desfase(nueva.snapshot);
    codigoPuesto = null;
    codigosDeSala = new Set();
    ponerCodigo(nueva.snapshot);
    recordarSiCaduca(nueva.snapshot);
    void Promise.resolve(trebello.ui.keepAwake?.(true)).catch(() => {});
    mostrarSala(nueva.snapshot);
  }

  let escuchas = [];
  let diferencia = 0;
  const desfase = (foto) => {
    if (Number.isFinite(foto?.serverNow)) diferencia = foto.serverNow - Date.now();
  };

  function ponerCodigo(foto) {
    const { code } = foto;
    if (!code || code === codigoPuesto) return;
    const cambia = codigoPuesto !== null;
    codigoPuesto = code;
    codigosDeSala.add(code);
    void Promise.resolve(trebello.nav.set({ query: { room: code } })).catch(() => {});
    if (cambia) anunciar(texto('m.codigo.nuevo', { codigo: code.split('').join(' ') }));
  }

  function recordarSiCaduca(foto) {
    if (!foto.code || !hayMaquinas() || !permiso.guest) return;
    if (Maquinas.hayMaquina(foto)) Maquinas.recordarMesa(foto);
    else Maquinas.olvidarMesa(foto.code);
  }

  function dejarDeEscuchar() {
    for (const parar of escuchas) parar?.();
    escuchas = [];
    try {
      sala?.close?.();
    } catch {
      return;
    }
  }

  function mostrarSala(foto, eventos = []) {
    if (hayMaquinas()) Maquinas.paraJuego(nivelesDe(juegoDe(foto.game)));
    const vista = foto.status === 'lobby' ? espera(foto) : partida(foto, eventos);
    vista.estado = foto.status === 'lobby' ? 'lobby' : 'partida';
    vista.inicio = foto.startedAt;
    poner(raiz, { style: conColor(foto.game) });
    cambiar(vista);
  }

  function alActualizar(foto, eventos) {
    desfase(foto);
    ponerCodigo(foto);
    recordarSiCaduca(foto);
    hojaViva?.(foto);
    const estado = foto.status === 'lobby' ? 'lobby' : 'partida';
    if (pantalla?.estado !== estado || (estado === 'partida' && foto.status === 'playing' && pantalla.inicio && foto.startedAt && pantalla.inicio !== foto.startedAt)) {
      if (estado === 'partida') Sonido.tocar('listo');
      mostrarSala(foto, eventos);
      return;
    }
    pantalla.alActualizar(foto, eventos);
  }

  function alSalon() {
    dejarDeEscuchar();
    sala = null;
    salirPlena();
    for (const marca of ['asientos', 'varios', 'muchos']) delete raiz.dataset[marca];
    void Promise.resolve(trebello.ui.keepAwake?.(false)).catch(() => {});
    void Promise.resolve(trebello.nav.set({ query: {} })).catch(() => {});
    raiz.style.removeProperty('--j');
    cambiar(salon());
  }

  const deInvitadosConMaquina = (foto) => hayMaquinas() && Maquinas.hayMaquina(foto) && foto.seats.every((dato) => !dato || dato.bot || dato.guest);

  function alCerrarse(motivo) {
    const foto = sala.snapshot;
    if (['removed', 'expired'].includes(motivo) && deInvitadosConMaquina(foto)) {
      alSalon();
      avisarCaducada({ code: foto.code, juego: foto.game, peticion: Maquinas.solo(foto) ? Maquinas.repetir(foto) : null });
      return;
    }
    const clave = `m.cierre.${motivo}`;
    trebello.ui.toast(texto(hay(clave) ? clave : 'm.cierre.general'), 'info');
    alSalon();
  }

  function dejarParaLuego() {
    trebello.ui.toast(texto(permiso.guest ? 'm.maq.luego.invitado' : 'm.maq.luego.hecho'), 'info');
    alSalon();
  }

  const conTiempo = (foto) => foto.turnSeconds > 0 || Boolean(complementoDe(foto.game).reloj?.(foto.options));
  const aSolas = (foto) => hayMaquinas() && Maquinas.solo(foto);

  async function abandonar(foto) {
    const juega = foto.status === 'playing' && foto.me !== null && foto.me !== undefined;
    if (juega && !(await confirmar({ titulo: texto('m.abandonar'), detalle: texto(aSolas(foto) ? 'm.maq.abandonar.d' : 'm.abandonar.detalle'), aceptar: texto('m.abandonar.si'), cancelar: texto('m.seguir'), peligro: true }))) return;
    const actual = sala;
    if (hayMaquinas()) Maquinas.olvidarMesa(foto.code);
    alSalon();
    try {
      await actual?.leave();
    } catch {
      return;
    }
  }

  const fotoViva = (foto) => (sala?.snapshot?.id === foto.id ? sala.snapshot : foto);

  function atenderHoja(abierta, repasar) {
    hojaViva = repasar;
    void abierta.respuesta.then(() => {
      if (hojaViva === repasar) hojaViva = null;
    });
  }

  const mandarInvitacion = async (foto) => {
    try {
      await trebello.rooms.invite(fotoViva(foto).code);
    } catch (error) {
      if (error?.code !== 'busy') fallo(error);
    }
  };

  function invitar(primera) {
    const clave = el('p', { class: 'mz-clave mz-clave-grande' });
    const pintar = ({ code }) => {
      if (clave.textContent === code) return;
      clave.textContent = code ?? '';
      clave.setAttribute('aria-label', (code ?? '').split('').join(' '));
    };
    const conEnlace = typeof trebello.rooms.invite === 'function';
    const abierta = hoja({
      titulo: texto('m.invitar'),
      clase: 'mz-hoja-corta mz-hoja-invitar',
      contenido: [el('p', {}, texto(conEnlace ? 'm.invitar.detalle' : 'm.invitar.solocodigo')), clave],
      acciones: conEnlace ? [{ etiqueta: texto('m.invitar.enviar'), icono: 'compartir', primaria: true, alPulsar: () => mandarInvitacion(primera) }] : [],
    });
    poner(abierta.nodo, { style: conColor(primera.game) });
    pintar(fotoViva(primera));
    atenderHoja(abierta, pintar);
  }

  function verMirones() {
    const lista = el('ul', { class: 'mz-mirones' });
    const nadie = el('p', { class: 'mz-mirones-nadie', tabindex: '-1' }, texto('m.miran.nadie'));
    const retratar = galeria();
    const pintar = (foto) => {
      const gente = foto.watchers ?? [];
      const enfocado = lista.contains(document.activeElement);
      lista.replaceChildren(
        ...gente.map((mira, i) =>
          el(
            'li',
            { class: mira.connected ? '' : 'mz-ausente' },
            el('span', { class: 'mz-cara', style: { '--a': COLORES[(i + 3) % COLORES.length] }, 'aria-hidden': 'true' }, retratar(mira.id, mira)),
            el('span', { class: 'mz-mirones-nombre' }, el('strong', {}, mira.name), el('small', {}, [mira.guest ? texto('m.invitado') : '', mira.connected ? '' : texto('m.sinconexion')].filter(Boolean).join(', '))),
            el('button', { type: 'button', class: 'mz-boton', 'aria-label': texto('m.miran.echar.a', { nombre: mira.name }), onclick: () => void echar(mira) }, texto('m.miran.echar')),
          ),
        ),
      );
      lista.hidden = !gente.length;
      nadie.hidden = Boolean(gente.length);
      if (enfocado) (lista.querySelector('button') ?? nadie).focus({ preventScroll: true });
    };
    const echar = async (mira) => {
      if (!(await confirmar({ titulo: texto('m.miran.echar.a', { nombre: mira.name }), detalle: texto('m.miran.echar.detalle'), aceptar: texto('m.miran.echar'), peligro: true }))) return;
      await sala?.kick({ watcher: mira.id }).catch(fallo);
    };
    const abierta = hoja({ titulo: texto('m.miran'), clase: 'mz-hoja-corta', contenido: [lista, nadie] });
    poner(abierta.nodo, { style: conColor(sala.snapshot.game) });
    pintar(sala.snapshot);
    atenderHoja(abierta, (foto) => (foto.watchers ? pintar(foto) : abierta.cerrar(null)));
  }

  const MEDIO_ARO = 'M50 4a46 46 0 0 1 0 92';
  const PUNTO_ARO = 'M50 4h0';

  function asiento(i, dato, { yo, bando, bandoMio, enGrupo, anfitrion, retratar }) {
    const trazo = (d) => el('i', {}, svg('svg', { viewBox: '0 0 100 100' }, svg('path', { d })));
    const [derecha, izquierda, inicio, punta] = [MEDIO_ARO, MEDIO_ARO, PUNTO_ARO, PUNTO_ARO].map(trazo);
    const tiempo = el('span', { class: 'mz-aro-tiempo' }, el('span', {}, derecha), el('span', {}, izquierda), inicio, punta);
    const aro = el('span', { class: 'mz-aro', 'aria-hidden': 'true' }, trazo(`${MEDIO_ARO}a46 46 0 0 1 0-92`), tiempo);
    const piezas = [[derecha, (g) => Math.min(0, g - 180)], [izquierda, (g) => Math.max(0, g - 180)], [punta, (g) => g]];
    let grados = 360;
    let giros = [];
    let camino = [];
    let acaba = null;
    const fijar = (hasta) => {
      grados = hasta;
      giros.forEach((giro) => giro.cancel());
      giros = [];
      tiempo.hidden = false;
      for (const [pieza, giro] of piezas) pieza.style.transform = `rotate(${giro(hasta)}deg)`;
    };
    const gradosAhora = () => {
      if (!giros.length) return grados;
      const ahora = Math.min(giros[0].currentTime ?? 0, camino.at(-1)[0]);
      const tramo = Math.max(1, camino.findIndex(([ms]) => ms >= ahora));
      const [[antes, desde], [despues, hasta]] = camino.slice(tramo - 1);
      return desde + ((hasta - desde) * (ahora - antes)) / (despues - antes);
    };
    const girar = (...paradas) => {
      camino = [[0, gradosAhora()]];
      for (const [ms, hasta] of paradas) {
        const [antes, desde] = camino.at(-1);
        if ((desde - 180) * (hasta - 180) < 0) camino.push([antes + ((ms - antes) * (180 - desde)) / (hasta - desde), 180]);
        camino.push([ms, hasta]);
      }
      const [dura, final] = camino.at(-1);
      fijar(final);
      giros = piezas.map(([pieza, giro]) => pieza.animate(camino.map(([ms, hasta]) => ({ transform: `rotate(${giro(hasta)}deg)`, offset: ms / dura })), dura));
      giros[0].onfinish = () => {
        giros = [];
        tiempo.hidden = !final;
      };
    };
    const letras = el('span', { 'aria-hidden': 'true' });
    const segundos = el('span', { class: 'mz-segundos', hidden: true, 'aria-hidden': 'true' });
    const cara = el('span', { class: 'mz-cara' }, letras, segundos, aro);
    const chapa = el('span', { class: 'mz-chapa' });
    const marcas = el('span', { class: 'mz-marcas' });
    const estado = el('span', { class: 'mz-voz' });
    const nodo = el('div', { class: 'mz-asiento', role: 'group', data: { asiento: i }, style: { '--a': COLORES[i % COLORES.length] } }, cara, chapa, marcas, estado);
    const conBando = bando !== undefined && bando !== null;
    const amigo = conBando && bando === (bandoMio ?? 0);
    const nombreBando = enGrupo ? 'm.grupo' : 'm.equipo';
    if (conBando) nodo.dataset.bando = amigo ? 'mio' : 'suyo';
    const pintar = (nuevo, { turno = false } = {}) => {
      const nombre = nuevo?.name ?? texto('m.libre');
      const maquina = pintaMaquina(nuevo);
      nodo.classList.toggle('mz-maquina', maquina);
      colgar(letras, retratar(`silla|${i}`, nuevo));
      if (maquina) {
        chapa.replaceChildren(el('span', {}, nombre), Maquinas.barras(nuevo.bot.level));
      } else chapa.textContent = i === yo ? texto('m.tu') : nombre;
      chapa.title = nombre;
      const perdido = Boolean(nuevo) && !nuevo.connected && !nuevo.left;
      nodo.classList.toggle('mz-ausente', perdido || Boolean(nuevo?.left));
      nodo.classList.toggle('mz-fuera', Boolean(nuevo?.left));
      nodo.classList.toggle('mz-turno', turno);
      cara.querySelector('.mz-red')?.remove();
      if (perdido || nuevo?.left) cara.append(el('span', { class: 'mz-insignia mz-red' }, icono(nuevo.left ? 'salir' : 'sinred', { tam: 14 })));
      estado.textContent = [i === yo ? nombre : '', maquina ? Maquinas.voz(nuevo) : esMaquina(nuevo) ? texto('m.maq.una') : '', conBando ? texto(amigo && i !== yo && bandoMio !== undefined ? (enGrupo ? 'm.tuequipo' : 'm.tupareja') : nombreBando, { n: BANDOS[bando] }) : '', turno ? texto('m.suturno') : '', perdido ? texto('m.sinconexion') : '', nuevo?.left ? texto('m.sefue') : '', anfitrion ? texto('m.anfitrion') : ''].filter(Boolean).join(', ');
      if (!turno) {
        segundos.hidden = true;
        nodo.classList.remove('mz-apura');
        if (giros.length) fijar(gradosAhora());
        acaba = null;
      }
    };
    if (conBando) cara.append(el('span', { class: 'mz-insignia mz-bando', data: { bando }, title: texto(nombreBando, { n: BANDOS[bando] }) }, el('span', {}, BANDOS[bando])));
    if (anfitrion) cara.append(el('span', { class: 'mz-insignia', title: texto('m.anfitrion') }, icono('corona', { tam: 14 })));
    pintar(dato);
    return {
      nodo,
      cara,
      pintar,
      reloj(queda, total) {
        const fin = performance.now() + queda;
        if ((queda > 0 || grados) && (acaba === null || Math.abs(acaba - fin) > 50)) {
          acaba = fin;
          if (total > 0) girar([1000, Math.max(0, Math.min(1, (queda - 1000) / total)) * 360], [Math.max(1001, queda), 0]);
          else girar([1000, 360]);
        }
        const apura = queda <= 10500;
        nodo.classList.toggle('mz-apura', apura);
        segundos.hidden = !apura;
        segundos.textContent = String(Math.max(0, Math.ceil(queda / 1000)));
      },
      sinReloj() {
        if (grados !== 360) girar([1000, 360]);
        acaba = null;
        segundos.hidden = true;
        nodo.classList.remove('mz-apura');
      },
      marcas(datos = {}) {
        marcas.replaceChildren(
          ...[
            Number.isFinite(datos.cartas) ? el('span', { class: 'mz-cartas' }, String(datos.cartas), el('span', { class: 'mz-voz', style: { padding: 0 } }, ` ${texto('m.cartas')}`)) : null,
            datos.puntos !== undefined && datos.puntos !== null ? el('span', {}, icono('trofeo', { tam: 12 }), String(datos.puntos)) : null,
            datos.texto ? el('span', {}, datos.texto) : null,
            datos.nodo ?? null,
          ].filter(Boolean),
        );
      },
      globo(mensaje, ms = 2600) {
        nodo.querySelector('.mz-globo')?.remove();
        const globo = el('span', { class: 'mz-globo' }, mensaje);
        nodo.append(globo);
        void Efectos.animar(globo, [{ opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1 }], { muelle: 'vivo' });
        setTimeout(() => {
          void Efectos.animar(globo, [{ opacity: 1 }, { opacity: 0 }], { ms: 200, dejar: true }).then(() => globo.remove());
        }, ms);
      },
      reaccion(clave) {
        const nota = el('span', { class: 'mz-reaccion', 'aria-hidden': 'true' }, REACCIONES[clave] ?? '');
        nodo.append(nota);
        if (Efectos.reducido()) {
          setTimeout(() => nota.remove(), 1800);
          return;
        }
        const lado = Math.random() > 0.5 ? 1 : -1;
        const baja = nodo.closest('.mz-lado') ? 1 : -1;
        void Efectos.animar(nota, [{ translate: '0px 10px', scale: 0.2, opacity: 0 }, { translate: `${8 * lado}px ${baja * 26}px`, scale: 1.3, opacity: 1, offset: 0.18 }, { translate: `${-10 * lado}px ${baja * 62}px`, scale: 1, opacity: 1, offset: 0.6 }, { translate: `${10 * lado}px ${baja * 112}px`, scale: 0.9, opacity: 0 }], { ms: 2100, curva: 'ease-out', dejar: true }).then(() => nota.remove());
      },
    };
  }

  function charla(avatares, dameYo) {
    const lista = el('ol', { 'aria-live': 'off' });
    const campo = el('input', { class: 'mz-campo', maxlength: '200', 'aria-label': texto('m.chat.escribe'), placeholder: texto('m.chat.escribe'), autocomplete: 'off', enterkeyhint: 'send' });
    const enviar = () => {
      const mensaje = campo.value.trim();
      if (!mensaje) return;
      campo.value = '';
      sala.say(mensaje).catch((error) => {
        if (!campo.value) campo.value = mensaje;
        fallo(error);
      });
    };
    campo.addEventListener('keydown', (evento) => evento.key === 'Enter' && enviar());
    const nota = el('li', { class: 'mz-nota' }, texto('m.chat.vacio'));
    lista.append(nota);
    const panel = el('section', { class: 'mz-charla', hidden: true, 'aria-label': texto('m.chat') }, el('header', {}, el('h3', {}, texto('m.chat')), el('button', { type: 'button', class: 'mz-redondo', style: { border: 0 }, 'aria-label': texto('m.cerrar'), onclick: () => alternar(false) }, icono('cerrar'))), lista, el('div', { class: 'mz-charla-envio' }, campo, el('button', { type: 'button', class: 'mz-redondo mz-primario', 'aria-label': texto('m.enviar'), onclick: enviar }, icono('enviar'))));
    const aviso = el('span', { class: 'mz-sinleer', hidden: true });
    const boton = el('button', { type: 'button', class: 'mz-redondo', 'aria-expanded': 'false', 'aria-label': texto('m.chat'), title: texto('m.chat'), onclick: () => alternar(panel.hidden) }, icono('chat'), aviso);
    let sinLeer = 0;
    function alternar(abrir) {
      panel.hidden = !abrir;
      boton.setAttribute('aria-expanded', String(abrir));
      if (abrir) {
        sinLeer = 0;
        aviso.hidden = true;
        boton.setAttribute('aria-label', texto('m.chat'));
        void Efectos.animar(panel, [{ opacity: 0, translate: '0px 24px', scale: 0.96 }, { opacity: 1, translate: '0px 0px', scale: 1 }], { muelle: 'firme' });
        lista.scrollTop = lista.scrollHeight;
        campo.focus({ preventScroll: true });
      } else if (panel.contains(document.activeElement) || document.activeElement === document.body) boton.focus({ preventScroll: true });
    }
    panel.addEventListener('keydown', (evento) => {
      if (evento.key !== 'Escape') return;
      evento.stopPropagation();
      alternar(false);
    });
    return {
      panel,
      boton,
      recibir({ seat, name, kind, text, avatar }) {
        const propio = seat !== null && seat === dameYo();
        if (kind === 'reaction') {
          avatares.get(seat)?.reaccion(text);
          Sonido.tocar('mensaje');
          if (!propio) anunciar(`${name}: ${texto(`m.r.${text}`)}`);
          return;
        }
        nota.remove();
        const abajo = lista.scrollHeight - lista.scrollTop - lista.clientHeight < 60;
        lista.append(el('li', { class: propio ? 'mz-mio' : '', style: { '--a': COLORES[(seat ?? 7) % COLORES.length] } }, propio ? null : el('strong', {}, avatar && conPersonajes() ? retrato({ avatar }, { tam: 24 }) : null, name), text));
        while (lista.childElementCount > 120) lista.firstElementChild.remove();
        if (abajo || propio) lista.scrollTop = lista.scrollHeight;
        if (propio) return;
        Sonido.tocar('mensaje');
        anunciar(`${name}: ${text}`);
        if (panel.hidden) {
          sinLeer += 1;
          aviso.textContent = String(sinLeer);
          aviso.hidden = false;
          boton.setAttribute('aria-label', `${texto('m.chat')}, ${cuantos('m.sinleer', sinLeer)}`);
          avatares.get(seat)?.globo(text.length > 80 ? `${text.slice(0, 78)}…` : text, 3600);
        }
      },
    };
  }

  function reaccionar() {
    const cuadro = el('div', { class: 'mz-reacciones', hidden: true, role: 'group', 'aria-label': texto('m.reacciones') }, Object.entries(REACCIONES).map(([clave, dibujo]) => el('button', { type: 'button', 'aria-label': texto(`m.r.${clave}`), onclick: () => { alternar(false); sala.react(clave).catch(fallo); } }, dibujo)));
    const boton = el('button', { type: 'button', class: 'mz-redondo', 'aria-expanded': 'false', 'aria-label': texto('m.reacciones'), title: texto('m.reacciones'), onclick: () => alternar(cuadro.hidden) }, icono('cara'));
    function alternar(abrir) {
      cuadro.hidden = !abrir;
      boton.setAttribute('aria-expanded', String(abrir));
      if (abrir) {
        void Efectos.animar(cuadro, [{ opacity: 0, scale: 0.7, transformOrigin: '80% 100%' }, { opacity: 1, scale: 1, transformOrigin: '80% 100%' }], { muelle: 'vivo' });
        cuadro.querySelector('button').focus({ preventScroll: true });
      }
    }
    const fuera = (evento) => {
      if (!cuadro.hidden && !cuadro.contains(evento.target) && !boton.contains(evento.target)) alternar(false);
    };
    document.addEventListener('pointerdown', fuera);
    cuadro.addEventListener('keydown', (evento) => {
      if (evento.key !== 'Escape') return;
      evento.stopPropagation();
      alternar(false);
      boton.focus();
    });
    Nucleo.flechas(cuadro, 'button');
    return { nodo: el('div', { style: { position: 'relative' } }, boton, cuadro), quitar: () => document.removeEventListener('pointerdown', fuera) };
  }

  function menuSala(dame) {
    const foto = fotoViva(dame());
    let abierta;
    const linea = (dibujo, etiqueta, hacer, clase = '') => el('button', { type: 'button', class: clase, onclick: () => { abierta.cerrar(null); hacer(); } }, icono(dibujo), etiqueta);
    abierta = hoja({
      titulo: juegoDe(foto.game).name,
      clase: 'mz-hoja-corta',
      contenido: el(
        'div',
        { class: 'mz-menu' },
        aSolas(foto) ? el('p', { class: 'mq-linea' }, icono('maquina'), [texto('m.maq'), Maquinas.nivelComun(foto) && Maquinas.nombreNivel(Maquinas.nivelComun(foto))].filter(Boolean).join(', ')) : null,
        linea('reglas', texto('m.reglas'), () => verReglas(foto.game, fotoViva(foto))),
        foto.code ? linea('compartir', texto('m.invitar'), () => invitar(foto)) : null,
        foto.watchers?.length ? linea('ojo', cuantos('m.miran', foto.watchers.length), verMirones) : null,
        linea(Sonido.callado() ? 'sonido' : 'silencio', texto(Sonido.callado() ? 'm.sonido.poner' : 'm.sonido.quitar'), () => pantalla?.sonido?.click()),
        !plena && trebello.sdk?.has?.('ui.overlay') ? el('button', { type: 'button', onclick: () => { void entrarPlena(); abierta.cerrar(null); } }, icono('ampliar'), texto('m.pantalla')) : null,
        ...(foto.status === 'lobby' || (foto.status === 'playing' && foto.me !== null) ? (pantalla?.menu?.() ?? []) : []).map((extra) => linea(extra.icono, extra.etiqueta, extra.alPulsar)),
        foto.status === 'playing' && aSolas(foto) && !conTiempo(foto) ? linea('reloj', texto('m.maq.luego'), dejarParaLuego) : null,
        linea('salir', texto(foto.status === 'playing' && foto.me !== null ? 'm.abandonar.si' : 'm.salir'), () => void abandonar(dame()), 'mz-rojo'),
      ),
    });
    poner(abierta.nodo, { style: conColor(foto.game) });
  }

  function recordarPlena(veces) {
    vecesPlena = veces;
    guardar('plena', veces);
  }

  function barra(dame, { titulo }) {
    const estado = el('p', { class: 'mz-estado' });
    const sonido = botonSonido('mz-redondo mz-solo-ancho');
    const ampliar = el('button', { type: 'button', class: 'mz-redondo', 'aria-label': texto('m.pantalla'), title: texto('m.pantalla'), onclick: () => { recordarPlena(3); void entrarPlena(); } }, icono('ampliar'));
    const recoger = () => {
      ampliar.classList.remove('mz-invita');
      ampliar.querySelector('span')?.remove();
    };
    const alTocar = ({ target }) => ampliar.contains(target) || recoger();
    const verAmpliar = () => {
      recoger();
      ampliar.hidden = plena || !trebello.sdk?.has?.('ui.overlay');
      ampliar.style.display = ampliar.hidden ? 'none' : '';
    };
    verAmpliar();
    const nodo = el(
      'header',
      { class: 'mz-barra' },
      el('button', { type: 'button', class: 'mz-redondo', 'aria-label': texto('m.menu'), title: texto('m.menu'), onclick: () => menuSala(dame) }, icono('puntos', { grosor: 3.4 })),
      el('div', { class: 'mz-barra-texto' }, el('h2', {}, titulo), estado),
      el('button', { type: 'button', class: 'mz-redondo mz-solo-ancho', 'aria-label': texto('m.reglas'), title: texto('m.reglas'), onclick: () => verReglas(dame().game, fotoViva(dame())) }, icono('reglas')),
      sonido,
      ampliar,
    );
    const invitarPlena = () => {
      if (ampliar.hidden || !nodo.isConnected || invitadaPlena || vecesPlena >= 3 || Math.min(window.innerWidth, window.innerHeight) > 480) return;
      invitadaPlena = true;
      recordarPlena(vecesPlena + 1);
      ampliar.classList.add('mz-invita');
      ampliar.append(el('span', {}, texto('m.pantalla')));
      for (const gesto of ['pointerdown', 'keydown']) document.addEventListener(gesto, alTocar, { once: true, capture: true });
      void Efectos.animar(ampliar, [{ scale: 0.7 }, { scale: 1 }], { muelle: 'vivo' });
      setTimeout(recoger, 9000);
    };
    return { nodo, estado, sonido, verAmpliar, invitarPlena };
  }

  function corte() {
    const nodo = el('div', { class: 'mz-corte', role: 'status', hidden: true }, icono('sinred', { tam: 18 }), texto('m.reconectando'));
    return {
      nodo,
      poner(enLinea) {
        nodo.hidden = enLinea;
        if (enLinea) anunciar(texto('m.conectado'));
      },
    };
  }

  function espera(primera) {
    let foto = primera;
    const juego = juegoDe(foto.game);
    const avatares = new Map();
    const ronda = el('div', { class: 'mz-ronda' });
    const barraSala = barra(() => foto, { titulo: juego.name });
    const { nodo: aviso, poner: ponerCorte } = corte();
    const conversacion = charla(avatares, () => foto.me);
    const gestos = reaccionar();
    const mando = el('div', { class: 'mz-mando' });
    const personaje = botonPersonaje('mz-personaje-sala');
    const retratar = galeria();
    const nodo = el('div', { class: 'mz-escenario', data: { juego: foto.game } }, barraSala.nodo, personaje?.nodo, ronda, mando, conversacion.panel, aviso);
    let ayuda = null;
    const ponerAyuda = (nueva) => {
      const otra = Guia.invitacion({
        nueva,
        llena: foto.seats.length > 4,
        alAbrir: () => {
          verReglas(foto.game, fotoViva(foto));
          if (nueva) ponerAyuda(false);
        },
        alCerrar: () => {
          ponerAyuda(false);
          (ayuda.offsetParent ? ayuda.querySelector('button') : barraSala.nodo.querySelector('button')).focus({ preventScroll: true });
        },
      });
      if (ayuda) ayuda.replaceWith(otra);
      else ronda.after(otra);
      ayuda = otra;
    };
    if (conGuia(foto.game)) {
      ponerAyuda(!guiasVistas.has(foto.game));
      recordarGuia(foto.game);
    }
    let previas = foto.seats;
    let elegida = null;
    const soy = () => foto.me !== null && foto.me !== undefined;
    const mandaYo = () => foto.host === foto.me && soy();
    const pedir = (promesa) => promesa.catch(fallo);
    const llamar = (clave, i, valores) => (i === foto.me ? texto(`${clave}.tu`) : texto(clave, { nombre: foto.seats[i]?.name, ...valores }));
    const niveles = nivelesDe(juego);
    const mandaMaquina = () => mandaYo() && niveles.length > 0;
    const enfocarSilla = (i) => {
      const silla = ronda.querySelector(`[data-silla="${i}"]`);
      Nucleo.enfocar(silla?.matches('button') ? silla : silla?.querySelector('.mz-coger'));
    };

    async function abrirSilla(i) {
      const abierta = Maquinas.sentar({ silla: i, niveles });
      poner(abierta.nodo, { style: conColor(foto.game) });
      atenderHoja(abierta, (nueva) => (nueva.host !== nueva.me || nueva.seats[i]) && abierta.cerrar(null));
      const elegido = await abierta.respuesta;
      enfocarSilla(i);
      if (!elegido || !sala) return;
      Sonido.tocar('sentarse');
      await pedir(elegido.aqui ? sala.sit(i) : sala.bot(i, elegido.nivel));
    }

    async function abrirMaquina(i) {
      const { name } = foto.seats[i];
      const abierta = Maquinas.cambiar({
        dato: foto.seats[i],
        niveles,
        conMover: puedeCambiar(),
        conQuitar: true,
        alNivel: async (nivel) => {
          try {
            await sala.bot(i, nivel);
            Maquinas.apuntar({ nivel });
            anunciar(texto('m.maq.cambiado', { nombre: name, nivel: Maquinas.nombreNivel(nivel) }));
          } catch (error) {
            fallo(error);
            if (esMaquina(foto.seats[i])) abierta.ponerNivel(foto.seats[i].bot.level);
          }
        },
      });
      poner(abierta.nodo, { style: conColor(foto.game) });
      atenderHoja(abierta, (nueva) => {
        const dato = nueva.seats[i];
        if (nueva.host !== nueva.me || !esMaquina(dato) || dato.name !== name) abierta.cerrar(null);
        else abierta.ponerNivel(dato.bot.level);
      });
      const elegido = await abierta.respuesta;
      enfocarSilla(i);
      if (elegido === 'mover') coger(i);
      if (elegido === 'quitar') void pedir(sala.bot(i, null));
    }

    const puedeCambiar = () => mandaYo() && typeof sala?.swap === 'function' && foto.seats.length > 1;

    function coger(i) {
      elegida = i;
      if (i !== null) {
        Sonido.tocar('coger');
        anunciar(llamar('m.cambio.elige', i));
      }
      pintar();
    }

    function tocarSilla(i) {
      if (elegida === null || elegida === i) {
        coger(elegida === i ? null : i);
        return;
      }
      const desde = elegida;
      coger(null);
      void pedir(sala.swap(desde, i));
    }

    function origenes() {
      const libres = new Set(previas.flatMap((dato, i) => (dato && dato.name !== foto.seats[i]?.name ? [i] : [])));
      return foto.seats.map((dato, i) => {
        if (!dato) return null;
        if (previas[i]?.name === dato.name) return i;
        const antes = [...libres].find((j) => previas[j].name === dato.name);
        if (antes === undefined) return null;
        libres.delete(antes);
        return antes;
      });
    }

    function pintarRonda() {
      const n = foto.seats.length;
      nodo.dataset.sillas = n > 4 ? 'muchas' : 'pocas';
      nodo.toggleAttribute('data-llenisima', n > 8);
      const de = origenes();
      previas = foto.seats;
      const centro = (nodo) => {
        const { left, top, width, height } = nodo.getBoundingClientRect();
        return { x: left + width / 2, y: top + height / 2 };
      };
      const viejos = [...ronda.querySelectorAll('.mz-silla')].map(centro);
      const enfocada = document.activeElement?.closest?.('.mz-silla') && ronda.contains(document.activeElement) ? Number(document.activeElement.closest('.mz-silla').dataset.silla) : -1;
      const sillas = [];
      ronda.replaceChildren(
        el('div', { class: 'mz-redonda' }, el('div', { class: 'mz-pano' })),
        el(
          'div',
          { class: 'mz-centro' },
          foto.code
            ? el('div', { class: 'mz-tarjeta' }, el('small', {}, texto('m.codigo')), el('strong', { class: 'mz-clave', 'aria-label': foto.code.split('').join(' ') }, foto.code))
            : el('small', {}, texto('m.publica')),
          foto.code ? el('div', { class: 'mz-botonera' }, el('button', { type: 'button', class: 'mz-redondo mz-cristal', 'aria-label': texto('m.copiar'), title: texto('m.copiar'), onclick: () => void trebello.ui.copy(fotoViva(foto).code) }, icono('copiar')), el('button', { type: 'button', class: 'mz-redondo mz-cristal', 'aria-label': texto('m.invitar'), title: texto('m.invitar'), onclick: () => invitar(foto) }, icono('compartir'))) : null,
        ),
      );
      const miran = foto.watchers?.length ?? 0;
      if (miran) ronda.append(el('button', { type: 'button', class: 'mz-redondo mz-ver-mirones', 'aria-label': cuantos('m.miran', miran), title: cuantos('m.miran', miran), onclick: verMirones }, icono('ojo', { tam: 19 }), el('span', { class: 'mz-cuenta', 'aria-hidden': 'true' }, String(miran))));
      const inicio = soy() ? foto.me : 0;
      avatares.clear();
      foto.seats.forEach((dato, i) => {
        const vuelta = ((i - inicio + n) % n) / n;
        const angulo = Math.PI / 2 + vuelta * Math.PI * 2 * (ajustes.antihorario ? -1 : 1);
        const x = Math.cos(angulo).toFixed(3);
        const y = Math.sin(angulo).toFixed(3);
        const puesto = asiento(i, dato, { yo: foto.me, anfitrion: Boolean(dato) && foto.host === i, retratar, ...bandosDe(foto, i) });
        avatares.set(i, puesto);
        const cede = esMaquina(dato) && !soy() && permiso.play && foto.seats.every(Boolean);
        const quieta = (!dato || cede) && permiso.play && !(soy() && foto.seats[foto.me]?.ready);
        const espera = elegida !== null && elegida !== i;
        const silla = el((dato && !cede) || !(quieta || espera) ? 'div' : 'button', { class: `mz-silla ${dato ? '' : 'mz-libre'} ${elegida === i ? 'mz-elegida' : ''} ${espera ? 'mz-destino' : ''}`, style: { '--x': x, '--y': y }, data: { silla: i } }, puesto.nodo);
        sillas.push(silla);
        if (!dato) puesto.cara.firstChild.replaceWith(icono('mas'));
        if (silla.matches('button.mz-libre') && !espera && mandaMaquina()) puesto.nodo.querySelector('.mz-chapa').textContent = texto('m.maq.poner');
        if (!dato || cede) {
          if (silla.tagName === 'BUTTON') {
            silla.type = 'button';
            silla.setAttribute('aria-label', cede ? texto('m.maq.ocupar', { nombre: dato.name }) : texto(espera ? 'm.cambio.aqui' : mandaMaquina() ? 'm.maq.silla.abrir' : 'm.sentarse.en', { n: i + 1 }));
            silla.addEventListener('click', () => {
              if (espera) {
                tocarSilla(i);
                return;
              }
              if (mandaMaquina()) {
                void abrirSilla(i);
                return;
              }
              Sonido.tocar('sentarse');
              void pedir(sala.sit(i));
            });
          }
        }
        if (dato?.ready) puesto.cara.append(el('span', { class: 'mz-sello', role: 'img', 'aria-label': texto('m.listo') }, icono('visto', { tam: 16, grosor: 3.2 })));
        const suHoja = esMaquina(dato) && mandaMaquina() && elegida === null;
        if (suHoja) silla.append(el('button', { type: 'button', class: 'mz-coger', 'aria-label': Maquinas.etiqueta(dato), 'aria-haspopup': 'dialog', onclick: () => void abrirMaquina(i) }));
        else if (dato && puedeCambiar()) silla.append(el('button', { type: 'button', class: 'mz-coger', 'aria-pressed': String(elegida === i), 'aria-label': llamar(espera ? 'm.cambio.con' : 'm.cambio.coger', i), onclick: () => tocarSilla(i) }));
        if (suHoja) silla.append(el('button', { type: 'button', class: 'mz-quitar', 'aria-label': texto('m.maq.quitar.a', { nombre: dato.name }), onclick: () => void pedir(sala.bot(i, null)) }, el('i', {}, icono('cerrar', { tam: 14, grosor: 3 }))));
        else if (dato && mandaYo() && i !== foto.me && elegida === null) silla.append(el('button', { type: 'button', class: 'mz-quitar', 'aria-label': texto('m.echar', { nombre: dato.name }), onclick: async () => { if (await confirmar({ titulo: texto('m.echar', { nombre: dato.name }), detalle: texto('m.echar.detalle'), aceptar: texto('m.echar.si'), peligro: true })) void pedir(sala.kick(i)); } }, el('i', {}, icono('cerrar', { tam: 14, grosor: 3 }))));
        ronda.append(silla);
        if (dato && de[i] === null) {
          Sonido.tocar('sentarse');
          anunciar(texto('m.llega', { nombre: dato.name }));
          void Efectos.animar(silla, [{ scale: 0.2, translate: '-50% -160%', opacity: 0 }, { scale: 1, translate: '-50% -50%', opacity: 1 }], { muelle: 'rebote' });
          void Efectos.onda(puesto.cara, { color: '#ffd668' });
        }
      });
      sillas.forEach((silla, i) => {
        const antes = de[i] === null ? null : viejos[de[i]];
        if (!antes) return;
        const ahora = centro(silla);
        const [dx, dy] = [antes.x - ahora.x, antes.y - ahora.y];
        if (Math.hypot(dx, dy) > 2) void Efectos.animar(silla, [{ translate: `calc(-50% + ${dx.toFixed(1)}px) calc(-50% + ${dy.toFixed(1)}px)`, zIndex: 5 }, { translate: '-50% -50%', zIndex: 5 }], { muelle: 'suave' });
      });
      const movidas = foto.seats.flatMap((_dato, i) => (de[i] === null || de[i] === i ? [] : [i]));
      if (movidas.length) {
        Sonido.tocar('sentarse');
        for (const i of movidas) anunciar(llamar('m.cambio.hecho', i));
      }
      if (enfocada >= 0) (sillas[enfocada]?.matches('button') ? sillas[enfocada] : sillas[enfocada]?.querySelector('.mz-coger'))?.focus({ preventScroll: true });
    }

    function pintarMando() {
      const libres = foto.seats.filter((dato) => !dato).length;
      const sentadas = foto.seats.length - libres;
      const listas = foto.seats.filter((dato, i) => dato && (dato.ready || i === foto.host)).length;
      const falta = soy() && !foto.seats[foto.me]?.ready;
      const puedeEmpezar = !libres || (juego.players?.length ? juego.players.includes(sentadas) : sentadas >= juego.minPlayers);
      const resumen = [cuantos('m.sillas', foto.seats.length), ...opcionesDe(foto.game).filter((opcion) => !opcion.si || opcion.si(foto.options, foto.seats.length)).map((opcion) => {
        const valor = valorDe(opcion, foto.options);
        if (opcion.tipo === 'interruptor') return valor ? opcion.etiqueta : null;
        return `${opcion.etiqueta}: ${opcion.valores.find((uno) => uno.valor === valor)?.etiqueta ?? valor}`;
      }), (juego.turnSeconds?.length ?? 0) > 1 || foto.turnSeconds ? deTiempo(foto.turnSeconds) : null].filter(Boolean);
      const completa = mandaMaquina() && libres > 0;
      const completar = (clase) => el('button', { type: 'button', class: `mz-boton ${clase}`, onclick: () => { Sonido.tocar('sentarse'); void pedir(sala.fill(Maquinas.nivelPara(niveles))); } }, icono('maquina'), texto('m.maq.completar'));
      const parejas = parejasDe(foto);
      const enGrupo = parejas.some((grupo) => grupo.gente.length > 2);
      const pista = elegida !== null ? llamar('m.cambio.elige', elegida) : parejas.length < 2 ? '' : puedeCambiar() ? texto(enGrupo ? 'm.grupos.manda' : 'm.parejas.manda') : libres && !(soy() && foto.seats[foto.me]?.ready) ? texto(enGrupo ? 'm.grupos.ayuda' : 'm.parejas.ayuda') : libres ? '' : texto(enGrupo ? 'm.grupos.espera' : 'm.parejas.espera');
      const cuentan = trebello.context.collections?.[ajustes.resultados];
      mando.replaceChildren(
        ...(parejas.length > 1 ? [el('ul', { class: 'mz-parejas' }, parejas.map((grupo) => el('li', { data: { bando: grupo.mio ? 'mio' : 'suyo' } }, el('b', {}, texto(enGrupo ? 'm.grupo' : 'm.equipo', { n: BANDOS[grupo.bando] })), grupo.gente.join(' + '))))] : []),
        ...(pista ? [el('p', { class: 'mz-parejas-nota' }, pista)] : []),
        el('div', { class: 'mz-condiciones' }, el('div', { class: 'mz-datos' }, el('span', { class: 'mz-aviso' }, icono(foto.visibility === 'private' ? 'candado' : 'mundo', { tam: 14 }), texto(foto.visibility === 'private' ? 'm.privada' : 'm.publica')), resumen.map((dato) => el('span', { class: 'mz-aviso' }, dato))), mandaYo() ? el('button', { type: 'button', class: 'mz-boton', 'aria-label': texto('m.cambiar.mesa'), title: texto('m.cambiar.mesa'), onclick: cambiarOpciones }, icono('ajustes', { tam: 17 }), texto('m.cambiar')) : null),
        ...(cuentan && foto.seats.some((dato) => dato?.guest) ? [el('p', { class: 'mz-parejas-nota mz-nocuenta' }, texto('m.invitados.nocuenta'))] : cuentan && foto.seats.some(esMaquina) ? [el('p', { class: 'mz-parejas-nota mz-nocuenta' }, texto('m.maq.nocuenta.mesa'))] : []),
        ...(completa && puedeEmpezar ? [completar('mz-completar')] : []),
        el(
          'div',
          { class: 'mz-mando-filas' },
          soy()
            ? mandaYo()
              ? completa && !puedeEmpezar
                ? completar('mz-primario mz-grande mz-completar')
                : el('button', { type: 'button', class: 'mz-boton mz-primario mz-grande', disabled: !puedeEmpezar, onclick: () => { void entrarPlena(); void pedir(libres ? sala.configure({ seats: sentadas }).then(() => sala.start()) : sala.start()); } }, icono('jugar'), texto(libres && puedeEmpezar ? 'm.empezar.con' : 'm.empezar', { n: sentadas }))
              : el('button', { type: 'button', class: `mz-boton mz-grande ${falta ? 'mz-primario' : ''}`, 'aria-pressed': String(!falta), onclick: () => { void entrarPlena(); Sonido.tocar('listo'); void pedir(sala.ready(falta)); } }, icono(falta ? 'visto' : 'repetir'), texto(falta ? 'm.listo' : 'm.nolisto'))
            : el('p', { class: 'mz-aviso', style: { flex: 1, 'justify-content': 'center' } }, icono('ojo', { tam: 16 }), texto(libres ? 'm.elige' : 'm.mirando')),
          gestos.nodo,
          conversacion.boton,
        ),
      );
      const estado = libres ? cuantos('m.faltan', libres) : listas < sentadas ? cuantos('m.porlisto', sentadas - listas) : texto(mandaYo() ? 'm.puedes' : 'm.espera.anfitrion');
      if (barraSala.estado.textContent !== estado) {
        barraSala.estado.textContent = estado;
        anunciar(estado);
      }
    }

    async function cambiarOpciones() {
      const panel = configurador(juego, { ...foto, seats: foto.seats.length }, { minimo: foto.seats.filter(Boolean).length });
      const abierta = hoja({ titulo: texto('m.cambiar.mesa'), contenido: panel.nodo, acciones: [{ etiqueta: texto('m.guardar'), primaria: true, valor: true }] });
      poner(abierta.nodo, { style: conColor(foto.game) });
      if (await abierta.respuesta) void pedir(sala.configure(panel.valor()));
    }

    const pintar = () => {
      const foco = document.activeElement?.closest?.('.mz-mando .mz-boton') ? [...mando.querySelectorAll('.mz-boton')].indexOf(document.activeElement.closest('.mz-boton')) : -1;
      pintarRonda();
      pintarMando();
      personaje?.pintar(foto.seats[foto.me]?.avatar ?? permiso.avatar, COLORES[foto.me ?? 3]);
      if (foco >= 0) mando.querySelectorAll('.mz-boton')[foco]?.focus({ preventScroll: true });
    };
    pintar();
    ronda.addEventListener('click', (evento) => {
      if (elegida !== null && !evento.target.closest('.mz-silla,button')) coger(null);
    });
    return {
      nodo,
      clase: 'mz-espera',
      sonido: barraSala.sonido,
      alActualizar(nueva) {
        if (elegida !== null && (nueva.host !== nueva.me || nueva.seats[elegida]?.name !== foto.seats[elegida]?.name)) elegida = null;
        foto = nueva;
        pintar();
      },
      alMensaje: conversacion.recibir,
      alConectar: ponerCorte,
      menu: () => complementoDe(foto.game).menuEspera?.(),
      alElegirPersonaje: pintar,
      alCambiarPlena: barraSala.verAmpliar,
      quitar: gestos.quitar,
    };
  }

  function bandosDe(foto, i) {
    const equipos = complementoDe(foto.game).equipos;
    const de = (asiento) => equipos?.(asiento, foto.seats.length, foto.options ?? {}) ?? undefined;
    return { bando: de(i), bandoMio: foto.me === null || foto.me === undefined ? undefined : de(foto.me), enGrupo: de(i) !== undefined && foto.seats.filter((_dato, otro) => de(otro) === de(i)).length > 2 };
  }

  function parejasDe(foto) {
    const grupos = new Map();
    foto.seats.forEach((dato, i) => {
      const { bando, bandoMio } = bandosDe(foto, i);
      if (bando === undefined) return;
      const grupo = grupos.get(bando) ?? { bando, mio: bando === (bandoMio ?? 0), gente: [] };
      grupo.gente.push(i === foto.me ? texto('m.tu') : (dato?.name ?? texto('m.libre').toLowerCase()));
      grupos.set(bando, grupo);
    });
    return [...grupos.values()].sort((a, b) => Number(b.mio) - Number(a.mio));
  }

  function trofeo(tono) {
    const colores = { gana: ['#ffd24d', '#d9921a', '#fff0b0'], empate: ['#c9d3de', '#8593a5', '#f3f7fb'], pierde: ['#b9a7c9', '#75648a', '#e6dcef'] }[tono];
    const T1 = '#241a2e';
    const hojas = [-1, 1].map((lado) => [0, 1, 2, 3, 4].map((i) => {
      const a = (62 + i * 30) * (Math.PI / 180);
      return `<path d="M0 0C-8 -6 -8 -18 0 -26C8 -18 8 -6 0 0Z" fill="${i % 2 ? '#5bb070' : '#3f8f56'}" stroke="${T1}" stroke-width="2.4" transform="translate(${80 + lado * Math.sin(a) * 60} ${84 + Math.cos(a) * 60}) rotate(${lado * (118 - i * 28)})"/>`;
    }).join('')).join('');
    return Nucleo.dibujo(`<svg viewBox="0 0 160 160" class="mz-trofeo" aria-hidden="true">${tono === 'gana' ? hojas : ''}<g stroke="${T1}" stroke-width="4" stroke-linejoin="round"><path d="M44 44C20 40 22 78 54 80M116 44C140 40 138 78 106 80" fill="none" stroke="${T1}" stroke-width="13"/><path d="M44 44C20 40 22 78 54 80M116 44C140 40 138 78 106 80" fill="none" stroke="${colores[1]}" stroke-width="6"/><path d="M56 134C56 124 70 124 72 112H88C90 124 104 124 104 134Z" fill="${colores[1]}"/><path d="M40 30H120C122 74 106 100 80 104C54 100 38 74 40 30Z" fill="${colores[0]}"/><path d="M50 38C51 66 58 84 70 92" fill="none" stroke="${colores[2]}" stroke-width="7" stroke-linecap="round"/><path d="M34 22H126V36H34Z" fill="${colores[0]}"/><path d="M46 132H114V146H46Z" fill="#5a3422"/><path d="M80 44L86 57L100 58L89 67L93 81L80 73L67 81L71 67L60 58L74 57Z" fill="${colores[2]}" stroke-width="3"/></g></svg>`);
  }

  function partida(primera, primeros) {
    let foto = primera;
    const juego = juegoDe(foto.game);
    const complemento = complementoDe(foto.game);
    const yo = foto.me ?? null;
    const asientos = foto.seats.length;
    const avatares = new Map();
    const lados = { izquierda: el('div', { class: 'mz-lado', data: { lado: 'izquierda' } }), arriba: el('div', { class: 'mz-lado', data: { lado: 'arriba' } }), derecha: el('div', { class: 'mz-lado', data: { lado: 'derecha' } }) };
    const antihorario = complemento.antihorario ?? ajustes.antihorario;
    const retratar = galeria();
    const crear = (i) => {
      const nuevo = asiento(i, foto.seats[i], { yo, retratar, ...bandosDe(foto, i) });
      avatares.set(i, nuevo);
      return nuevo.nodo;
    };
    for (const { asiento: i, lado } of Nucleo.lugares(asientos, yo, antihorario)) lados[lado].append(crear(i));
    const barraSala = barra(() => foto, { titulo: juego.name });
    const { nodo: aviso, poner: ponerCorte } = corte();
    const escena = el('div', { class: 'mz-escena' });
    const pano = el('div', { class: 'mz-pano', 'aria-hidden': 'true' }, complemento.sinRotulo ? null : el('span', { class: 'mz-rotulo', style: { '--letras': Math.max(6, juego.name.length) } }, juego.name));
    const acciones = el('div', { class: 'mz-acciones', role: 'group', 'aria-label': texto('m.acciones') });
    const tapete = el('section', { class: 'mz-tapete', 'aria-label': texto('m.mesa') }, pano, escena);
    const conversacion = charla(avatares, () => yo);
    const gestos = reaccionar();
    const pie = el('footer', { class: 'mz-pie' }, crear(yo ?? 0), el('div', { class: 'mz-pie-centro' }, yo === null ? el('span', { class: 'mz-aviso' }, icono('ojo', { tam: 15 }), texto('m.mirando')) : acciones), el('div', { class: 'mz-herramientas' }, yo === null ? null : gestos.nodo, conversacion.boton));
    const nodo = el('div', { class: 'mz-escenario', data: { juego: foto.game } }, barraSala.nodo, el('div', { class: 'mz-rivales' }, Object.values(lados)), tapete, pie, conversacion.panel, aviso);
    let eraTurno = false;
    let turnoDicho = null;
    let finalMostrado = null;
    let plazo = null;
    let total = 0;
    let ultimoTic = null;
    let activo = true;
    let esperas = [];

    const api = {
      yo,
      asientos,
      raiz: escena,
      get foto() {
        return foto;
      },
      get meToca() {
        return yo !== null && foto.status === 'playing' && foto.turn.includes(yo);
      },
      nombre: (i) => (i === yo ? texto('m.tu') : (foto.seats[i]?.name ?? texto('m.libre'))),
      color: (i) => COLORES[i % COLORES.length],
      relativo: (i) => Nucleo.puestoRelativo(i, yo, asientos),
      lugar: (i) => (i === (yo ?? 0) ? 'abajo' : Object.entries(lados).find(([, lado]) => lado.contains(avatares.get(i)?.nodo))?.[0]),
      avatar: (i) => avatares.get(i)?.cara ?? null,
      cara: (i, { sitio, ...medidas } = {}) => (sitio ? retratar(`${sitio}|${i}`, foto.seats[i], medidas) : retrato(foto.seats[i], medidas)),
      marcas: (i, datos) => avatares.get(i)?.marcas(datos),
      globo: (i, mensaje, ms) => avatares.get(i)?.globo(mensaje, ms),
      async actuar(accion) {
        try {
          await sala.act(accion).catch(async (error) => {
            if (error?.code !== 'rules_busy') throw error;
            await new Promise((listo) => setTimeout(listo, 900));
            await sala.act(accion);
          });
          return true;
        } catch (error) {
          fallo(error);
          return false;
        }
      },
      acciones(lista) {
        const enfocada = acciones.contains(document.activeElement) ? document.activeElement.dataset.accion : null;
        const nuevas = (lista ?? []).filter(Boolean);
        const firma = JSON.stringify(nuevas.map(({ id, etiqueta, primaria, peligro, inactiva }) => [id, etiqueta, primaria, peligro, inactiva]));
        if (acciones.dataset.firma === firma) {
          nuevas.forEach((accion, i) => (acciones.children[i].alPulsar = accion.alPulsar));
          return;
        }
        acciones.dataset.firma = firma;
        acciones.replaceChildren(
          ...nuevas.map((accion) => {
            const boton = el('button', { type: 'button', class: `mz-boton ${accion.primaria ? 'mz-oro' : ''} ${accion.peligro ? 'mz-peligro' : ''}`, disabled: accion.inactiva, data: { accion: accion.id }, onclick: () => boton.alPulsar?.() }, accion.icono ? icono(accion.icono, { tam: 18 }) : null, accion.etiqueta);
            boton.alPulsar = accion.alPulsar;
            return boton;
          }),
        );
        colocarAcciones();
        if (nuevas.length) void Efectos.animar(acciones, [{ opacity: 0, translate: '0px 14px' }, { opacity: 1, translate: '0px 0px' }], { muelle: 'vivo' });
        if (enfocada) [...acciones.children].find((boton) => boton.dataset.accion === enfocada)?.focus({ preventScroll: true });
      },
      cinta,
      estado: (mensaje) => {
        barraSala.estado.textContent = mensaje;
      },
      restante: () => (foto.deadline ? Math.max(0, foto.deadline - Date.now() - diferencia) : null),
      ahora: () => Date.now() + diferencia,
      anunciar,
      elegir: (datos) => {
        const promesa = elegir(datos);
        document.querySelector('.mz-hoja:last-of-type')?.style.setProperty('--j', colorDe(foto.game));
        return promesa;
      },
      confirmar,
      hoja,
      sonar: Sonido.tocar,
      fx: Efectos,
      el,
      svg,
      icono,
      dibujo: Nucleo.dibujo,
      texto,
      cuantos,
      jugadas: Nucleo.jugadas,
      arrastrar: Nucleo.arrastrar,
      flechas: Nucleo.flechas,
      lupa: Nucleo.lupa,
      vibrar: Sonido.vibrar,
      bando: (i) => bandosDe(foto, i).bando ?? null,
      esPareja: (i) => yo !== null && i !== yo && bandosDe(foto, i).bando !== undefined && bandosDe(foto, i).bando === bandosDe(foto, i).bandoMio,
    };

    function colocarAcciones() {
      if (yo === null) return;
      const estrecho = window.innerWidth < 760 || window.innerHeight <= 480;
      const centro = pie.querySelector('.mz-pie-centro');
      const sobra = estrecho && (acciones.childElementCount > 2 || window.innerHeight <= 480);
      if (sobra && acciones.parentElement === centro) tapete.append(el('div', { class: 'mz-acciones-sobre' }, acciones));
      else if (!sobra && acciones.parentElement !== centro) {
        const hueco = acciones.parentElement;
        centro.append(acciones);
        hueco.remove();
      }
      const alto = sobra && acciones.childElementCount ? acciones.offsetHeight + 14 : 0;
      escena.style.bottom = alto ? `calc(${alto}px + ${window.innerHeight <= 480 ? 7 : 9}px)` : '';
      if (acciones.parentElement.classList.contains('mz-acciones-sobre')) poner(acciones.parentElement, { style: { bottom: '16px' } });
    }

    async function cinta(mensaje, { ms = 900 } = {}) {
      const tira = el('div', { class: 'mz-cinta', 'aria-hidden': 'true' }, mensaje);
      tapete.append(tira);
      await Efectos.animar(tira, [{ opacity: 0, scale: 0.4, rotate: '-6deg' }, { opacity: 1, scale: 1, rotate: '-2deg' }], { muelle: 'rebote', dejar: true });
      await new Promise((listo) => setTimeout(listo, ms));
      await Efectos.animar(tira, [{ opacity: 1, scale: 1, rotate: '-2deg' }, { opacity: 0, scale: 1.15, rotate: '0deg' }], { ms: 200, dejar: true });
      tira.remove();
    }

    let instancia = null;
    try {
      instancia = complemento.montar?.(escena, api) ?? null;
    } catch (error) {
      errorDePintura(error);
    }

    function errorDePintura(error) {
      console.error(error);
      trebello.ui.toast(texto('m.error.pintar'), 'danger');
    }

    function pintarMarco(eventos) {
      const jugando = foto.status === 'playing';
      for (const [i, avatar] of avatares) avatar.pintar(foto.seats[i], { turno: jugando && foto.turn.includes(i) });
      if (foto.deadline !== plazo) {
        plazo = foto.deadline;
        const queda = api.restante() ?? 0;
        total = eventos.length ? queda : Math.max(queda, foto.turnSeconds * 1000);
        ultimoTic = null;
      }
      relojear();
      const sinCompania = aSolas(foto) && !foto.spectators;
      gestos.nodo.hidden = sinCompania;
      conversacion.boton.hidden = sinCompania;
      const toca = api.meToca;
      const propio = complemento.estado?.(foto, api);
      const nombres = foto.turn.map((i) => foto.seats[i]?.name).filter(Boolean);
      barraSala.estado.textContent = propio || (!jugando ? texto('m.acabada') : toca ? texto('m.tetoca') : nombres.length === 1 ? texto('m.turno', { nombre: nombres[0] }) : texto('m.turno.varios'));
      barraSala.estado.classList.toggle('mz-me-toca', toca);
      const seDice = !toca && nombres.length === 1 && jugando && !esMaquina(foto.seats[foto.turn[0]]) && !complemento.callaTurnos?.(foto);
      if (toca && !eraTurno) {
        Sonido.tocar('turno');
        anunciar(texto('m.tetoca'), true);
        if (asientos > 2 || foto.turnSeconds) void Efectos.onda(avatares.get(yo).cara, { color: '#ffd668', tam: 130 });
      } else if (seDice && (eventos.length || turnoDicho !== foto.turn[0])) anunciar(texto('m.turno', { nombre: nombres[0] }));
      turnoDicho = seDice ? foto.turn[0] : null;
      vigilarMaquina(jugando && !propio ? foto.turn : []);
      eraTurno = toca;
      raiz.dataset.asientos = String(asientos);
      raiz.toggleAttribute('data-varios', asientos > 4);
      raiz.toggleAttribute('data-muchos', asientos > 6);
    }

    function saludar(i) {
      if (i >= 0) setTimeout(() => activo && avatares.get(i).globo(Maquinas.saludo(foto, i)), 900);
    }

    function vigilarMaquina(turno) {
      esperas.forEach(clearTimeout);
      esperas = [];
      const dato = turno.length === 1 ? foto.seats[turno[0]] : null;
      if (!esMaquina(dato)) return;
      const decir = (clave) => (barraSala.estado.textContent = texto(clave, { nombre: dato.name }));
      esperas = [
        setTimeout(() => decir('m.maq.piensa'), 900),
        setTimeout(() => anunciar(texto('m.maq.piensa', { nombre: dato.name })), 4000),
        setTimeout(() => anunciar(decir('m.maq.tarda')), 8000),
      ];
    }

    function relojear() {
      if (foto.status !== 'playing' || !foto.deadline) {
        for (const avatar of avatares.values()) avatar.sinReloj();
        return;
      }
      const queda = api.restante();
      for (const i of foto.turn) avatares.get(i)?.reloj(queda, total);
      const segundo = Math.ceil(queda / 1000);
      if (api.meToca && segundo <= 5 && segundo > 0 && segundo !== ultimoTic) {
        ultimoTic = segundo;
        Sonido.tocar('tic');
      }
    }
    const latido = setInterval(relojear, 1000);

    let pintada = false;
    const cola = new Efectos.Cola(
      async (nueva, eventos, { salto }) => {
        if (!activo) return;
        foto = nueva;
        if (finalMostrado && foto.status === 'playing') quitarFinal();
        const pintura = instancia?.pintar?.(nueva, eventos, { salto, entrada: !pintada && nueva.status === 'playing' && Boolean(nueva.startedAt) && api.ahora() - nueva.startedAt < 8000 });
        pintada = true;
        pintarMarco(eventos);
        await pintura;
        if (activo && foto.status === 'finished' && !finalMostrado) await mostrarFinal();
        else if (finalMostrado) pintarRevancha();
      },
      { alRitmo: Efectos.ponerRitmo, alSaltar: Efectos.terminar, alFallar: errorDePintura },
    );

    let revancha = null;

    function pintarRevancha() {
      if (!revancha) return;
      const van = foto.rematch ?? [];
      const mia = yo !== null && van.includes(yo);
      revancha.boton.disabled = mia;
      revancha.boton.lastChild.textContent = mia ? texto('m.revancha.espera') : texto('m.revancha');
      pintarNiveles();
      const quienes = van.filter((i) => i !== yo).map((i) => foto.seats[i]?.name).filter(Boolean);
      const mensaje = quienes.length ? cuantos('m.revancha.quieren', quienes.length, { nombres: quienes.join(', ') }) : '';
      if (revancha.aviso.textContent !== mensaje) {
        revancha.aviso.textContent = mensaje;
        if (mensaje) anunciar(mensaje);
      }
    }

    async function cambiarNivel(asientos) {
      const antes = foto.seats[asientos[0]].bot.level;
      const gano = foto.result?.winners.includes(yo) && !foto.result.draw;
      const elegida = Maquinas.elegirNivel({ niveles: nivelesDe(juego), elegido: antes, gano });
      document.querySelector('.mz-hoja:last-of-type')?.style.setProperty('--j', colorDe(foto.game));
      const nivel = await elegida;
      if (!nivel || nivel === antes) return;
      try {
        for (const i of asientos) await sala.bot(i, nivel);
        Maquinas.apuntar({ nivel });
        anunciar(asientos.map((i) => texto('m.maq.cambiado', { nombre: foto.seats[i].name, nivel: Maquinas.nombreNivel(nivel) })).join(' '));
      } catch (error) {
        fallo(error);
      }
    }

    function pintarNiveles() {
      const suyas = foto.seats.flatMap((dato, i) => (esMaquina(dato) ? [i] : []));
      const manda = foto.host === yo && yo !== null && foto.status === 'finished' && nivelesDe(juego).length > 1;
      const grupos = !manda || !suyas.length ? [] : aSolas(foto) && Maquinas.nivelComun(foto) ? [suyas] : suyas.map((i) => [i]);
      const firma = JSON.stringify(grupos.map((grupo) => [grupo, foto.seats[grupo[0]].bot.level]));
      if (revancha.niveles.dataset.firma === firma) return;
      revancha.niveles.dataset.firma = firma;
      const enfocado = revancha.niveles.contains(document.activeElement) ? [...revancha.niveles.children].indexOf(document.activeElement) : -1;
      revancha.niveles.replaceChildren(
        ...grupos.map((grupo) => {
          const { name, bot } = foto.seats[grupo[0]];
          const nivel = Maquinas.nombreNivel(bot.level);
          return el('button', { type: 'button', class: 'mz-boton mq-nivel', onclick: () => void cambiarNivel(grupo) }, el('span', {}, grupos.length > 1 ? texto('m.maq.nivel.de', { nombre: name, nivel }) : texto('m.maq.nivel.es', { nivel })), el('span', {}, texto('m.cambiar')));
        }),
      );
      if (enfocado >= 0) revancha.niveles.children[enfocado]?.focus({ preventScroll: true });
      for (const i of suyas) {
        const detalle = revancha.filas.get(i);
        if (detalle) detalle.textContent = Maquinas.voz(foto.seats[i]);
      }
    }

    function quitarFinal() {
      finalMostrado?.remove();
      finalMostrado = null;
      revancha = null;
    }

    const motivoPropio = (motivo) => (typeof motivo === 'function' ? motivo(foto) : motivo);

    async function mostrarFinal() {
      if (cuentaPara(foto)) porContar = { sala: foto.id, juego: foto.game, fecha: foto.finishedAt };
      if (hayMaquinas()) Maquinas.contar(foto);
      const fin = foto.result ?? { winners: [], draw: true, scores: null };
      const gano = yo !== null && fin.winners.includes(yo);
      const tono = fin.draw ? 'empate' : yo === null || gano ? 'gana' : 'pierde';
      await Efectos.pausa(primera === foto ? 0 : 650);
      if (!activo) return;
      const { bando, enGrupo } = bandosDe(foto, fin.winners[0]);
      const ganan = enGrupo ? [texto('m.grupo', { n: BANDOS[bando] })] : fin.winners.map((i) => foto.seats[i]?.name).filter(Boolean);
      const titulo = fin.draw ? texto('m.empate') : gano ? texto(fin.winners.length > 1 ? 'm.habeisganado' : 'm.hasganado') : cuantos('m.gana', ganan.length, { nombres: ganan.join(', ') });
      const motivo = fin.reason ? (motivoPropio(complemento.motivos?.[fin.reason]) ?? (hay(`m.motivo.${fin.reason}`) ? texto(`m.motivo.${fin.reason}`) : '')) : '';
      const orden = foto.seats.map((dato, i) => ({ dato, i, puntos: fin.scores?.[i] ?? null, gana: !fin.draw && fin.winners.includes(i) })).filter(({ dato }) => dato).sort((a, b) => Number(b.gana) - Number(a.gana) || (complemento.menosEsMejor ? (a.puntos ?? 0) - (b.puntos ?? 0) : (b.puntos ?? 0) - (a.puntos ?? 0)));
      const cifras = [];
      const filas = new Map();
      const quienEs = (dato, i) => {
        if (!esMaquina(dato)) return el('span', {}, i === yo ? `${dato.name} (${texto('m.tu').toLowerCase()})` : dato.name);
        const detalle = el('small', {}, pintaMaquina(dato) ? Maquinas.voz(dato) : texto('m.maq.una'));
        filas.set(i, detalle);
        return el('span', { class: 'mq-quien' }, el('span', {}, dato.name), detalle);
      };
      const rival = aSolas(foto) && asientos === 2 ? foto.seats[1 - yo] : null;
      const despedida = rival && !fin.draw ? `${rival.name}: ${Maquinas.despedida(!gano)}` : '';
      const lista = el('ol', { class: 'mz-marcador' }, orden.map(({ dato, i, puntos, gana }) => {
        const cifra = el('b', {}, puntos === null ? '' : '0');
        if (puntos !== null) cifras.push([cifra, puntos]);
        return el('li', { class: gana ? 'mz-campeon' : '' }, el('span', { class: 'mz-cara', style: { '--a': COLORES[i % COLORES.length] }, 'aria-hidden': 'true' }, retrato(dato)), quienEs(dato, i), puntos === null && gana ? icono('corona', { etiqueta: texto('m.ganadora') }) : cifra);
      }));
      const avisoRevancha = el('p', { class: 'mz-final-motivo', role: 'status' });
      const boton = yo === null ? null : el('button', { type: 'button', class: 'mz-boton mz-oro mz-grande', onclick: () => sala.rematch().catch(fallo) }, icono('repetir'), document.createTextNode(texto('m.revancha')));
      const niveles = el('div', { class: 'mq-niveles-final' });
      const caja = el(
        'div',
        { class: `mz-final-caja mz-${tono}` },
        trofeo(tono),
        el('div', {}, el('h2', { id: 'mz-final-titulo', tabindex: '-1' }, titulo), motivo ? el('p', { class: 'mz-final-motivo', style: { 'margin-top': '.5rem' } }, motivo) : null, despedida ? el('p', { class: 'mz-final-motivo mq-despedida' }, despedida) : null),
        lista,
        el('div', { class: 'mz-final-botones' }, avisoRevancha, boton, niveles, el('div', { class: 'mz-dos' }, el('button', { type: 'button', class: 'mz-boton', onclick: () => void abandonar(foto) }, texto('m.alsalon')), el('button', { type: 'button', class: 'mz-boton', onclick: () => { finalMostrado.hidden = true; finalMostrado.style.display = 'none'; api.acciones([{ id: 'resultado', etiqueta: texto('m.verresultado'), icono: 'trofeo', primaria: true, alPulsar: () => { finalMostrado.hidden = false; finalMostrado.style.display = ''; api.acciones([]); } }]); } }, texto('m.vermesa')))),
      );
      finalMostrado = el('div', { class: 'mz-final', role: 'region', 'aria-labelledby': 'mz-final-titulo' }, caja);
      revancha = boton ? { boton, aviso: avisoRevancha, niveles, filas } : null;
      pintarRevancha();
      api.acciones([]);
      nodo.append(finalMostrado);
      anunciar(`${titulo} ${motivo}`, true);
      Nucleo.enfocar(caja.querySelector('h2'));
      Sonido.tocar(tono === 'gana' ? 'victoria' : tono === 'empate' ? 'empate' : 'derrota');
      if (tono === 'gana') Efectos.fiesta();
      void Efectos.animar(finalMostrado, [{ opacity: 0 }, { opacity: 1 }], { ms: 300 });
      void Efectos.animar(caja.firstChild, [{ scale: 0, rotate: '-30deg' }, { scale: 1, rotate: '0deg' }], { muelle: 'rebote', retraso: 120 });
      [...caja.children].slice(1).forEach((parte, i) => void Efectos.animar(parte, [{ opacity: 0, translate: '0px 26px' }, { opacity: 1, translate: '0px 0px' }], { muelle: 'suave', retraso: 200 + i * 90 }));
      for (const [cifra, puntos] of cifras) void Efectos.contar(cifra, 0, puntos, { ms: 900 });
    }

    const alRedimensionar = () => {
      colocarAcciones();
      instancia?.redimensionar?.();
    };
    window.addEventListener('resize', alRedimensionar);

    return {
      nodo,
      clase: 'mz-partida',
      sonido: barraSala.sonido,
      alMontar() {
        void cola.meter(foto, primeros);
        if (yo !== null && foto.status === 'playing') setTimeout(barraSala.invitarPlena, 1400);
        if (hayMaquinas() && foto.status === 'playing' && api.ahora() - foto.startedAt < 8000) saludar(foto.seats.findIndex(esMaquina));
      },
      alActualizar(nueva, eventos) {
        void cola.meter(nueva, eventos);
      },
      alMensaje: conversacion.recibir,
      alConectar: ponerCorte,
      menu: () => complemento.menu?.(api),
      alCambiarPlena() {
        barraSala.verAmpliar();
        setTimeout(alRedimensionar, 60);
      },
      quitar() {
        activo = false;
        clearInterval(latido);
        esperas.forEach(clearTimeout);
        cola.cerrar();
        Efectos.terminar();
        Efectos.ponerRitmo(1);
        window.removeEventListener('resize', alRedimensionar);
        gestos.quitar();
        try {
          instancia?.destruir?.();
        } catch (error) {
          console.error(error);
        }
      },
    };
  }

  async function iniciar(opciones = {}) {
    ajustes = { ...ajustes, antihorario: (opciones.tema ?? 'baraja') === 'baraja', ...opciones };
    Nucleo.estilo('mz-estilo', `${Efectos.css}${MesaEstilos}${typeof Baraja === 'undefined' ? '' : Baraja.css}`);
    if (hayMaquinas()) Nucleo.estilo('mq-estilo', Maquinas.css);
    raiz = el('div', { class: 'mz', data: { tema: ajustes.tema } });
    trebello.root.replaceChildren(raiz);
    if (!trebello.rooms) {
      raiz.append(el('div', { class: 'mz-nada' }, el('p', {}, texto('m.antigua'))));
      return;
    }
    medir();
    trebello.on('viewport', medir);
    trebello.on('overlay', ({ open }) => {
      if (!open && plena) ponerPlena(false);
    });
    trebello.on('change', (cambio) => {
      if (cambio?.collection === ajustes.resultados && clasificacionActiva?.isConnected && !clasificacionActiva.hidden) void pintarClasificacion(clasificacionActiva);
    });
    await Promise.all([
      Sonido.recordar(),
      hayMaquinas() ? Maquinas.recordar() : null,
      recordado('nombre').then((nombre) => (nombreInvitado = typeof nombre === 'string' ? nombre : '')),
      recordado('guias').then((vistas) => (guiasVistas = new Set(Array.isArray(vistas) ? vistas : []))),
      recordado('plena').then((veces) => (vecesPlena = Number(veces) || 0)),
      Promise.resolve(trebello.rooms.can()).then((valor) => (permiso = valor), () => {}),
      Promise.resolve(trebello.rooms.games()).then((lista) => (juegos = lista.filter((juego) => complementos.has(juego.id)))),
    ]);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden || !sala || !pantalla?.estado) return;
      void Promise.resolve(trebello.ui.keepAwake?.(true)).catch(() => {});
      alActualizar(sala.snapshot, []);
    });
    cambiar(salon());
    const invitacion = trebello.context.nav?.query?.room?.toUpperCase();
    if (invitacion) void entrar(() => unirse({ code: invitacion }), invitacion).then((nueva) => nueva || trebello.nav.set({ query: {} }));
    trebello.on('nav', (nav) => {
      const codigo = nav?.query?.room?.toUpperCase();
      if (codigo && codigosDeSala.has(codigo) && sala) return;
      if (codigo && codigo !== sala?.snapshot?.code) void entrar(() => unirse({ code: codigo }), codigo);
      else if (!codigo && sala?.snapshot?.code && !entrando) alSalon();
    });
  }

  return { registrar, iniciar, portada, colores: COLORES, ordenar, complementos };
})();
