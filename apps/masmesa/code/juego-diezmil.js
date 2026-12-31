{
  const { cara, TINTA } = Dados;
  const PELIGRO = [0, 0.667, 0.444, 0.278, 0.157, 0.077, 0.023];

  Nucleo.estilo('dz-estilo', `
.dz{--dd-pano:#155e63;position:absolute;inset:0;display:grid;grid-template:minmax(84px,1fr) auto auto auto auto/minmax(0,1fr);gap:6px;padding:7px 6px 7px}
.dz-carrera{position:relative;display:flex;gap:4px;min-height:0;padding:19px 4px 0;border-radius:18px;background:linear-gradient(rgb(12 34 42/.55),rgb(12 34 42/.35));box-shadow:inset 0 1px 0 rgb(255 255 255/.12)}
.dz-meta{position:absolute;left:8px;right:8px;top:19px;border-top:2.5px dashed #ffd668;z-index:3}
.dz-meta b{position:absolute;right:0;bottom:2px;color:#ffd668;font:800 .76rem/1 var(--display)}
.dz-entrada{position:absolute;left:8px;color:#fff8e8;font:700 .7rem/1 var(--t-font);top:5px}
.dz-calle{flex:1 1 0;min-width:0;display:grid;grid-template:minmax(0,1fr) auto/minmax(0,1fr);gap:2px;text-align:center;color:#fff8e8;font:750 .74rem/1.1 var(--t-font)}
.dz-tubo{position:relative;justify-self:center;width:min(100%,46px);min-height:0;border-radius:10px 10px 4px 4px;background:rgb(0 0 0/.24);overflow:hidden}
.dz-lleno{position:absolute;left:0;right:0;bottom:0;height:calc(var(--p)*100%);border-radius:8px 8px 0 0;background:linear-gradient(90deg,rgb(255 255 255/.35),transparent 45%,rgb(0 0 0/.2)),var(--a);transition:height .7s cubic-bezier(.2,.9,.3,1)}
.dz-gana{position:absolute;left:0;right:0;bottom:calc(var(--p)*100%);height:calc(var(--g)*100%);background:repeating-linear-gradient(135deg,#ffd668 0 5px,#e7a92c 5px 10px);opacity:.92;transition:height .35s}
.dz-calle b{font:800 .86rem/1 var(--display);font-variant-numeric:tabular-nums}
.dz-calle span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding-bottom:4px;display:block}
.dz-calle>div:last-child{min-width:0}
.dz-calle b{display:block}
.dz-muchos{gap:3px}
.dz-muchos .dz-calle b{font-size:.74rem;letter-spacing:-.03em}
.dz-muchos .dz-calle span{font-size:.66rem;text-overflow:clip}
.dz-calle[data-turno] span{color:#ffd668}
.dz-calle[data-turno] .dz-tubo{box-shadow:0 0 0 2px #ffd668}
.dz-calle[data-fuera]{opacity:.4}
.dz-bote{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:8px;min-height:50px;color:#fff8e8}
.dz-bote>b{font:800 2.5rem/1 var(--display);font-variant-numeric:tabular-nums;letter-spacing:-.04em;text-shadow:0 3px 0 rgb(0 0 0/.35);min-width:3.4ch;text-align:center}
.dz-bote>b[data-suma]{color:#ffd668}
.dz-bote p{margin:0;font:700 .76rem/1.15 var(--t-font)}
.dz-bote p:first-child{text-align:end}
.dz-riesgo{display:grid;gap:4px}
.dz-riesgo i{display:block;height:8px;border-radius:9px;background:linear-gradient(90deg,#63d08b,#f5c83b 45%,#e8442e);position:relative;box-shadow:0 0 0 1.5px #1d1a2b}
.dz-riesgo i::after{content:"";position:absolute;left:calc(var(--r)*100%);top:-4px;width:7px;height:16px;border-radius:4px;background:#fff;box-shadow:0 0 0 2px #1d1a2b;translate:-50% 0;transition:left .3s}
.dz-dados{display:grid;grid-template:54px 60px/repeat(6,minmax(0,1fr));align-items:center;justify-items:center;padding:4px 7px}
.dz-aparte{position:absolute;inset:3px 3px auto;height:55px;border-radius:17px 17px 8px 8px;background:rgb(0 0 0/.28);box-shadow:inset 0 0 0 1.5px rgb(255 214 104/.5);display:grid;place-items:center;color:rgb(255 246 227/.8);font:700 .8rem/1 var(--t-font)}
.dz-dados[data-ocupado] .dz-aparte span{display:none}
.dz-dados .dd-dado{width:100%;height:56px;grid-column:var(--c)}
.dz-dados .dd-dado[data-sitio=aparte]{grid-row:1;height:50px}
.dz-dados .dd-dado[data-sitio=mesa]{grid-row:2}
.dz-dados .dd-dado[data-sitio=aparte] .fx-dado{filter:drop-shadow(0 0 0 #ffd668)}
.dz-dados .dd-dado[data-firme]::before,.dz-dados .dd-dado[aria-pressed=true]::before{content:"";position:absolute;width:47px;height:47px;border-radius:14px;box-shadow:0 0 0 2.5px rgb(255 214 104/.55)}
.dz-dados .dd-dado[aria-pressed=true]::before{box-shadow:0 0 0 3px #ffd668;background:rgb(255 214 104/.3)}
.dz-dados .dd-dado[data-inutil] .fx-dado{opacity:.5;filter:saturate(.5) brightness(.85)}
.dz-dados .dd-dado[hidden]{display:none}
.dz-frase{margin:0;min-height:19px;color:#fff8e8;font-weight:700;font-size:.84rem;line-height:1.15;text-align:center;text-wrap:balance;text-shadow:0 1px 2px rgb(0 0 0/.65)}
.dz-perdido .dd-dado .fx-dado{filter:grayscale(1) brightness(.7)}
@container (min-aspect-ratio:1/1){
.dz{grid-template:minmax(0,1fr) auto auto/minmax(0,1fr) minmax(150px,42cqw);gap:6px 10px;padding:6px 8px}
.dz-carrera{grid-row:1;grid-column:1}
.dz-muchos .dz-calle b{font:750 .6rem/1.1 var(--t-font);letter-spacing:-.05em}
.dz-bote{grid-row:2;grid-column:1;min-height:46px}
.dz-bote>b{font-size:2.1rem}
.dz-frase{grid-row:3;grid-column:1;min-height:34px;align-content:center}
.dz-dados{grid-row:1;grid-column:2;grid-template:repeat(2,minmax(0,1fr)) 4px repeat(2,minmax(0,1fr))/repeat(3,minmax(0,1fr));max-height:300px;align-self:stretch}
.dz-dados .dd-dado{height:100%!important;min-height:0}
.dz-dados .dd-dado[data-sitio=aparte]{grid-row:calc(1 + (var(--c) - 1 - mod(var(--c) - 1,3))/3);grid-column:calc(mod(var(--c) - 1,3) + 1)}
.dz-dados .dd-dado[data-sitio=mesa]{grid-row:calc(4 + (var(--c) - 1 - mod(var(--c) - 1,3))/3);grid-column:calc(mod(var(--c) - 1,3) + 1)}
.dz-aparte{height:calc(50% - 3px)}
.dz .dd-mando{grid-row:2/4;grid-column:2}
}
@container (min-aspect-ratio:1/1) and (max-height:400px){.dz .dz-dados .fx-dado{--d:34px!important}.dz-dados .dd-dado::before{width:42px!important;height:42px!important}}
@container (min-width:700px){.dz-calle{font-size:.95rem}.dz-calle b{font-size:1.1rem}.dz-frase{font-size:1.05rem}.dz-tubo{width:70px}.dz-bote>b{font-size:3.4rem}.dz-bote p{font-size:.95rem}}
`);

  function portada() {
    const dado = (valor, x, y, lado, giro) => `${cara(valor, x + 6, y + 9, lado, { papel: 'rgb(0 0 0/.35)', tinta: 'transparent', giro })}${cara(valor, x, y, lado, { giro })}`;
    const barra = (x, alto, tono) => `<rect x="${x}" y="${232 - alto}" width="38" height="${alto}" rx="9" fill="${tono}" stroke="${TINTA}" stroke-width="4.5"/><path d="M${x + 9} ${242 - alto}V222" stroke="rgb(255 255 255/.45)" stroke-width="6" stroke-linecap="round"/>`;
    return `<circle cx="150" cy="146" r="122" fill="rgb(255 214 130/.16)"/>${barra(52, 82, '#2f74d0')}${barra(104, 134, '#de4130')}${barra(156, 178, '#f6b81f')}${barra(208, 106, '#2b9a57')}<path d="M34 54H266" stroke="#ffd668" stroke-width="6" stroke-linecap="round" stroke-dasharray="16 13"/><path d="M175 54V12L212 24L175 37" fill="#ffd668" stroke="${TINTA}" stroke-width="4.5" stroke-linejoin="round"/>${dado(1, 26, 238, 74, -12)}${dado(5, 112, 258, 78, 6)}${dado(1, 202, 232, 70, 16)}`;
  }

  function montar(raiz, api) {
    const { el, fx, texto } = api;
    let vista = null;
    let elegidos = new Set();
    let tirada = '';
    let ocupado = false;
    let enviando = false;
    const { goal, entry } = api.foto.options;
    const cifras = (n) => n < 10000 ? String(n) : String(n).replace(/\B(?=(\d{3})+$)/g, '\u202f');
    const carrera = el('div', { class: 'dz-carrera', role: 'list', 'aria-label': texto('diezmil.carrera', { n: cifras(goal) }) }, el('span', { class: 'dz-entrada' }, entry ? texto('diezmil.entrada', { n: cifras(entry) }) : ''), el('span', { class: 'dz-meta', 'aria-hidden': 'true' }, el('b', {}, cifras(goal))));
    const calles = Array.from({ length: api.asientos }, (_nada, i) => {
      const puntos = el('b', {}, '0');
      const gana = el('i', { class: 'dz-gana' });
      const nodo = el('div', { class: 'dz-calle', role: 'listitem', style: { '--a': api.color(i), '--p': 0, '--g': 0 } }, el('div', { class: 'dz-tubo', 'aria-hidden': 'true' }, el('i', { class: 'dz-lleno' }), gana), el('div', {}, puntos, el('span', {}, api.nombre(i))));
      carrera.append(nodo);
      return { nodo, puntos };
    });
    carrera.classList.toggle('dz-muchos', api.asientos > 5);
    const bote = el('b', {}, '0');
    const aviso = el('p');
    const riesgo = el('p', { class: 'dz-riesgo' }, el('span'), el('i', { 'aria-hidden': 'true', style: { '--r': 0 } }));
    const cubos = Array.from({ length: 6 }, () => fx.dado({ tam: 38, valor: 1 }));
    const botones = cubos.map(({ nodo }, i) => el('button', { type: 'button', class: 'dd-dado', data: { sitio: 'mesa' }, style: { '--c': i + 1 }, onclick: () => tocarDado(i) }, nodo));
    const bandeja = el('div', { class: 'dd-tapete dz-dados', role: 'group', 'aria-label': texto('diezmil.dados') }, el('div', { class: 'dz-aparte', 'aria-hidden': 'true' }, el('span', {}, texto('diezmil.aparte'))), botones);
    const frase = el('p', { class: 'dz-frase' });
    const mando = el('div', { class: 'dd-mando' });
    raiz.append(el('div', { class: 'dz dd' }, carrera, el('div', { class: 'dz-bote' }, aviso, bote, riesgo), bandeja, frase, mando));
    let aparte = [];
    let sueltos = [0, 1, 2, 3, 4, 5];
    const puedo = () => api.meToca && !ocupado && Boolean(vista?.legal);
    const jugadaDe = (lista) => {
      const clave = [...lista].sort((a, b) => a - b).join();
      return vista.legal?.picks.find(({ dice }) => dice.join() === clave) ?? null;
    };

    function repartirDados() {
      const { dice, aside } = vista;
      if (!dice.length && !aside.length) {
        aparte = [];
        sueltos = [0, 1, 2, 3, 4, 5];
        return;
      }
      const siguen = aparte.slice(0, aside.length);
      const libres = [0, 1, 2, 3, 4, 5].filter((i) => !siguen.includes(i));
      while (siguen.length < aside.length) siguen.push(libres.shift());
      aparte = siguen;
      sueltos = libres.slice(0, dice.length);
      aparte.forEach((cubo, i) => cubos[cubo].fijar(aside[i]));
      sueltos.forEach((cubo, i) => cubos[cubo].fijar(dice[i]));
    }

    function colocar() {
      const arriba = [...aparte, ...[...elegidos].map((i) => sueltos[i])];
      botones.forEach((nodo, cubo) => {
        const puesto = arriba.indexOf(cubo);
        const suelto = sueltos.indexOf(cubo);
        nodo.hidden = puesto < 0 && suelto < 0;
        nodo.dataset.sitio = puesto >= 0 ? 'aparte' : 'mesa';
        nodo.style.setProperty('--c', puesto >= 0 ? puesto + 1 : suelto + 1);
        nodo.style.gridColumn = '';
        nodo.toggleAttribute('data-firme', aparte.includes(cubo));
        nodo.setAttribute('aria-pressed', String(elegidos.has(suelto)));
      });
      bandeja.toggleAttribute('data-ocupado', arriba.length > 0);
    }

    function tocarDado(cubo) {
      if (!puedo()) return;
      if (!vista.dice.length) {
        void tirar();
        return;
      }
      const i = sueltos.indexOf(cubo);
      if (i < 0) return;
      const valor = vista.dice[i];
      const iguales = vista.dice.flatMap((otro, j) => (otro === valor ? [j] : []));
      const junto = jugadaDe([i]) ? [i] : jugadaDe(iguales) ? iguales : vista.legal.picks.some(({ dice }) => dice.length === vista.dice.length) ? vista.dice.map((_nada, j) => j) : [];
      if (!junto.length) {
        void fx.sacudir(botones[cubo], 4);
        frase.textContent = texto('diezmil.n.inutil');
        return;
      }
      const desde = junto.map((j) => fx.centro(botones[sueltos[j]].firstChild));
      const quita = elegidos.has(i);
      for (const j of junto) if (quita) elegidos.delete(j);
        else elegidos.add(j);
      api.sonar('ficha');
      api.vibrar(8);
      pintarTurno();
      junto.forEach((j, orden) => void fx.llevar(botones[sueltos[j]].firstChild, desde[orden], { muelle: 'vivo', arco: 0.2, alzar: 0.18 }));
    }

    async function enviar(accion) {
      if (enviando) return;
      enviando = true;
      pintarTurno();
      await api.actuar(accion);
      enviando = false;
      if (!ocupado) pintarTurno();
    }

    const listaElegida = () => [...elegidos].sort((a, b) => a - b);
    const tirar = () => enviar(vista.dice.length ? { type: 'roll', keep: listaElegida() } : { type: 'roll' });
    const plantarse = () => enviar({ type: 'bank', keep: listaElegida() });

    function pintarCarrera(gana = 0) {
      vista.players.forEach(({ score, active }, i) => {
        const { nodo, puntos } = calles[i];
        const mio = vista.turn.includes(i);
        const parte = Math.min(1, score / goal);
        nodo.style.setProperty('--p', parte.toFixed(4));
        nodo.style.setProperty('--g', (mio ? Math.min(1 - parte, gana / goal) : 0).toFixed(4));
        nodo.toggleAttribute('data-turno', mio);
        nodo.toggleAttribute('data-fuera', !active);
        puntos.textContent = cifras(score);
        nodo.setAttribute('aria-label', texto('diezmil.a.puntos', { nombre: api.nombre(i), n: score }));
      });
    }

    function pintarTurno() {
      const activo = puedo();
      const tirados = vista.dice.length > 0;
      const jugada = activo && elegidos.size ? jugadaDe(elegidos) : null;
      const suma = vista.points + (jugada?.points ?? 0);
      const quedan = tirados ? vista.dice.length - elegidos.size || 6 : 6;
      const falta = activo ? Math.max(0, vista.legal.need - (jugada?.points ?? 0)) : 0;
      colocar();
      const sirven = new Set((vista.legal?.picks ?? []).flatMap(({ dice }) => dice));
      botones.forEach((nodo, cubo) => {
        const i = sueltos.indexOf(cubo);
        nodo.disabled = !activo || enviando || aparte.includes(cubo);
        nodo.toggleAttribute('data-inutil', activo && tirados && i >= 0 && !sirven.has(i));
        nodo.classList.toggle('dd-quieto', !tirados && !activo);
        nodo.classList.toggle('dd-mece', !tirados && activo);
        const valor = cubos[cubo].nodo.dataset.valor;
        nodo.setAttribute('aria-label', !tirados ? texto('diezmil.b.tirar') : texto(aparte.includes(cubo) ? 'diezmil.a.firme' : elegidos.has(i) ? 'diezmil.a.elegido' : sirven.has(i) ? 'diezmil.a.dado' : 'diezmil.a.inutil', { n: valor }));
      });
      bote.textContent = cifras(suma);
      bote.toggleAttribute('data-suma', suma > 0);
      aviso.textContent = activo && falta && tirados ? texto('diezmil.falta', { n: cifras(falta) }) : texto('diezmil.enjuego');
      const riesgos = PELIGRO[quedan];
      riesgo.style.visibility = tirados ? '' : 'hidden';
      riesgo.firstChild.textContent = texto('diezmil.riesgo', { n: Math.round(riesgos * 100) });
      riesgo.lastChild.style.setProperty('--r', riesgos);
      pintarCarrera(suma);
      frase.textContent = narrar(jugada, tirados);
      if (!activo) {
        Dados.mandar(api, mando, []);
        return;
      }
      Dados.mandar(api, mando, tirados ? [
        { id: 'tirar', etiqueta: texto(quedan === 6 && elegidos.size ? 'diezmil.b.todos' : 'diezmil.b.seguir', { n: quedan }), inactiva: enviando || !jugada, primaria: Boolean(jugada && falta), alPulsar: tirar },
        { id: 'plantarse', etiqueta: texto('diezmil.b.plantarse', { n: cifras(suma) }), inactiva: enviando || !jugada || falta > 0, primaria: Boolean(jugada && !falta), alPulsar: plantarse },
      ] : [{ id: 'tirar', etiqueta: texto('diezmil.b.tirar'), primaria: true, inactiva: enviando, alPulsar: tirar }]);
    }

    function narrar(jugada, tirados) {
      if (vista.over) return texto('m.acabada');
      const [quien] = vista.turn;
      const ultima = vista.closer !== null ? `${texto('diezmil.n.ultima')} ` : '';
      if (!puedo()) return quien === undefined ? '' : ultima + texto(tirados ? 'diezmil.n.piensa' : 'diezmil.n.tira', { nombre: api.nombre(quien) });
      if (!tirados) return ultima + texto('diezmil.n.empieza');
      if (elegidos.size && !jugada) return texto('diezmil.n.sobra');
      return ultima + texto(jugada ? 'diezmil.n.decide' : 'diezmil.n.aparta');
    }

    async function apartar({ total, hot }) {
      const nuevos = vista.aside.slice(aparte.length);
      const porMover = [];
      const quedan = [...sueltos];
      for (const valor of hot ? [] : nuevos) {
        const cubo = quedan.find((i) => Number(cubos[i].nodo.dataset.valor) === valor);
        if (cubo === undefined) continue;
        quedan.splice(quedan.indexOf(cubo), 1);
        porMover.push(cubo);
      }
      const desde = porMover.map((cubo) => fx.centro(botones[cubo].firstChild));
      const movidos = porMover.filter((cubo) => botones[cubo].dataset.sitio === 'mesa');
      aparte.push(...porMover);
      sueltos = quedan;
      elegidos.clear();
      colocar();
      void fx.contar(bote, Number(bote.textContent.replace(/\D/g, '')) || 0, total, { ms: 350, formato: cifras });
      if (movidos.length) {
        api.sonar('ficha');
        await Promise.all(porMover.map((cubo, i) => fx.llevar(botones[cubo].firstChild, desde[i], { muelle: 'vivo', arco: 0.2 })));
      }
      if (hot) await api.cinta(texto('diezmil.k.calientes'), { ms: 650 });
    }

    async function lanzar({ seat, dice, aside }) {
      aparte = aparte.slice(0, aside.length);
      sueltos = [0, 1, 2, 3, 4, 5].filter((i) => !aparte.includes(i)).slice(0, dice.length);
      elegidos.clear();
      colocar();
      for (const nodo of botones) {
        nodo.classList.remove('dd-quieto', 'dd-mece');
        nodo.removeAttribute('data-inutil');
      }
      api.vibrar([12, 30, 12]);
      await Promise.all(sueltos.map((cubo, i) => cubos[cubo].tirar(dice[i], { retraso: i * 60 })));
      api.anunciar(seat === api.yo ? dice.join(', ') : texto('diezmil.a.saca', { nombre: api.nombre(seat), dados: dice.join(', ') }));
    }

    async function perder({ seat, lost }) {
      api.sonar('error');
      raiz.firstChild.classList.add('dz-perdido');
      void fx.sacudir(bandeja, 8);
      frase.textContent = texto(lost ? 'diezmil.n.pierde' : 'diezmil.n.nada', { nombre: api.nombre(seat), n: cifras(lost) });
      api.anunciar(frase.textContent);
      if (lost) void fx.contar(bote, Number(bote.textContent.replace(/\D/g, '')) || 0, 0, { ms: 600, formato: cifras });
      await api.cinta(texto('diezmil.k.pierde'), { ms: 650 });
      raiz.firstChild.classList.remove('dz-perdido');
    }

    async function ingresar({ seat, points, score }) {
      const { nodo, puntos } = calles[seat];
      const antes = Number(puntos.textContent.replace(/\D/g, '')) || 0;
      const cifra = el('b', { style: { font: '800 1.9rem/1 var(--display)', color: '#ffd668', 'text-shadow': '0 2px 0 #1d1a2b,0 0 8px #1d1a2b' } }, `+${cifras(points)}`);
      bote.textContent = cifras(points);
      await fx.volar(cifra, bote, nodo, { arco: 0.15, muelle: 'vivo' });
      api.sonar('moneda');
      fx.particulas('chispas', nodo, { cuantas: Math.min(50, 12 + points / 40) });
      nodo.style.setProperty('--g', 0);
      nodo.style.setProperty('--p', Math.min(1, score / goal).toFixed(4));
      api.anunciar(texto('diezmil.a.planta', { nombre: api.nombre(seat), n: points, total: score }));
      await fx.contar(puntos, antes, score, { ms: 600, formato: cifras });
    }

    return {
      async pintar(foto, eventos, { entrada } = {}) {
        if (!foto.view) return;
        const primera = !vista;
        vista = foto.view;
        ocupado = true;
        if (!primera) {
          for (const evento of eventos) {
            if (evento.type === 'aside') await apartar(evento);
            if (evento.type === 'roll') await lanzar(evento);
            if (evento.type === 'bust' || evento.type === 'pass') await perder(evento);
            if (evento.type === 'bank') await ingresar(evento);
            if (evento.type === 'last-round') await api.cinta(texto('diezmil.k.ultima'), { ms: 800 });
          }
        }
        const ahora = JSON.stringify([vista.turn, vista.dice, vista.aside, vista.points]);
        if (ahora !== tirada) elegidos.clear();
        tirada = ahora;
        repartirDados();
        ocupado = false;
        pintarTurno();
        if (entrada) for (const [i, { nodo }] of calles.entries()) void fx.aparecer(nodo, { retraso: i * 60 });
      },
      redimensionar() {
        if (vista && !ocupado) pintarTurno();
      },
    };
  }

  Mesa.registrar('diezmil', {
    color: '#1c7f86',
    portada,
    opciones: [
      { id: 'goal', tipo: 'eleccion', etiqueta: T['diezmil.o.meta'], valores: [{ valor: 10000, etiqueta: '10\u202f000' }, { valor: 5000, etiqueta: '5\u202f000' }], inicial: 10000 },
      { id: 'entry', tipo: 'eleccion', etiqueta: T['diezmil.o.entrada'], ayuda: T['diezmil.o.entrada.ayuda'], valores: [{ valor: 0, etiqueta: T['diezmil.o.nada'] }, { valor: 500, etiqueta: '500' }, { valor: 1000, etiqueta: '1\u202f000' }], inicial: 500 },
    ],
    motivos: { goal: T['diezmil.fin.meta'], tie: T['diezmil.fin.empate'], abandon: T['m.motivo.abandono'] },
    errores: { no_points: T['diezmil.error.puntos'], below_entry: T['diezmil.error.entrada'], wrong_phase: T['diezmil.error.tira'] },
    estado(foto, api) {
      if (!foto.view || !api.meToca) return '';
      return api.texto(foto.view.dice.length ? 'diezmil.e.decide' : 'diezmil.e.tira');
    },
    montar,
  });
}
