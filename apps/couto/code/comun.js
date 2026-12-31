const ctx = trebello.context;
const puede = (coleccion, permiso) => Boolean(ctx.collections[coleccion] && ctx.collections[coleccion].can[permiso]);
const IDIOMAS = [ctx.locale, 'es'];
const EXTRAS = [15, 30, 60];
const datos = { hijos: [], dispositivos: [], reglas: [], estados: [], inventarios: [], uso: [], avisos: [], solicitudes: [], ordenes: [], enlaces: null };
const focos = new WeakMap();

const estilo = document.createElement('style');
estilo.textContent = `
.ct{--ct-calma:light-dark(#4048A6,#ACBAF8);--ct-calma-suave:light-dark(#E8EAFA,#262B4D);--ct-clase:light-dark(#00649E,#75CAF2);--ct-clase-suave:light-dark(#DFEFF9,#133448);display:flex;flex-direction:column;gap:1rem;font-size:1rem;line-height:1.5;font-variant-numeric:tabular-nums}
.ct *{box-sizing:border-box}
:where(.ct) :is(h2,h3,p,ul,ol){margin:0;padding:0}
.ct :is(ul,ol){list-style:none}
.ct [hidden]{display:none}
.ct h2{font-size:1.25rem;line-height:1.35;font-weight:650;letter-spacing:-.01em;text-wrap:balance}
.ct h3{font-size:1rem;font-weight:600}
.ct-columnas{display:grid;gap:.75rem;grid-template-columns:repeat(auto-fill,minmax(min(100%,21rem),1fr));align-items:start}
.ct-mosaico{columns:21rem;column-gap:.75rem}
.ct-mosaico>*{break-inside:avoid;margin-bottom:.75rem}
.ct-grupo{display:flex;flex-direction:column;gap:.75rem}
.ct-fila{display:flex;align-items:center;gap:.5rem;min-width:0}
.ct-fila.envuelve{flex-wrap:wrap}
.ct-crece{flex:1;min-width:0}
.ct-tarjeta{display:flex;flex-direction:column;gap:.85rem;padding:1rem;border:1px solid var(--t-border);border-radius:20px;background:var(--t-surface-strong)}
.ct-tarjeta.perdido{border-color:var(--t-danger);border-inline-start-width:6px}
.ct-nombre{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;overflow-wrap:anywhere}
.ct-apoyo{color:var(--t-muted);font-size:.875rem}
.ct-cifra{font-size:2rem;line-height:1.1;font-weight:650;letter-spacing:-.02em}
.ct-estado{display:inline-flex;align-items:center;gap:.45rem;min-height:2rem;padding:.25rem .8rem;border-radius:16px;font-size:.9rem;font-weight:600;background:var(--t-surface-sunken);color:var(--t-fg)}
.ct-estado svg,.ct-nota svg,.ct-boton svg{flex:none}
.ct-estado.libre,.ct-estado.bien{background:var(--t-success-soft);color:var(--t-success)}
.ct-estado.bloqueado{background:var(--t-fg);color:var(--t-canvas)}
.ct-estado.descanso{background:var(--ct-calma-suave);color:var(--ct-calma)}
.ct-estado.escuela{background:var(--ct-clase-suave);color:var(--ct-clase)}
.ct-estado.limite,.ct-estado.pendiente{background:var(--t-warning-soft);color:var(--t-warning)}
.ct-estado.perdido,.ct-estado.fallo{background:var(--t-danger-soft);color:var(--t-danger)}
.ct-nota{display:flex;gap:.55rem;align-items:flex-start;font-size:.9rem;color:var(--t-muted)}
.ct-nota svg{margin-top:.15rem}
.ct-nota.pendiente{color:var(--t-warning)}
.ct-nota.fallo{color:var(--t-danger)}
.ct-nota.bien{color:var(--t-success)}
.ct-aviso{padding:.8rem .9rem;border-radius:12px;background:var(--t-warning-soft)}
.ct-aviso.fallo{background:var(--t-danger-soft)}
.ct-boton{display:inline-flex;align-items:center;justify-content:center;gap:.5rem;min-height:2.75rem;min-width:2.75rem;padding:.4rem 1rem;border-radius:12px;border:1px solid var(--t-border-strong);background:transparent;color:var(--t-fg);font:inherit;font-weight:550;text-align:center;cursor:pointer;transition:background-color .15s ease,border-color .15s ease}
.ct-boton:hover{background:var(--t-surface-sunken)}
.ct-boton:focus-visible,.ct-campo:focus-visible,.ct-app:focus-visible{outline:3px solid var(--t-accent);outline-offset:2px}
.ct-boton:disabled{opacity:.55;cursor:default}
.ct-boton.principal{background:var(--t-accent);border-color:var(--t-accent);color:var(--t-accent-fg)}
.ct-boton.principal:hover{background:var(--t-accent-strong)}
.ct-boton.suave{background:var(--t-accent-soft);border-color:transparent}
.ct-boton.peligro{color:var(--t-danger);border-color:var(--t-danger)}
.ct-boton.icono{padding:0;border-color:transparent}
.ct-boton.ancho{width:100%;min-height:3.25rem}
.ct-partido{display:flex;gap:2px}
.ct-partido .ct-boton{min-height:3.25rem}
.ct-partido .ct-boton:first-child{flex:1;border-start-end-radius:4px;border-end-end-radius:4px}
.ct-partido .ct-boton:last-child:not(:first-child){min-width:3.25rem;border-start-start-radius:4px;border-end-start-radius:4px}
.ct-opciones{display:grid;grid-template-columns:repeat(auto-fit,minmax(5.2rem,1fr));gap:.5rem}
.ct-opciones .ct-boton{padding-inline:.4rem;white-space:nowrap}
.ct-opciones .ct-fin{grid-column:1/-1}
.ct-barra{height:.6rem;border-radius:999px;background:var(--t-surface-sunken);overflow:hidden}
.ct-barra i{display:block;height:100%;border-radius:999px;background:var(--t-accent)}
.ct-lista{display:flex;flex-direction:column}
.ct-lista.ct-tarjeta{gap:0;padding-block:.35rem}
.ct-lista>li>.ct-opciones{padding-bottom:.6rem}
.ct-lista>li+li{border-top:1px solid var(--t-border)}
.ct-app{display:flex;align-items:center;gap:.75rem;width:100%;min-height:3.5rem;padding:.55rem .25rem;border:0;background:none;color:var(--t-fg);font:inherit;text-align:start;border-radius:12px}
button.ct-app{cursor:pointer}
button.ct-app:hover{background:var(--t-surface-sunken)}
.ct-inicial{flex:none;display:grid;place-items:center;width:2.5rem;height:2.5rem;border-radius:12px;background:var(--t-accent-soft);font-weight:650}
.ct-textos{flex:1;min-width:0;display:flex;flex-direction:column}
.ct-textos>*{overflow-wrap:anywhere}
.ct-form{display:flex;flex-direction:column;gap:1.1rem;padding-block:.25rem 1rem}
.ct-etiqueta{display:flex;flex-direction:column;gap:.35rem;font-size:.9rem;font-weight:550;min-width:0}
.ct-campo{min-height:2.75rem;width:100%;padding:.4rem .75rem;border:1px solid var(--t-border-strong);border-radius:12px;background:var(--t-surface-sunken);color:var(--t-fg);font:inherit;font-size:1rem}
.ct-reto{min-height:3.5rem;font-size:1.75rem;letter-spacing:.2em;text-align:center}
.ct-codigo{display:flex;justify-content:center;gap:1.25rem;padding:.9rem .5rem;border-radius:16px;background:var(--t-accent-soft);font-size:clamp(2rem,11vw,2.75rem);line-height:1.1;font-weight:700;letter-spacing:.08em}
.ct-pasos{display:grid;grid-template-columns:2.75rem 1fr 2.75rem;align-items:center;gap:.5rem;text-align:center}
.ct-pasos .ct-boton{padding:0}
.ct-dos{display:grid;grid-template-columns:repeat(auto-fit,minmax(11rem,1fr));gap:1rem}
.ct-casilla{display:flex;align-items:center;gap:.65rem;min-height:2.75rem;cursor:pointer}
.ct-casilla input{width:1.35rem;height:1.35rem;margin:0;accent-color:var(--t-accent);flex:none}
.ct-dia{position:relative;height:2.25rem;border-radius:12px;background:var(--t-surface-sunken);overflow:hidden}
.ct-dia i{position:absolute;inset-block:0;background:var(--ct-calma)}
.ct-dia i.escuela{background:var(--ct-clase)}
.ct-horas{display:flex;justify-content:space-between;font-size:.75rem;color:var(--t-muted)}
.ct-semana{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:.4rem;align-items:end}
.ct-semana>li{display:flex;flex-direction:column;align-items:center;gap:.3rem;font-size:.72rem;white-space:nowrap;color:var(--t-muted);text-align:center}
.ct-semana .col{display:flex;align-items:flex-end;width:100%;max-width:2.75rem;height:8rem;border-radius:10px;background:var(--t-surface-sunken);overflow:hidden}
.ct-semana .col i{display:block;width:100%;border-radius:10px;background:var(--t-accent)}
.ct-semana .hoy{color:var(--t-fg);font-weight:650}
.ct-asistente{display:grid;grid-template-columns:repeat(4,1fr);gap:.5rem;font-size:.8rem;color:var(--t-muted)}
.ct-asistente li{display:flex;flex-direction:column;gap:.35rem}
.ct-asistente li::before{content:"";height:4px;border-radius:999px;background:var(--t-border-strong)}
.ct-asistente li.hecho::before,.ct-asistente li.ahora::before{background:var(--t-accent)}
.ct-asistente li.ahora{color:var(--t-fg);font-weight:600}
.ct-numeros{counter-reset:paso;display:flex;flex-direction:column;gap:.75rem}
.ct-numeros li{counter-increment:paso;display:grid;grid-template-columns:2rem 1fr;gap:.6rem}
.ct-numeros li::before{content:counter(paso);display:grid;place-items:center;width:2rem;height:2rem;border-radius:50%;background:var(--t-accent-soft);font-weight:650}
.ct-orden+.ct-orden{padding-top:.85rem;border-top:1px solid var(--t-border)}
.ct-orden,.ct-grupo[data-orden]{gap:.5rem}
.ct-largo{overflow-wrap:anywhere;white-space:pre-line}
textarea.ct-campo{padding-block:.6rem;resize:vertical}
.ct-campo[aria-invalid]{border-color:var(--t-danger)}
.ct-figura{display:flex;flex-direction:column;gap:.5rem;margin:0;max-width:40rem}
.ct-plano{display:block;width:100%;height:auto;border:1px solid var(--t-border);border-radius:16px;background:var(--t-surface-sunken)}
.ct-plano :is(polyline,.regla){fill:none;stroke:var(--t-accent);stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
.ct-plano .hueco{stroke-width:2;stroke-dasharray:2 6}
.ct-plano .regla{stroke:var(--t-muted);stroke-width:1.5}
.ct-plano .margen{fill:var(--t-accent);opacity:.16}
.ct-plano .inicio{fill:var(--t-surface-strong);stroke:var(--t-accent);stroke-width:3}
.ct-plano .fin{fill:var(--t-accent);stroke:var(--t-surface-strong);stroke-width:2.5}
.ct-plano text{fill:var(--t-muted);font-size:11px}
.ct-oculto{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
@media (prefers-reduced-motion:reduce){.ct *{transition-property:color,background-color,border-color!important}}
`;
document.head.append(estilo);

