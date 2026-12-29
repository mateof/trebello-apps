(() => {
  const datos = new URLSearchParams(location.search);
  const persona = datos.get('persona') ?? 'p1';
  const oscuro = datos.get('tema') === 'oscuro';
  const arranque = window.BANCO;
  const oyentes = { change: new Set(), nav: new Set(), viewport: new Set(), overlay: new Set() };
  const lanzar = (tipo, carga) => oyentes[tipo].forEach((fn) => fn(carga));
  const llamar = async (op, args = {}) => {
    const respuesta = await fetch(`/api?persona=${persona}`, { method: 'POST', body: JSON.stringify({ op, args }) });
    const cuerpo = await respuesta.json();
    if (!respuesta.ok) throw Object.assign(new Error(cuerpo.code), cuerpo);
    return cuerpo.valor;
  };
  const TEMA = {
    canvas: ['#f8f7fb', '#15131c'], surface: ['#ffffffa0', '#2a273780'], 'surface-strong': ['#fffffff0', '#221f2ef5'], 'surface-sunken': ['#efedf4b3', '#100e178c'], fg: ['#23202f', '#f3f2f8'], muted: ['#5d5a6b', '#b3b0c0'], subtle: ['#686576', '#9d9aab'], border: ['#2a26401c', '#ffffff1c'], 'border-strong': ['#2a264038', '#ffffff38'], accent: ['#6246d9', '#a996ff'], 'accent-soft': ['#6246d91f', '#a996ff29'], danger: ['#b8261c', '#ff8a7a'],
  };
  const css = Object.entries(TEMA).map(([nombre, par]) => `--t-${nombre}:${par[oscuro ? 1 : 0]}`).join(';');
  const estilo = document.createElement('style');
  estilo.textContent = `:root{color-scheme:${oscuro ? 'dark' : 'light'};${css};--t-app:#1e7a5a;--t-radius:12px;--t-font:'Inter Variable',Inter,ui-sans-serif,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}html,body{margin:0;padding:0;background:transparent;color:var(--t-fg);font-family:var(--t-font);font-size:15px;line-height:1.5;-webkit-font-smoothing:antialiased}body{padding:2px}html *,html *::before,html *::after{box-sizing:border-box}h1,h2,h3,h4{margin:0 0 .5rem;line-height:1.25;letter-spacing:-.01em}p{margin:0 0 .5rem}button,input,select,textarea{font:inherit;color:inherit}button{min-height:40px;border-radius:var(--t-radius);border:1px solid var(--t-border);background:var(--t-surface-strong);padding:.45rem .95rem;cursor:pointer;font-weight:500;transition:transform .15s ease,background-color .2s ease,box-shadow .2s ease}button:hover{background:var(--t-surface-sunken)}button:active{transform:scale(.97)}button:disabled{opacity:.5;cursor:not-allowed}input,select,textarea{min-height:40px;border-radius:var(--t-radius);border:1px solid var(--t-border);background:var(--t-surface-strong);padding:.45rem .75rem;outline:none}input:focus-visible,select:focus-visible,textarea:focus-visible,button:focus-visible{box-shadow:0 0 0 4px var(--t-accent-soft);border-color:var(--t-accent)}@media (prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}`;
  document.head.append(estilo);

  let vista = null;
  let plena = false;
  window.addEventListener('message', ({ data }) => {
    if (data?.tipo === 'vista') {
      vista = Object.freeze({ ...data.vista, visibleTop: data.vista.insetTop - data.vista.top, visibleBottom: data.vista.viewHeight - data.vista.insetBottom - data.vista.top });
      lanzar('viewport', vista);
    }
    if (data?.tipo === 'fuera' && plena) {
      plena = false;
      lanzar('overlay', { open: false, reason: 'close' });
    }
  });
  const casa = (mensaje) => parent.postMessage({ banco: true, persona, ...mensaje }, '*');

  const salas = new Map();
  const vigias = new Set();
  const fuente = new EventSource(`/eventos?persona=${persona}`);
  fuente.onmessage = ({ data }) => {
    const aviso = JSON.parse(data);
    if (aviso.tipo === 'rooms') vigias.forEach((refrescar) => refrescar());
    if (aviso.tipo === 'change') lanzar('change', { collection: 'resultados' });
    if (aviso.tipo === 'corte') salas.forEach((sala) => sala.lanzar('connection', aviso.enLinea));
    const sala = salas.get(aviso.sala);
    if (!sala) return;
    if (aviso.tipo === 'update' && aviso.foto.seq > sala.foto.seq) {
      sala.foto = aviso.foto;
      sala.lanzar('update', aviso.foto, aviso.eventos);
    }
    if (aviso.tipo === 'message') sala.lanzar('message', aviso.mensaje);
    if (aviso.tipo === 'closed') sala.lanzar('closed', aviso.motivo);
  };

  function hacerSala(foto) {
    const fns = { update: new Set(), message: new Set(), connection: new Set(), closed: new Set() };
    const interna = { foto, lanzar: (tipo, ...carga) => fns[tipo].forEach((fn) => fn(...carga)) };
    salas.set(foto.id, interna);
    const op = (nombre) => (valor) => llamar(nombre, { id: foto.id, valor });
    return {
      get snapshot() {
        return interna.foto;
      },
      on(tipo, fn) {
        fns[tipo].add(fn);
        return () => fns[tipo].delete(fn);
      },
      act: op('act'), ready: op('ready'), sit: op('sit'), configure: op('configure'), start: op('start'), kick: op('kick'), swap: (a, b) => llamar('swap', { id: foto.id, valor: [a, b] }), rematch: op('rematch'), react: op('react'), say: op('say'), leave: op('leave'),
      close: () => salas.delete(foto.id),
    };
  }

  let nav = { view: arranque.vista, path: '', query: datos.get('room') ? { room: datos.get('room') } : {}, focus: null };
  const relativo = (ms) => {
    const minutos = Math.round((ms - Date.now()) / 60000);
    const formato = new Intl.RelativeTimeFormat(arranque.idioma, { numeric: 'auto' });
    if (Math.abs(minutos) < 60) return formato.format(minutos, 'minute');
    return Math.abs(minutos) < 1440 ? formato.format(Math.round(minutos / 60), 'hour') : formato.format(Math.round(minutos / 1440), 'day');
  };

  class QrFalso extends HTMLElement {
    connectedCallback() {
      const tam = Number(this.getAttribute('size') ?? 180);
      const n = 25;
      let semilla = 7;
      let d = '';
      for (let i = 0; i < n * n; i += 1) {
        semilla = (semilla * 1103515245 + 12345) & 0x7fffffff;
        const [x, y] = [i % n, Math.floor(i / n)];
        if (semilla % 7 < 3 && !((x < 8 || x > 16) && y < 8) && !(x < 8 && y > 16)) d += `M${x} ${y}h1v1h-1z`;
      }
      const ojo = (x, y) => `M${x} ${y}h7v7h-7zM${x + 1} ${y + 1}v5h5v-5zM${x + 2} ${y + 2}h3v3h-3z`;
      this.innerHTML = `<svg viewBox="0 0 ${n} ${n}" width="${tam}" height="${tam}" role="img"><path fill="#000" fill-rule="evenodd" d="${d}${ojo(0, 0)}${ojo(18, 0)}${ojo(0, 18)}"/></svg>`;
      this.style.display = 'block';
    }
  }
  if (!customElements.get('t-qr')) customElements.define('t-qr', QrFalso);

  window.trebello = {
    version: 1,
    sdk: { version: '1.11', features: [], has: (nombre) => nombre !== 'ui.overlay' || datos.get('plena') !== 'no' },
    root: document.getElementById('app'),
    context: {
      app: { name: arranque.nombre, icon: 'spade', color: 'green' },
      module: arranque.vista,
      locale: arranque.idioma,
      theme: oscuro ? 'dark' : 'light',
      viewer: { kind: datos.get('invitado') ? 'link' : 'participant', role: 'jugador' },
      collections: { resultados: { can: { read: true, create: false, update: false, delete: false }, fields: {} } },
      get nav() {
        return nav;
      },
    },
    records: {
      list: (coleccion, consulta) => llamar('records.list', { coleccion, consulta }),
      aggregate: (coleccion, consulta) => llamar('records.aggregate', { coleccion, consulta }),
    },
    format: { relative: relativo, number: (n) => new Intl.NumberFormat(arranque.idioma).format(n), date: (ms) => new Date(ms).toLocaleDateString(arranque.idioma), time: (ms) => new Date(ms).toLocaleTimeString(arranque.idioma) },
    i18n: { locale: () => arranque.idioma, pick: (textos) => textos[arranque.idioma] },
    components: { load: async () => {} },
    prefs: {
      get: async (clave) => JSON.parse(localStorage.getItem(`banco.${persona}.${clave}`) ?? 'null'),
      set: async (clave, valor) => localStorage.setItem(`banco.${persona}.${clave}`, JSON.stringify(valor)),
    },
    nav: {
      set: async ({ query } = {}) => {
        nav = { ...nav, query: query ?? {} };
        lanzar('nav', nav);
      },
      href: async ({ query } = {}) => `${location.origin}/?${new URLSearchParams({ ...arranque.enlace, ...query })}`,
    },
    ui: {
      toast: (texto, tono = 'info') => {
        const nota = document.createElement('div');
        nota.textContent = texto;
        nota.style.cssText = `position:fixed;left:50%;bottom:90px;translate:-50% 0;z-index:2147483600;padding:.6rem 1rem;border-radius:12px;color:#fff;background:${tono === 'danger' ? '#a3261d' : '#2b2636'};box-shadow:0 10px 30px #0007;max-width:90%`;
        document.body.append(nota);
        setTimeout(() => nota.remove(), 2600);
        return Promise.resolve();
      },
      copy: async (texto) => {
        trebello.ui.toast(texto);
        return true;
      },
      share: async () => 'shared',
      keepAwake: async () => true,
      confirm: async (texto) => window.confirm(texto),
      icon: () => document.createElementNS('http://www.w3.org/2000/svg', 'svg'),
      overlay: async (abrir = true) => {
        plena = abrir !== false;
        casa({ tipo: 'plena', abrir: plena });
        await new Promise((listo) => setTimeout(listo, 30));
        if (!plena) lanzar('overlay', { open: false, reason: 'code' });
        return plena;
      },
    },
    viewport: () => vista,
    on(tipo, fn) {
      oyentes[tipo].add(fn);
      return () => oyentes[tipo].delete(fn);
    },
    rooms: {
      games: () => llamar('games'),
      can: () => llamar('can'),
      list: (consulta) => llamar('list', consulta),
      watch(consulta, fn) {
        let vivo = true;
        const refrescar = () => llamar('list', consulta).then((lista) => vivo && fn(lista), () => {});
        vigias.add(refrescar);
        refrescar();
        return () => {
          vivo = false;
          vigias.delete(refrescar);
        };
      },
      create: async (args) => hacerSala(await llamar('create', args)),
      quick: async (args) => hacerSala(await llamar('quick', args)),
      join: async (donde, opciones) => hacerSala(await llamar('join', { donde, opciones })),
      open: async (id) => hacerSala(await llamar('open', { id })),
    },
  };
  new ResizeObserver(() => casa({ tipo: 'alto', alto: Math.ceil(document.body.getBoundingClientRect().height + 4) })).observe(document.body);
  window.addEventListener('keydown', (evento) => {
    if (evento.key !== 'Escape' || !plena) return;
    plena = false;
    casa({ tipo: 'plena', abrir: false });
    lanzar('overlay', { open: false, reason: 'escape' });
  }, true);
  casa({ tipo: 'lista' });
})();
