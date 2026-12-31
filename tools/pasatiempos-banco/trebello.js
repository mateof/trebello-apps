(() => {
  const datos = new URLSearchParams(location.search);
  const arranque = window.BANCO;
  const oscuro = datos.get('tema') === 'oscuro';
  const acceso = datos.get('acceso') ?? 'jugador';
  const oyentes = { change: new Set(), nav: new Set(), viewport: new Set(), overlay: new Set() };
  const lanzar = (tipo, carga) => oyentes[tipo].forEach((fn) => fn(carga));
  const conRed = () => (navigator.onLine ? Promise.resolve() : new Promise((listo) => window.addEventListener('online', listo, { once: true })));
  const llamar = async (op, args = {}) => {
    const respuesta = await fetch('/api', { method: 'POST', body: JSON.stringify({ op, args, acceso }) }).catch(() => {
      throw Object.assign(new Error('network_error'), { code: 'network_error', status: 0 });
    });
    const cuerpo = await respuesta.json();
    if (!respuesta.ok) throw Object.assign(new Error(cuerpo.code), cuerpo, { status: respuesta.status });
    return cuerpo.valor;
  };
  const TEMA = {
    canvas: ['#f8f7fb', '#15131c'], surface: ['#ffffffa0', '#2a273780'], 'surface-strong': ['#fffffff0', '#221f2ef5'], 'surface-sunken': ['#efedf4b3', '#100e178c'], fg: ['#23202f', '#f3f2f8'], muted: ['#5d5a6b', '#b3b0c0'], subtle: ['#686576', '#9d9aab'], border: ['#2a26401c', '#ffffff1c'], 'border-strong': ['#2a264038', '#ffffff38'], accent: ['#6246d9', '#a996ff'], 'accent-soft': ['#6246d91f', '#a996ff29'], danger: ['#b8261c', '#ff8a7a'],
  };
  const css = Object.entries(TEMA).map(([nombre, par]) => `--t-${nombre}:${par[oscuro ? 1 : 0]}`).join(';');
  const estilo = document.createElement('style');
  estilo.textContent = `:root{color-scheme:${oscuro ? 'dark' : 'light'};${css};--t-app:#2f86c9;--t-radius:12px;--t-font:'Inter Variable',Inter,ui-sans-serif,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}html,body{margin:0;padding:0;color:var(--t-fg);font-family:var(--t-font);font-size:15px;line-height:1.5}html{background:var(--t-canvas)}body{padding:8px}html *,html *::before,html *::after{box-sizing:border-box}h1,h2,h3,h4{margin:0 0 .5rem;line-height:1.25;letter-spacing:-.01em}p{margin:0 0 .5rem}button,input,select,textarea{font:inherit;color:inherit}button{min-height:40px;border-radius:var(--t-radius);border:1px solid var(--t-border);background:var(--t-surface-strong);padding:.45rem .95rem;cursor:pointer;font-weight:500;transition:transform .15s ease,background-color .2s ease}button:hover{background:var(--t-surface-sunken)}button:active{transform:scale(.97)}button:disabled{opacity:.5;cursor:not-allowed}input,select,textarea{min-height:40px;border-radius:var(--t-radius);border:1px solid var(--t-border);background:var(--t-surface-strong);padding:.45rem .75rem;outline:none}button:focus-visible{box-shadow:0 0 0 4px var(--t-accent-soft);border-color:var(--t-accent)}@media (prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}.banco-cerrar{position:fixed;top:12px;right:12px;z-index:2147483600;min-height:44px;padding:0 14px;border-radius:99px;background:#1b1826c8;color:#fff}`;
  document.head.append(estilo);

  let plena = false;
  let nav = { view: arranque.vista, path: '', query: datos.get('juego') ? { juego: datos.get('juego') } : {}, focus: null };
  const cerrar = document.createElement('button');
  cerrar.type = 'button';
  cerrar.className = 'banco-cerrar';
  cerrar.textContent = { gl: 'Pechar', en: 'Close' }[arranque.idioma] ?? 'Cerrar';
  const cambiarPlena = (abrir, reason) => {
    plena = abrir;
    if (abrir) document.body.append(cerrar);
    else cerrar.remove();
    lanzar('viewport', trebello.viewport());
    if (!abrir) lanzar('overlay', { open: false, reason });
  };
  cerrar.addEventListener('click', () => cambiarPlena(false, 'close'));
  window.addEventListener('resize', () => lanzar('viewport', trebello.viewport()));
  const puede = { jugador: { read: true, create: true }, consulta: { read: true, create: false }, enlace: { read: true, create: false } }[acceso];
  let prefs = { ...arranque.prefs };
  let escribiendo = 0;
  const escribirPref = async (clave, valor) => {
    if (escribiendo >= 16) throw Object.assign(new Error('busy'), { code: 'busy', status: 429 });
    escribiendo += 1;
    const escrita = conRed()
      .then(() => llamar('prefs.set', { clave, valor }))
      .finally(() => (escribiendo -= 1));
    const tope = new Promise((_nada, fallar) => setTimeout(() => fallar(Object.assign(new Error('timeout'), { code: 'timeout' })), 15000));
    return Promise.race([escrita, tope]);
  };
  window.avisos = [];

  window.trebello = {
    version: 1,
    sdk: { version: '1.13', features: [], has: (nombre) => nombre !== 'ui.overlay' || datos.get('plena') !== 'no' },
    root: document.getElementById('app'),
    context: {
      app: { name: arranque.nombre, icon: 'puzzle', color: 'sky' },
      module: arranque.vista,
      locale: arranque.idioma,
      theme: oscuro ? 'dark' : 'light',
      viewer: { kind: acceso === 'enlace' ? 'link' : 'participant', role: acceso },
      collections: { marcas: { can: { ...puede, update: false, delete: false }, fields: {} } },
      get nav() {
        return nav;
      },
    },
    records: {
      list: (coleccion, consulta) => llamar('records.list', { coleccion, consulta }),
      aggregate: (coleccion, consulta) => llamar('records.aggregate', { coleccion, consulta }),
      create: async (coleccion, data) => {
        const creada = await llamar('records.create', { coleccion, data });
        lanzar('change', { collection: coleccion, op: 'create', id: creada.id });
        return creada;
      },
    },
    people: {
      list: async () => llamar('people.list'),
      me: async () => (await llamar('people.list')).find((persona) => persona.me) ?? null,
    },
    format: { number: (n) => new Intl.NumberFormat(arranque.idioma).format(n) },
    prefs: {
      get: async (clave) => (datos.get('prefs') === 'no' ? Promise.reject(Object.assign(new Error('forbidden'), { code: 'forbidden', status: 403 })) : clave === undefined ? { ...prefs } : (prefs[clave] ?? null)),
      set: async (clave, valor) => {
        if (datos.get('prefs') === 'no') throw Object.assign(new Error('forbidden'), { code: 'forbidden', status: 403 });
        prefs = await escribirPref(clave, valor);
      },
    },
    nav: {
      set: async ({ query } = {}) => {
        nav = { ...nav, query: query ?? {} };
        lanzar('nav', nav);
      },
    },
    ui: {
      toast: async (texto, tono = 'info') => {
        window.avisos.push({ texto, tono });
        const nota = document.createElement('div');
        nota.textContent = texto;
        nota.style.cssText = `position:fixed;left:50%;bottom:90px;translate:-50% 0;z-index:2147483600;padding:.6rem 1rem;border-radius:12px;color:#fff;background:${tono === 'danger' ? '#a3261d' : '#2b2636'};max-width:90%`;
        document.body.append(nota);
        setTimeout(() => nota.remove(), 2600);
      },
      keepAwake: async (encendida) => (window.despierta = encendida),
      overlay: async (abrir = true) => {
        cambiarPlena(abrir !== false, 'code');
        return plena;
      },
    },
    viewport: () => ({ visibleTop: 0, visibleBottom: window.innerHeight, viewHeight: window.innerHeight, viewWidth: window.innerWidth, insetTop: 0, insetBottom: 0, top: 0, left: 0, atTop: true, overlay: plena }),
    on(tipo, fn) {
      oyentes[tipo].add(fn);
      return () => oyentes[tipo].delete(fn);
    },
  };
})();