function el(etiqueta, atributos, ...hijos) {
  const nodo = document.createElement(etiqueta);
  for (const [clave, valor] of Object.entries(atributos || {})) {
    if (valor === undefined || valor === null || valor === false) continue;
    if (clave === 'class') nodo.className = valor;
    else if (clave.startsWith('on')) nodo.addEventListener(clave.slice(2), valor);
    else if (clave in nodo && typeof valor !== 'string') nodo[clave] = valor;
    else nodo.setAttribute(clave, valor === true ? '' : valor);
  }
  for (const hijo of hijos.flat()) if (hijo !== null && hijo !== undefined && hijo !== false) nodo.append(hijo instanceof Node ? hijo : String(hijo));
  return nodo;
}

const icono = (nombre, tamano = 18) => trebello.ui.icon(nombre, { size: tamano });

function boton(texto, alPulsar, { clase = '', simbolo, nombre, foco, inactivo } = {}) {
  const soloIcono = clase.split(' ').includes('icono');
  return el('button', { type: 'button', class: `ct-boton ${clase}`.trim(), onclick: alPulsar, disabled: Boolean(inactivo), 'aria-label': nombre || (soloIcono ? texto : undefined), 'data-foco': foco }, simbolo ? icono(simbolo) : null, soloIcono ? null : el('span', {}, texto));
}

