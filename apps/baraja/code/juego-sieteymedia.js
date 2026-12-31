{
  const FICHAS = [10, 5, 2, 1];
  const TINTES = { 1: ['#f3ead6', '#2f6f9f', '#b9ac90'], 2: ['#c93a2b', '#fff3da', '#7e1d15'], 5: ['#23834f', '#fff3da', '#0f4a2a'], 10: ['#2b2338', '#f4c14b', '#0f0b16'] };
  const VISTAS = { o: ['oros', '#b4651a'], c: ['copas', '#b3261e'], e: ['espadas', '#1f4e8c'], b: ['bastos', '#1f6b3b'] };
  const vale = (carta) => (Number(carta.slice(1)) > 7 ? 0.5 : Number(carta.slice(1)));
  const suma = (cartas) => cartas.reduce((total, carta) => total + (carta ? vale(carta) : 0), 0);
  const cifra = (n) => (n % 1 ? `${Math.floor(n) || ''}½` : String(n));
  const partir = (cuanto) => {
    const trozos = [];
    let queda = cuanto;
    for (const ficha of FICHAS) for (; queda >= ficha; queda -= ficha) trozos.push(ficha);
    return trozos;
  };

  function ficha(valor, tam = 48) {
    const [base, luz, sombra] = TINTES[valor];
    const muescas = Array.from({ length: 8 }, (_nada, i) => `<rect x="-5" y="-47" width="10" height="13" rx="2" fill="${luz}" transform="rotate(${i * 45})"/>`).join('');
    return Nucleo.dibujo(`<svg class="sm-ficha" viewBox="-50 -52 100 106" width="${tam}" height="${tam}" aria-hidden="true"><circle cy="4" r="47" fill="${sombra}"/><circle r="47" fill="${base}"/>${muescas}<circle r="32" fill="${base}" stroke="${luz}" stroke-width="2.5" stroke-dasharray="5 4"/><circle r="26" fill="${luz}"/><text y="12" text-anchor="middle" font-family="${Baraja.letra.replaceAll('"', "'")}" font-weight="800" font-size="34" fill="${valor === 1 ? '#fffaf0' : sombra}">${valor}</text></svg>`);
  }

  function pila(cuanto) {
    const trozos = partir(cuanto);
    const alto = 24 + trozos.length * 8;
    const discos = trozos.map((valor, i) => {
      const [base, luz, sombra] = TINTES[valor];
      const y = alto - 14 - i * 8;
      return `<path d="M3 ${y - 7}V${y}A21 9 0 0 0 45 ${y}V${y - 7}Z" fill="${sombra}"/><path d="M9 ${y - 1}v7l5 1.6v-7zM21 ${y + 2}v7h6v-7zM34 ${y + .6}v7l5-1.6v-7z" fill="${luz}"/><ellipse cx="24" cy="${y - 7}" rx="21" ry="9" fill="${base}"/><ellipse cx="24" cy="${y - 7}" rx="13" ry="5" fill="none" stroke="${luz}" stroke-width="2"/>`;
    }).join('');
    return Nucleo.dibujo(`<svg class="sm-torre" viewBox="0 0 48 ${alto}" width="48" height="${alto}" aria-hidden="true">${discos}</svg>`);
  }

  Nucleo.estilo('sm-estilo', `
.sm{position:absolute;inset:0;display:grid;padding:9px 8px 16px;gap:5px;grid-template:"banca" minmax(0,1.15fr) "lema" 24px "resto" minmax(0,var(--resto,0fr)) "yo" auto/minmax(0,1fr)}
.sm.sm-banco{grid-template:"lema" 24px "resto" minmax(0,1fr) "yo" auto/minmax(0,1fr)}
.sm.sm-mira-solo{grid-template:"banca" minmax(0,1fr) "lema" 24px "resto" minmax(0,var(--resto,1fr))/minmax(0,1fr)}
.sm-lema{grid-area:lema;width:min(100%,440px);height:34px;justify-self:center;overflow:visible;pointer-events:none}
.sm-lema path{fill:none;stroke:rgb(255 226 150/.5);stroke-width:1.5}
.sm-lema text{fill:#ffe5a3;font:750 13.5px/1 var(--display);letter-spacing:.02em}
.sm-banca{grid-area:banca;min-height:0;display:grid}
.sm-resto{grid-area:resto;min-height:0;display:grid;gap:5px;grid-template-columns:repeat(var(--columnas,1),minmax(0,1fr));grid-auto-rows:minmax(0,1fr)}
.sm-yo{grid-area:yo;display:grid;gap:6px;min-width:0}
.sm-puesto{position:relative;min-width:0;min-height:0;display:grid;grid-template:"cartas pila" minmax(0,1fr) "pie pie" 20px/minmax(0,1fr) auto;border-radius:13px;padding:4px 6px 3px;background:rgb(40 22 0/.2);box-shadow:inset 0 0 0 1.5px rgb(255 232 170/.24)}
.sm-puesto.sm-turno{box-shadow:inset 0 0 0 2.5px #ffd668,0 0 16px rgb(255 214 104/.4);background:rgb(255 214 104/.15)}
.sm-puesto.sm-es-banca{background:radial-gradient(90% 120% at 50% 0,rgb(255 218 120/.26),transparent 75%),rgb(46 20 4/.42);box-shadow:inset 0 0 0 2px #dba53a,inset 0 0 0 4px rgb(46 20 4/.6),inset 0 0 0 5px rgb(219 165 58/.45)}
.sm-puesto.sm-es-banca.sm-turno{box-shadow:inset 0 0 0 3px #ffd668,0 0 20px rgb(255 214 104/.55)}
.sm-puesto.sm-fuera{opacity:.45}
.sm-cartas{grid-area:cartas;position:relative;display:flex;align-items:center;justify-content:center;min-width:0;min-height:0}
.sm-cartas .naipe+.naipe{margin-left:calc(var(--paso,20px) - var(--naipe))}
.sm-pasado .sm-cartas .naipe{filter:grayscale(.85) brightness(.72)}
.sm-siete .sm-cartas .naipe{box-shadow:0 0 0 2px #ffd668,0 0 16px rgb(255 214 104/.8)}
.sm-cifra{display:none}
.sm-mini .sm-cifra{position:absolute;inset:0;display:grid;grid-template-rows:1.1fr 1fr;place-items:center;padding:1px 1px 3px;border-radius:5px;background:linear-gradient(175deg,#fffaf0,#f7ead0);color:var(--tinta);box-shadow:inset 0 0 0 1.5px var(--tinta);font:800 calc(var(--naipe)*.52)/1 var(--display);letter-spacing:-.05em}
.sm-cifra .naipe-palo{height:100%;width:auto;max-width:86%}
.sm-pila{grid-area:pila;align-self:end;display:grid;justify-items:center;min-width:0}
.sm-pila:empty{display:none}
.sm-torre{width:clamp(26px,8.4cqw,46px);height:auto;filter:drop-shadow(0 3px 3px rgb(0 0 0/.4))}
.sm-pila b{font:800 .84rem/1 var(--display);background:#2a1a08;color:#ffe3a0;border-radius:99px;padding:3px 7px;margin-top:-4px;z-index:1;font-variant-numeric:tabular-nums}
.sm-pie{grid-area:pie;display:flex;align-items:center;justify-content:space-between;gap:4px;min-width:0;font-size:.76rem;font-weight:700}
.sm-pie>span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.sm-total{flex:none;border-radius:99px;padding:3px 7px;background:#fff6df;color:#38230a;font:800 .84rem/1 var(--display);font-variant-numeric:tabular-nums}
.sm-total:empty{display:none}
.sm-check{flex:none;margin-inline-end:auto;display:grid;place-items:center;width:17px;height:17px;border-radius:50%;background:#ffe3a0;color:#38230a}
.sm-pasado .sm-total{background:#b3261e;color:#fff}
.sm-siete .sm-total{background:linear-gradient(#ffe89a,#eeb038)}
.sm-corona{display:inline-flex;gap:4px;align-items:center;color:#ffe3a0}
.sm-corona svg{flex:none}
.sm-mini .sm-check{position:absolute;left:3px;top:3px;z-index:3}
.sm-tapada .sm-cifra{display:none}
.sm-mini .sm-tapada .sm-cifra{display:block;padding:2px 3px;font-size:calc(var(--naipe)*.36)}
.sm-mini .sm-tapada .sm-cifra svg{display:none}
.sm-sello{position:absolute;z-index:6;right:4px;top:8px;rotate:-7deg;padding:5px 9px;border-radius:9px;white-space:nowrap;font:800 .82rem/1 var(--display);color:#fff;background:#8f1d17;box-shadow:0 0 0 2px #fff4e0,0 5px 12px rgb(0 0 0/.45);pointer-events:none}
.sm-sello:empty{display:none}
.sm-yo .sm-sello{right:12px;top:14px;font-size:1.05rem}
.sm-firme .sm-cartas{opacity:.86}
.sm-lleno-aforo .sm-lema{display:none}
.sm.sm-lleno-aforo{grid-template:"banca" minmax(0,1fr) "resto" minmax(0,var(--resto,0fr)) "yo" auto/minmax(0,1fr)}
.sm.sm-lleno-aforo.sm-banco{grid-template:"resto" minmax(0,1fr) "yo" auto/minmax(0,1fr)}
.sm.sm-lleno-aforo.sm-mira-solo{grid-template:"banca" minmax(0,1fr) "resto" minmax(0,var(--resto,1fr))/minmax(0,1fr)}
.sm-lleno-aforo .sm-yo{gap:4px}
.sm-lleno-aforo .sm-resto .sm-torre{width:20px}
.sm-sello[data-tono=oro]{background:linear-gradient(#ffe89a,#e9a52c);color:#3a2202}
.sm-sello[data-tono=gana]{background:#176b3f}
.sm-sello[data-tono=calma]{background:#33291c}
.sm-mazo{position:absolute;left:12px;top:50%;translate:0 -62%;width:var(--mazo,30px);aspect-ratio:200/308;pointer-events:none}
.sm-mazo .naipe{position:absolute;inset:0;width:100%}
.sm-mazo .naipe:nth-child(2){translate:-1.5px -2px}
.sm-mazo .naipe:nth-child(3){translate:-3px -4px}
.sm-yo .sm-puesto{height:var(--mio);grid-template-rows:minmax(0,1fr) 20px;padding:6px 10px 4px}
.sm-yo .sm-pie{font-size:.84rem}
.sm-yo .sm-pila .sm-torre{width:52px}
.sm .sm-tapada{position:relative;isolation:isolate;flex:none;width:var(--naipe);aspect-ratio:200/308;min-height:0;padding:0;border:0;background:none;border-radius:7.5%/4.9%;touch-action:none;cursor:pointer;-webkit-touch-callout:none;user-select:none;-webkit-user-select:none}
.sm .sm-tapada:hover{background:none}
.sm .sm-tapada:active{transform:none}
.sm .sm-tapada:focus-visible{outline:3px solid #fff;outline-offset:2px}
.sm-tapada .naipe{position:absolute;inset:0;margin:0!important}
.sm-tapa{position:absolute;inset:0;z-index:2;transition:transform .24s cubic-bezier(.2,1.2,.4,1);transform-origin:80% 90%;filter:drop-shadow(-1px -1px 2px rgb(0 0 0/.35))}
.sm-tapa .naipe{clip-path:polygon(58% 0,100% 0,100% 100%,0 100%,0 38%);box-shadow:none}
.sm-tapa::after{content:"";position:absolute;inset:0;background:linear-gradient(128deg,transparent 24%,#cbb98f 27%,#fffaf0 36%,#e9dbb8 46%);clip-path:polygon(58% 0,0 38%,50% 33%)}
.sm .sm-tapada.sm-mirando{z-index:5}
.sm-mirando .sm-tapa{transform:translate(34%,40%) rotate(15deg)}
.sm-tapada+.naipe{margin-left:calc(var(--paso,20px) - var(--naipe))}
.sm-regla{position:relative;height:26px;border-radius:99px;background:#2b1804;box-shadow:inset 0 2px 5px rgb(0 0 0/.6),0 1px 0 rgb(255 255 255/.2);overflow:hidden}
.sm-regla i{position:absolute;inset:3px auto 3px 3px;width:calc((100% - 6px)*var(--parte,0));border-radius:99px;background:linear-gradient(180deg,#ffe9a6,#e59c2a);transition:width .4s cubic-bezier(.2,1.2,.4,1)}
.sm-regla.sm-tope i{background:linear-gradient(180deg,#fff7cf,#ffc832);box-shadow:0 0 14px #ffd668}
.sm-regla.sm-roto i{background:linear-gradient(180deg,#f07561,#a5231a)}
.sm-regla ol{position:absolute;inset:0 3px;margin:0;padding:0;list-style:none;display:grid;grid-template-columns:repeat(14,1fr) 1.9fr;align-items:center}
.sm-regla li{font:750 .76rem/1 var(--display);text-align:end;padding-right:5px;color:#ffe3a0}
.sm-regla li.sm-lleno{color:#3a2202}
.sm-regla.sm-roto li{color:#fff}
.sm-mandos{display:flex;gap:7px;align-items:center;justify-content:center;min-height:52px}
.sm-mandos p{margin:0;font:650 .92rem/1.25 var(--t-font);text-align:center;text-wrap:balance;min-width:0;flex:1}
.sm-mandos .sm-espera{font-size:.84rem;font-weight:600}
.sm-mandos .mz-boton{min-height:50px;flex:1;min-width:0;padding-inline:8px;font-size:.96rem;white-space:nowrap}
.sm .sm-poner{flex:none;width:46px;height:50px;min-height:0;padding:0;border:0;border-radius:50%;background:none;display:grid;place-items:center;filter:drop-shadow(0 3px 3px rgb(0 0 0/.45))}
.sm .sm-poner:hover{background:none}
.sm .sm-poner:disabled{opacity:.35}
.sm .sm-poner:focus-visible{outline:3px solid #fff}
.sm .sm-quitar{border:0;background:none;padding:0 6px;min-width:58px;min-height:48px;display:grid;justify-items:center;align-content:end;color:inherit}
.sm .sm-quitar:hover{background:none}
.sm-hueco{width:56px;height:56px;border-radius:50%;border:2px dashed rgb(255 226 150/.65);display:grid;place-items:center;color:#ffe3a0;font:700 .72rem/1.1 var(--t-font);text-align:center}
@media (prefers-reduced-motion:no-preference){.sm-nervio{animation:sm-tiembla .13s linear infinite}}
@keyframes sm-tiembla{25%{rotate:-2.4deg}75%{rotate:2.4deg}}
@container (max-height:380px) and (orientation:landscape){
.sm,.sm.sm-banco{padding:7px;gap:5px;grid-template:"banca yo" minmax(0,1fr) "resto yo" minmax(0,var(--resto,0fr))/minmax(0,1.32fr) minmax(0,1fr)}
.sm.sm-banco{grid-template:"resto yo" minmax(0,1fr)/minmax(0,1.32fr) minmax(0,1fr)}
.sm.sm-mira-solo{grid-template:"banca" minmax(0,1fr) "resto" minmax(0,var(--resto,1fr))/minmax(0,1fr)}
.sm-lema{display:none}
.sm-yo{grid-template-rows:minmax(0,1fr) 24px auto}
.sm-yo .sm-puesto{height:auto}
.sm-mandos{flex-wrap:wrap;min-height:104px;align-content:center}
.sm-mandos .mz-boton{flex:1 1 100%;min-height:46px}
.sm-mandos{gap:5px}.sm .sm-poner{width:auto;flex:0 1 36px;height:44px}.sm-poner svg{width:100%;height:auto}
.sm-mandos p{flex:1 1 100%}
.sm-regla li{padding-right:1px;font-size:.7rem}.sm-regla li:nth-child(14){visibility:hidden}
.sm-aforo .sm-resto .sm-puesto{grid-template:"cartas" minmax(0,1fr) "pila" 20px "pie" 18px/minmax(0,1fr);row-gap:2px;padding:4px 5px 2px}
.sm-aforo .sm-resto .sm-pila{display:flex;align-items:center;justify-self:start;align-self:center;gap:2px}
.sm-aforo .sm-resto .sm-pila:empty{display:none}
.sm-aforo .sm-resto .sm-torre{width:16px}
.sm-aforo .sm-resto .sm-pila b{margin:0;padding:3px 5px;font-size:.76rem}
.sm-aforo .sm-resto .sm-total{position:absolute;right:4px;bottom:22px;padding:3px 5px;font-size:.76rem}
}
@container (max-height:380px) and (orientation:landscape) and (max-width:500px){.sm-aforo .sm-resto .sm-torre{display:none}}
@container (min-width:700px) and (min-height:420px){
.sm{padding:14px 12%}.sm-yo{width:min(100%,620px);justify-self:center}.sm-banca{width:min(100%,520px);justify-self:center}.sm-torre{width:40px}.sm-resto{justify-self:center;width:100%}
}
`);

  Mesa.registrar('sieteymedia', {
    sinRotulo: true,
    opciones: [
      { id: 'chips', tipo: 'eleccion', etiqueta: T['sieteymedia.o.chips'], valores: [50, 100, 200].map((n) => ({ valor: n, etiqueta: String(n) })), inicial: 100 },
      { id: 'maxBet', tipo: 'eleccion', etiqueta: T['sieteymedia.o.maxBet'], valores: [5, 10, 20].map((n) => ({ valor: n, etiqueta: String(n) })), inicial: 10 },
      { id: 'laps', tipo: 'eleccion', etiqueta: T['sieteymedia.o.laps'], ayuda: T['sieteymedia.o.laps.a'], valores: [1, 2, 3].map((n) => ({ valor: n, etiqueta: String(n) })), inicial: 2 },
      { id: 'bank', tipo: 'eleccion', etiqueta: T['sieteymedia.o.bank'], ayuda: T['sieteymedia.o.bank.a'], valores: ['rotate', 'seven'].map((cual) => ({ valor: cual, etiqueta: T[`sieteymedia.o.bank.${cual}`] })), inicial: 'rotate' },
    ],
    motivos: { finished: T['sieteymedia.m.finished'], abandoned: T['sieteymedia.m.abandoned'] },
    errores: Object.fromEntries(['bet_first', 'bad_amount', 'not_now'].map((codigo) => [codigo, T[`sieteymedia.e.${codigo}`]])),
    estado: (foto, api) => (!foto.view || foto.status !== 'playing' ? '' : foto.view.phase === 'between' ? T['sieteymedia.s.entre'] : api.meToca ? T[`sieteymedia.s.${foto.view.phase}`] ?? '' : ''),

    montar(raiz, api) {
      const { el, fx, texto, yo } = api;
      const zona = (clase, ...dentro) => el('div', { class: clase }, dentro);
      const lema = Nucleo.dibujo('<svg class="sm-lema" viewBox="0 0 340 34" aria-hidden="true"><path d="M8 8Q170 36 332 8"/><path id="sm-arco" d="M8 1Q170 29 332 1" style="stroke:none"/><text text-anchor="middle"><textPath href="#sm-arco" startOffset="50%"></textPath></text></svg>');
      lema.querySelector('textPath').textContent = T['sieteymedia.lema'];
      const banca = zona('sm-banca');
      const resto = zona('sm-resto');
      const regla = el('div', { class: 'sm-regla', role: 'img' }, el('i'), el('ol', { 'aria-hidden': 'true' }, Array.from({ length: 15 }, (_nada, i) => el('li', {}, i === 14 ? '7½' : i % 2 ? String((i + 1) / 2) : ''))));
      const mandos = el('div', { class: 'sm-mandos' });
      const mio = zona('sm-yo', regla, mandos);
      const mazo = el('div', { class: 'sm-mazo', 'aria-hidden': 'true' }, [0, 1, 2].map(() => Baraja.dorso()));
      const caja = el('div', { class: 'sm' }, banca, lema, resto, mio);
      raiz.append(caja);

      const puestos = new Map();
      let vista = null;
      let modelo = [];
      let bancaDe = -1;
      let montada = '';
      let apuesta = 0;
      let anterior = 0;
      let ocupada = false;
      let animando = false;
      let leido = 0;
      let suelta = 0;

      const nombre = (i) => (i === yo ? T['sieteymedia.tu'] : api.nombre(i));
      const puedo = () => api.meToca && !ocupada && !animando;
      const juego = () => vista && yo !== null && modelo[yo]?.cartas.length > 0;

      async function mandar(accion) {
        if (!puedo()) return;
        ocupada = true;
        mandar.foco = mandos.contains(document.activeElement);
        repasar();
        if (!(await api.actuar(accion))) {
          ocupada = false;
          repasar();
        }
      }

      function crear(seat) {
        const partes = { cartas: zona('sm-cartas'), pila: zona('sm-pila'), nombre: el('span'), total: el('b', { class: 'sm-total' }), sello: el('div', { class: 'sm-sello' }), firme: el('span', { class: 'sm-check', role: 'img', 'aria-label': T['sieteymedia.planta'] }, api.icono('visto', { tam: 12, grosor: 3.4 })) };
        partes.nodo = el('div', { class: 'sm-puesto', role: 'group', data: { puesto: seat } }, partes.cartas, partes.pila, el('div', { class: 'sm-pie' }, partes.nombre, partes.firme, partes.total), partes.sello);
        puestos.set(seat, partes);
        return partes;
      }

      function sentar() {
        const clave = `${bancaDe}/${vista.players.length}`;
        if (clave === montada) return;
        montada = clave;
        vista.players.forEach(({ seat }) => puestos.get(seat) ?? crear(seat));
        const orden = Nucleo.lugares(vista.players.length, yo).map(({ asiento }) => asiento);
        if (yo === null) orden.push(...vista.players.map(({ seat }) => seat).filter((seat) => !orden.includes(seat)));
        const demas = orden.filter((seat) => seat !== bancaDe && seat !== yo);
        banca.replaceChildren(...(bancaDe === yo ? [] : [puestos.get(bancaDe).nodo]));
        resto.replaceChildren(...demas.map((seat) => puestos.get(seat).nodo));
        if (yo !== null) mio.prepend(puestos.get(yo).nodo);
        else mio.remove();
        puestos.get(bancaDe).nodo.append(mazo);
        const columnas = demas.length <= 3 ? demas.length : demas.length === 4 ? 2 : demas.length <= 6 ? 3 : 4;
        const filas = Math.ceil(demas.length / Math.max(1, columnas));
        caja.classList.toggle('sm-banco', bancaDe === yo);
        caja.classList.toggle('sm-mira-solo', yo === null);
        caja.style.setProperty('--resto', demas.length ? `${filas * 0.95}fr` : '0px');
        resto.style.setProperty('--columnas', Math.max(1, columnas));
        puestos.forEach(({ nodo, nombre: rotulo }, seat) => {
          nodo.classList.toggle('sm-es-banca', seat === bancaDe);
          rotulo.className = seat === bancaDe ? 'sm-corona' : '';
          rotulo.replaceChildren(...(seat === bancaDe ? [api.icono('corona', { tam: 14 }), seat === yo ? T['sieteymedia.eresbanca'] : texto('sieteymedia.banca', { quien: nombre(seat) })] : [nombre(seat)]));
        });
      }

      function medir() {
        const alto = caja.clientHeight;
        const lleno = vista?.players.length > 5 && alto < 520;
        caja.classList.toggle('sm-lleno-aforo', lleno && alto > 380);
        caja.classList.toggle('sm-aforo', vista?.players.length > 5);
        mio.style.setProperty('--mio', `${Math.round(lleno ? 98 : Math.min(230, Math.max(116, alto * 0.3)))}px`);
        puestos.forEach(({ nodo, cartas }, seat) => {
          if (!nodo.isConnected) return;
          const total = modelo[seat]?.cartas.length ?? 0;
          const ancho = cartas.clientWidth - (seat === bancaDe && seat !== yo ? 0 : 4);
          const baraja = Math.floor(Math.min(46, cartas.clientHeight / 1.75));
          const margen = seat === bancaDe ? baraja + 16 : 0;
          nodo.style.setProperty('--mazo', `${baraja}px`);
          const naipe = Math.floor(Math.max(18, Math.min(116, (cartas.clientHeight - 2) / 1.55, cartas.clientWidth * 0.46, (ancho - margen) / (1 + 0.32 * Math.max(0, total - 1)))));
          nodo.style.setProperty('--naipe', `${naipe}px`);
          cartas.style.paddingLeft = margen ? `${margen}px` : '';
          nodo.style.setProperty('--paso', `${Math.max(7, Math.min(naipe * 0.66, total > 1 ? (ancho - margen - naipe) / (total - 1) : naipe)).toFixed(1)}px`);
          nodo.classList.toggle('sm-mini', naipe < 48);
        });
      }

      function vestir(naipe, carta) {
        const [palo, tinta] = VISTAS[carta[0]];
        naipe.style.setProperty('--tinta', tinta);
        naipe.append(el('span', { class: 'sm-cifra', 'aria-hidden': 'true' }, carta.slice(1), Baraja.simbolo(palo, 20)));
        return naipe;
      }

      function asomada(carta) {
        const boton = el('button', { type: 'button', class: 'sm-tapada', 'aria-label': texto('sieteymedia.tapada', { carta: Baraja.nombre(carta) }), data: { carta, sm: 'tapada' } }, vestir(Baraja.carta(carta, { clave: false }), carta), el('span', { class: 'sm-tapa' }, Baraja.dorso()));
        boton.firstChild.setAttribute('aria-hidden', 'true');
        const abrir = () => {
          clearTimeout(suelta);
          api.sonar('coger');
          boton.classList.add('sm-mirando');
        };
        const cerrar = (espera) => {
          clearTimeout(suelta);
          suelta = setTimeout(() => boton.classList.remove('sm-mirando'), espera);
        };
        boton.addEventListener('pointerdown', abrir);
        for (const tipo of ['pointerup', 'pointercancel', 'pointerleave']) boton.addEventListener(tipo, () => boton.classList.contains('sm-mirando') && cerrar(650));
        boton.addEventListener('click', (evento) => {
          if (evento.detail) return;
          abrir();
          cerrar(1800);
        });
        return boton;
      }

      const naipeDe = (seat, carta, i) => {
        const nodo = i === 0 && seat === yo && !modelo[seat].vista && carta ? asomada(carta) : carta ? vestir(Baraja.carta(carta, { clave: false }), carta) : Baraja.dorso();
        nodo.dataset.fx = `sm-${seat}-${i}`;
        nodo.dataset.es = `${nodo.classList.contains('sm-tapada') ? 't' : ''}${carta}`;
        return nodo;
      };

      function sellar(seat, mensaje, tono = '') {
        const { sello } = puestos.get(seat);
        sello.textContent = mensaje;
        sello.dataset.tono = tono;
      }

      function componer() {
        sentar();
        modelo.forEach((dato, seat) => {
          const { nodo, cartas, pila: monton, total, firme } = puestos.get(seat);
          const quiere = dato.cartas.map((carta, i) => `${i === 0 && seat === yo && !dato.vista && carta ? 't' : ''}${carta}`);
          quiere.forEach((es, i) => {
            const hay = cartas.children[i];
            if (hay?.dataset.es === es) return;
            const nuevo = naipeDe(seat, dato.cartas[i], i);
            if (hay) hay.replaceWith(nuevo);
            else cartas.append(nuevo);
          });
          while (cartas.children.length > quiere.length) cartas.lastChild.remove();
          const visible = suma(dato.cartas);
          const oculta = dato.cartas.includes(null);
          total.textContent = !dato.cartas.length ? '' : seat === yo || !oculta ? cifra(visible) : dato.cartas.length > 1 ? `?+${cifra(visible)}` : '?';
          nodo.classList.toggle('sm-pasado', dato.estado === 'bust');
          nodo.classList.toggle('sm-siete', dato.estado === 'seven');
          nodo.classList.toggle('sm-fuera', !dato.cartas.length && dato.fichas === 0);
          nodo.setAttribute('aria-label', `${nombre(seat)}. ${dato.cartas.map((carta) => (carta ? Baraja.nombre(carta) : T['sieteymedia.oculta'])).join(', ')}. ${dato.apuesta ? texto('sieteymedia.apuesta', { n: dato.apuesta }) : ''}`);
          if (seat === yo && vista.phase === 'bets' && dato.estado === 'betting' && !animando) {
            monton.dataset.n = '';
            monton.replaceChildren(el('button', { type: 'button', class: 'sm-quitar', disabled: !apuesta, data: { sm: 'quitar' }, 'aria-label': texto('sieteymedia.quitar', { n: apuesta }), onclick: () => {
              apuesta = 0;
              api.sonar('ficha');
              repasar();
            } }, apuesta ? [pila(apuesta), el('b', {}, String(apuesta))] : el('span', { class: 'sm-hueco' }, T['sieteymedia.aqui'])));
          } else if (monton.dataset.n !== String(dato.apuesta)) {
            monton.dataset.n = String(dato.apuesta);
            monton.replaceChildren(...(dato.apuesta ? [pila(dato.apuesta), el('b', {}, String(dato.apuesta))] : []));
          }
          if (dato.gana !== null) sellar(seat, dato.gana > 0 ? `+${dato.gana}` : dato.gana < 0 ? `−${-dato.gana}` : '0', dato.gana > 0 ? 'gana' : dato.gana < 0 ? '' : 'calma');
          else if (dato.estado === 'bust') sellar(seat, T['sieteymedia.pasa']);
          else if (dato.estado === 'seven') sellar(seat, '¡7½!', 'oro');
          else sellar(seat, dato.anuncia ? T['sieteymedia.planta'] : '', 'calma');
          nodo.classList.toggle('sm-firme', dato.estado === 'stood');
          firme.style.display = dato.estado === 'stood' ? '' : 'none';
          if (seat === yo) {
            regla.style.visibility = dato.cartas.length ? '' : 'hidden';
            regla.style.setProperty('--parte', visible >= 7.5 ? 1 : (visible * 2) / 15.9);
            regla.classList.toggle('sm-tope', visible === 7.5);
            regla.classList.toggle('sm-roto', visible > 7.5);
            regla.setAttribute('aria-label', texto('sieteymedia.llevas', { n: cifra(visible) }));
            regla.querySelectorAll('li').forEach((marca, i) => marca.classList.toggle('sm-lleno', (i + 1) / 2 <= visible));
          }
        });
        medir();
      }

      const boton = (accion, rotulo, clase, alPulsar, extra = {}) => el('button', { type: 'button', class: `mz-boton ${clase}`, data: { sm: accion }, onclick: alPulsar, ...extra }, rotulo);

      function resumen() {
        const { status, gain } = vista.last.rows.find(({ seat }) => seat === yo) ?? {};
        if (gain === undefined) return '';
        if (!gain) return T['sieteymedia.r.igual'];
        return texto(gain > 0 ? 'sieteymedia.r.gana' : status === 'bust' && yo !== vista.last.bank ? 'sieteymedia.r.pasado' : 'sieteymedia.r.pierde', { n: Math.abs(gain) });
      }

      function repasar() {
        if (!vista || yo === null) return;
        const foco = mandos.contains(document.activeElement) ? document.activeElement.dataset.sm : null;
        const { phase } = vista;
        const activo = puedo();
        let dentro = [];
        if (phase === 'bets' && activo) {
          const tope = vista.legal[0].amount.max;
          apuesta = Math.min(apuesta, tope);
          dentro = [...FICHAS.filter((n) => n <= vista.options.maxBet).reverse().map((n) => el('button', { type: 'button', class: 'sm-poner', disabled: apuesta >= tope, data: { sm: `f${n}` }, 'aria-label': texto('sieteymedia.sumar', { n }), onclick: (evento) => {
            const hueco = puestos.get(yo).pila;
            const desde = fx.centro(evento.currentTarget);
            apuesta = Math.min(tope, apuesta + n);
            api.sonar('ficha');
            api.vibrar(8);
            repasar();
            void fx.volar(ficha(n, 40), desde, hueco, { arco: 0.3, apagar: true });
          } }, ficha(n, 46))), boton('apostar', apuesta ? texto('sieteymedia.apostar', { n: apuesta }) : T['sieteymedia.pon'], 'mz-oro', () => {
            anterior = apuesta;
            void mandar({ type: 'bet', amount: apuesta });
          }, { disabled: !apuesta })];
          componerMio();
        } else if ((phase === 'players' || phase === 'bank') && activo) {
          dentro = [boton('plantarse', T['sieteymedia.plantarme'], '', () => void mandar({ type: 'stand' })), boton('pedir', T['sieteymedia.pedir'], 'mz-oro', () => void mandar({ type: 'hit' }))];
        } else if (phase === 'between' && !animando) {
          const pie = pieDeMano();
          if (mandos.querySelector(`[data-sm=${pie.dataset.sm}]`)?.textContent === pie.textContent) return;
          const cuenta = resumen();
          dentro = [cuenta ? el('p', {}, cuenta) : null, pie].filter(Boolean);
        } else if (!animando && phase !== 'over') {
          const turno = vista.turn[0];
          dentro = [el('p', {}, !juego() ? T['sieteymedia.sinfichas'] : phase === 'bets' ? T[bancaDe === yo ? 'sieteymedia.esperabanca' : 'sieteymedia.espera'] : turno === undefined || turno === yo ? '' : texto(turno === bancaDe ? 'sieteymedia.juegabanca' : 'sieteymedia.juega', { quien: api.nombre(turno) }))];
        }
        mandos.replaceChildren(...dentro);
        if (foco || mandar.foco) (mandos.querySelector(`[data-sm="${foco}"]:not(:disabled)`) ?? mandos.querySelector('[data-sm=esperando]') ?? (activo ? mandos.querySelector('.mz-oro:not(:disabled)') : null))?.focus({ preventScroll: true });
        if (activo) mandar.foco = false;
        puestos.forEach(({ nodo }, seat) => nodo.classList.toggle('sm-turno', ['bets', 'players', 'bank'].includes(phase) && vista.turn.includes(seat)));
      }

      function componerMio() {
        if (modelo[yo]) componer();
      }

      const listos = () => (vista.phase === 'between' ? vista.ready ?? [] : []);
      const alListo = (seat) => (listos().includes(seat) ? el('span', { data: { sm: 'listo' } }, api.icono('visto', { tam: 12, grosor: 3.4, etiqueta: T['sieteymedia.listo'] })) : null);

      function pieDeMano() {
        if (vista.phase !== 'between') return null;
        const puede = () => api.foto.view?.legal.some(({ type }) => type === 'continue');
        if (yo !== null && puede()) {
          return el('button', { type: 'button', class: 'mz-boton mz-oro', data: { sm: 'seguir' }, onclick: async (evento) => {
            const pulsado = evento.currentTarget;
            if (!puede()) return;
            pulsado.disabled = true;
            leido = 0;
            if (!(await api.actuar({ type: 'continue' }))) pulsado.disabled = false;
          } }, T['sieteymedia.seguir']);
        }
        const faltan = vista.ready ? vista.players.filter(({ seat, left, out }) => !left && !out && !vista.ready.includes(seat) && !api.foto.seats[seat]?.bot).map(({ seat }) => api.nombre(seat)) : [];
        const mensaje = !faltan.length ? T['sieteymedia.sigue'] : faltan.length > 3 ? texto('sieteymedia.esperan', { n: faltan.length }) : texto('sieteymedia.esperando', { quienes: new Intl.ListFormat(document.documentElement.lang || 'es').format(faltan) });
        return el('p', { class: 'sm-espera', role: 'status', tabindex: '-1', data: { sm: 'esperando' } }, mensaje);
      }

      function marcar() {
        vista.players.forEach(({ seat, chips }) => marcaDe(seat, chips));
      }

      function marcaDe(seat, chips) {
        const voz = texto('sieteymedia.fichas', { n: chips });
        api.marcas(seat, { nodo: Nucleo.el('span', { style: { display: 'contents' } }, alListo(seat), el('span', { title: voz }, ficha(10, 13), el('i', { style: { 'font-style': 'normal' } }, String(chips)), el('span', { class: 'mz-voz' }, voz))) });
      }

      const ponerModelo = () => {
        modelo = vista.players.map(({ seat, chips, bet, status, gain, shown, total }) => {
          const cartas = shown.slice();
          if (seat === yo && vista.mine && cartas.length) cartas[0] = vista.mine.hidden;
          const cerrada = vista.phase === 'between' || vista.phase === 'over';
          return { cartas, vista: total !== null, apuesta: cerrada ? 0 : status === 'bust' ? 0 : bet, estado: status, gana: cerrada && status ? gain : null, fichas: chips };
        });
        bancaDe = vista.bank;
      };

      async function fichasDe(cuanto, desde, hasta, retraso = 0) {
        if (!cuanto) return;
        await Promise.all(partir(cuanto).slice(0, 5).map((valor, i) => fx.volar(ficha(valor, 32), desde, hasta, { arco: 0.22 + i * 0.05, retraso: retraso + i * 55, apagar: true })));
      }

      async function repartir() {
        api.sonar('barajar');
        const cartas = modelo.map((dato) => dato.cartas);
        modelo.forEach((dato) => Object.assign(dato, { cartas: [], apuesta: 0, gana: null }));
        componer();
        await fx.flip(raiz, () => {
          modelo.forEach((dato, i) => (dato.cartas = cartas[i].slice(0, 1)));
          componer();
        }, { entra: mazo, escalonado: 70, arco: 0.16 });
      }

      async function pedir({ seat, card }) {
        const dato = modelo[seat];
        const llevaba = suma(dato.cartas);
        const tenso = llevaba >= (dato.cartas.includes(null) ? 4 : 5);
        api.sonar('carta');
        await fx.flip(raiz, () => {
          dato.cartas = [...dato.cartas, null];
          componer();
        }, { entra: mazo, arco: 0.2, muelle: 'vivo' });
        const naipe = puestos.get(seat).cartas.lastChild;
        if (tenso) {
          naipe.classList.add('sm-nervio');
          for (let i = 0; i < 3; i++) {
            api.sonar('tic');
            await fx.pausa(150);
          }
          naipe.classList.remove('sm-nervio');
        }
        await Baraja.descubrir(naipe, card);
        naipe.dataset.fx = `sm-${seat}-${dato.cartas.length - 1}`;
        naipe.dataset.es = card;
        vestir(naipe, card);
        dato.cartas = [...dato.cartas.slice(0, -1), card];
        componer();
        api.anunciar(texto('sieteymedia.a.pide', { quien: nombre(seat), carta: Baraja.nombre(card) }));
      }

      async function ensenar({ seat, cards }, retraso = 0) {
        const dato = modelo[seat];
        if (dato.vista) return;
        if (retraso) await fx.pausa(retraso);
        const naipe = puestos.get(seat).cartas.firstChild;
        api.sonar('voltear');
        await fx.voltear(naipe, () => {
          dato.vista = true;
          dato.cartas = [cards[0], ...dato.cartas.slice(1)];
          if (seat === yo) {
            naipe.querySelector('.sm-tapa')?.remove();
            return;
          }
          const cara = vestir(Baraja.carta(cards[0], { clave: false }), cards[0]);
          naipe.classList.remove('naipe-dorso');
          naipe.replaceChildren(...cara.childNodes);
          naipe.style.cssText += cara.style.cssText;
        });
        componer();
      }

      async function pasarse({ seat, total }) {
        const { nodo, sello } = puestos.get(seat);
        const dato = modelo[seat];
        dato.estado = 'bust';
        componer();
        api.sonar(seat === yo ? 'derrota' : 'comer');
        if (seat === yo) api.vibrar([60, 40, 120]);
        api.anunciar(texto('sieteymedia.a.pasa', { quien: nombre(seat), n: cifra(total) }));
        void fx.animar(sello, [{ opacity: 0, scale: 2.4 }, { opacity: 1, scale: 1 }], { muelle: 'rebote' });
        fx.particulas('polvo', nodo, { cuantas: 18 });
        await fx.sacudir(nodo, 9);
        if (seat === bancaDe) return;
        const debe = dato.apuesta;
        const desde = fx.centro(puestos.get(seat).pila);
        dato.apuesta = 0;
        componer();
        api.sonar('ficha');
        await fichasDe(debe, desde, puestos.get(bancaDe).nombre);
      }

      async function clavar({ seat }) {
        const { nodo, sello } = puestos.get(seat);
        modelo[seat].estado = 'seven';
        componer();
        api.sonar('victoria');
        api.vibrar([20, 30, 20, 30, 90]);
        api.anunciar(texto('sieteymedia.a.siete', { quien: nombre(seat) }));
        void fx.onda(nodo, { color: '#ffd668', tam: 200 });
        fx.particulas('chispas', nodo, { cuantas: 44, fuerza: 1.2 });
        fx.particulas('confeti', nodo, { cuantas: 46, fuerza: 0.8 });
        void fx.animar(sello, [{ opacity: 0, scale: 3 }, { opacity: 1, scale: 1 }], { muelle: 'rebote' });
        await api.cinta(T['sieteymedia.siete'], { ms: 560 });
      }

      async function pagar() {
        const { rows, bank } = vista.last;
        const tesoro = puestos.get(bank).nombre;
        const pierden = rows.filter(({ seat, gain, status }) => seat !== bank && gain < 0 && status !== 'bust');
        const ganan = rows.filter(({ seat, gain }) => seat !== bank && gain > 0);
        if (pierden.length) {
          api.sonar('ficha');
          const vuelos = pierden.map(({ seat, gain }, i) => fichasDe(-gain, fx.centro(puestos.get(seat).pila), tesoro, i * 60));
          pierden.forEach(({ seat }) => (modelo[seat].apuesta = 0));
          componer();
          await Promise.all(vuelos);
        }
        if (ganan.length) {
          api.sonar('moneda');
          await Promise.all(ganan.map(({ seat, gain }, i) => fichasDe(gain, tesoro, puestos.get(seat).pila, i * 80)));
        }
        rows.forEach(({ seat, gain }) => Object.assign(modelo[seat], { gana: gain, apuesta: 0 }));
        componer();
        rows.forEach(({ seat }, i) => void fx.animar(puestos.get(seat).sello, [{ opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1 }], { muelle: 'rebote', retraso: i * 50 }));
        const mia = rows.find(({ seat }) => seat === yo);
        if (mia?.gain > 0) {
          fx.particulas('chispas', puestos.get(yo).nodo);
          api.vibrar([15, 30, 30]);
        }
        api.anunciar(rows.map(({ seat, gain }) => `${nombre(seat)}: ${gain > 0 ? '+' : ''}${gain}`).join('. '));
        await fx.pausa(350);
      }

      async function animar(eventos) {
        for (let i = 0; i < eventos.length; i++) {
          const evento = eventos[i];
          if (evento.type === 'bet') {
            const { pila: monton } = puestos.get(evento.seat);
            api.sonar('ficha');
            if (evento.seat !== yo) await fichasDe(evento.amount, api.avatar(evento.seat), monton);
            modelo[evento.seat].apuesta = evento.amount;
            componer();
            void fx.latir(monton);
          }
          if (evento.type === 'draw') await pedir(evento);
          if (evento.type === 'stand') {
            Object.assign(modelo[evento.seat], { estado: 'stood', anuncia: true });
            componer();
            api.sonar('ficha');
            await fx.animar(puestos.get(evento.seat).sello, [{ opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1 }], { muelle: 'vivo' });
            await fx.pausa(260);
          }
          if (evento.type === 'reveal') {
            const juntas = [evento];
            while (eventos[i + 1]?.type === 'reveal') juntas.push(eventos[++i]);
            await Promise.all(juntas.map((cual, orden) => ensenar(cual, orden * 90)));
          }
          if (evento.type === 'bust') await pasarse(evento);
          if (evento.type === 'seven') await clavar(evento);
          if (evento.type === 'phase' && evento.phase === 'bank') await fx.latir(puestos.get(bancaDe).nodo, 0.05);
          if (evento.type === 'score') await pagar();
        }
      }

      async function pintar(foto, eventos, { entrada }) {
        if (!foto.view) return;
        vista = foto.view;
        ocupada = false;
        const reparto = eventos.some(({ type }) => type === 'deal') || entrada;
        if (reparto && eventos.length && modelo.some(({ gana }) => gana !== null)) await fx.pausa(Math.max(0, leido - performance.now()));
        if (reparto) apuesta = anterior;
        if (eventos.length || entrada) {
          animando = true;
          if (reparto || !modelo.length) ponerModelo();
          repasar();
          if (reparto) await repartir();
          await animar(eventos.filter(({ type }) => type !== 'deal'));
          animando = false;
        }
        if (eventos.some(({ type }) => type === 'score')) leido = performance.now() + 2200;
        ponerModelo();
        componer();
        marcar();
        repasar();
      }

      return { pintar, redimensionar: medir, destruir: () => clearTimeout(suelta) };
    },
  });
}
