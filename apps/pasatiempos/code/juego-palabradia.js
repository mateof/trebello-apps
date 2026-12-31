{
  const { el, texto, estilo } = Nucleo;
  const COLOR = '#c2540a';
  const LARGOS = { facil: 4, normal: 5, dificil: 6 };
  const FILAS = { es: ['qwertyuiop', 'asdfghjklñ', 'zxcvbnm'], gl: ['qertuiop', 'asdfghlñ', 'zxcvbnm'], en: ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'] };
  const SIGNOS = { bien: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', cerca: '<path d="M4 9h14l-3.5-3.5"/><path d="M20 15H6l3.5 3.5"/>' };
  const MARCAS = ['bien', 'cerca', 'no'];
  const PAUSA_ENTRE_LETRAS = 170;

  const CSS = `
.pl{position:absolute;inset:0;display:grid;grid-template-rows:minmax(0,1fr) auto;gap:10px;justify-items:center;--t:clamp(30px,10cqh,48px);--l:min(calc((100cqw - 24px)/var(--n)),calc((100cqh - 3*var(--t) - 38px)/6),66px)}
.pl-tabla{display:grid;gap:6px;align-content:center;grid-auto-rows:calc(var(--l) - 6px);height:100%}
.pl-fila{display:grid;grid-template-columns:repeat(var(--n),calc(var(--l) - 6px));gap:6px}
.pl-letra{position:relative;display:grid;place-items:center;border-radius:22%;border:2.5px solid var(--filo);background:var(--hoja);color:var(--tinta);font:800 calc(var(--l)*.52)/1 var(--display,var(--t-font));text-transform:uppercase;transition:border-radius .2s}
.pl-actual .pl-letra{border-color:color-mix(in oklab,var(--j) 45%,var(--filo))}
.pl-letra.pl-puesta{border-color:var(--j-tinta,var(--j))}
.pl-letra.pl-pista{color:var(--tinta-2);border-style:dashed}
.pl-letra svg{position:absolute;right:5%;top:5%;width:30%;height:30%;stroke-width:4}
:is(.pl,.pl-final) :is(.pl-letra,.pl-renglon .pl-tecla,i).pl-bien{background:#177a48;border-color:#177a48;color:#fff}
:is(.pl,.pl-final) :is(.pl-letra,.pl-renglon .pl-tecla,i).pl-cerca{background:#ffc63d;border-color:#ffc63d;color:#2c1c00;border-radius:50%}
.pl .pl-letra.pl-cerca{padding-bottom:14%}
.pl .pl-letra.pl-cerca svg{right:32%;top:auto;bottom:3%;width:36%;height:26%}
:is(.pl,.pl-final) :is(.pl-letra,.pl-renglon .pl-tecla,i).pl-no{background:color-mix(in oklab,var(--tinta) 13%,var(--papel));border-color:transparent;color:var(--tinta-2)}
.pl-teclas{display:grid;gap:6px;width:min(100%,520px);touch-action:manipulation}
.pl-renglon{display:flex;gap:4px;justify-content:center}
.pl-renglon .pl-tecla{position:relative;flex:1 1 0;max-width:46px;min-width:0;min-height:0;height:var(--t);padding:0;border:0;border-radius:11px;background:var(--hoja);color:var(--tinta);box-shadow:0 2px 0 var(--sombra),0 0 0 1px var(--filo);font:700 19px/1 var(--t-font);text-transform:uppercase;-webkit-tap-highlight-color:transparent}
.pl-renglon .pl-tecla:active{translate:0 2px;box-shadow:0 0 0 1px var(--filo)}
.pl-renglon .pl-tecla.pl-ancha{flex:1.7 1 0;max-width:74px;display:grid;place-items:center;background:var(--hoja-2)}
.pl-renglon .pl-tecla.pl-enviar{background:var(--j);color:#fff}
.pl-renglon .pl-tecla:focus-visible{outline:3px solid var(--j-tinta,var(--j));outline-offset:2px}
.pl-renglon .pl-tecla.pl-bien,.pl-renglon .pl-tecla.pl-cerca,.pl-renglon .pl-tecla.pl-no{box-shadow:none}
.pl .pl-renglon .pl-tecla.pl-cerca{border-radius:18px}
.pl-renglon .pl-tecla.pl-no{opacity:.62;text-decoration:line-through;text-decoration-thickness:2px}
.pl-renglon .pl-tecla.pl-bien::after{content:'';position:absolute;left:50%;bottom:5px;width:12px;height:3px;margin-left:-6px;border-radius:2px;background:currentColor}
@container (min-aspect-ratio:1.05) and (min-width:660px){.pl{grid-template-rows:none;grid-template-columns:auto minmax(0,1fr);align-items:center;gap:14px;--l:min(calc((100cqh - 6px)/6),calc(46cqw/var(--n)))}.pl-teclas{padding-right:2px}.pl-renglon{gap:3px}}
.pl-final{display:grid;gap:12px;justify-items:center;padding:16px 10px 36px;border-radius:18px;background:var(--hoja);box-shadow:0 0 0 1.5px var(--filo)}
.pl-cuadros{display:grid;gap:3px}
.pl-cuadros span{display:grid;grid-auto-flow:column;gap:3px}
.pl-cuadros i{width:16px;height:16px;border-radius:4px;border:0}
`;

  const signo = (marca) => (SIGNOS[marca] ? Nucleo.dibujo(`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SIGNOS[marca]}</svg>`) : null);

  function losa(x, y, letra, marca) {
    const fondo = { bien: '#1d9a5b', cerca: '#ffc63d', no: '#fff' }[marca];
    const tinta = marca === 'bien' ? '#fff' : '#2c1c00';
    return `<rect x="${x}" y="${y + 4}" width="52" height="52" rx="${marca === 'cerca' ? 26 : 12}" opacity=".25"/><rect x="${x}" y="${y}" width="52" height="52" rx="${marca === 'cerca' ? 26 : 12}" fill="${fondo}"/><text x="${x + 26}" y="${y + 38}" font-size="34" font-weight="800" font-family="system-ui,sans-serif" text-anchor="middle" fill="${tinta}">${letra}</text>`;
  }

  const portada = () => {
    const filas = [['L', 'I', 'B', 'R', 'O'], ['', '', '', '', '']];
    const marcas = [['no', 'cerca', 'no', 'bien', 'cerca'], ['no', 'no', 'no', 'no', 'no']];
    return `<rect width="320" height="240" fill="${COLOR}"/><circle cx="270" cy="30" r="110" fill="#fff" opacity=".08"/><circle cx="40" cy="220" r="120" fill="#fff" opacity=".07"/>${filas.map((fila, f) => fila.map((letra, i) => (letra ? losa(18 + i * 58, 60 + f * 62, letra, marcas[f][i]) : `<rect x="${19.5 + i * 58}" y="${61.5 + f * 62}" width="49" height="49" rx="11" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3"/>`)).join('')).join('')}`;
  };

  const figura = (letra, marca) => Nucleo.dibujo(`<svg viewBox="0 0 112 112" aria-hidden="true"><rect x="16" y="16" width="80" height="80" rx="${marca === 'cerca' ? 40 : 18}" fill="${{ bien: '#177a48', cerca: '#ffc63d', no: '#cfd5e3' }[marca]}"/><text x="56" y="74" font-size="50" font-weight="800" font-family="system-ui,sans-serif" text-anchor="middle" fill="${marca === 'bien' ? '#fff' : '#2c1c00'}">${letra}</text></svg>`);

  Pasatiempos.registrar('palabradia', {
    color: COLOR,
    portada,
    niveles: Object.entries(LARGOS).map(([id, n]) => ({ id, etiqueta: texto('palabradia.n', { n }), detalle: texto(`palabradia.n.${id}.detalle`) })),
    porIdioma: true,
    sinReinicio: true,
    nivelInicial: 'normal',
    diario: 'normal',
    medida: { por: 'puntos', formato: (n) => texto(n === 1 ? 'palabradia.intentos.uno' : 'palabradia.intentos.varios', { n }) },
    relojAlJugar: true,
    ayuda: [
      { titulo: texto('palabradia.ayuda.1.titulo'), texto: texto('palabradia.ayuda.1') },
      { titulo: texto('palabradia.ayuda.2.titulo'), texto: texto('palabradia.ayuda.2'), figura: () => figura('A', 'bien') },
      { titulo: texto('palabradia.ayuda.3.titulo'), texto: texto('palabradia.ayuda.3'), figura: () => figura('R', 'cerca') },
      { titulo: texto('palabradia.ayuda.4.titulo'), texto: texto('palabradia.ayuda.4'), figura: () => figura('S', 'no') },
      { titulo: texto('palabradia.ayuda.5.titulo'), texto: `${texto('palabradia.ayuda.5')} ${Palabras.aviso}` },
    ],
    montar(raiz, api) {
      const largo = LARGOS[api.nivel];
      const motor = MotorPalabraDia;
      if (!api.fijo) api.fijar(api.diario ? motor.deHoy(api.dia, largo) : motor.alAzar(api.azar, largo));
      const solucion = api.fijo;
      const buena = motor.normalizar(solucion);
      const intentos = (api.estado?.i ?? '').split(',').filter(Boolean);
      if ([motor.normalizar(solucion), ...intentos].some((palabra) => palabra.length !== largo)) throw new Error('hidden_word_damaged');
      const vale = (palabra) => (api.idioma === texto('p.idioma') ? motor.vale(palabra, largo) : palabra.length === largo);
      let regalo = api.estado?.p ?? null;
      let escrita = '';
      let ocupada = false;
      let enEspera = [];
      let viva = true;
      estilo('pl-estilo', CSS);

      const casillas = Array.from({ length: motor.INTENTOS }, () => Array.from({ length: largo }, () => el('div', { class: 'pl-letra' })));
      const filas = casillas.map((fila) => el('div', { class: 'pl-fila', role: 'img' }, fila));
      const teclas = new Map();
      const tecla = (id, contenido, clase, rotulo) => {
        const nodo = el('button', { type: 'button', class: `pl-tecla ${clase}`, 'data-tecla': id, 'aria-label': rotulo, onpointerdown: (evento) => evento.preventDefault(), onclick: () => pulsar(id) }, contenido);
        teclas.set(id, nodo);
        return nodo;
      };
      const renglones = FILAS[api.idioma].map((letras, i, todas) => {
        const suyas = [...letras].map((letra) => tecla(letra, letra, '', letra.toUpperCase()));
        const ultima = i === todas.length - 1;
        return el('div', { class: 'pl-renglon' }, ultima ? tecla('enviar', api.icono('visto', { tam: 22, grosor: 3 }), 'pl-ancha pl-enviar', texto('palabradia.enviar')) : null, suyas, ultima ? tecla('borrar', api.icono('goma', { tam: 24 }), 'pl-ancha', texto('palabradia.borrar')) : null);
      });
      const caja = el('div', { class: 'pl', style: { '--n': largo } }, el('div', { class: 'pl-tabla' }, filas), el('div', { class: 'pl-teclas', role: 'group', 'aria-label': texto('palabradia.teclado') }, renglones));
      raiz.replaceChildren(caja);

      const guardar = () => api.guardar({ i: intentos.join(','), ...(regalo === null ? {} : { p: regalo }) }, { progreso: intentos.length / motor.INTENTOS });
      const contarFila = (intento) => [...intento].map((letra, i) => `${letra.toUpperCase()} ${texto(`palabradia.m.${motor.evaluar(intento, solucion)[i]}`)}`).join(', ');

      function vestir(nodo, letra, marca) {
        nodo.className = `pl-letra pl-${marca}`;
        nodo.replaceChildren(letra, ...[signo(marca)].filter(Boolean));
      }

      function pintarFila(fila) {
        const intento = intentos[fila];
        filas[fila].classList.toggle('pl-actual', fila === intentos.length);
        if (intento) {
          const marcas = motor.evaluar(intento, solucion);
          casillas[fila].forEach((nodo, i) => vestir(nodo, intento[i], marcas[i]));
          filas[fila].setAttribute('aria-label', texto('palabradia.fila', { n: fila + 1, detalle: contarFila(intento) }));
          return;
        }
        const actual = fila === intentos.length;
        casillas[fila].forEach((nodo, i) => {
          const letra = actual ? escrita[i] : undefined;
          const regalada = actual && letra === undefined && regalo === i;
          nodo.className = `pl-letra${letra ? ' pl-puesta' : ''}${regalada ? ' pl-pista' : ''}`;
          nodo.replaceChildren(letra ?? (regalada ? buena[i] : ''));
        });
        filas[fila].setAttribute('aria-label', actual ? texto('palabradia.fila', { n: fila + 1, detalle: escrita.toUpperCase() || texto('palabradia.vacia') }) : texto('palabradia.fila', { n: fila + 1, detalle: texto('palabradia.vacia') }));
      }

      function pintarTeclas() {
        const estados = motor.teclado(intentos, solucion);
        for (const [id, nodo] of teclas) {
          if (id.length > 1) continue;
          for (const marca of MARCAS) nodo.classList.toggle(`pl-${marca}`, estados[id] === marca);
          nodo.setAttribute('aria-label', estados[id] ? `${id.toUpperCase()}, ${texto(`palabradia.m.${estados[id]}`)}` : id.toUpperCase());
        }
      }

      function utiles() {
        api.herramientas([
          { id: 'pista', icono: 'idea', etiqueta: texto(api.diario ? 'palabradia.sinpista' : 'p.pista'), cuenta: api.pistas || null, inactiva: ocupada || api.diario || regalo !== null, alPulsar: pedirPista },
        ]);
      }

      function pedirPista() {
        const puesto = motor.ayudar(intentos, solucion, api.azar);
        if (puesto === null) {
          api.mensaje(texto('palabradia.casi'));
          return;
        }
        regalo = puesto;
        guardar();
        api.pista();
        api.mensaje(texto('palabradia.regalo', { letra: buena[puesto].toUpperCase(), n: puesto + 1 }));
        pintarFila(intentos.length);
        utiles();
      }

      function negar(clave) {
        api.sonar('error');
        api.mensaje(texto(clave), { tono: 'mal', ms: 1700 });
        void api.fx.sacudir(filas[intentos.length]);
      }

      function pulsar(id) {
        if (api.terminada) return;
        if (ocupada) {
          enEspera.push(id);
          return;
        }
        api.reloj.arrancar();
        if (id === 'enviar') {
          void enviar();
          return;
        }
        if (id === 'borrar') {
          if (!escrita) return;
          escrita = escrita.slice(0, -1);
          api.sonar('coger');
        } else {
          if (escrita.length >= largo) return;
          escrita += id;
          api.sonar('ficha');
          void api.fx.latir(casillas[intentos.length][escrita.length - 1], 0.12);
        }
        pintarFila(intentos.length);
      }

      function aplicarEspera() {
        while (enEspera.length && !ocupada) {
          const id = enEspera.shift();
          if (id !== 'enviar' || escrita) pulsar(id);
        }
      }

      async function enviar() {
        if (escrita.length < largo) {
          negar('palabradia.corta');
          return;
        }
        if (!vale(escrita)) {
          negar('palabradia.desconocida');
          return;
        }
        ocupada = true;
        const fila = intentos.length;
        const intento = escrita;
        escrita = '';
        intentos.push(intento);
        guardar();
        if (motor.acabada(intentos, solucion)) {
          api.reloj.parar();
          api.decidir(resultado());
        }
        utiles();
        const marcas = motor.evaluar(intento, solucion);
        const giros = [];
        for (let i = 0; i < largo; i += 1) {
          const nodo = casillas[fila][i];
          giros.push(api.fx.voltear(nodo, () => vestir(nodo, intento[i], marcas[i])));
          api.sonar(marcas[i] === 'bien' ? 'ficha' : 'carta');
          await api.fx.pausa(PAUSA_ENTRE_LETRAS);
        }
        await Promise.all(giros);
        if (!viva) return;
        pintarFila(fila);
        pintarTeclas();
        api.anunciar(texto('palabradia.fila', { n: fila + 1, detalle: contarFila(intento) }));
        if (motor.acabada(intentos, solucion)) {
          await acabar(casillas[fila]);
          return;
        }
        ocupada = false;
        pintarFila(fila + 1);
        utiles();
        aplicarEspera();
      }

      function resultado() {
        const ganada = motor.acertada(intentos, solucion);
        return { ganada, ...(ganada ? { puntos: intentos.length } : {}) };
      }

      async function acabar(ultimas = []) {
        ocupada = true;
        enEspera = [];
        const { ganada } = resultado();
        api.reloj.parar();
        if (ganada) {
          for (const nodo of ultimas) {
            void api.fx.latir(nodo, 0.22);
            await api.fx.pausa(70);
          }
        }
        await api.fx.pausa(300);
        if (viva) void api.terminar({ ...resultado(), lamina: laminaFinal(), titular: ganada ? texto(`palabradia.bravo.${intentos.length}`) : texto('palabradia.era', { palabra: solucion }) });
      }

      function laminaFinal() {
        const cuadros = intentos.map((intento) => el('span', {}, motor.evaluar(intento, solucion).map((marca) => el('i', { class: `pl-${marca}` }))));
        const compartir = async () => {
          const titulo = api.diario ? texto('palabradia.compartir.reto', { dia: api.dia.split('-').reverse().join('/') }) : texto('palabradia.compartir.libre', { n: largo });
          try {
            await trebello.ui.share({ text: motor.resumen(titulo, intentos, solucion) });
          } catch {
            void trebello.ui.toast(texto('palabradia.compartir.fallo'), 'danger');
          }
        };
        return el(
          'div',
          { class: 'pl-final' },
          el('div', { class: 'pl-cuadros', 'aria-hidden': 'true' }, cuadros),
          el('button', { type: 'button', class: 'mz-boton', 'data-compartir': '', onclick: compartir }, api.icono('compartir'), texto('palabradia.compartir')),
        );
      }

      const alTeclear = (evento) => {
        if (evento.ctrlKey || evento.metaKey || evento.altKey || document.querySelector('.mz-hoja,dialog[open]') || raiz.inert) return;
        const enBoton = evento.target.closest?.('button');
        const letra = motor.normalizar(evento.key);
        if (evento.key === 'Enter' && !enBoton) pulsar('enviar');
        else if (evento.key === 'Backspace') pulsar('borrar');
        else if (letra.length === 1 && teclas.has(letra)) pulsar(letra);
        else return;
        evento.preventDefault();
      };
      document.addEventListener('keydown', alTeclear);

      filas.forEach((_fila, i) => pintarFila(i));
      pintarTeclas();
      utiles();
      if (!api.estado) guardar();
      if (motor.acabada(intentos, solucion)) void acabar();
      return {
        destruir() {
          viva = false;
          document.removeEventListener('keydown', alTeclear);
        },
      };
    },
  });
}
