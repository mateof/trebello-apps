const Maquinas = (() => {
  const { el, icono, texto, cuantos, hoja, poner, dibujo } = Nucleo;
  const NIVELES = ['easy', 'normal', 'hard', 'expert'];
  const RITMOS = ['calm', 'normal', 'fast'];
  const NOMBRES = ['Bip', 'Clac', 'Zum', 'Tac', 'Pling', 'Chas', 'Runrún', 'Tilín', 'Plof', 'Cric', 'Zas', 'Boing', 'Toc'];
  const CLAVE = 'maquinas';
  const PULSO = 'maquinas.pulso';
  const T1 = '#241a2e';
  const ANTENAS = [
    '<path d="M32 15V7"/><circle cx="32" cy="6" r="3.5" fill="#ffc93c"/>',
    '<path d="M22 16 17 7M42 16l5-9"/><circle cx="17" cy="7" r="3" fill="#ff8f6b"/><circle cx="47" cy="7" r="3" fill="#ff8f6b"/>',
    '<path d="M32 15v-4"/><path d="M24 11h16" stroke-width="5"/>',
    '<path d="M32 15c0-6 8-3 8-9"/><circle cx="40" cy="6" r="3" fill="#7fd6c2"/>',
    '<path d="M25 15a7 7 0 0 1 14 0z" fill="#ff8f6b"/>',
    '<path d="m24 15 4-8 4 6 4-6 4 8z" fill="#ffc93c"/>',
    '<path d="M32 15V9"/><path d="M26 5q6 7 12 0" fill="none"/>',
  ];
  const CABEZAS = ['<rect x="11" y="15" width="42" height="37" rx="11"/>', '<rect x="13" y="15" width="38" height="38" rx="5"/>', '<rect x="9" y="17" width="46" height="33" rx="16"/>', '<path d="M17 15h30l7 11v16l-7 11H17l-7-11V26z"/>', '<circle cx="32" cy="34" r="20"/>', '<path d="M14 24q0-9 9-9h18q9 0 9 9v20q0 9-18 9t-18-9z"/>', '<rect x="10" y="15" width="44" height="36" rx="8"/>'];
  const OJOS = [
    '<circle cx="24" cy="31" r="4.5" fill="#241a2e"/><circle cx="40" cy="31" r="4.5" fill="#241a2e"/>',
    '<rect x="19" y="26" width="9" height="9" rx="2" fill="#241a2e"/><rect x="36" y="26" width="9" height="9" rx="2" fill="#241a2e"/>',
    '<path d="M17 32h30" stroke-width="10"/><path d="M24 32h.01M40 32h.01" stroke="#7fd6c2" stroke-width="5"/>',
    '<circle cx="24" cy="31" r="6.5" fill="#fff"/><circle cx="40" cy="31" r="6.5" fill="#fff"/><path d="M24 31h.01M40 31h.01" stroke-width="6"/>',
    '<circle cx="32" cy="31" r="8" fill="#fff"/><circle cx="32" cy="31" r="3" fill="#241a2e"/>',
    '<path d="M19 33q5-8 10 0M35 33q5-8 10 0" fill="none"/>',
    '<circle cx="24" cy="31" r="5.5" fill="#241a2e"/><path d="M36 31h9" stroke-width="5"/>',
  ];
  const BOCAS = ['<path d="M25 43h14"/>', '<path d="M24 43h16M29 40v6M35 40v6"/>', '<path d="M27 43q5 4 10 0" fill="none"/>', '<path d="M24 44h4l3-3 3 5 3-2h4" fill="none"/>', '<path d="M27 45h10"/>', '<path d="M25 42q7 7 14 0z" fill="#ff8f6b"/>', '<path d="M27 43h.01M32 43h.01M37 43h.01" stroke-width="4.5"/>'];

  const css = `
.mq-cara{width:74%;height:74%;display:block;filter:drop-shadow(0 1px 1px rgb(0 0 0/.35))}
.mz-cara>span:has(>.mq-cara){display:grid;place-items:center;width:100%;height:100%;overflow:visible}
.mz-puestos i .mq-cara{width:84%;height:84%}
.mq-barras{display:inline-flex;align-items:flex-end;gap:1.5px;height:11px;flex:none}
.mq-barras i{width:4px;height:calc(35% + var(--b)*21%);border-radius:1px;box-shadow:inset 0 0 0 1px currentColor;opacity:.7}
.mq-barras i.mq-llena{background:currentColor;opacity:1}
.mz-maquina .mz-chapa{display:inline-flex;align-items:center;gap:.3rem}
.mz-maquina .mz-chapa>span:first-child{overflow:hidden;text-overflow:ellipsis}
.mz-partida:is([data-asientos="5"],[data-asientos="6"],[data-asientos="7"],[data-asientos="8"]) .mz-rivales{& .mz-maquina .mz-chapa{gap:2px;padding-inline:.25rem}& .mq-barras{height:8px;gap:1px}& .mq-barras i{width:2.5px}}
.mz-silla.mz-libre .mz-chapa{padding-inline:.25rem}
.mq-bloque{display:flex;flex-direction:column;gap:.7rem}
.mz-hoja-cuerpo .mq-bloque h3{margin:0}
.mq-niveles .mz-segmentos{flex-wrap:nowrap}
.mq-niveles .mz-segmento{flex:1 1 auto}
.mq-niveles .mz-segmento span{padding:.3rem .5rem;min-width:44px}
.mq-datos{display:flex;align-items:center;gap:.6rem}
.mq-datos span{flex:1;min-width:0;color:var(--letra-2);font-size:.88rem}
.mq-datos .mz-boton{min-height:44px;padding:.3rem .9rem;font-size:.9rem}
.mq-nota{font-size:.82rem;color:var(--letra-2)}
.mz-hoja-cuerpo .mq-nota{margin:0}
.mq-con .mz-presenta{grid-template-columns:84px 1fr;padding-block:.8rem}.mq-con .mz-presenta img{width:84px}
.mz-boton.mz-completar{font-size:.98rem;padding-inline:.6rem}
.mq-linea{display:flex;align-items:center;gap:.8rem;min-height:44px;padding:.2rem .9rem;color:var(--letra-2);font-weight:620}
.mq-nivel{justify-content:space-between}
.mq-nivel span:last-child{font-weight:500;text-decoration:underline;text-underline-offset:3px}
.mq-niveles-final{display:flex;flex-direction:column;gap:.4rem}.mq-niveles-final:empty{display:none}
.mz-marcador .mq-quien{display:flex;flex-direction:column;line-height:1.2;padding:.1rem 0}
.mz-marcador .mq-quien small{font-weight:500;font-size:.78rem;opacity:.86}
@media (max-width:374px){.mq-niveles .mz-segmentos{gap:.3rem}.mq-niveles .mz-segmento span{padding-inline:.3rem;font-size:.92rem}}
.mq-ficha{container:mq-ficha/size}
@container mq-ficha (max-height:480px) and (min-width:560px){
.mq-ficha .mz-hoja-caja{width:min(100%,760px)}
.mq-ficha .mz-hoja-cab{padding-block:.35rem .2rem}
.mq-con{display:grid!important;grid-template-columns:minmax(0,2fr) minmax(0,3fr);align-items:start}
.mq-con .mz-presenta{grid-column:1;grid-row:1/span 3;margin:0;border-radius:18px;padding:.8rem}
.mq-con>*{grid-column:2;min-width:0}
}
`;

  let memoria = {};
  let seGuarda = false;
  let cola = Promise.resolve();
  let conNiveles = true;

  const esPasajero = (error) => Boolean(error?.code) && ![401, 403].includes(error.status);

  async function leer() {
    const guardada = await trebello.prefs.get(CLAVE);
    return guardada && typeof guardada === 'object' ? guardada : {};
  }

  async function recordar() {
    try {
      memoria = await leer();
      seGuarda = true;
    } catch (error) {
      seGuarda = esPasajero(error);
    }
  }

  async function guardar(cambiosDe) {
    await trebello.prefs.set(PULSO, Date.now());
    const guardada = await leer();
    const cambios = cambiosDe(guardada);
    if (!cambios) return;
    const nueva = { ...guardada, ...cambios };
    await trebello.prefs.set(CLAVE, nueva);
    memoria = { ...memoria, historial: nueva.historial };
  }

  function apuntar(cambios) {
    const cambiosDe = typeof cambios === 'function' ? cambios : () => cambios;
    memoria = { ...memoria, ...cambiosDe(memoria) };
    if (!seGuarda) return;
    cola = cola.then(() => seGuarda && guardar(cambiosDe)).catch((error) => {
      seGuarda = esPasajero(error);
    });
  }

  const nivelPara = (niveles) => (niveles.includes(memoria.nivel) ? memoria.nivel : niveles.includes('normal') ? 'normal' : niveles[0]);
  const paraJuego = (niveles) => (conNiveles = niveles.length !== 1);
  const nombreNivel = (nivel) => (conNiveles ? texto(`m.maq.${nivel}`) : '');
  const etiqueta = ({ name, bot }) => texto(conNiveles ? 'm.maq.etiqueta' : 'm.maq.titulo', { nombre: name, nivel: nombreNivel(bot.level) });
  const voz = ({ bot }) => texto(conNiveles ? 'm.maq.voz' : 'm.maq.una', { nivel: nombreNivel(bot.level) });
  const sumarLetras = (palabra) => [...palabra].reduce((suma, letra) => suma + letra.codePointAt(0), 0);

  function cara({ name }) {
    const conocida = NOMBRES.indexOf(name);
    const n = (conocida < 0 ? sumarLetras(name) : conocida) % CABEZAS.length;
    return dibujo(`<svg viewBox="0 0 64 60" class="mq-cara" aria-hidden="true"><g stroke="${T1}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" fill="#fff3dc">${ANTENAS[n]}${CABEZAS[n]}${OJOS[n]}${BOCAS[n]}</g></svg>`);
  }

  function barras(nivel) {
    if (!conNiveles) return '';
    const llenas = NIVELES.indexOf(nivel);
    return el('span', { class: 'mq-barras', 'aria-hidden': 'true', title: nombreNivel(nivel), data: { nivel } }, NIVELES.map((_nivel, i) => el('i', { class: i <= llenas ? 'mq-llena' : '', style: { '--b': i } })));
  }

  const hayMaquina = (foto) => foto.seats.some((dato) => dato?.bot);
  const solo = (foto) => foto.me !== null && foto.me !== undefined && hayMaquina(foto) && foto.seats.every((dato, i) => i === foto.me || Boolean(dato?.bot));
  const nivelComun = (foto) => {
    const niveles = new Set(foto.seats.flatMap((dato) => (dato?.bot ? [dato.bot.level] : [])));
    return niveles.size === 1 ? [...niveles][0] : null;
  };

  const contadas = new Set();

  function contar(foto) {
    const nivel = solo(foto) && nivelComun(foto);
    const clave = `${foto.id}|${foto.finishedAt}`;
    if (!nivel || foto.status !== 'finished' || !foto.result || contadas.has(clave)) return;
    contadas.add(clave);
    const gana = !foto.result.draw && foto.result.winners.includes(foto.me);
    apuntar(({ historial = {} }) => {
      const del = historial[foto.game] ?? {};
      if (del.ultima === clave) return null;
      const { g = 0, e = 0, n = 0 } = del[nivel] ?? {};
      return { historial: { ...historial, [foto.game]: { ...del, ultima: clave, [nivel]: { g: g + Number(gana), e: e + Number(Boolean(foto.result.draw)), n: n + 1 } } } };
    });
  }

  function historial(juego, nivel) {
    const dato = seGuarda ? memoria.historial?.[juego]?.[nivel] : null;
    return dato?.n ? texto(conNiveles ? 'm.maq.historial' : 'm.maq.historial.uno', { nivel: nombreNivel(nivel), g: dato.g, n: dato.n }) : '';
  }

  let serie = 0;

  function selector({ niveles, elegido, alCambiar, titulo = texto('m.maq.nivel'), conTitulo = true }) {
    if (niveles.length < 2) return { nodo: null, poner: () => {} };
    serie += 1;
    const id = `mq-nivel-${serie}`;
    const explica = el('small', { id });
    const campos = niveles.map((nivel) => el('input', { type: 'radio', name: id, value: nivel, 'aria-describedby': id, onchange: () => { marcar(nivel); alCambiar(nivel); } }));
    const marcar = (nivel) => {
      for (const campo of campos) campo.checked = campo.value === nivel;
      explica.textContent = texto(`m.maq.${nivel}.d`);
    };
    marcar(elegido);
    const nodo = el('fieldset', { class: 'mz-grupo mq-niveles' }, el('legend', { class: conTitulo ? '' : 'mz-voz' }, titulo), el('div', { class: 'mz-segmentos' }, campos.map((campo) => el('label', { class: 'mz-segmento' }, campo, el('span', {}, nombreNivel(campo.value))))), explica);
    return { nodo, poner: marcar };
  }

  const asientosDe = (juego) => (juego.players?.length ? juego.players : Array.from({ length: juego.maxPlayers - juego.minPlayers + 1 }, (_nada, i) => juego.minPlayers + i)).filter((n) => n > 1);

  const ritmoDe = () => (RITMOS.includes(memoria.ritmo) ? memoria.ritmo : 'normal');

  function deInicio(juego) {
    return { seats: juego.botSeats ?? asientosDe(juego)[0], turnSeconds: juego.turnSeconds?.includes(0) ? 0 : (juego.turnSeconds?.[0] ?? 0), pace: ritmoDe() };
  }

  function peticion(juego, nivel, { seats, turnSeconds, pace, options }) {
    return { game: juego.id, seats, visibility: 'private', bots: Array.from({ length: seats - 1 }, (_nada, i) => ({ seat: i + 1, level: nivel })), pace, start: true, turnSeconds, ...(options && { options }) };
  }

  const repetir = (foto) => ({ game: foto.game, seats: foto.seats.length, visibility: 'private', bots: foto.seats.flatMap((dato, seat) => (dato?.bot ? [{ seat, level: dato.bot.level }] : [])), pace: foto.pace, start: true, turnSeconds: foto.turnSeconds, options: foto.options });

  function botonJugar(rotulo, jugar) {
    const letras = el('span', {}, rotulo);
    const boton = el('button', { type: 'button', class: 'mz-boton mz-primario mz-grande mq-jugar', 'data-foco': '', onclick: () => void pulsar() }, icono('jugar'), letras);
    const pulsar = async () => {
      if (boton.disabled) return;
      boton.disabled = true;
      letras.textContent = texto('m.maq.preparando');
      if (await jugar()) return;
      boton.disabled = false;
      letras.textContent = rotulo;
      Nucleo.enfocar(boton);
    };
    return boton;
  }

  const avisoAzar = (azar) => (azar ? el('p', { class: 'mq-nota' }, texto('m.maq.azar')) : null);

  function enSillas({ niveles, azar, segmentos, alCambiar }) {
    let nivel = nivelPara(niveles);
    let cuantas = 0;
    const eleccion = selector({ niveles, elegido: nivel, alCambiar: (nuevo) => (nivel = nuevo) }).nodo ?? avisoAzar(azar);
    return {
      pintar(sillas) {
        cuantas = Math.min(cuantas, sillas - 1);
        const libres = sillas - 1 - cuantas;
        const cambiar = (valor) => { cuantas = valor; alCambiar(); };
        const valores = Array.from({ length: sillas }, (_nada, n) => ({ valor: n, etiqueta: n ? String(n) : texto('m.maq.ninguna') }));
        return [segmentos('mz-maquinas', texto('m.maq.cuantas'), valores, cuantas, cambiar, libres ? cuantos('m.maq.esperas', libres) : texto('m.maq.llena')), cuantas ? eleccion : null];
      },
      peticion(sillas) {
        if (!cuantas) return {};
        apuntar({ nivel });
        return { bots: Array.from({ length: cuantas }, (_nada, i) => ({ seat: sillas - cuantas + i, level: nivel })), pace: ritmoDe() };
      },
    };
  }

  function bloque({ juego, estado, azar, enPareja, deTiempo, conResultados, jugar, ajustar }) {
    const niveles = juego.botLevels;
    const linea = el('p', { class: 'mq-nota mq-historial' });
    const pintar = () => {
      linea.textContent = historial(juego.id, estado.nivel);
      linea.hidden = !linea.textContent;
    };
    const cambia = (nivel) => {
      estado.nivel = nivel;
      apuntar({ nivel });
      pintar();
    };
    pintar();
    return el(
      'section',
      { class: 'mq-bloque', 'aria-label': texto('m.maq') },
      el('h3', {}, texto('m.maq')),
      selector({ niveles, elegido: estado.nivel, alCambiar: cambia, conTitulo: false }).nodo ?? avisoAzar(azar),
      botonJugar(texto('m.maq.jugar'), () => jugar(peticion(juego, estado.nivel, estado.ajuste))),
      el('div', { class: 'mq-datos' }, el('span', {}, `${texto('m.maq.asientos', { n: estado.ajuste.seats })} · ${deTiempo(estado.ajuste.turnSeconds)}`), el('button', { type: 'button', class: 'mz-boton', onclick: ajustar }, icono('ajustes', { tam: 17 }), texto('m.maq.ajustar'))),
      enPareja ? el('p', { class: 'mq-nota' }, texto('m.maq.pareja')) : null,
      linea,
      conResultados ? el('p', { class: 'mq-nota' }, texto('m.maq.nocuenta')) : null,
    );
  }

  const ritmos = () => RITMOS.map((valor) => ({ valor, etiqueta: texto(`m.maq.ritmo.${valor}`) }));

  function sentar({ silla, niveles }) {
    let nivel = nivelPara(niveles);
    let abierta;
    const eleccion = selector({ niveles, elegido: nivel, titulo: texto('m.maq.sentar'), alCambiar: (nuevo) => (nivel = nuevo) });
    abierta = hoja({
      titulo: texto('m.maq.silla', { n: silla + 1 }),
      clase: 'mz-hoja-corta',
      contenido: [
        el('button', { type: 'button', class: 'mz-boton', onclick: () => abierta.cerrar({ aqui: true }) }, icono('silla'), texto('m.maq.aqui')),
        eleccion.nodo,
        el('button', { type: 'button', class: 'mz-boton mz-primario', 'data-foco': '', onclick: () => { apuntar({ nivel }); abierta.cerrar({ nivel }); } }, icono('maquina'), texto('m.maq.sentar')),
      ],
    });
    return abierta;
  }

  function cambiar({ dato, niveles, alNivel, conMover, conQuitar }) {
    let abierta;
    const eleccion = selector({ niveles, elegido: dato.bot.level, alCambiar: alNivel });
    abierta = hoja({
      titulo: texto('m.maq.titulo', { nombre: dato.name }),
      clase: 'mz-hoja-corta',
      contenido: [
        eleccion.nodo,
        conMover ? el('button', { type: 'button', class: 'mz-boton', onclick: () => abierta.cerrar('mover') }, icono('silla'), texto('m.maq.mover')) : null,
        conQuitar ? el('button', { type: 'button', class: 'mz-boton', onclick: () => abierta.cerrar('quitar') }, icono('cerrar'), texto('m.maq.quitar')) : null,
      ],
    });
    return { ...abierta, ponerNivel: eleccion.poner };
  }

  function elegirNivel({ niveles, elegido, gano }) {
    let nivel = elegido;
    const siguiente = niveles[niveles.indexOf(elegido) + 1];
    const eleccion = selector({ niveles, elegido, conTitulo: false, alCambiar: (nuevo) => (nivel = nuevo) });
    return hoja({
      titulo: texto('m.maq.nivel.cambiar'),
      clase: 'mz-hoja-corta',
      contenido: [gano && siguiente ? el('p', {}, texto('m.maq.nivel.sube', { nivel: nombreNivel(siguiente) })) : null, eleccion.nodo],
      acciones: [{ etiqueta: texto('m.guardar'), primaria: true, alPulsar: (cerrar) => cerrar(nivel) }],
    }).respuesta;
  }

  function caducada({ color, otra }) {
    const abierta = hoja({
      titulo: texto('m.maq.caducada'),
      clase: 'mz-hoja-corta mq-caducada',
      contenido: [el('p', {}, texto('m.maq.caducada.d')), otra ? botonJugar(texto('m.maq.otra'), otra) : null],
      acciones: otra ? [] : [{ etiqueta: texto('m.alsalon'), primaria: true, foco: true, valor: null }],
    });
    poner(abierta.nodo, { style: { '--j': color } });
  }

  const recordarMesa = (foto) => {
    const mesa = { code: foto.code, peticion: solo(foto) ? repetir(foto) : null, juego: foto.game };
    if (JSON.stringify(memoria.mesa) !== JSON.stringify(mesa)) apuntar({ mesa });
  };
  const olvidarMesa = (code) => {
    if (code && memoria.mesa?.code === code) apuntar(({ mesa }) => (mesa?.code === code ? { mesa: null } : null));
  };
  const mesaPerdida = (code) => (code && memoria.mesa?.code === code ? memoria.mesa : null);

  return {
    css, recordar, apuntar, paraJuego, enSillas, nivelPara, nombreNivel, etiqueta, voz, cara, barras, hayMaquina, solo, nivelComun, contar, asientosDe, deInicio, peticion, repetir, bloque, botonJugar, ritmos, sentar, cambiar, elegirNivel, caducada, recordarMesa, olvidarMesa, mesaPerdida,
    saludo: (foto, i) => texto(`m.maq.hola.${1 + (sumarLetras(`${foto.id}${i}`) % 2)}`),
    despedida: (gana) => texto(gana ? 'm.maq.gana' : 'm.maq.pierde'),
  };
})();
