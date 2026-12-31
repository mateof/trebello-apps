{
  const { el, dibujo, texto } = Nucleo;
  const M = MotorNonogramas;
  const D = DibujosNonogramas;

  const ESTILO = `
.ng{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:space-evenly;gap:8px}
.ng-marco{position:relative;display:grid;grid-template:var(--arriba) auto/var(--izquierda) auto;touch-action:none;user-select:none;-webkit-user-select:none}
.ng-arriba,.ng-izquierda{display:grid;font:700 max(9.5px,calc(var(--c)*var(--letra)))/1 var(--t-font);font-variant-numeric:tabular-nums;color:var(--tinta)}
.ng-arriba{grid-area:1/2;grid-template-columns:repeat(var(--n),var(--c));margin-left:2px}
.ng-izquierda{grid-area:2/1;grid-template-rows:repeat(var(--n),var(--c));margin-top:2px}
.ng-pista{display:flex;gap:.14em;border-radius:6px;padding:.2em .08em}
.ng-arriba .ng-pista{flex-direction:column;align-items:center;justify-content:flex-end;margin:0 1px}
.ng-izquierda .ng-pista{align-items:center;justify-content:flex-end;gap:.36em;padding:.08em .3em;margin:1px 0}
.ng-pista b{font-weight:inherit;transition:opacity .2s,color .2s}
.ng-pista:nth-child(odd){background:light-dark(rgb(27 35 64/.05),rgb(255 255 255/.06))}
.ng-pista.ng-aqui{background:var(--j-clara);color:var(--j-tinta)}
.ng-pista.ng-senal{background:var(--marca);color:#2a2100}
.ng-pista.ng-fallo{color:var(--mal)}
.ng-pista .ng-hecho{opacity:.32}
.ng-pista.ng-completa .ng-hecho{color:var(--bien);opacity:.6}
.ng-pista.ng-senal .ng-hecho{color:inherit;opacity:1}
.ng-tablero{grid-area:2/2;position:relative;display:grid;grid-template:repeat(var(--n),var(--c))/repeat(var(--n),var(--c));border:2px solid var(--tinta);border-radius:8px;overflow:hidden;background:var(--hoja);cursor:crosshair;transition:background-color .6s}
.ng .ng-celda{position:relative;min-width:0;min-height:0;width:auto;height:auto;padding:0;border:0;border-radius:0;background:none;box-shadow:inset -1px -1px 0 var(--filo)}
.ng .ng-celda:hover{background:none}
.ng .ng-celda:active{transform:none}
.ng .ng-celda.ng-derecha{box-shadow:inset -2px 0 0 var(--tinta-2),inset 0 -1px 0 var(--filo)}.ng .ng-celda.ng-abajo{box-shadow:inset 0 -2px 0 var(--tinta-2),inset -1px 0 0 var(--filo)}.ng .ng-celda.ng-derecha.ng-abajo{box-shadow:inset -2px -2px 0 var(--tinta-2)}
.ng .ng-celda:focus-visible{outline-offset:-3px;z-index:3}
.ng-celda i{position:absolute;inset:7%;border-radius:20%;pointer-events:none}
.ng-celda[data-v='1'] i{background:var(--j-tinta)}
.ng-celda[data-v='2'] i{inset:27%;border-radius:0;opacity:.6;background:linear-gradient(45deg,transparent 42%,var(--tinta-2) 42% 58%,transparent 58%),linear-gradient(-45deg,transparent 42%,var(--tinta-2) 42% 58%,transparent 58%)}
.ng .ng-celda.ng-nueva{background:light-dark(#ffe788,#6b5a10)}
.ng .ng-celda.ng-mal{background:light-dark(#ffc9c9,#7a2525)}
.ng-franja{position:absolute;pointer-events:none;background:var(--j);opacity:.13;z-index:1}
.ng-cursor{position:absolute;pointer-events:none;width:var(--c);height:var(--c);border:3px solid light-dark(#e07a00,#ffd93b);border-radius:5px;z-index:2}
.ng-cuenta{position:absolute;z-index:4;pointer-events:none;translate:-50% -100%;min-width:34px;padding:.2rem .5rem;border-radius:99px;background:var(--tinta);color:var(--papel);font:800 1rem/1.2 var(--display);text-align:center}
.ng-fin .ng-celda.ng-celda{box-shadow:none}.ng-fin .ng-celda i{inset:-.5px;border-radius:0;background:var(--color,none)}
.ng-fin .ng-pista{opacity:.12;transition:opacity .5s}
.ng-mandos{display:grid;grid-template-columns:repeat(10,1fr);gap:7px;width:min(100%,430px)}
.ng .ng-modo{grid-column:span 5;display:flex;align-items:center;justify-content:center;gap:.5rem;min-height:50px;padding:0 .6rem;border-radius:14px;border:1.5px solid var(--filo);background:var(--hoja);color:var(--tinta);font-weight:700}
.ng .ng-modo[aria-pressed=true],.ng .ng-modo[aria-pressed=true]:hover{background:var(--j);border-color:var(--j-honda);color:#fff}
.ng .ng-paso{grid-column:span 2;display:grid;place-items:center;min-height:50px;padding:0;border-radius:14px;border:1.5px solid var(--filo);background:var(--hoja);color:var(--j-tinta)}
.ng .ng-paso.ng-marcar{background:var(--j);border-color:var(--j-honda);color:#fff}
.ng-album{display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:12px 8px;margin:.4rem 0 1.1rem;padding:0;list-style:none}
.ng-album li{display:flex;flex-direction:column;align-items:center;gap:.35rem;text-align:center;font-size:.8rem;line-height:1.2}
.ng-album svg,.ng-oculto{display:block;width:76px;height:76px;border-radius:12px}
.ng-oculto{display:grid;place-items:center;border:2px dashed var(--filo);color:var(--tinta-2);font:800 1.5rem/1 var(--display)}
@container (min-aspect-ratio:1/1){.ng{flex-direction:row;justify-content:center;gap:10px}.ng-mandos{width:64px;grid-template-columns:1fr;align-self:flex-end;gap:5px}.ng .ng-modo,.ng .ng-paso{grid-column:auto;min-height:44px;padding:0}.ng-modo span{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}}
`;

  const FLECHAS = {
    izquierda: { dx: -1, dy: 0, trazo: '<path d="M15 5 8 12l7 7"/>' },
    arriba: { dx: 0, dy: -1, trazo: '<path d="m5 15 7-7 7 7"/>' },
    abajo: { dx: 0, dy: 1, trazo: '<path d="m5 9 7 7 7-7"/>' },
    derecha: { dx: 1, dy: 0, trazo: '<path d="m9 5 7 7-7 7"/>' },
  };
  const MOSAICOS = [
    ['#1f3a68', '#2f8f83', '#ffcf3f', '#f58a2c'],
    ['#5b2a86', '#e5484d', '#ff93b5', '#ffcf3f'],
    ['#26794a', '#4fb35b', '#c9e265', '#ffcf3f'],
    ['#163a94', '#2f6fdb', '#6cc7ee', '#f4eee0'],
    ['#7a2525', '#e5484d', '#f58a2c', '#ffe08a'],
    ['#26304a', '#8b5bd6', '#6cc7ee', '#ff93b5'],
  ];
  const coloresDeMosaico = ({ lado, solucion, paleta }) => {
    const medio = (lado - 1) / 2;
    return solucion.map((llena, celda) => (llena ? MOSAICOS[paleta][Math.min(3, Math.floor((Math.max(Math.abs((celda % lado) - medio), Math.abs(Math.floor(celda / lado) - medio)) / (medio + 0.5)) * 4))] : null));
  };

  const lamina = ({ lado, colores, fondo }, nombre) =>
    dibujo(`<svg viewBox="0 0 ${lado} ${lado}" ${nombre ? `role="img" aria-label="${nombre}"` : 'aria-hidden="true"'} shape-rendering="crispEdges"><rect width="${lado}" height="${lado}" fill="${fondo}"/>${colores.map((color, celda) => (color ? `<rect x="${celda % lado}" y="${Math.floor(celda / lado)}" width="1.02" height="1.02" fill="${color}"/>` : '')).join('')}</svg>`);
  const laminaDe = (id) => lamina(M.leerFijo(`d:${id}:0`), texto(`nonogramas.d.${id}`));

  const esquema = (filas, { arriba = [], lado = [], extra = '' }) => () => {
    const n = filas.length;
    const paso = 72 / n;
    return dibujo(
      `<svg viewBox="0 0 112 112"><g font-size="13" font-weight="800" fill="var(--tinta)" text-anchor="middle">${arriba.map((numero, i) => `<text x="${34 + paso * (i + 0.5)}" y="26">${numero}</text>`).join('')}${lado.map((numero, i) => `<text x="20" y="${34 + paso * (i + 0.5) + 5}">${numero}</text>`).join('')}</g><rect x="34" y="34" width="72" height="72" fill="var(--hoja)"/>${filas.map((fila, f) => [...fila].map((letra, c) => (letra === '#' ? `<rect x="${34 + c * paso + 1.5}" y="${34 + f * paso + 1.5}" width="${paso - 3}" height="${paso - 3}" rx="3" fill="var(--j-tinta)"/>` : letra === 'x' ? `<path d="m${34 + (c + 0.32) * paso} ${34 + (f + 0.32) * paso} ${paso * 0.36} ${paso * 0.36}m0 ${-paso * 0.36} ${-paso * 0.36} ${paso * 0.36}" stroke="var(--tinta-2)" stroke-width="2"/>` : '')).join('')).join('')}<path d="${Array.from({ length: n + 1 }, (_nada, i) => `M${34 + i * paso} 34v72M34 ${34 + i * paso}h72`).join('')}" stroke="var(--filo)" stroke-width="1.5" fill="none"/>${extra}</svg>`,
    );
  };

  Pasatiempos.registrar('nonogramas', {
    color: '#7a4fc4',
    portada: () => {
      const corazon = ['.rr..rr.', 'rwrrrrrr', 'rwrrrrrr', 'rrrrrrrr', '.rrrrrr.', '..rrrr..', '...rr...'];
      const pintadas = corazon.map((fila, f) => [...fila].map((letra, c) => (letra === '.' ? '' : `<rect x="${c * 20 + 1}" y="${f * 20 + 1}" width="18" height="18" rx="3" fill="${letra === 'w' ? '#ffd3e0' : f + c < 6 ? '#ff5d83' : '#e8396a'}"/>`)).join('')).join('');
      const fondo = Array.from({ length: 48 }, (_nada, i) => ((i * 11) % 7 < 3 ? `<rect x="${(i % 8) * 42 + 4}" y="${Math.floor(i / 8) * 42 + 4}" width="32" height="32" rx="6"/>` : '')).join('');
      return `<g font-family="Avenir Next, Roboto, Helvetica, Arial, sans-serif"><rect width="320" height="240" fill="#7a4fc4"/><g fill="#fff" opacity=".1">${fondo}</g><g transform="translate(94 66) rotate(-5 80 70)"><rect x="-36" y="-36" width="206" height="186" rx="16" fill="#3f2475"/><rect x="-36" y="-42" width="206" height="186" rx="16" fill="#fff"/><g font-size="13" font-weight="800" fill="#3f2475" text-anchor="middle">${[3, 5, 6, 6, 6, 6, 5, 3].map((numero, i) => `<text x="${i * 20 + 10}" y="-10">${numero}</text>`).join('')}${['2 2', 8, 8, 8, 6, 4, 2].map((numero, i) => `<text x="-17" y="${i * 20 + 15}">${numero}</text>`).join('')}</g><rect width="160" height="140" fill="#f3eefc"/>${pintadas}<path d="${Array.from({ length: 9 }, (_nada, i) => `M${i * 20} 0v140`).join('')}${Array.from({ length: 8 }, (_nada, i) => `M0 ${i * 20}h160`).join('')}" stroke="#3f2475" stroke-opacity=".28"/></g></g>`;
    },
    niveles: [
      { id: 'peques', etiqueta: texto('p.nivel.peques'), detalle: '5 × 5' },
      { id: 'facil', etiqueta: texto('p.nivel.facil'), detalle: texto('nonogramas.n.dibujo', { n: 10 }) },
      { id: 'normal', etiqueta: texto('p.nivel.normal'), detalle: texto('nonogramas.n.mosaico', { n: 10 }) },
      { id: 'dificil', etiqueta: texto('p.nivel.dificil'), detalle: texto('nonogramas.n.dibujo', { n: 15 }) },
      { id: 'experto', etiqueta: texto('p.nivel.experto'), detalle: texto('nonogramas.n.mosaico', { n: 15 }) },
    ],
    nivelInicial: 'facil',
    diario: (_dia, semana) => ['facil', 'normal', 'normal', 'facil', 'normal', 'dificil', 'experto'][semana],
    ajustes: [
      { id: 'tachar', etiqueta: texto('nonogramas.ajuste.tachar'), ayuda: texto('nonogramas.ajuste.tachar.d'), inicial: true },
      { id: 'mando', etiqueta: texto('nonogramas.ajuste.mando'), ayuda: texto('nonogramas.ajuste.mando.d'), inicial: true },
    ],
    ayuda: [
      { titulo: texto('nonogramas.ayuda.1.titulo'), texto: texto('nonogramas.ayuda.1'), figura: esquema(['.....', '###.#', '.....', '.....', '.....'], { lado: ['', '3 1'] }) },
      { titulo: texto('nonogramas.ayuda.2.titulo'), texto: texto('nonogramas.ayuda.2'), figura: esquema(['.....', '.....', '####x', '.....', '.....'], { lado: ['', '', 4], extra: '<path d="M44 84h44" stroke="#e07a00" stroke-width="5" stroke-linecap="round"/><path d="m82 76 10 8-10 8" fill="none" stroke="#e07a00" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' }) },
      { titulo: texto('nonogramas.ayuda.3.titulo'), texto: texto('nonogramas.ayuda.3'), figura: esquema(['.....', '.....', '.###.', '.....', '.....'], { lado: ['', '', 4] }) },
      { titulo: texto('nonogramas.ayuda.4.titulo'), texto: texto('nonogramas.ayuda.4'), figura: () => laminaDe('corazon') },
    ],
    async montar(raiz, api) {
      Nucleo.estilo('ng-estilo', ESTILO);
      const vistos = (api.ajuste('vistos') ?? '').split(' ').filter(Boolean);
      if (!api.fijo) {
        const creado = await api.trabajar(M.crear(api.semilla, api.nivel, { vistos: api.diario ? [] : vistos }));
        if (!creado) return {};
        api.fijar(M.escribirFijo(creado));
      }
      const fijo = M.leerFijo(api.fijo);
      const { lado, id, solucion } = fijo;
      const colores = fijo.colores ?? coloresDeMosaico(fijo);
      const fondo = fijo.fondo ?? '#fff8e6';
      const pistas = M.numeros(solucion, lado);
      const lineas = M.lineasDe(lado);
      const total = solucion.filter(Boolean).length;
      let casillas = api.estado ? M.leer(api.estado, lado * lado) : solucion.map(() => M.VACIA);
      let modo = M.LLENA;
      let cursor = null;
      let trazo = null;
      let senalada = null;
      let nuevas = [];
      let malas = [];
      let acabada = false;
      let tocado = false;
      if (!api.estado) api.guardar(M.escribir(casillas));

      const etiquetaDePista = (l) => `${texto(l < lado ? 'nonogramas.fila' : 'nonogramas.columna', { n: (l % lado) + 1 })}: ${pistas[l].join(', ') || 0}`;
      const rotulos = pistas.map((lista, l) => el('div', { class: 'ng-pista', role: 'img', 'aria-label': etiquetaDePista(l) }, (lista.length ? lista : [0]).map((numero) => el('b', {}, String(numero)))));
      const celdas = casillas.map((_valor, celda) => {
        const fila = Math.floor(celda / lado);
        const columna = celda % lado;
        return el('button', { type: 'button', class: `ng-celda ${columna % 5 === 4 && columna < lado - 1 ? 'ng-derecha' : ''} ${fila % 5 === 4 && fila < lado - 1 ? 'ng-abajo' : ''}`, data: { celda } }, el('i'));
      });
      const franjas = [el('span', { class: 'ng-franja' }), el('span', { class: 'ng-franja' })];
      const marca = el('span', { class: 'ng-cursor' });
      const tablero = el('div', { class: 'ng-tablero', role: 'group', 'aria-label': texto('nonogramas.tablero') }, celdas, franjas, marca);
      const marco = el('div', { class: 'ng-marco', style: { '--n': lado } }, el('div', { class: 'ng-arriba' }, rotulos.slice(lado)), el('div', { class: 'ng-izquierda' }, rotulos.slice(0, lado)), tablero);
      const botonDeModo = (valor, icono, clave) => el('button', { type: 'button', class: 'ng-modo', data: { modo: valor }, onclick: () => ponerModo(valor) }, api.icono(icono, { tam: 22 }), el('span', {}, texto(clave)));
      const modos = [botonDeModo(M.LLENA, 'bloque', 'nonogramas.pintar'), botonDeModo(M.TACHADA, 'aspa', 'nonogramas.tachar')];
      const flecha = (rumbo) => el('button', { type: 'button', class: 'ng-paso', data: { paso: rumbo }, 'aria-label': texto(`nonogramas.${rumbo}`), onclick: () => mover(FLECHAS[rumbo]) }, dibujo(`<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${FLECHAS[rumbo].trazo}</svg>`));
      const marcar = el('button', { type: 'button', class: 'ng-paso ng-marcar', 'aria-label': texto('nonogramas.marcar'), onclick: () => cambiarUna(cursor ?? 0, modo) }, api.icono('visto', { tam: 26, grosor: 3 }));
      const mandos = el('div', { class: 'ng-mandos' });
      const caja = el('div', { class: 'ng' }, marco, mandos);
      raiz.replaceChildren(caja);
      const pasos = Nucleo.flechas(tablero, '.ng-celda');

      const conMando = () => lado > 10 && api.ajuste('mando');
      const casillasDe = (l) => lineas[l].map((celda) => casillas[celda]);

      function medir() {
        const ancho = raiz.clientWidth;
        const alto = raiz.clientHeight;
        const tumbada = ancho >= alto;
        mandos.replaceChildren(...modos, ...(conMando() ? [flecha('izquierda'), flecha('arriba'), marcar, flecha('abajo'), flecha('derecha')] : []));
        const letra = lado > 10 ? 0.62 : lado > 5 ? 0.54 : 0.4;
        const largo = Math.max(...pistas.slice(0, lado).map((lista) => lista.reduce((suma, numero) => suma + String(numero).length * 0.6 + 0.36, 0.4)));
        const hondo = Math.max(...pistas.slice(lado).map((lista) => lista.length * 1.16 + 0.4));
        const hueco = { x: ancho - (tumbada ? 78 : 0) - 6, y: alto - (tumbada ? 0 : conMando() ? 125 : 66) - 6 };
        const cabe = (c) => {
          const cuerpo = Math.max(9.5, c * letra);
          return c * lado + largo * cuerpo <= hueco.x && c * lado + hondo * cuerpo <= hueco.y;
        };
        let c = 62;
        while (c > 8 && !cabe(c)) c -= 0.5;
        const cuerpo = Math.max(9.5, c * letra);
        for (const [clave, valor] of Object.entries({ '--c': `${c}px`, '--letra': letra, '--izquierda': `${largo * cuerpo}px`, '--arriba': `${hondo * cuerpo}px` })) marco.style.setProperty(clave, valor);
      }

      function pintarCursor() {
        const fila = cursor === null ? -1 : Math.floor(cursor / lado);
        const columna = cursor === null ? -1 : cursor % lado;
        for (const nodo of [marca, ...franjas]) nodo.hidden = cursor === null || acabada;
        Object.assign(marca.style, { left: `calc(var(--c)*${columna})`, top: `calc(var(--c)*${fila})` });
        Object.assign(franjas[0].style, { left: 0, right: 0, height: 'var(--c)', top: `calc(var(--c)*${fila})` });
        Object.assign(franjas[1].style, { top: 0, bottom: 0, width: 'var(--c)', left: `calc(var(--c)*${columna})` });
        rotulos.forEach((rotulo, l) => rotulo.classList.toggle('ng-aqui', !acabada && (l === fila || l === lado + columna)));
      }

      function pintar() {
        celdas.forEach((nodo, celda) => {
          const valor = casillas[celda];
          nodo.dataset.v = valor;
          nodo.classList.toggle('ng-nueva', nuevas.includes(celda));
          nodo.classList.toggle('ng-mal', malas.includes(celda));
          nodo.setAttribute('aria-label', `${texto('nonogramas.celda', { fila: Math.floor(celda / lado) + 1, columna: (celda % lado) + 1 })}: ${texto(['nonogramas.vacia', 'nonogramas.llena', 'nonogramas.tachada'][valor])}`);
        });
        rotulos.forEach((rotulo, l) => {
          const hechos = M.cumplidos(casillasDe(l), pistas[l]);
          [...rotulo.children].forEach((numero, i) => numero.classList.toggle('ng-hecho', hechos[i] ?? true));
          rotulo.classList.toggle('ng-completa', hechos.every(Boolean));
          rotulo.classList.toggle('ng-fallo', M.imposible(casillasDe(l), pistas[l]));
          rotulo.classList.toggle('ng-senal', senalada === l);
          rotulo.setAttribute('aria-label', `${etiquetaDePista(l)}${hechos.every(Boolean) ? `, ${texto('nonogramas.hecha')}` : ''}`);
        });
        for (const boton of modos) boton.setAttribute('aria-pressed', String(Number(boton.dataset.modo) === modo));
        pintarCursor();
        api.herramientas([
          { id: 'deshacer', icono: 'deshacer', etiqueta: texto('p.deshacer'), inactiva: !api.puedeDeshacer(), alPulsar: deshacer },
          { id: 'comprobar', icono: 'visto', etiqueta: texto('nonogramas.revisar'), alPulsar: revisar },
          { id: 'album', icono: 'estrella', etiqueta: texto('nonogramas.album'), alPulsar: () => verAlbum() },
          { id: 'pista', icono: 'idea', etiqueta: texto('p.pista'), cuenta: api.pistas || null, alPulsar: darPista },
        ]);
      }

      function ponerModo(valor) {
        modo = valor;
        api.sonar('tic');
        pintar();
      }

      function mover({ dx, dy }) {
        const fila = cursor === null ? 0 : (Math.floor(cursor / lado) + dy + lado) % lado;
        const columna = cursor === null ? 0 : ((cursor % lado) + dx + lado) % lado;
        cursor = fila * lado + columna;
        pintarCursor();
        api.anunciar(celdas[cursor].getAttribute('aria-label'));
      }

      const progreso = () => Math.min(1, casillas.filter((valor, celda) => valor === M.LLENA && solucion[celda]).length / total);
      const resuelta = () => solucion.every((llena, celda) => (casillas[celda] === M.LLENA) === Boolean(llena));

      function olvidarPista() {
        senalada = null;
        nuevas = [];
        malas = [];
      }

      function cerrarJugada(tocadas) {
        if (api.ajuste('tachar')) {
          for (const l of new Set(tocadas.flatMap((celda) => [Math.floor(celda / lado), lado + (celda % lado)]))) {
            const estaban = casillasDe(l);
            if (!estaban.includes(M.VACIA) || String(M.bloques(estaban)) !== String(pistas[l])) continue;
            lineas[l].forEach((celda) => {
              if (casillas[celda] === M.VACIA) casillas[celda] = M.TACHADA;
            });
            api.sonar('listo');
            void Efectos.latir(rotulos[l], 0.12);
          }
        }
        api.apuntar(M.escribir(casillas), { progreso: progreso() });
        pintar();
        if (resuelta()) void acabar();
      }

      function cambiarUna(celda, valor) {
        if (acabada) return;
        olvidarPista();
        casillas[celda] = casillas[celda] === M.VACIA ? valor : M.VACIA;
        api.sonar(casillas[celda] === M.LLENA ? 'ficha' : 'tic');
        cursor = celda;
        cerrarJugada([celda]);
      }

      function celdaEn(evento) {
        const caja = tablero.getBoundingClientRect();
        const lugar = (punto, inicio, largo) => Math.floor(((punto - inicio) / largo) * lado);
        return { fila: lugar(evento.clientY, caja.top, caja.height), columna: lugar(evento.clientX, caja.left, caja.width) };
      }

      function aplicarTrazo(fila, columna) {
        const { origen, valor, previo, cambiadas } = trazo;
        if (!trazo.eje && (fila !== origen.fila || columna !== origen.columna)) trazo.eje = Math.abs(fila - origen.fila) > Math.abs(columna - origen.columna) ? 'columna' : 'fila';
        const tope = (numero) => Math.max(0, Math.min(lado - 1, numero));
        const meta = { fila: trazo.eje === 'fila' ? origen.fila : tope(fila), columna: trazo.eje === 'columna' ? origen.columna : tope(columna) };
        const largo = Math.max(Math.abs(meta.fila - origen.fila), Math.abs(meta.columna - origen.columna));
        const alcance = new Set(Array.from({ length: largo + 1 }, (_nada, i) => (origen.fila + Math.sign(meta.fila - origen.fila) * i) * lado + origen.columna + Math.sign(meta.columna - origen.columna) * i));
        let suena = false;
        for (const celda of new Set([...cambiadas, ...alcance])) {
          const dentro = alcance.has(celda);
          if (dentro === cambiadas.has(celda) || (dentro && casillas[celda] !== previo)) continue;
          casillas[celda] = dentro ? valor : previo;
          if (dentro) cambiadas.add(celda);
          else cambiadas.delete(celda);
          celdas[celda].dataset.v = casillas[celda];
          suena = true;
        }
        cursor = meta.fila * lado + meta.columna;
        pintarCursor();
        if (suena) api.sonar(valor === M.LLENA ? 'ficha' : 'tic');
        trazo.cuenta.hidden = largo < 1;
        trazo.cuenta.textContent = String(cambiadas.size);
        Object.assign(trazo.cuenta.style, { left: `calc(var(--izquierda) + var(--c)*${meta.columna + 0.5})`, top: `calc(var(--arriba) + var(--c)*${meta.fila} - 26px)` });
      }

      function soltar() {
        if (!trazo) return;
        const { cambiadas, cuenta } = trazo;
        cuenta.remove();
        trazo = null;
        if (cambiadas.size) cerrarJugada([...cambiadas]);
      }

      tablero.addEventListener('pointerdown', (evento) => {
        if (acabada || trazo || (evento.button !== 0 && evento.button !== 2)) return;
        const { fila, columna } = celdaEn(evento);
        if (fila < 0 || columna < 0 || fila >= lado || columna >= lado) return;
        tocado = true;
        olvidarPista();
        const previo = casillas[fila * lado + columna];
        const pone = evento.button === 2 ? M.TACHADA : modo;
        trazo = { origen: { fila, columna }, previo, valor: previo === M.VACIA ? pone : M.VACIA, cambiadas: new Set(), eje: null, cuenta: el('span', { class: 'ng-cuenta', 'aria-hidden': 'true', hidden: true }) };
        marco.append(trazo.cuenta);
        tablero.setPointerCapture(evento.pointerId);
        pintar();
        aplicarTrazo(fila, columna);
      });
      tablero.addEventListener('pointermove', (evento) => {
        if (!trazo) return;
        const { fila, columna } = celdaEn(evento);
        aplicarTrazo(fila, columna);
      });
      tablero.addEventListener('pointerup', soltar);
      tablero.addEventListener('pointercancel', soltar);
      tablero.addEventListener('contextmenu', (evento) => evento.preventDefault());
      tablero.addEventListener('click', (evento) => {
        const pulsada = evento.target.closest('.ng-celda');
        if (!tocado && pulsada) cambiarUna(Number(pulsada.dataset.celda), modo);
        tocado = false;
      });
      tablero.addEventListener('focusin', (evento) => {
        if (!evento.target.matches('.ng-celda:focus-visible') || trazo) return;
        cursor = Number(evento.target.dataset.celda);
        pintarCursor();
      });
      const alTeclear = (evento) => {
        if (evento.ctrlKey || evento.metaKey || document.querySelector('.mz-hoja[open]') || raiz.inert) return;
        tocado = false;
        if (evento.key.toLowerCase() !== 'x' || cursor === null) return;
        evento.preventDefault();
        cambiarUna(cursor, M.TACHADA);
      };
      document.addEventListener('keydown', alTeclear);

      function deshacer() {
        const previo = api.deshacer();
        if (!previo) return;
        casillas = M.leer(previo, lado * lado);
        olvidarPista();
        api.sonar('coger');
        pintar();
      }

      const erradas = () => casillas.flatMap((valor, celda) => ((valor === M.LLENA && !solucion[celda]) || (valor === M.TACHADA && solucion[celda]) ? [celda] : []));

      function revisar() {
        api.pista();
        olvidarPista();
        malas = erradas();
        api.sonar(malas.length ? 'error' : 'listo');
        api.mensaje(malas.length ? Nucleo.cuantos('nonogramas.malas', malas.length) : texto('nonogramas.vabien'), { tono: malas.length ? 'mal' : '', evita: malas.length ? celdas[malas[0]] : undefined });
        pintar();
      }

      function darPista() {
        api.pista();
        olvidarPista();
        malas = erradas();
        if (malas.length) {
          api.sonar('error');
          api.mensaje(Nucleo.cuantos('nonogramas.pista.mal', malas.length), { tono: 'mal', ms: 5000, evita: celdas[malas[0]] });
          pintar();
          return;
        }
        const paso = M.siguientePaso(casillas, pistas, lado);
        if (!paso) return;
        for (const { celda, valor } of paso.nuevas) casillas[celda] = valor;
        senalada = paso.linea;
        nuevas = paso.nuevas.map(({ celda }) => celda);
        cursor = null;
        api.sonar('turno');
        const deLaPista = [...nuevas];
        const linea = senalada;
        cerrarJugada(deLaPista);
        if (acabada) return;
        senalada = linea;
        nuevas = deLaPista;
        pintar();
        const llenas = paso.nuevas.filter(({ valor }) => valor === M.LLENA).length;
        const donde = texto(paso.linea < lado ? 'nonogramas.fila' : 'nonogramas.columna', { n: (paso.linea % lado) + 1 });
        api.mensaje(texto(llenas ? 'nonogramas.pista.llenas' : 'nonogramas.pista.vacias', { donde, numeros: pistas[paso.linea].join(' ') || '0' }), { ms: 7000, evita: celdas[nuevas[0]] });
      }

      function verAlbum() {
        const tamanos = [5, 10, 15].map((n) => {
          const todos = D.deLado(n);
          const hallados = todos.filter((uno) => vistos.includes(uno.id)).length;
          return [el('h3', {}, texto('nonogramas.album.lado', { n, hallados, total: todos.length })), el('ul', { class: 'ng-album' }, todos.map((uno) => (vistos.includes(uno.id) ? el('li', {}, laminaDe(uno.id), texto(`nonogramas.d.${uno.id}`)) : el('li', {}, el('span', { class: 'ng-oculto', role: 'img', 'aria-label': texto('nonogramas.oculto') }, '?')))))];
        });
        api.hoja({ titulo: texto('nonogramas.album.titulo'), contenido: el('div', {}, el('p', {}, texto('nonogramas.album.d')), tamanos) });
      }

      async function acabar() {
        acabada = true;
        api.reloj.parar();
        api.decidir({ ganada: true });
        olvidarPista();
        pintar();
        const primera = apuntarEnElAlbum();
        await Efectos.pausa(250);
        api.sonar('listo');
        colorear();
        await Promise.all(celdas.map((nodo, celda) => (colores[celda] ? Efectos.animar(nodo.firstChild, [{ scale: 0, rotate: '-90deg' }, { scale: 1.25, rotate: '0deg', offset: 0.7 }, { scale: 1 }], { ms: 420, retraso: (Math.floor(celda / lado) + (celda % lado)) * (420 / lado) }) : null)));
        await Efectos.pausa(900);
        cerrar(primera);
      }

      function apuntarEnElAlbum() {
        const falta = Boolean(id) && !vistos.includes(id);
        if (falta) api.ponerAjuste('vistos', [...vistos, id].join(' '));
        return falta;
      }

      function colorear() {
        caja.classList.add('ng-fin');
        tablero.style.backgroundColor = fondo;
        celdas.forEach((nodo, celda) => colores[celda] && nodo.firstChild.style.setProperty('--color', colores[celda]));
      }

      function cerrar(primera) {
        const nombre = id ? texto(`nonogramas.d.${id}`) : texto('nonogramas.mosaico');
        void api.terminar({ ganada: true, titular: nombre, mensaje: primera ? texto('nonogramas.nuevo') : undefined, lamina: lamina({ lado, colores, fondo }, nombre) });
      }

      medir();
      pintar();
      void Efectos.animar(marco, [{ opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1 }], { muelle: 'vivo' });
      if (resuelta()) {
        acabada = true;
        colorear();
        const ultimoDelAlbum = Boolean(id) && vistos.at(-1) === id;
        cerrar(apuntarEnElAlbum() || ultimoDelAlbum);
      }
      return {
        redimensionar: medir,
        alAjustar: () => {
          medir();
          pintar();
        },
        destruir() {
          document.removeEventListener('keydown', alTeclear);
          pasos.quitar();
        },
      };
    },
  });
}
