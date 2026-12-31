{
  const { el, texto, dibujo } = Nucleo;
  const M = MotorSudoku;

  const ESTILO = `
.sd{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:space-evenly;gap:10px}
.sd-tablero{--lado:min(100cqw,calc(100cqh - 132px));width:var(--lado);height:var(--lado);display:grid;grid-template:repeat(var(--n),1fr)/repeat(var(--n),1fr);border:3px solid var(--tinta);border-radius:12px;overflow:hidden;background:var(--hoja);container-type:size}
.sd .sd-celda{position:relative;display:grid;place-items:center;min-height:0;padding:0;border:0;border-radius:0;border-right:1px solid var(--filo);border-bottom:1px solid var(--filo);background:none;color:var(--j-tinta);font:600 calc(62cqw/var(--n))/1 var(--t-font);font-variant-numeric:tabular-nums;transition:background-color .12s}
.sd .sd-celda:active{transform:none}
.sd .sd-celda.sd-derecha{border-right:2px solid var(--tinta)}.sd .sd-celda.sd-abajo{border-bottom:2px solid var(--tinta)}
.sd .sd-celda.sd-dada{color:var(--tinta);font-weight:800;background:light-dark(rgb(27 35 64/.05),rgb(255 255 255/.06))}
.sd .sd-celda.sd-vecina{background:var(--j-clara)}
.sd .sd-celda.sd-clave{background:light-dark(#ffeea0,#5c4f12)}
.sd .sd-celda.sd-igual{background:light-dark(#b9cffb,#3a57a5);color:var(--tinta)}
.sd .sd-celda.sd-elegida{background:var(--j);color:#fff}
.sd .sd-celda.sd-mal{color:var(--mal);text-decoration:underline wavy;text-decoration-thickness:2px;text-underline-offset:3px}
.sd .sd-celda.sd-elegida.sd-mal{background:#c9302c;color:#fff}
.sd .sd-celda:focus-visible{outline-offset:-3px;z-index:2}
.sd-notas{position:absolute;inset:6%;display:grid;grid-template:repeat(var(--alto),1fr)/repeat(var(--ancho),1fr);place-items:center;font:650 calc(22cqw/var(--n))/1 var(--t-font);color:var(--tinta-2)}
.sd-elegida .sd-notas{color:#fff}
.sd-notas .sd-resalta{color:var(--tinta);background:var(--marca);color:#2a2100;border-radius:4px;padding:.05em .22em}
.sd-teclas{width:min(100%,430px);display:grid;grid-template-columns:repeat(5,1fr);gap:7px}
.sd .sd-tecla{position:relative;display:grid;place-items:center;min-height:52px;padding:0;border-radius:13px;border:1.5px solid var(--filo);background:var(--hoja);color:var(--j-tinta);font:800 1.7rem/1 var(--display)}
.sd .sd-tecla:hover{background:var(--hoja-2)}
.sd .sd-tecla small{position:absolute;right:7px;bottom:5px;font:650 .72rem/1 var(--t-font);color:var(--tinta-2)}
.sd .sd-tecla:disabled{opacity:.3}
.sd-anota .sd-tecla{font-size:1.25rem;border-style:dashed;border-color:var(--j-tinta)}
.sd .sd-tecla.sd-llama{background:var(--marca)}.sd .sd-llama.sd-tecla,.sd .sd-llama small{color:#2a2100}
.sd[data-n='6'] .sd-teclas{grid-template-columns:repeat(4,1fr)}.sd[data-n='6'] [data-borrar]{grid-column:span 2}
@container (min-aspect-ratio:1/1){.sd{flex-direction:row;justify-content:center;align-items:flex-end;gap:12px}.sd-tablero{align-self:center;--lado:min(100cqh,calc(100cqw - 150px))}.sd .sd-teclas{width:138px;grid-template-columns:repeat(2,1fr)}.sd .sd-tecla{min-height:46px}.sd-teclas.sd-teclas{gap:5px}}
`;

  const BLANCO = '.';
  const escribir = ({ valores, notas }) => `${valores.map((valor) => valor || BLANCO).join('')}${notas.some(Boolean) ? `|${notas.map((mascara) => (mascara ? mascara.toString(36) : '')).join(',')}` : ''}`;
  const leer = (guardado) => {
    const [cifras, apuntes] = guardado.split('|');
    const valores = [...cifras].map((cifra) => Number(cifra) || 0);
    return { valores, notas: apuntes ? apuntes.split(',').map((nota) => (nota ? parseInt(nota, 36) : 0)) : valores.map(() => 0) };
  };

  const explicar = (paso) => {
    const donde = (lugar) => texto(`sudoku.en.${lugar}`);
    const datos = { n: paso.valor ?? paso.cifras?.[0], cifras: paso.cifras?.join(', '), donde: paso.donde ? donde(paso.donde) : '', hacia: paso.hacia ? donde(paso.hacia) : '' };
    return texto(`sudoku.pista.${paso.tecnica === 'ocultaCaja' || paso.tecnica === 'ocultaLinea' ? 'oculta' : paso.tecnica}`, datos);
  };

  const figura = (casillas, extra = '') => () =>
    dibujo(
      `<svg viewBox="0 0 112 112"><rect x="14" y="14" width="84" height="84" rx="8" fill="var(--hoja)" stroke="var(--tinta)" stroke-width="3"/>${casillas.map(([fila, columna, cifra, fondo, color = 'var(--tinta)']) => `<rect x="${14 + columna * 28}" y="${14 + fila * 28}" width="28" height="28" fill="${fondo ?? 'none'}"/><text x="${28 + columna * 28}" y="${36 + fila * 28}" text-anchor="middle" font-size="21" font-weight="800" fill="${color}">${cifra}</text>`).join('')}<path d="M42 14v84M70 14v84M14 42h84M14 70h84" stroke="var(--tinta)" stroke-opacity=".35" stroke-width="1.5"/>${extra}</svg>`,
    );

  Pasatiempos.registrar('sudoku', {
    color: '#2f62d9',
    portada: () => {
      const cifras = [['5', '', '7'], ['', '9', ''], ['2', '', '4']];
      const celdas = cifras.flatMap((fila, f) => fila.map((cifra, c) => `<rect x="${c * 58}" y="${f * 58}" width="58" height="58" fill="${f === 1 && c === 2 ? '#ffd93b' : '#fff'}"/>${cifra ? `<text x="${c * 58 + 29}" y="${f * 58 + 43}" font-size="40" font-weight="800" text-anchor="middle" fill="${cifra === '9' ? '#2f62d9' : '#1b2340'}">${cifra}</text>` : ''}`)).join('');
      const fondo = Array.from({ length: 48 }, (_nada, i) => `<text x="${(i % 8) * 42 + 10}" y="${Math.floor(i / 8) * 44 + 32}" font-size="24" font-weight="800">${((i * 7) % 9) + 1}</text>`).join('');
      return `<g font-family="Avenir Next, Roboto, Helvetica, Arial, sans-serif"><rect width="320" height="240" fill="#2f62d9"/><g fill="#fff" opacity=".13">${fondo}</g><g transform="translate(62 38) rotate(-7 87 87)"><rect x="-8" y="-2" width="190" height="190" rx="16" fill="#163a94"/><rect x="-8" y="-8" width="190" height="190" rx="16" fill="#1b2340"/>${celdas}<path d="M58 0v174M116 0v174M0 58h174M0 116h174" stroke="#1b2340" stroke-width="3"/><path d="M134 82c6-9 20-7 19 3-1 9-17 14-20 22h22" fill="none" stroke="#e5484d" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g><g transform="translate(214 142) rotate(38)"><path d="M0 0 24-12v24z" fill="#f7dcb4"/><path d="M0 0 9-4.5v9z" fill="#1b2340"/><path d="M24-12h84v24H24z" fill="#ffc93c"/><path d="M24-4h84v8H24z" fill="#f2a71b"/><path d="M108-12h12v24h-12z" fill="#c5cede"/><path d="M120-12h10a8 8 0 0 1 8 8v8a8 8 0 0 1-8 8h-10z" fill="#ff8fa3"/></g></g>`;
    },
    niveles: [
      { id: 'peques', etiqueta: texto('p.nivel.peques'), detalle: '6 × 6' },
      { id: 'facil', etiqueta: texto('p.nivel.facil') },
      { id: 'normal', etiqueta: texto('p.nivel.normal') },
      { id: 'dificil', etiqueta: texto('p.nivel.dificil') },
      { id: 'experto', etiqueta: texto('p.nivel.experto') },
    ],
    nivelInicial: 'facil',
    diario: (_dia, semana) => ['facil', 'normal', 'normal', 'normal', 'dificil', 'dificil', 'experto'][semana],
    ajustes: [
      { id: 'limpiar', etiqueta: texto('sudoku.ajuste.limpiar'), ayuda: texto('sudoku.ajuste.limpiar.d'), inicial: true },
      { id: 'resaltar', etiqueta: texto('sudoku.ajuste.resaltar'), ayuda: texto('sudoku.ajuste.resaltar.d'), inicial: true },
      { id: 'avisar', etiqueta: texto('sudoku.ajuste.avisar'), ayuda: texto('sudoku.ajuste.avisar.d'), inicial: false },
    ],
    ayuda: [
      { titulo: texto('sudoku.ayuda.1.titulo'), texto: texto('sudoku.ayuda.1'), figura: figura([[0, 0, 1], [0, 1, 2], [0, 2, 3], [1, 0, 4], [1, 1, 5, 'var(--marca)', '#2a2100'], [1, 2, 6], [2, 0, 7], [2, 1, 8], [2, 2, 9]]) },
      { titulo: texto('sudoku.ayuda.2.titulo'), texto: texto('sudoku.ayuda.2'), figura: figura([[0, 0, 7], [0, 1, ''], [0, 2, 2], [1, 0, 1], [1, 1, 4, 'var(--j)', '#fff'], [1, 2, 9], [2, 0, 5], [2, 1, 3], [2, 2, 8]]) },
      { titulo: texto('sudoku.ayuda.3.titulo'), texto: texto('sudoku.ayuda.3'), figura: figura([[0, 0, 8], [2, 2, 3]], '<g font-size="11" font-weight="700" fill="var(--j-tinta)" text-anchor="middle"><text x="48" y="54">1</text><text x="56" y="54">2</text><text x="64" y="66">6</text></g>') },
      { titulo: texto('sudoku.ayuda.4.titulo'), texto: texto('sudoku.ayuda.4'), figura: figura([[0, 0, 4], [0, 1, 1], [0, 2, 7], [1, 0, 9], [1, 1, '', 'var(--marca)'], [1, 2, 2], [2, 0, 3], [2, 1, 8], [2, 2, 5]], '<circle cx="56" cy="56" r="22" fill="none" stroke="#e5484d" stroke-width="4"/>') },
    ],
    async montar(raiz, api) {
      Nucleo.estilo('sd-estilo', ESTILO);
      if (!api.fijo) {
        const creado = await api.trabajar(M.crear(api.semilla, api.nivel));
        if (!creado) return {};
        api.fijar(creado.tablero.map((valor) => valor || BLANCO).join(''));
      }
      const dadas = [...api.fijo].map((cifra) => Number(cifra) || 0);
      const solucion = M.soluciones(dadas, 1)[0];
      const tabla = M.forma(Math.sqrt(dadas.length));
      const { n } = tabla;
      let { valores, notas } = api.estado ? leer(api.estado) : { valores: [...dadas], notas: dadas.map(() => 0) };
      let elegida = null;
      let anota = false;
      let claves = [];
      let llama = null;
      let revisadas = new Set();
      let podadas = dadas.map(() => 0);
      if (!api.estado) api.guardar(escribir({ valores, notas }));

      const celdas = dadas.map((_valor, celda) => {
        const fila = Math.floor(celda / n);
        const columna = celda % n;
        const derecha = (columna + 1) % tabla.ancho === 0 && columna < n - 1;
        const abajo = (fila + 1) % tabla.alto === 0 && fila < n - 1;
        return el('button', { type: 'button', class: `sd-celda ${derecha ? 'sd-derecha' : ''} ${abajo ? 'sd-abajo' : ''} ${dadas[celda] ? 'sd-dada' : ''}`, data: { celda }, onclick: () => elegir(celda) });
      });
      const tablero = el('div', { class: 'sd-tablero', role: 'group', 'aria-label': texto('sudoku.tablero'), style: { '--n': n, '--alto': tabla.alto, '--ancho': tabla.ancho } }, celdas);
      const teclas = Array.from({ length: n }, (_nada, i) => el('button', { type: 'button', class: 'sd-tecla', data: { cifra: i + 1 }, onclick: () => poner(i + 1) }, String(i + 1), el('small', { 'aria-hidden': 'true' })));
      const goma = el('button', { type: 'button', class: 'sd-tecla', 'aria-label': texto('sudoku.borrar'), data: { borrar: '' }, onclick: () => borrar() }, api.icono('goma', { tam: 24 }));
      const panel = el('div', { class: 'sd-teclas', role: 'group', 'aria-label': texto('sudoku.teclas') }, teclas, goma);
      const caja = el('div', { class: 'sd', data: { n } }, tablero, panel);
      raiz.replaceChildren(caja);
      const pasos = Nucleo.flechas(tablero, '.sd-celda');

      const repetida = (celda) => valores[celda] && tabla.vecinas[celda].some((otra) => valores[otra] === valores[celda]);
      const estaMal = (celda) => !dadas[celda] && valores[celda] && (repetida(celda) || ((api.ajuste('avisar') || revisadas.has(celda)) && valores[celda] !== solucion[celda]));
      const progreso = () => valores.filter((valor, celda) => valor && !dadas[celda]).length / dadas.filter((valor) => !valor).length;

      function pintarCelda(celda) {
        const nodo = celdas[celda];
        const valor = valores[celda];
        const mia = elegida === null ? 0 : valores[elegida];
        const resalta = api.ajuste('resaltar');
        nodo.classList.toggle('sd-elegida', celda === elegida);
        nodo.classList.toggle('sd-igual', resalta && celda !== elegida && Boolean(valor) && valor === mia);
        nodo.classList.toggle('sd-vecina', resalta && !claves.length && elegida !== null && tabla.vecinas[elegida].includes(celda));
        nodo.classList.toggle('sd-clave', claves.includes(celda));
        nodo.classList.toggle('sd-mal', Boolean(estaMal(celda)));
        const cuerpo = valor ? String(valor) : notas[celda] ? `n${notas[celda]}:${resalta ? mia : 0}` : '';
        if (nodo.dataset.cuerpo !== cuerpo) {
          nodo.dataset.cuerpo = cuerpo;
          nodo.replaceChildren(valor ? String(valor) : notas[celda] ? el('span', { class: 'sd-notas', 'aria-hidden': 'true' }, Array.from({ length: n }, (_nada, i) => el('i', { class: resalta && i + 1 === mia ? 'sd-resalta' : '', style: { 'font-style': 'normal' } }, notas[celda] & (1 << i) ? String(i + 1) : ''))) : '');
        }
        const lugar = texto('sudoku.celda', { fila: Math.floor(celda / n) + 1, columna: (celda % n) + 1 });
        const contenido = valor ? `${valor}${dadas[celda] ? `, ${texto('sudoku.dada')}` : ''}${estaMal(celda) ? `, ${texto('sudoku.mal')}` : ''}` : notas[celda] ? texto('sudoku.notas.de', { cifras: M.cifras(notas[celda]).join(', ') }) : texto('sudoku.vacia');
        nodo.setAttribute('aria-label', `${lugar}: ${contenido}`);
        nodo.setAttribute('aria-pressed', String(celda === elegida));
      }

      function pintar() {
        dadas.forEach((_valor, celda) => pintarCelda(celda));
        caja.classList.toggle('sd-anota', anota);
        teclas.forEach((tecla, i) => {
          const faltan = n - valores.filter((valor) => valor === i + 1).length;
          tecla.lastChild.textContent = faltan > 0 ? String(faltan) : '';
          tecla.disabled = faltan <= 0;
          tecla.classList.toggle('sd-llama', llama === i + 1);
          tecla.setAttribute('aria-label', Nucleo.cuantos('sudoku.tecla', Math.max(0, faltan), { cifra: i + 1 }));
        });
        api.herramientas([
          { id: 'deshacer', icono: 'deshacer', etiqueta: texto('p.deshacer'), inactiva: !api.puedeDeshacer(), alPulsar: deshacer },
          { id: 'notas', icono: 'lapiz', etiqueta: texto('sudoku.notas'), activa: anota, alPulsar: () => ((anota = !anota), pintar()) },
          { id: 'rellenar', icono: 'varita', etiqueta: texto('sudoku.rellenar'), alPulsar: rellenar },
          { id: 'comprobar', icono: 'visto', etiqueta: texto('sudoku.comprobar'), alPulsar: comprobar },
          { id: 'pista', icono: 'idea', etiqueta: texto('p.pista'), cuenta: api.pistas || null, alPulsar: darPista },
        ]);
      }

      function elegir(celda) {
        elegida = celda;
        claves = [];
        llama = null;
        pintar();
      }

      function apuntar() {
        api.apuntar(escribir({ valores, notas }), { progreso: progreso() });
      }

      function poner(cifra) {
        if (elegida === null) return api.mensaje(texto('sudoku.elige'));
        if (dadas[elegida]) return void Efectos.sacudir(celdas[elegida], 4);
        const bit = 1 << (cifra - 1);
        if (anota) {
          if (valores[elegida]) return undefined;
          notas = notas.with(elegida, notas[elegida] ^ bit);
          api.sonar('tic');
        } else {
          const quita = valores[elegida] === cifra;
          valores = valores.with(elegida, quita ? 0 : cifra);
          notas = notas.with(elegida, 0);
          revisadas.delete(elegida);
          if (!quita && api.ajuste('limpiar')) notas = notas.map((mascara, celda) => (tabla.vecinas[elegida].includes(celda) ? mascara & ~bit : mascara));
          api.sonar(estaMal(elegida) ? 'error' : 'ficha');
          if (!quita) void Efectos.posar(celdas[elegida]);
        }
        claves = [];
        llama = null;
        apuntar();
        pintar();
        if (!anota) celebrarUnidades(elegida);
        return comprobarFinal();
      }

      function borrar() {
        if (elegida === null || dadas[elegida] || (!valores[elegida] && !notas[elegida])) return;
        valores = valores.with(elegida, 0);
        notas = notas.with(elegida, 0);
        api.sonar('coger');
        apuntar();
        pintar();
      }

      function deshacer() {
        const previo = api.deshacer();
        if (!previo) return;
        ({ valores, notas } = leer(previo));
        claves = [];
        llama = null;
        api.sonar('coger');
        pintar();
      }

      function rellenar() {
        const posibles = M.candidatas(valores, tabla);
        notas = valores.map((valor, celda) => (valor ? 0 : posibles[celda] & ~podadas[celda]));
        api.sonar('barajar');
        api.anunciar(texto('sudoku.rellenadas'));
        apuntar();
        pintar();
      }

      function comprobar() {
        const malas = valores.flatMap((valor, celda) => (valor && valor !== solucion[celda] ? [celda] : []));
        api.pista();
        revisadas = new Set(malas);
        api.sonar(malas.length ? 'error' : 'listo');
        api.mensaje(malas.length ? Nucleo.cuantos('sudoku.malas', malas.length) : texto('sudoku.vabien'), { tono: malas.length ? 'mal' : '' });
        pintar();
      }

      function darPista() {
        const mala = valores.findIndex((valor, celda) => valor && valor !== solucion[celda]);
        api.pista();
        if (mala >= 0) {
          revisadas.add(mala);
          elegida = mala;
          claves = [];
          api.mensaje(texto('sudoku.pista.mal'), { tono: 'mal', ms: 5000, evita: celdas[mala] });
          pintar();
          return;
        }
        const posibles = M.candidatas(valores, tabla).map((mascara, celda) => mascara & ~podadas[celda]);
        const paso = M.siguientePaso(posibles, tabla);
        if (!paso) return;
        if (paso.quitar) {
          podadas = podadas.map((mascara, celda) => (paso.quitar.includes(celda) ? mascara | paso.mascara : mascara));
          notas = notas.map((mascara, celda) => mascara & ~podadas[celda]);
          claves = paso.claves;
          elegida = null;
          llama = null;
          api.guardar(escribir({ valores, notas }));
        } else {
          claves = paso.unidad.filter((celda) => celda !== paso.celda);
          elegida = paso.celda;
          llama = paso.valor;
          anota = false;
          Nucleo.enfocar(celdas[paso.celda]);
        }
        api.mensaje(explicar(paso), { ms: 9000, evita: celdas[paso.celda ?? paso.claves[0]] });
        pintar();
      }

      function celebrarUnidades(celda) {
        for (const unidad of tabla.unidades) {
          if (!unidad.includes(celda) || !unidad.every((una) => valores[una] && !estaMal(una) && !repetida(una))) continue;
          unidad.forEach((una, i) => void Efectos.animar(celdas[una], [{ backgroundColor: 'rgb(255 217 59)', scale: 1.08 }, { scale: 1 }], { ms: 420, retraso: i * 28 }));
          api.sonar('listo');
        }
      }

      const resuelto = () => valores.every((valor, celda) => valor === solucion[celda]);

      async function comprobarFinal() {
        if (valores.some((valor) => !valor)) return;
        if (!resuelto()) {
          api.mensaje(texto('sudoku.casi'), { tono: 'mal' });
          return;
        }
        const centro = elegida;
        api.reloj.parar();
        api.decidir({ ganada: true });
        elegida = null;
        claves = [];
        pintar();
        await Promise.all(celdas.map((nodo, celda) => Efectos.animar(nodo, [{ scale: 1 }, { scale: 1.16, backgroundColor: 'rgb(255 217 59)' }, { scale: 1 }], { ms: 520, retraso: Math.hypot(Math.floor(celda / n) - Math.floor(centro / n), (celda % n) - (centro % n)) * 55 })));
        void api.terminar({ ganada: true });
      }

      const alTeclear = (evento) => {
        if (evento.ctrlKey || evento.metaKey || document.querySelector('.mz-hoja[open]') || raiz.inert) return;
        const cifra = Number(evento.key);
        if (cifra >= 1 && cifra <= n) void poner(cifra);
        else if (evento.key === 'Backspace' || evento.key === 'Delete' || evento.key === '0') borrar();
        else if (evento.key.toLowerCase() === 'n') {
          anota = !anota;
          pintar();
        } else return;
        evento.preventDefault();
      };
      const alEnfocar = (evento) => {
        const celda = evento.target.dataset?.celda;
        if (celda !== undefined && Number(celda) !== elegida && evento.target.matches(':focus-visible')) elegir(Number(celda));
      };
      document.addEventListener('keydown', alTeclear);
      tablero.addEventListener('focusin', alEnfocar);
      pintar();
      void Efectos.animar(tablero, [{ opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1 }], { muelle: 'vivo' });
      if (resuelto()) void api.terminar({ ganada: true });
      return {
        alAjustar: pintar,
        destruir() {
          document.removeEventListener('keydown', alTeclear);
          pasos.quitar();
        },
      };
    },
  });
}
