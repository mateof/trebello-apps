{
  const { el, dibujo, texto } = Nucleo;
  const M = MotorBuscaminas;

  const ESTILO = `
.bm{position:absolute;inset:0;display:grid;place-items:center}
.bm-tablero{position:relative;display:grid;gap:2px;padding:5px;border-radius:14px;background:light-dark(#0f5c49,#0a2f27);touch-action:manipulation;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.bm .bm-celda{position:relative;display:grid;place-items:center;width:var(--c);height:var(--c);min-width:0;min-height:0;padding:0;border:0;border-radius:calc(var(--c)*.17);font:800 calc(var(--c)*.62)/1 var(--display);transition:background-color .15s;-webkit-touch-callout:none}
.bm .bm-celda:active{transform:none}
.bm .bm-tapada,.bm .bm-tapada:hover{background:light-dark(#2fa583,#1f7d63);box-shadow:inset 0 2px 0 rgb(255 255 255/.32),inset 0 calc(var(--c)*-.09) 0 rgb(0 0 0/.2)}
.bm .bm-tapada.bm-par,.bm .bm-tapada.bm-par:hover{background:light-dark(#29997a,#1b7259)}
.bm .bm-tapada.bm-apretada{background:light-dark(#8fd6c1,#3aa386);box-shadow:none}
.bm .bm-abierta,.bm .bm-abierta:hover{background:light-dark(#f3f7f4,#1c2c33);box-shadow:none;cursor:default}
.bm .bm-abierta.bm-par{background:light-dark(#e6eee9,#22343c)}
.bm .bm-celda[data-n='1']{color:light-dark(#1f5fd0,#7db0ff)}.bm .bm-celda[data-n='2']{color:light-dark(#1c7a34,#6fdc8c)}.bm .bm-celda[data-n='3']{color:light-dark(#d02f2f,#ff8d8d)}.bm .bm-celda[data-n='4']{color:light-dark(#6b32b8,#c5a1ff)}.bm .bm-celda[data-n='5']{color:light-dark(#a34700,#ffb066)}.bm .bm-celda[data-n='6']{color:light-dark(#08748a,#68dcef)}.bm .bm-celda[data-n='7']{color:light-dark(#a3216f,#ff9bd4)}.bm .bm-celda[data-n='8']{color:light-dark(#3b4252,#d5dbe8)}
.bm .bm-celda.bm-clave{background:light-dark(#ffe788,#6b5a10)}
.bm .bm-celda.bm-segura{background:light-dark(#8df0a8,#2f9c50);box-shadow:inset 0 0 0 3px #fff}
.bm .bm-celda.bm-peligro{background:light-dark(#ff9d8a,#b3402b);box-shadow:inset 0 0 0 3px #fff}
.bm .bm-celda.bm-estalla{background:#e5484d;box-shadow:none}
.bm .bm-celda.bm-errada::after{content:'';position:absolute;inset:12%;background:linear-gradient(45deg,transparent 44%,#e5484d 44% 56%,transparent 56%),linear-gradient(-45deg,transparent 44%,#e5484d 44% 56%,transparent 56%)}
.bm .bm-celda:focus-visible{outline:3px solid light-dark(#1b2340,#ffd93b);outline-offset:-1px;z-index:2}
.bm-celda svg{width:78%;height:78%;pointer-events:none;overflow:visible}
.bm-modo .bm-tablero{background:light-dark(#b45309,#7c3a06)}
`;

  const BANDERA = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M9 28h12" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M12 28V5" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/><path d="M13.5 5.2c5-2.6 7.6 1.8 12.5-.2v10.6c-4.9 2-7.5-2.4-12.5.2z" fill="#ff5a4f" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  const cuerpoDeMina = '<g stroke="#26304a" stroke-width="3.6" stroke-linecap="round"><path d="M16 3v26M3 16h26M6.8 6.8l18.4 18.4M25.2 6.8 6.8 25.2"/></g><circle cx="16" cy="16" r="9.2" fill="#26304a"/><circle cx="16" cy="16" r="9.2" fill="none" stroke="#5f6b82" stroke-width="1.4"/><path d="M10.6 14.2a6 6 0 0 1 4-3.9" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><circle cx="19" cy="18.6" r="2" fill="#ffcf3f"/>';
  const MINA = `<svg viewBox="0 0 32 32" aria-hidden="true">${cuerpoDeMina}</svg>`;

  const figura = (celdas) => () =>
    dibujo(
      `<svg viewBox="0 0 112 112">${celdas.map((letra, i) => {
        const x = 11 + (i % 3) * 31;
        const y = 11 + Math.floor(i / 3) * 31;
        const tapada = letra === '#' || letra === 'B' || letra === '*' || letra === 'o';
        const color = { 1: '#1f5fd0', 2: '#1c7a34', 3: '#d02f2f' }[letra];
        return `<rect x="${x}" y="${y}" width="28" height="28" rx="5" fill="${letra === 'o' ? '#8df0a8' : letra === '*' ? '#ff9d8a' : tapada ? '#2fa583' : '#f3f7f4'}"/>${color ? `<text x="${x + 14}" y="${y + 21}" font-size="20" font-weight="800" text-anchor="middle" fill="${color}">${letra}</text>` : letra === 'B' ? `<g transform="translate(${x + 3} ${y + 3}) scale(.7)">${BANDERA}</g>` : letra === '*' ? `<g transform="translate(${x + 4} ${y + 4}) scale(.62)">${cuerpoDeMina}</g>` : ''}`;
      }).join('')}</svg>`.replace(/<svg viewBox="0 0 32 32" aria-hidden="true">(.*?)<\/svg>/g, '$1'),
    );

  Pasatiempos.registrar('buscaminas', {
    color: '#157a60',
    portada: () => {
      const filas = ['##12#', '1112#', '..1B#', '..112', '....1'];
      const colores = { 1: '#1f5fd0', 2: '#1c7a34' };
      const celdas = filas.map((fila, f) => [...fila].map((letra, c) => `<g transform="translate(${c * 40} ${f * 40})"><rect width="37" height="37" rx="7" fill="${letra === '#' || letra === 'B' ? '#2fa583' : '#f3f7f4'}"/>${letra === '#' || letra === 'B' ? '<path d="M5 3h27" stroke="#fff" stroke-opacity=".4" stroke-width="3" stroke-linecap="round"/>' : ''}${colores[letra] ? `<text x="18.5" y="28" font-size="26" font-weight="800" text-anchor="middle" fill="${colores[letra]}">${letra}</text>` : ''}${letra === 'B' ? `<g transform="translate(3 2)">${BANDERA.replace(/<\/?svg[^>]*>/g, '')}</g>` : ''}</g>`).join('')).join('');
      return `<g font-family="Avenir Next, Roboto, Helvetica, Arial, sans-serif"><rect width="320" height="240" fill="#157a60"/><g fill="#fff" opacity=".08"><circle cx="30" cy="40" r="60"/><circle cx="300" cy="220" r="90"/></g><g transform="translate(34 26) rotate(-6 100 100)"><rect x="-9" y="-2" width="215" height="215" rx="18" fill="#093a2d"/><rect x="-9" y="-9" width="215" height="215" rx="18" fill="#0f5c49"/>${celdas}</g><g transform="translate(196 118) scale(3.3)">${cuerpoDeMina}<path d="M22 7c3-6 8-3 9-7" fill="none" stroke="#dcae78" stroke-width="1.8" stroke-linecap="round"/><path d="m31-5 1.4 3 3.2.4-2.4 2.2.7 3.2-2.9-1.7-2.9 1.7.7-3.2L26.4-1.6l3.2-.4z" fill="#ffcf3f"/></g></g>`;
    },
    niveles: ['facil', 'normal', 'dificil'].map((id) => ({ id, etiqueta: texto(`p.nivel.${id}`), detalle: texto('buscaminas.n.detalle', { tamano: `${M.NIVELES[id].columnas} × ${M.NIVELES[id].filas}`, minas: M.NIVELES[id].minas }) })),
    nivelInicial: 'facil',
    diario: (_dia, semana) => ['facil', 'normal', 'normal', 'normal', 'normal', 'dificil', 'dificil'][semana],
    relojAlJugar: true,
    ayuda: [
      { titulo: texto('buscaminas.ayuda.1.titulo'), texto: texto('buscaminas.ayuda.1'), figura: figura(['1', '1', '.', '*', '1', '.', '1', '1', '.']) },
      { titulo: texto('buscaminas.ayuda.2.titulo'), texto: texto('buscaminas.ayuda.2'), figura: figura(['#', '#', '#', '1', '1', 'B', '.', '1', '1']) },
      { titulo: texto('buscaminas.ayuda.3.titulo'), texto: texto('buscaminas.ayuda.3'), figura: figura(['B', 'o', 'o', '1', '1', 'o', '.', '1', 'o']) },
      { titulo: texto('buscaminas.ayuda.4.titulo'), texto: texto('buscaminas.ayuda.4'), figura: figura(['1', '2', '1', 'B', 'o', 'B', '#', '#', '#']) },
    ],
    async montar(raiz, api) {
      Nucleo.estilo('bm-estilo', ESTILO);
      const { columnas, filas, minas: cuantas } = M.NIVELES[api.nivel];
      const tablero = M.forma(columnas, filas);
      let minas = null;
      let numeros = null;
      let visible = Array(tablero.total).fill(M.TAPADA);
      let banderas = new Set();
      let conBandera = false;
      let resaltes = new Map();
      let acabada = false;
      let pisada = null;
      let creando = false;
      let gesto = null;

      const escribir = () => visible.map((valor, celda) => (celda === pisada ? 3 : valor !== M.TAPADA ? 1 : banderas.has(celda) ? 2 : 0)).join('');
      const guardar = () => api.guardar(escribir(), { progreso: visible.filter((valor) => valor !== M.TAPADA).length / (tablero.total - cuantas) });

      function colocar(creado) {
        minas = creado.minas;
        numeros = M.contar(minas, tablero);
        api.fijar(`${creado.inicio}|${minas.join(',')}`);
      }

      if (api.fijo) {
        const [inicio, lista] = api.fijo.split('|');
        colocar({ inicio: Number(inicio), minas: lista.split(',').map(Number) });
        [...(api.estado ?? '')].forEach((letra, celda) => {
          if (letra === '1') visible[celda] = numeros[celda];
          if (letra === '2') banderas.add(celda);
          if (letra === '3') pisada = celda;
        });
      } else if (api.diario) {
        const creado = await api.trabajar(M.crear(api.semilla, api.nivel));
        if (!creado) return {};
        colocar(creado);
        M.destapar(visible, numeros, creado.inicio, tablero);
        guardar();
      }

      const celdas = visible.map((_valor, celda) => el('button', { type: 'button', class: 'bm-celda', data: { celda } }));
      const rejilla = el('div', { class: 'bm-tablero', role: 'group', 'aria-label': texto('buscaminas.tablero') }, celdas);
      const caja = el('div', { class: 'bm' }, rejilla);
      raiz.replaceChildren(caja);
      const pasos = Nucleo.flechas(rejilla, '.bm-celda');

      function medir() {
        const tumbada = raiz.clientWidth > raiz.clientHeight;
        const anchas = tumbada ? filas : columnas;
        const altas = tumbada ? columnas : filas;
        const lado = Math.min(56, Math.floor(Math.min((raiz.clientWidth - 10 - (anchas - 1) * 2) / anchas, (raiz.clientHeight - 10 - (altas - 1) * 2) / altas) * 2) / 2);
        rejilla.style.cssText = `--c:${lado}px;grid-auto-flow:${tumbada ? 'column' : 'row'};grid-template-${tumbada ? 'rows' : 'columns'}:repeat(${columnas},var(--c))`;
      }

      function pintarCelda(celda) {
        const nodo = celdas[celda];
        const valor = visible[celda];
        const abierta = valor !== M.TAPADA;
        const bandera = !abierta && banderas.has(celda);
        const resalte = resaltes.get(celda) ?? '';
        const par = (Math.floor(celda / columnas) + (celda % columnas)) % 2 ? 'bm-par' : '';
        const estallada = valor === null;
        nodo.className = `bm-celda ${abierta ? 'bm-abierta' : 'bm-tapada'} ${par} ${resalte}`;
        nodo.dataset.n = abierta && valor ? valor : '';
        const cuerpo = estallada ? 'mina' : bandera ? 'bandera' : abierta && valor ? String(valor) : '';
        if (nodo.dataset.cuerpo !== cuerpo) {
          nodo.dataset.cuerpo = cuerpo;
          nodo.replaceChildren(cuerpo === 'mina' ? dibujo(MINA) : cuerpo === 'bandera' ? dibujo(BANDERA) : cuerpo);
        }
        const estado = estallada ? texto('buscaminas.mina') : bandera ? texto('buscaminas.bandera') : !abierta ? texto('buscaminas.tapada') : valor ? String(valor) : texto('buscaminas.libre');
        const aviso = resalte.includes('bm-segura') ? `, ${texto('buscaminas.segura')}` : resalte.includes('bm-peligro') ? `, ${texto('buscaminas.mina')}` : '';
        nodo.setAttribute('aria-label', `${texto('buscaminas.celda', { fila: Math.floor(celda / columnas) + 1, columna: (celda % columnas) + 1 })}: ${estado}${aviso}`);
      }

      function pintar() {
        celdas.forEach((_nodo, celda) => pintarCelda(celda));
        caja.classList.toggle('bm-modo', conBandera);
        api.herramientas([
          { id: 'cavar', icono: 'pala', etiqueta: texto('buscaminas.cavar'), activa: !conBandera, alPulsar: () => ponerModo(false) },
          { id: 'bandera', icono: 'bandera', etiqueta: texto('buscaminas.modo'), activa: conBandera, cuenta: String(cuantas - banderas.size), alPulsar: () => ponerModo(true) },
          { id: 'pista', icono: 'idea', etiqueta: texto('p.pista'), cuenta: api.pistas || null, alPulsar: darPista },
        ]);
      }

      function ponerModo(valor) {
        conBandera = valor;
        api.sonar('tic');
        pintar();
      }

      function marcar(celda) {
        if (acabada || !minas || visible[celda] !== M.TAPADA) return;
        api.reloj.arrancar();
        resaltes = new Map();
        const quita = banderas.has(celda);
        if (quita) banderas.delete(celda);
        else banderas.add(celda);
        api.sonar(quita ? 'coger' : 'ficha');
        api.vibrar(18);
        guardar();
        pintar();
        if (!quita) void Efectos.animar(celdas[celda].firstChild, [{ translate: '0 -70%', opacity: 0, rotate: '-20deg' }, { translate: '0 0', opacity: 1, rotate: '0deg' }], { muelle: 'vivo' });
      }

      async function cavar(celda) {
        if (acabada || creando || banderas.has(celda)) return;
        if (visible[celda] !== M.TAPADA) {
          abrirAlrededor(celda);
          return;
        }
        if (!minas) {
          creando = true;
          const creado = await api.trabajar(M.crear(api.semilla, api.nivel, celda));
          creando = false;
          if (!creado) return;
          colocar(creado);
        }
        api.reloj.arrancar();
        abrir([celda]);
      }

      function abrirAlrededor(celda) {
        const cerca = tablero.cerca[celda].filter((una) => visible[una] === M.TAPADA);
        const puestas = cerca.filter((una) => banderas.has(una)).length;
        const ocultas = cerca.filter((una) => !banderas.has(una));
        if (!visible[celda] || !ocultas.length) return;
        if (puestas !== visible[celda]) {
          for (const una of ocultas) void Efectos.animar(celdas[una], [{ scale: 1 }, { scale: 0.86 }, { scale: 1 }], { ms: 220 });
          return;
        }
        abrir(ocultas);
      }

      function abrir(lista) {
        resaltes = new Map();
        const mina = lista.find((celda) => numeros[celda] === null);
        if (mina !== undefined) {
          void perder(mina);
          return;
        }
        const nuevas = lista.flatMap((celda) => M.destapar(visible, numeros, celda, tablero));
        for (const { celda } of nuevas) banderas.delete(celda);
        api.sonar(nuevas.length > 5 ? 'barajar' : 'voltear');
        guardar();
        pintar();
        for (const { celda, paso } of nuevas) void Efectos.animar(celdas[celda], [{ scale: 0.55, opacity: 0.2 }, { scale: 1.07, opacity: 1, offset: 0.7 }, { scale: 1 }], { ms: 260, retraso: Math.min(paso * 38, 500) });
        if (nuevas.length > 1) api.anunciar(Nucleo.cuantos('buscaminas.abiertas', nuevas.length));
        if (despejado()) void ganar();
      }

      const despejado = () => Boolean(minas) && visible.every((valor, celda) => valor !== M.TAPADA || numeros[celda] === null);

      async function ganar() {
        acabada = true;
        api.reloj.parar();
        api.decidir({ ganada: true });
        plantarBanderas();
        const [ultima] = minas;
        await Promise.all(celdas.map((nodo, celda) => Efectos.animar(nodo, [{ scale: 1 }, { scale: 1.14, filter: 'brightness(1.3)' }, { scale: 1 }], { ms: 480, retraso: 200 + (Math.abs(Math.floor(celda / columnas) - Math.floor(ultima / columnas)) + (celda % columnas)) * 34 })));
        cerrarGanada();
      }

      function plantarBanderas() {
        banderas = new Set(minas);
        pintar();
      }

      function cerrarGanada() {
        void api.terminar({ ganada: true, detalles: [[texto('buscaminas.minas'), String(cuantas)]] });
      }

      async function perder(mina) {
        acabada = true;
        api.reloj.parar();
        pisada = mina;
        guardar();
        api.decidir({ ganada: false });
        resaltarDerrota();
        visible[mina] = null;
        pintar();
        api.sonar('explosion');
        api.vibrar([60, 40, 120]);
        Efectos.particulas('chispas', celdas[mina], { colores: ['#e5484d', '#ffcf3f', '#f58a2c', '#26304a'], cuantas: 40 });
        void Efectos.sacudir(rejilla, 9);
        await Efectos.pausa(500);
        const distancia = (celda) => Math.hypot(Math.floor(celda / columnas) - Math.floor(mina / columnas), (celda % columnas) - (mina % columnas));
        descubrirMinas();
        await Promise.all(minas.map((celda) => (banderas.has(celda) ? null : Efectos.animar(celdas[celda], [{ scale: 0.4 }, { scale: 1.15, offset: 0.6 }, { scale: 1 }], { ms: 300, retraso: distancia(celda) * 60 }))));
        await Efectos.pausa(700);
        cerrarPerdida();
      }

      function resaltarDerrota() {
        resaltes = new Map([[pisada, 'bm-estalla'], ...[...banderas].filter((celda) => numeros[celda] !== null).map((celda) => [celda, 'bm-errada'])]);
      }

      function descubrirMinas() {
        for (const celda of minas) if (!banderas.has(celda)) visible[celda] = null;
        pintar();
      }

      function cerrarPerdida() {
        const quedaban = visible.filter((valor, celda) => valor === M.TAPADA && numeros[celda] !== null).length;
        void api.terminar({ ganada: false, titular: texto('buscaminas.pum'), mensaje: Nucleo.cuantos('buscaminas.quedaban', quedaban) });
      }

      function cerrarSiEstabaAcabada() {
        if (pisada !== null) {
          acabada = true;
          resaltarDerrota();
          descubrirMinas();
          cerrarPerdida();
        } else if (despejado()) {
          acabada = true;
          plantarBanderas();
          cerrarGanada();
        }
      }

      function darPista() {
        if (acabada) return;
        if (!minas) {
          api.mensaje(texto('buscaminas.pista.inicio'));
          return;
        }
        api.pista();
        const erradas = [...banderas].filter((celda) => numeros[celda] !== null);
        if (erradas.length) {
          resaltes = new Map(erradas.map((celda) => [celda, 'bm-peligro']));
          api.mensaje(Nucleo.cuantos('buscaminas.pista.mal', erradas.length), { tono: 'mal', ms: 5000, evita: celdas[erradas[0]] });
          pintar();
          return;
        }
        const sabidas = new Set();
        let paso = M.siguientePaso(visible, sabidas, tablero, cuantas);
        while (paso?.mina && paso.celdas.every((celda) => banderas.has(celda))) {
          for (const celda of paso.celdas) sabidas.add(celda);
          paso = M.siguientePaso(visible, sabidas, tablero, cuantas);
        }
        if (!paso) return;
        resaltes = new Map([...paso.claves.map((celda) => [celda, 'bm-clave']), ...paso.celdas.map((celda) => [celda, paso.mina ? 'bm-peligro' : 'bm-segura'])]);
        api.sonar('turno');
        api.mensaje(texto(`buscaminas.pista.${paso.regla}.${paso.mina ? 'mina' : 'segura'}`, { n: paso.n }), { ms: 7000, evita: celdas[paso.celdas[0]] });
        pintar();
      }

      const soltarGesto = () => {
        if (!gesto) return;
        clearTimeout(gesto.reloj);
        celdas[gesto.celda].classList.remove('bm-apretada');
        gesto = null;
      };
      let ignorarClic = false;
      rejilla.addEventListener('pointerdown', (evento) => {
        const nodo = evento.target.closest('.bm-celda');
        soltarGesto();
        ignorarClic = false;
        if (!nodo || evento.button !== 0) return;
        const celda = Number(nodo.dataset.celda);
        gesto = { celda, x: evento.clientX, y: evento.clientY };
        nodo.classList.add('bm-apretada');
        gesto.reloj = setTimeout(() => {
          soltarGesto();
          ignorarClic = true;
          if (conBandera) void cavar(celda);
          else marcar(celda);
        }, 360);
      });
      rejilla.addEventListener('pointermove', (evento) => {
        if (!gesto || Math.hypot(evento.clientX - gesto.x, evento.clientY - gesto.y) < 14) return;
        soltarGesto();
        ignorarClic = true;
      });
      rejilla.addEventListener('pointerup', soltarGesto);
      rejilla.addEventListener('pointercancel', soltarGesto);
      rejilla.addEventListener('pointerleave', soltarGesto);
      rejilla.addEventListener('contextmenu', (evento) => {
        evento.preventDefault();
        const nodo = evento.target.closest('.bm-celda');
        if (nodo && evento.button === 2) marcar(Number(nodo.dataset.celda));
      });
      rejilla.addEventListener('click', (evento) => {
        const nodo = evento.target.closest('.bm-celda');
        if (!nodo || ignorarClic) return;
        const celda = Number(nodo.dataset.celda);
        if (conBandera && visible[celda] === M.TAPADA) marcar(celda);
        else void cavar(celda);
      });
      rejilla.addEventListener('keydown', (evento) => {
        ignorarClic = false;
        if (!['f', 'b'].includes(evento.key.toLowerCase()) || evento.ctrlKey || evento.metaKey) return;
        const nodo = evento.target.closest('.bm-celda');
        if (nodo) marcar(Number(nodo.dataset.celda));
      });

      medir();
      pintar();
      void Efectos.animar(rejilla, [{ opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1 }], { muelle: 'vivo' });
      cerrarSiEstabaAcabada();
      return {
        redimensionar: medir,
        destruir() {
          soltarGesto();
          pasos.quitar();
        },
      };
    },
  });
}