function nota(simbolo, texto, tono = '', papel) {
  return el('p', { class: `ct-nota ${tono}`.trim(), role: papel }, icono(simbolo), el('span', {}, texto));
}

function etiquetaDeEstado(clave, simbolo, texto) {
  return el('span', { class: `ct-estado ${clave}` }, icono(simbolo), el('span', {}, texto));
}

function pintarEn(lugar, ...nodos) {
  const nuevo = el('div', {}, ...nodos);
  const huella = nuevo.innerHTML;
  if (focos.get(lugar) === huella) return;
  focos.set(lugar, huella);
  const activo = document.activeElement && lugar.contains(document.activeElement) ? document.activeElement.dataset.foco : null;
  lugar.replaceChildren(...nuevo.childNodes);
  if (activo) {
    const destino = lugar.querySelector(`[data-foco="${CSS.escape(activo)}"]`);
    if (destino) destino.focus({ preventScroll: true });
  }
}

const hora = (instante) => new Intl.DateTimeFormat(IDIOMAS, { hour: 'numeric', minute: '2-digit' }).format(instante);
const fechaCorta = (instante) => new Intl.DateTimeFormat(IDIOMAS, { weekday: 'short', day: 'numeric', month: 'short' }).format(instante);
const diaCorto = (dia) => new Intl.DateTimeFormat(IDIOMAS, { weekday: 'narrow', timeZone: 'UTC' }).format(Date.parse(`${dia}T00:00:00Z`));
const diaLargo = (dia) => new Intl.DateTimeFormat(IDIOMAS, { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(Date.parse(`${dia}T00:00:00Z`));

function cuando(instante) {
  return diaDe(instante) === diaDe(Date.now()) ? hora(instante) : `${fechaCorta(instante)}, ${hora(instante)}`;
}

function haceCuanto(instante) {
  const minutos = Math.round((Date.now() - instante) / MINUTO);
  if (minutos < 1) return T.ahoraMismo;
  if (minutos < 60) return rellenar(T.haceMinutos, { n: minutos });
  if (minutos < 1440) return rellenar(T.haceHoras, { n: Math.round(minutos / 60) });
  return cuando(instante);
}

const porId = (coleccion, id) => datos[coleccion].find((registro) => registro.id === id) || null;
const estadoDe = (dispositivo) => datos.estados.find((estado) => estado.data.dispositivo === dispositivo) || null;
const enlaceDe = (dispositivo) => (datos.enlaces ? datos.enlaces.find((enlace) => enlace.record === dispositivo) || null : undefined);
const nombreDe = (coleccion, id) => {
  const registro = porId(coleccion, id);
  return registro ? registro.data.nombre : T.yaNoExiste;
};
const nombresDeApps = () => new Map(datos.inventarios.flatMap((inventario) => (inventario.data.apps || []).map((app) => [app.paquete, app.nombre || app.paquete])));
const enOrden = (lista) => [...lista].sort((a, b) => a.createdAt - b.createdAt || a.id.localeCompare(b.id));
const dispositivosEnOrden = () => datos.hijos.flatMap((hijo) => datos.dispositivos.filter((dispositivo) => dispositivo.data.hijo === hijo.id));

const consultas = {
  hijos: () => ({ order: 'createdAt' }),
  dispositivos: () => ({ order: 'createdAt' }),
  reglas: () => ({ order: 'createdAt' }),
  estados: () => ({ order: '-updatedAt' }),
  inventarios: () => ({ order: '-updatedAt' }),
  uso: () => ({ where: { dia: { $gte: sumarDias(diaDe(Date.now()), -8) } } }),
  avisos: () => ({ order: '-ocurridoEn' }),
  solicitudes: () => ({ order: '-createdAt' }),
  ordenes: () => ({ order: '-createdAt' }),
};
const topes = { avisos: 200, solicitudes: 200, ordenes: 200 };
const siempreEnteras = { ordenes: { tipo: 'liberar' } };

async function cargar(coleccion) {
  const consulta = consultas[coleccion]();
  const partes = await Promise.all([
    trebello.records.listAll(coleccion, consulta, { max: topes[coleccion] || 5000 }),
    siempreEnteras[coleccion] ? trebello.records.listAll(coleccion, { ...consulta, where: siempreEnteras[coleccion] }) : [],
  ]);
  datos[coleccion] = [...new Map(partes.flat().map((registro) => [registro.id, registro])).values()];
  if (coleccion === 'hijos' || coleccion === 'dispositivos') datos[coleccion] = enOrden(datos[coleccion]);
}

async function cargarEnlaces() {
  try {
    datos.enlaces = await trebello.devices.list();
  } catch (error) {
    if (!['forbidden', 'not_found', 'network_error', 'rate_limited', 'timeout'].includes(error.code)) throw error;
    if (error.code === 'forbidden' || error.code === 'not_found') datos.enlaces = null;
  }
}

function arrancar(colecciones, pintar, { enlaces = false } = {}) {
  const esperas = new Map();
  const cargarTodo = async () => {
    try {
      await Promise.all([trebello.components.load(), ...colecciones.map(cargar), ...(enlaces ? [cargarEnlaces()] : [])]);
    } catch (error) {
      console.warn(error.code || error.message);
      trebello.root.replaceChildren(el('div', { class: 'ct' }, el('div', { class: 'ct-tarjeta', role: 'alert' }, el('h2', {}, T.noCarga), boton(T.reintentar, () => void cargarTodo(), { clase: 'principal', simbolo: 'refresh-cw' }))));
      return;
    }
    pintar();
    if (esperas.size) return;
    esperas.set('activa', 0);
    trebello.on('change', ({ collection }) => {
      if (!colecciones.includes(collection)) return;
      clearTimeout(esperas.get(collection));
      esperas.set(collection, setTimeout(() => void cargar(collection).then(pintar, avisarDeCarga), 200));
    });
    setInterval(pintar, 5000);
    if (enlaces) setInterval(() => void cargarEnlaces().then(pintar, avisarDeCarga), 30000);
    addEventListener('online', pintar);
    addEventListener('offline', pintar);
  };
  trebello.root.replaceChildren(el('div', { class: 'ct', 'aria-busy': 'true' }, el('div', { class: 'ct-tarjeta' }, el('p', { class: 'ct-apoyo', role: 'status' }, T.cargando))));
  return cargarTodo();
}

function avisarDeCarga(error) {
  console.warn(error.code || error.message);
  if (navigator.onLine) trebello.ui.toast(T.noCarga, 'danger');
}

function textoDeFallo(error) {
  if (error.code === 'conflict') return T.conflicto;
  if (error.code === 'network_error' || !navigator.onLine) return T.sinEnviar;
  if (error.code === 'timeout') return T.sinRespuesta;
  if (error.code === 'forbidden') return T.sinPermiso;
  return T.noGuardado;
}

async function enviar(pasos) {
  const colecciones = [...new Set(pasos.map((paso) => paso.collection))].filter((coleccion) => consultas[coleccion]);
  try {
    const { results } = await trebello.records.batch(pasos);
    await Promise.all(colecciones.map(cargar));
    return { hecho: true, results };
  } catch (error) {
    const texto = textoDeFallo(error);
    if (error.code !== 'network_error') await Promise.all(colecciones.map(cargar)).catch(avisarDeCarga);
    return { hecho: false, conflicto: error.code === 'conflict', texto };
  }
}

async function enviarYAvisar(pasos, exito) {
  const resultado = await enviar(pasos);
  if (!resultado.hecho) trebello.ui.toast(resultado.texto, 'danger');
  else if (exito) trebello.ui.toast(exito, 'success');
  return resultado;
}

function concesion(dispositivo, minutos, app) {
  const ahora = Date.now();
  const paquete = app ? { paquete: app.paquete, nombre: app.nombre || app.paquete, concedidoPaquete: app.paquete } : {};
  return { op: 'create', collection: 'solicitudes', data: { dispositivo, minutos, concedidos: minutos, ...paquete, pedidaEn: ahora, contestadaEn: ahora, estado: 'aprobada', origen: 'panel' } };
}

function darTiempo(dispositivo, minutos, app) {
  return enviarYAvisar([concesion(dispositivo.id, minutos, app)], rellenar(T.tiempoEnviado, { t: enMinutos(minutos), nombre: dispositivo.data.nombre }));
}

function botonesDeExtra(dispositivo, app) {
  return el('div', { class: 'ct-opciones' }, EXTRAS.map((minutos) => boton(`+${minutos} min`, () => void darTiempo(dispositivo, minutos, app), { clase: 'suave', nombre: rellenar(T.darA, { n: minutos, nombre: dispositivo.data.nombre }), foco: `extra-${dispositivo.id}-${minutos}` })));
}

function contestar(id, minutos) {
  const solicitud = porId('solicitudes', id);
  if (!solicitud || solicitud.data.estado !== 'pendiente') {
    trebello.ui.toast(T.yaContestada, 'info');
    return null;
  }
  const respuesta = minutos ? { estado: 'aprobada', concedidos: minutos, concedidoPaquete: solicitud.data.paquete || null } : { estado: 'rechazada' };
  return enviarYAvisar([{ op: 'update', collection: 'solicitudes', id, expectedVersion: solicitud.version, data: { ...respuesta, contestadaEn: Date.now() } }], minutos ? rellenar(T.tiempoEnviado, { t: enMinutos(minutos), nombre: nombreDe('dispositivos', solicitud.data.dispositivo) }) : T.rechazada);
}

function tarjetaDeSolicitud(solicitud) {
  const { data } = solicitud;
  const opciones = [...new Set([data.minutos, ...EXTRAS])].sort((a, b) => a - b);
  const dispositivo = porId('dispositivos', data.dispositivo);
  const quien = dispositivo ? nombreDe('hijos', dispositivo.data.hijo) : T.yaNoExiste;
  return el(
    'article',
    { class: 'ct-tarjeta', 'data-solicitud': solicitud.id },
    el('div', { class: 'ct-fila' }, icono('hand', 22), el('h3', { class: 'ct-crece ct-nombre' }, rellenar(T.pide, { quien, t: enMinutos(data.minutos) }))),
    el('p', { class: 'ct-apoyo' }, `${data.nombre || data.paquete || T.tiempoTotal} · ${dispositivo ? dispositivo.data.nombre : T.yaNoExiste} · ${haceCuanto(data.pedidaEn)}`),
    data.motivo ? el('p', {}, `«${data.motivo}»`) : null,
    puede('solicitudes', 'update')
      ? el(
          'div',
          { class: 'ct-opciones' },
          opciones.map((minutos) => boton(`+${minutos} min`, () => void contestar(solicitud.id, minutos), { clase: minutos === data.minutos ? 'principal' : 'suave', nombre: rellenar(T.darA, { n: minutos, nombre: quien }), foco: `si-${solicitud.id}-${minutos}` })),
          boton(T.ahoraNo, () => void contestar(solicitud.id, 0), { clase: 'ct-fin', foco: `no-${solicitud.id}` }),
        )
      : null,
  );
}

function hoja(titulo, contenido) {
  const panel = el('t-sheet', { label: titulo, snaps: '92' }, el('div', { class: 'ct' }, contenido));
  panel.addEventListener('close', () => setTimeout(() => panel.remove(), 400));
  document.body.append(panel);
  void panel.show();
  return panel;
}

function cerrarHoja(panel) {
  return new Promise((resolver) => {
    if (!panel.isOpen) return resolver();
    panel.addEventListener('close', () => setTimeout(resolver, 320), { once: true });
    panel.close();
  });
}

function segmentos(nombre, opciones, valor, alCambiar) {
  const control = el('t-segmented', { label: nombre, value: valor, block: true });
  control.options = opciones;
  control.addEventListener('change', (evento) => alCambiar(evento.detail.value));
  return control;
}

function chips(nombre, opciones, valor, alCambiar, atributos = {}) {
  const control = el('t-chips', { label: nombre, ...atributos });
  control.options = opciones;
  control.value = valor;
  control.addEventListener('change', (evento) => alCambiar(evento.detail.value));
  return control;
}

function pasosDeTiempo(nombre, inicial, alCambiar) {
  let valor = inicial;
  const texto = el('output', { 'aria-live': 'polite' }, enMinutos(valor));
  const mover = (sentido) => {
    const paso = valor + sentido < 30 ? 5 : 15;
    valor = Math.min(1440, Math.max(0, (sentido > 0 ? Math.floor(valor / paso) : Math.ceil(valor / paso)) * paso + sentido * paso));
    texto.textContent = enMinutos(valor);
    alCambiar(valor);
  };
  return el('div', { class: 'ct-etiqueta', role: 'group', 'aria-label': nombre }, el('span', {}, nombre), el('div', { class: 'ct-pasos' }, boton('−', () => mover(-1), { nombre: rellenar(T.menosTiempo, { nombre }) }), texto, boton('+', () => mover(1), { nombre: rellenar(T.masTiempo, { nombre }) })));
}

function casilla(texto, marcada, alCambiar) {
  const control = el('input', { type: 'checkbox', checked: marcada, onchange: () => alCambiar(control.checked) });
  return el('label', { class: 'ct-casilla' }, control, el('span', {}, texto));
}

function campoDeLimite(texto, inicial, alCambiar) {
  const ajuste = { laborable: inicial.laborable ?? null, finde: inicial.finde ?? null };
  const lugar = el('div', { class: 'ct-grupo' });
  let igual = ajuste.laborable === ajuste.finde;
  const pintar = () => {
    const limitado = ajuste.laborable !== null || ajuste.finde !== null;
    const poner = (campos) => (valor) => {
      for (const campo of campos) ajuste[campo] = valor;
      alCambiar({ ...ajuste });
    };
    lugar.replaceChildren(
      casilla(texto, limitado, (si) => {
        poner(['laborable', 'finde'])(si ? 60 : null);
        igual = true;
        pintar();
      }),
      ...(limitado
        ? [
            casilla(T.igualTodos, igual, (si) => {
              igual = si;
              if (si) poner(['laborable', 'finde'])(ajuste.laborable ?? ajuste.finde);
              else poner(['laborable', 'finde'])(ajuste.laborable ?? 60);
              pintar();
            }),
            igual
              ? pasosDeTiempo(T.todosLosDias, ajuste.laborable, poner(['laborable', 'finde']))
              : el('div', { class: 'ct-dos' }, campoDeDias(T.lunesAViernes, 'laborable'), campoDeDias(T.finDeSemana, 'finde')),
          ]
        : []),
    );
    function campoDeDias(nombre, campo) {
      return el('div', { class: 'ct-grupo' }, casilla(rellenar(T.limitarEn, { dias: nombre }), ajuste[campo] !== null, (si) => {
        poner([campo])(si ? 60 : null);
        pintar();
      }), ajuste[campo] === null ? null : pasosDeTiempo(nombre, ajuste[campo], poner([campo])));
    }
  };
  pintar();
  return lugar;
}

function sinConexion() {
  return navigator.onLine ? null : el('div', { class: 'ct-aviso', role: 'status' }, nota('wifi-off', T.padreSinRed, 'pendiente'));
}

async function recordar(clave, valor) {
  await trebello.prefs.set(clave, valor).catch(avisarDeCarga);
}

function irA(path, query = {}) {
  return trebello.nav.set({ path, query, push: true });
}

const textoDeMotivo = (motivo) => (motivo ? T[`motivo_${motivo}`] || motivo : '');

function textoDeDuracion(duracion, minutos) {
  if (duracion === 'tiempo') return rellenar(T.durante, { t: enMinutos(minutos) });
  return duracion ? T[`apertura_${duracion}`] || duracion : '';
}

function nombreDeRegla(regla) {
  const { tipo, nombre, paquete } = regla;
  if (tipo === 'app' || tipo === 'limite') return `${nombre || paquete}: ${tipo === 'app' ? T[`acceso_${regla.acceso}`] : textoDeLimite(regla)}`;
  if (tipo === 'horario') return `${nombre || T[`clase_${regla.clase}`]}: ${regla.empieza}–${regla.termina}`;
  if (tipo === 'total') return `${T.tiempoTotal}: ${textoDeLimite(regla)}`;
  return tipo === 'nuevas' ? `${T.appsNuevas}: ${T[`nuevas_${regla.nuevas}`]}` : T.reglasWeb;
}

function textoDeLimite({ laborable, finde }) {
  const lado = (minutos) => (minutos === undefined || minutos === null ? T.sinLimite : enMinutos(minutos));
  return lado(laborable) === lado(finde) ? lado(laborable) : `${T.lunesAViernes} ${lado(laborable)}, ${T.finDeSemana} ${lado(finde)}`;
}
