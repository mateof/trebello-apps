{
  const { el, dibujo, texto } = Nucleo;
  const M = MotorParejas;
  const { LISTA } = DibujosParejas;

  const ESTILO = `
.pj{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:space-evenly;gap:8px}
.pj-cifras{display:flex;gap:8px;width:min(100%,430px)}
.pj-cifra{flex:1;display:flex;flex-direction:column;align-items:center;padding:.3rem;border-radius:14px;border:1.5px solid var(--filo);background:var(--hoja);line-height:1.1}
.pj-cifra span{font-size:.76rem;font-weight:650;color:var(--tinta-2)}
.pj-cifra b{font:800 1.25rem/1.15 var(--display);font-variant-numeric:tabular-nums}
.pj-mesa{display:grid;gap:var(--g);perspective:900px}
.pj .pj-carta{position:relative;width:var(--c);height:var(--c);min-width:0;min-height:0;padding:0;border:0;border-radius:calc(var(--c)*.16);background:none;transform-style:preserve-3d;transition:transform .34s cubic-bezier(.35,.1,.25,1)}
.pj .pj-carta:hover{background:none}
.pj .pj-carta:active{transform:scale(.95)}
.pj .pj-carta.pj-vuelta,.pj .pj-carta.pj-vuelta:active{transform:rotateY(180deg)}
.pj .pj-carta:focus-visible{outline:3px solid light-dark(#1b2340,#ffd93b);outline-offset:2px}
.pj-carta span{position:absolute;inset:0;display:grid;place-items:center;border-radius:inherit;backface-visibility:hidden;-webkit-backface-visibility:hidden;overflow:hidden;pointer-events:none}
.pj-dorso{background:repeating-linear-gradient(45deg,#d9711a 0 7px,#c9630f 7px 14px);box-shadow:inset 0 0 0 calc(var(--c)*.05) #fff3df,0 3px 0 light-dark(#8f4508,#000)}
.pj-dorso::after{content:'';width:42%;height:42%;background:#fff3df;clip-path:polygon(50% 0,63% 34%,98% 38%,71% 60%,80% 95%,50% 76%,20% 95%,29% 60%,2% 38%,37% 34%)}
.pj-cara{transform:rotateY(180deg);background:var(--fondo);box-shadow:inset 0 0 0 calc(var(--c)*.05) #fff,0 3px 0 light-dark(#b9c2d6,#000)}
.pj-cara svg{width:76%;height:76%}
.pj-hallada .pj-cara{box-shadow:inset 0 0 0 calc(var(--c)*.06) var(--bien),0 3px 0 light-dark(#b9c2d6,#000)}
.pj-hallada .pj-cara svg{opacity:.75}
@container (min-aspect-ratio:1/1){.pj{flex-direction:row;justify-content:center;gap:12px}.pj-cifras{flex-direction:column;width:76px;align-self:flex-end}.pj-cifra{flex:none}}
@media (prefers-reduced-motion:reduce){.pj .pj-carta{transition:none}}
`;

  const cara = ({ marcado }) => dibujo(`<svg viewBox="0 0 100 100" aria-hidden="true">${marcado}</svg>`);
  const naipe = (x, y, lado, id, giro = 0) => {
    const uno = LISTA.find((otro) => otro.id === id);
    const interior = uno ? `<rect width="100" height="100" rx="16" fill="#fff"/><rect x="5" y="5" width="90" height="90" rx="12" fill="${uno.fondo}"/><g transform="translate(14 14) scale(.72)">${uno.marcado}</g>` : '<rect width="100" height="100" rx="16" fill="#fff3df"/><rect x="5" y="5" width="90" height="90" rx="12" fill="#d9711a"/><path d="m50 24 8 17 19 2-14 13 4 19-17-10-17 10 4-19-14-13 19-2z" fill="#fff3df"/>';
    return `<g transform="translate(${x} ${y}) rotate(${giro} ${lado / 2} ${lado / 2}) scale(${lado / 100})">${interior}</g>`;
  };
  const figura = (cartas) => () => dibujo(`<svg viewBox="0 0 112 112">${cartas.map((carta) => naipe(...carta)).join('')}</svg>`);
  const ESPERA = { peques: 1500, otros: 950 };
  const VISTAZO = { peques: 3500, otros: 2500 };

  Pasatiempos.registrar('parejas', {
    color: '#b4530a',
    portada: () => `<rect width="320" height="240" fill="#b4530a"/><g fill="#fff" opacity=".09"><circle cx="40" cy="210" r="80"/><circle cx="290" cy="20" r="70"/></g>${naipe(20, 20, 88, '', -8)}${naipe(212, 26, 88, '', 9)}${naipe(116, 6, 88, 'cactus', 2)}${naipe(52, 100, 116, 'gato', -7)}${naipe(158, 104, 116, 'gato', 8)}`,
    niveles: Object.entries(M.NIVELES).map(([id, { columnas, filas }]) => ({ id, etiqueta: texto(`p.nivel.${id}`), detalle: texto('parejas.n.detalle', { n: (columnas * filas) / 2 }) })),
    nivelInicial: 'facil',
    diario: (_dia, semana) => ['facil', 'normal', 'normal', 'normal', 'dificil', 'dificil', 'experto'][semana],
    medida: { por: 'puntos', mayorEsMejor: true },
    relojAlJugar: true,
    ajustes: [{ id: 'vistazo', etiqueta: texto('parejas.ajuste.vistazo'), ayuda: texto('parejas.ajuste.vistazo.d'), inicial: false }],
    ayuda: [
      { titulo: texto('parejas.ayuda.1.titulo'), texto: texto('parejas.ayuda.1'), figura: figura([[6, 30, 48, 'rana', -4], [58, 30, 48, 'rana', 4]]) },
      { titulo: texto('parejas.ayuda.2.titulo'), texto: texto('parejas.ayuda.2'), figura: figura([[6, 6, 46, 'abeja'], [60, 6, 46, ''], [6, 60, 46, ''], [60, 60, 46, 'coche']]) },
      { titulo: texto('parejas.ayuda.3.titulo'), texto: texto('parejas.ayuda.3'), figura: figura([[20, 20, 72, 'estrella', 6]]) },
    ],
    async montar(raiz, api) {
      Nucleo.estilo('pj-estilo', ESTILO);
      const { columnas, filas } = M.NIVELES[api.nivel];
      const reparto = M.repartir(api.semilla, api.nivel, LISTA.length);
      const parejas = reparto.length / 2;
      const ritmo = api.nivel === 'peques' ? 'peques' : 'otros';
      let { halladas, jugadas, fallos } = api.estado ? M.leer(api.estado) : { halladas: reparto.map(() => false), jugadas: 0, fallos: 0 };
      let abiertas = [];
      let mostradas = [];
      let tapar = null;
      const completa = () => halladas.every(Boolean);
      let quieta = completa();
      let viva = true;
      const nueva = !api.estado;
      const guardar = () => api.guardar(M.escribir({ halladas, jugadas, fallos }), { progreso: halladas.filter(Boolean).length / reparto.length });
      if (nueva) guardar();

      const nombre = (carta) => texto(`parejas.d.${LISTA[reparto[carta]].id}`);
      const cartas = reparto.map((cual, carta) => el('button', { type: 'button', class: 'pj-carta', data: { carta }, style: { '--fondo': LISTA[cual].fondo }, onclick: () => tocar(carta) }, el('span', { class: 'pj-dorso' })));
      const cifra = (rotulo) => {
        const valor = el('b', {}, '0');
        return { valor, nodo: el('div', { class: 'pj-cifra' }, el('span', {}, texto(rotulo)), valor) };
      };
      const cuentaParejas = cifra('parejas.halladas');
      const cuentaJugadas = cifra('parejas.jugadas');
      const mesa = el('div', { class: 'pj-mesa', role: 'group', 'aria-label': texto('parejas.mesa') }, cartas);
      raiz.replaceChildren(el('div', { class: 'pj' }, el('div', { class: 'pj-cifras' }, cuentaParejas.nodo, cuentaJugadas.nodo), mesa));
      const pasos = Nucleo.flechas(mesa, '.pj-carta');

      function medir() {
        const tumbada = raiz.clientWidth > raiz.clientHeight;
        const anchas = tumbada ? Math.max(columnas, filas) : columnas;
        const altas = tumbada ? Math.min(columnas, filas) : filas;
        const hueco = columnas > 4 ? 6 : 9;
        const lado = Math.floor(Math.min(130, (raiz.clientWidth - (tumbada ? 90 : 2) - (anchas - 1) * hueco) / anchas, (raiz.clientHeight - (tumbada ? 6 : 66) - (altas - 1) * hueco) / altas));
        mesa.style.cssText = `--c:${lado}px;--g:${hueco}px;grid-template-columns:repeat(${anchas},var(--c))`;
      }

      function pintar() {
        cartas.forEach((nodo, carta) => {
          const vista = halladas[carta] || abiertas.includes(carta) || mostradas.includes(carta);
          if (vista && nodo.childElementCount < 2) nodo.append(el('span', { class: 'pj-cara' }, cara(LISTA[reparto[carta]])));
          nodo.classList.toggle('pj-vuelta', vista);
          nodo.classList.toggle('pj-hallada', halladas[carta]);
          const estado = halladas[carta] ? texto('parejas.hallada', { dibujo: nombre(carta) }) : vista ? nombre(carta) : texto('parejas.tapada');
          nodo.setAttribute('aria-label', `${texto('parejas.carta', { n: carta + 1 })}: ${estado}`);
        });
        cuentaParejas.valor.textContent = `${halladas.filter(Boolean).length / 2}/${parejas}`;
        cuentaJugadas.valor.textContent = String(jugadas);
        api.herramientas([
          { id: 'pista', icono: 'idea', etiqueta: texto('p.pista'), cuenta: api.pistas || null, inactiva: quieta, alPulsar: darPista },
          { id: 'ayuda', icono: 'reglas', etiqueta: texto('parejas.reglas'), alPulsar: () => api.ayuda() },
        ]);
      }

      function taparAhora() {
        clearTimeout(tapar);
        tapar = null;
        abiertas = [];
        mostradas = [];
        pintar();
      }

      function tocar(carta) {
        if (quieta || halladas[carta]) return;
        if (tapar) taparAhora();
        if (abiertas.includes(carta)) return;
        api.reloj.arrancar();
        abiertas = [...abiertas, carta];
        api.sonar('voltear');
        api.anunciar(nombre(carta));
        if (abiertas.length < 2) {
          pintar();
          return;
        }
        jugadas += 1;
        const [una, otra] = abiertas;
        if (reparto[una] === reparto[otra]) {
          halladas = halladas.with(una, true).with(otra, true);
          abiertas = [];
          guardar();
          pintar();
          void celebrar(una, otra);
          return;
        }
        fallos += 1;
        guardar();
        pintar();
        tapar = setTimeout(taparAhora, ESPERA[ritmo]);
      }

      async function celebrar(una, otra) {
        const acaba = completa();
        if (acaba) {
          quieta = true;
          api.reloj.parar();
          api.decidir(resultado());
        }
        await Efectos.pausa(280);
        if (!viva) return;
        api.sonar('listo');
        api.vibrar(20);
        for (const carta of [una, otra]) {
          void Efectos.animar(cartas[carta].lastChild, [{ scale: 1 }, { scale: 1.14 }, { scale: 1 }], { ms: 420 });
          Efectos.particulas('chispas', cartas[carta], { cuantas: 12 });
        }
        if (!acaba) return;
        await Efectos.pausa(350);
        await Promise.all(cartas.map((nodo, carta) => Efectos.animar(nodo, [{ translate: '0 0' }, { translate: '0 -14px' }, { translate: '0 0' }], { ms: 420, retraso: carta * 28 })));
        cerrar();
      }

      function resultado() {
        const segundos = Math.max(1, Math.round(api.reloj.ms() / 1000));
        return { ganada: true, tiempo: segundos, puntos: M.puntuar({ parejas, fallos, pistas: api.pistas, segundos }) };
      }

      function cerrar() {
        const limpia = fallos === 0;
        void api.terminar({ ...resultado(), mensaje: limpia ? texto('parejas.perfecta') : undefined, detalles: [[texto('parejas.turnos'), String(jugadas)]] });
      }

      async function ensenar(cuales, ms) {
        quieta = true;
        mostradas = cuales;
        api.sonar('barajar');
        pintar();
        await new Promise((listo) => setTimeout(listo, ms));
        if (!viva) return;
        quieta = false;
        mostradas = [];
        api.sonar('voltear');
        pintar();
      }

      function darPista() {
        if (quieta) return;
        const primera = abiertas.length === 1 ? abiertas[0] : halladas.findIndex((hallada) => !hallada);
        if (primera < 0) return;
        const suya = reparto.findIndex((cual, carta) => cual === reparto[primera] && carta !== primera);
        if (tapar) taparAhora();
        api.pista({ coste: 0 });
        api.anunciar(texto('parejas.pista', { dibujo: nombre(primera), una: primera + 1, otra: suya + 1 }));
        void ensenar([primera, suya], 1300);
      }

      medir();
      pintar();
      void Efectos.animar(mesa, [{ opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1 }], { muelle: 'vivo' });
      if (nueva && !api.diario && (api.nivel === 'peques' || api.ajuste('vistazo'))) void ensenar(reparto.map((_cual, carta) => carta), VISTAZO[ritmo]);
      if (completa()) cerrar();
      return {
        redimensionar: medir,
        destruir() {
          viva = false;
          clearTimeout(tapar);
          pasos.quitar();
        },
      };
    },
  });
}
