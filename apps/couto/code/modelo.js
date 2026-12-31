const MINUTO = 60000;
const HORA = 60 * MINUTO;
const ESPERA_RESPUESTA = 30000;
const VISTO_RECIENTE = 20 * MINUTO;
const VISTO_CON_ORDEN = 2 * MINUTO;
const REGLAS_MAXIMAS = 200;
const OPERACIONES_POR_LOTE = 25;
const VIGENCIAS = { sonar: 600, informar: 600, ubicar: 600, actualizar: 86400, liberar: 86400 };
const HUECO_DEL_RECORRIDO = 15 * MINUTO;
const METROS_POR_GRADO = 111320;
const METROS_MINIMOS = 200;
const MENSAJE_MAXIMO = 200;
const TELEFONO_MAXIMO = 20;
const TELEFONO_VALIDO = /^[0-9+() -]*[0-9][0-9+() -]*$/;
const PERMISOS = ['propietario', 'uso', 'notificaciones', 'bateria', 'ubicacion'];

function rellenar(texto, valores = {}) {
  return String(texto).replace(/\{(\w+)\}/g, (todo, clave) => (valores[clave] === undefined || valores[clave] === null ? '' : String(valores[clave])));
}

function plural(cantidad, uno, varios) {
  return rellenar(cantidad === 1 ? uno : varios, { n: cantidad });
}

function enMinutos(minutos) {
  const total = Math.max(0, Math.round(Number(minutos) || 0));
  const horas = Math.floor(total / 60);
  const resto = total % 60;
  if (!horas) return `${resto} min`;
  return resto ? `${horas} h ${resto} min` : `${horas} h`;
}

function minutosDeSegundos(segundos) {
  return Math.floor(Math.max(0, Number(segundos) || 0) / 60);
}

function diaDe(instante, zona) {
  const partes = { year: 'numeric', month: '2-digit', day: '2-digit' };
  try {
    return new Intl.DateTimeFormat('en-CA', { ...partes, ...(zona ? { timeZone: zona } : {}) }).format(instante);
  } catch (error) {
    if (!(error instanceof RangeError)) throw error;
    return new Intl.DateTimeFormat('en-CA', partes).format(instante);
  }
}

function sumarDias(dia, cantidad) {
  return new Date(Date.parse(`${dia}T00:00:00Z`) + cantidad * 24 * HORA).toISOString().slice(0, 10);
}

function diaSemana(dia) {
  return ((new Date(`${dia}T00:00:00Z`).getUTCDay() + 6) % 7) + 1;
}

function mananaALasSiete(ahora) {
  const fecha = new Date(ahora);
  fecha.setDate(fecha.getDate() + 1);
  fecha.setHours(7, 0, 0, 0);
  return fecha.getTime();
}

function claveDeRegla(datos) {
  if (datos.tipo === 'app' || datos.tipo === 'limite') return `${datos.tipo}:${datos.paquete}`;
  if (datos.tipo === 'horario') return `horario:${datos.clase}:${datos.nombre || ''}`;
  return datos.tipo;
}

function manda(una, otra) {
  if (una.updatedAt !== otra.updatedAt) return una.updatedAt > otra.updatedAt ? una : otra;
  return una.id > otra.id ? una : otra;
}

function reglasDe(reglas, ambito, id) {
  return reglas.filter((regla) => regla.data[ambito] === id);
}

function sinRepetidas(reglas) {
  const unicas = new Map();
  for (const regla of reglas) {
    if (regla.data.activa === false) continue;
    const clave = regla.data.tipo === 'horario' ? regla.id : claveDeRegla(regla.data);
    const previa = unicas.get(clave);
    unicas.set(clave, previa ? manda(previa, regla) : regla);
  }
  return unicas;
}

function reglasEfectivas(reglas, objetivo) {
  const heredadas = objetivo.dispositivo ? sinRepetidas(reglasDe(reglas, 'hijo', objetivo.hijo)) : new Map();
  const propias = sinRepetidas(objetivo.dispositivo ? reglasDe(reglas, 'dispositivo', objetivo.dispositivo) : reglasDe(reglas, 'hijo', objetivo.hijo));
  const vigentes = new Map([...heredadas, ...propias]);
  const lista = [...vigentes.values()].map((regla) => ({ regla, heredada: Boolean(objetivo.dispositivo) && regla.data.hijo === objetivo.hijo }));
  const porTipo = (tipo) => lista.filter((item) => item.regla.data.tipo === tipo);
  return {
    lista,
    accesos: new Map(porTipo('app').map((item) => [item.regla.data.paquete, item])),
    limites: new Map(porTipo('limite').map((item) => [item.regla.data.paquete, item])),
    total: porTipo('total')[0] || null,
    nuevas: porTipo('nuevas')[0] || null,
    horarios: porTipo('horario').sort((a, b) => String(a.regla.data.empieza).localeCompare(String(b.regla.data.empieza))),
  };
}

function reglasQueRecibe(reglas, dispositivo) {
  return reglas.filter((regla) => regla.data.activa !== false && (regla.data.dispositivo === dispositivo.id || regla.data.hijo === dispositivo.data.hijo));
}

function cambiosPendientes(reglas, dispositivo, estado) {
  if (!estado) return null;
  const aplicadas = (estado.data.aplicado && estado.data.aplicado.reglas) || {};
  const recibidas = reglasQueRecibe(reglas, dispositivo).filter((regla) => regla.data.tipo !== 'web');
  const vigentes = new Set(recibidas.map((regla) => regla.id));
  const nuevas = recibidas.filter((regla) => !(aplicadas[regla.id] >= regla.version)).length;
  return nuevas + Object.keys(aplicadas).filter((id) => !vigentes.has(id)).length;
}

function limiteDelDia(datos, dia) {
  if (!datos) return null;
  const minutos = diaSemana(dia) > 5 ? datos.finde : datos.laborable;
  return minutos === undefined || minutos === null ? null : minutos;
}

function ordenDeBloqueo(dispositivo, estado, ahora) {
  const pedido = dispositivo.data.bloqueo;
  if (!pedido || !pedido.id) return null;
  const respuesta = estado && estado.data.bloqueo && estado.data.bloqueo.id === pedido.id ? estado.data.bloqueo : null;
  const vencido = Boolean(pedido.activo && pedido.hasta && pedido.hasta <= ahora);
  const base = { activo: Boolean(pedido.activo), hasta: pedido.hasta || null, en: respuesta ? respuesta.en : null, error: respuesta ? respuesta.error : null };
  if (!respuesta) {
    if (vencido) return { ...base, fase: 'vencido' };
    return { ...base, fase: 'pendiente', tarda: ahora - (pedido.pedidoEn || 0) > ESPERA_RESPUESTA };
  }
  if (respuesta.estado === 'recibido') return { ...base, fase: 'enviado', tarda: ahora - (pedido.pedidoEn || 0) > ESPERA_RESPUESTA };
  if (respuesta.estado === 'fallido') return { ...base, fase: 'fallido' };
  if (respuesta.estado === 'abierto_pin') return { ...base, fase: 'abierto_pin' };
  if (respuesta.estado === 'terminado' || vencido) return { ...base, fase: 'terminado' };
  return { ...base, fase: pedido.activo ? 'bloqueado' : 'libre' };
}

function bloqueoPedido(orden) {
  return Boolean(orden && orden.activo && ['pendiente', 'enviado', 'bloqueado'].includes(orden.fase));
}

function conexionDe(estado, enlace, orden, ahora) {
  const visto = Math.max(estado ? estado.updatedAt : 0, enlace && enlace.lastSeen ? enlace.lastSeen : 0) || null;
  const margen = orden && (orden.fase === 'pendiente' || orden.fase === 'enviado') ? VISTO_CON_ORDEN : VISTO_RECIENTE;
  return { visto, conectado: Boolean(enlace && enlace.online) || Boolean(visto && ahora - visto < margen) };
}

function liberacionDe(ordenes, estado, enlace, dispositivo) {
  const desde = Math.max(estado ? estado.updatedAt : 0, enlace ? enlace.pairedAt : 0);
  return ordenes.find(({ data, updatedAt }) => data.dispositivo === dispositivo && data.tipo === 'liberar' && (data.estado === 'confirmada' || (data.estado === 'fallida' && data.error === 'incompleta')) && updatedAt >= desde) || null;
}

function pasosParaApagar({ id, version, data }) {
  const activos = ['seguimiento', 'perdido'].filter((campo) => data[campo] && data[campo].activo);
  return activos.length ? [{ op: 'update', collection: 'dispositivos', id, expectedVersion: version, data: Object.fromEntries(activos.map((campo) => [campo, { ...data[campo], activo: false }])) }] : [];
}

function situacionDe(dispositivo, estado, enlace, ahora, liberacion = null) {
  const orden = ordenDeBloqueo(dispositivo, estado, ahora);
  const conexion = conexionDe(estado, enlace, orden, ahora);
  if (liberacion) return { clave: 'liberado', orden, conexion, hasta: null };
  if (!estado) return { clave: 'esperando', orden, conexion, hasta: null };
  const pantalla = estado.data.pantalla || {};
  if (pantalla.modo === 'perdido') return { clave: 'perdido', orden, conexion, hasta: null };
  if (orden && orden.fase === 'bloqueado') return { clave: 'bloqueado', orden, conexion, hasta: orden.hasta, desde: orden.en };
  if (pantalla.hasta && pantalla.hasta <= ahora) return { clave: 'antiguo', orden, conexion, hasta: null };
  const claves = { libre: 'libre', orden: 'bloqueado', descanso: 'descanso', escuela: 'escuela', limite_total: 'limite' };
  return { clave: claves[pantalla.modo] || 'antiguo', orden, conexion, hasta: pantalla.hasta || null, nombre: pantalla.nombre || '' };
}

function tiempoDeHoy(estado, ahora) {
  if (!estado) return null;
  const tiempo = estado.data.tiempo;
  if (!tiempo || tiempo.dia !== diaDe(ahora, estado.data.zonaHoraria)) return null;
  const limite = tiempo.limite === undefined || tiempo.limite === null ? null : tiempo.limite;
  const permitido = limite === null ? null : limite + (tiempo.extra || 0);
  return { usado: tiempo.usado || 0, extra: tiempo.extra || 0, permitido, queda: permitido === null ? null : Math.max(0, permitido - (tiempo.usado || 0)) };
}

function aperturaConPin(estado, ahora) {
  const apertura = estado && estado.data.desbloqueo;
  if (!apertura || !apertura.en) return null;
  return apertura.hasta && apertura.hasta <= ahora ? null : apertura;
}

function permisosQueFaltan(estado) {
  const permisos = (estado && estado.data.permisos) || {};
  return PERMISOS.filter((permiso) => permisos[permiso] === 'falta');
}

function aplicacionesDe(inventarios, dispositivos) {
  const unidas = new Map();
  for (const dispositivo of dispositivos) {
    const inventario = inventarios.find((item) => item.data.dispositivo === dispositivo.id);
    for (const app of (inventario && inventario.data.apps) || []) {
      const previa = unidas.get(app.paquete);
      unidas.set(app.paquete, previa ? { ...previa, pendiente: previa.pendiente || app.pendiente, esencial: previa.esencial || app.esencial, instaladaEn: Math.max(previa.instaladaEn || 0, app.instaladaEn || 0) } : { ...app });
    }
  }
  return [...unidas.values()].sort((a, b) => String(a.nombre || a.paquete).localeCompare(String(b.nombre || b.paquete)));
}

function accesoDe(app, efectivas) {
  if (app.esencial) return 'esencial';
  const regla = efectivas.accesos.get(app.paquete);
  if (regla) return regla.regla.data.acceso;
  const nuevas = efectivas.nuevas ? efectivas.nuevas.regla.data.nuevas : 'bloquear';
  return app.pendiente && nuevas === 'bloquear' ? 'revisar' : 'permitida';
}

function pasosDeApp(reglas, objetivo, app, ajuste) {
  const ambito = objetivo.dispositivo ? { dispositivo: objetivo.dispositivo } : { hijo: objetivo.hijo };
  const [campo, id] = Object.entries(ambito)[0];
  const propias = reglasDe(reglas, campo, id).filter((regla) => regla.data.paquete === app.paquete);
  const efectivas = reglasEfectivas(reglas, objetivo);
  const nombre = app.nombre || app.paquete;
  const pasos = [];
  const poner = (tipo, datos, vigente, iguales) => {
    const propia = propias.filter((regla) => regla.data.tipo === tipo).reduce((mejor, regla) => (mejor ? manda(mejor, regla) : regla), null);
    if (vigente && iguales(vigente.regla.data)) return;
    if (propia) pasos.push({ op: 'update', collection: 'reglas', id: propia.id, expectedVersion: propia.version, data: { ...datos, activa: true } });
    else pasos.push({ op: 'create', collection: 'reglas', data: { ...ambito, tipo, paquete: app.paquete, nombre, activa: true, ...datos } });
  };
  poner('app', { acceso: ajuste.acceso }, efectivas.accesos.get(app.paquete), (datos) => datos.acceso === ajuste.acceso);
  const limite = efectivas.limites.get(app.paquete);
  const pedido = { laborable: ajuste.laborable, finde: ajuste.finde };
  const vacio = pedido.laborable === null && pedido.finde === null;
  const mismos = (datos) => (datos.laborable ?? null) === pedido.laborable && (datos.finde ?? null) === pedido.finde;
  const heredaLimite = Boolean(objetivo.dispositivo) && reglasDe(reglas, 'hijo', objetivo.hijo).some((regla) => regla.data.activa !== false && regla.data.tipo === 'limite' && regla.data.paquete === app.paquete);
  if (!vacio || heredaLimite) poner('limite', pedido, limite, mismos);
  else for (const regla of propias.filter((item) => item.data.tipo === 'limite')) pasos.push({ op: 'delete', collection: 'reglas', id: regla.id, expectedVersion: regla.version });
  return pasos;
}

const CAMPOS_DE_REGLA = ['nombre', 'tipo', 'paquete', 'acceso', 'laborable', 'finde', 'clase', 'dias', 'empieza', 'termina', 'permitidas', 'nuevas', 'web'];

function contenidoDeRegla(datos) {
  return Object.fromEntries(CAMPOS_DE_REGLA.filter((campo) => datos[campo] !== undefined && datos[campo] !== null).map((campo) => [campo, datos[campo]]));
}

function mismaRegla(una, otra) {
  const texto = (datos) => JSON.stringify(CAMPOS_DE_REGLA.map((campo) => datos[campo] ?? null));
  return texto(una) === texto(otra);
}

function planDeCopia(reglas, origen, destino) {
  const deseadas = reglasEfectivas(reglas, origen).lista.map((item) => item.regla);
  const heredadas = reglasEfectivas(reglas, destino).lista.filter((item) => item.heredada).map((item) => item.regla);
  const libres = reglasDe(reglas, 'dispositivo', destino.dispositivo).filter((regla) => regla.data.activa !== false);
  const plan = { altas: [], cambios: [], borrados: [] };
  const tomar = (prueba) => {
    const lugar = libres.findIndex(prueba);
    return lugar < 0 ? null : libres.splice(lugar, 1)[0];
  };
  const restantes = deseadas.filter((regla) => !tomar((propia) => mismaRegla(propia.data, regla.data)));
  for (const regla of restantes) {
    const propia = tomar((otra) => claveDeRegla(otra.data) === claveDeRegla(regla.data));
    const datos = contenidoDeRegla(regla.data);
    if (propia) {
      const vacios = Object.fromEntries(CAMPOS_DE_REGLA.filter((campo) => propia.data[campo] !== undefined && datos[campo] === undefined).map((campo) => [campo, null]));
      plan.cambios.push({ op: 'update', collection: 'reglas', id: propia.id, expectedVersion: propia.version, data: { ...vacios, ...datos } });
    } else if (!heredadas.some((otra) => mismaRegla(otra.data, regla.data))) {
      plan.altas.push({ op: 'create', collection: 'reglas', data: { ...datos, dispositivo: destino.dispositivo, activa: true } });
    }
  }
  plan.borrados = libres.map((regla) => ({ op: 'delete', collection: 'reglas', id: regla.id, expectedVersion: regla.version }));
  return plan;
}

function enLotes(pasos) {
  const lotes = [];
  for (let desde = 0; desde < pasos.length; desde += OPERACIONES_POR_LOTE) lotes.push(pasos.slice(desde, desde + OPERACIONES_POR_LOTE));
  return lotes;
}

function enMinutosDelDia(hora) {
  const [horas, minutos] = String(hora || '0:0').split(':').map(Number);
  return horas * 60 + minutos;
}

function acabaAlDiaSiguiente(horario) {
  return enMinutosDelDia(horario.termina) <= enMinutosDelDia(horario.empieza);
}

function tramosDelDia(horario, dia) {
  const empieza = enMinutosDelDia(horario.empieza);
  const termina = enMinutosDelDia(horario.termina);
  const anterior = dia === 1 ? 7 : dia - 1;
  const dias = horario.dias || [];
  const tramos = [];
  if (dias.includes(dia)) tramos.push([empieza, acabaAlDiaSiguiente(horario) ? 1440 : termina]);
  if (dias.includes(anterior) && acabaAlDiaSiguiente(horario) && termina > 0) tramos.push([0, termina]);
  return tramos;
}

function primerSolape(horario, otros) {
  for (const otro of otros) {
    for (let dia = 1; dia <= 7; dia++) {
      for (const [desde, hasta] of tramosDelDia(horario, dia)) {
        for (const [otroDesde, otroHasta] of tramosDelDia(otro, dia)) {
          const inicio = Math.max(desde, otroDesde);
          const fin = Math.min(hasta, otroHasta);
          if (inicio < fin) return { otro, desde: horaDeMinutos(inicio), hasta: horaDeMinutos(fin) };
        }
      }
    }
  }
  return null;
}

function horaDeMinutos(minutos) {
  const dia = minutos % 1440;
  return `${String(Math.floor(dia / 60)).padStart(2, '0')}:${String(dia % 60).padStart(2, '0')}`;
}

function usoDeDias(registros, dispositivo, hoy, dias) {
  const propios = new Map(registros.filter((registro) => registro.data.dispositivo === dispositivo).map((registro) => [registro.data.dia, registro.data]));
  return Array.from({ length: dias }, (_, indice) => {
    const dia = sumarDias(hoy, indice - dias + 1);
    return { dia, datos: propios.get(dia) || null };
  });
}

function masUsadas(dias, nombres, cuantas) {
  const suma = new Map();
  for (const { datos } of dias) for (const [paquete, segundos] of Object.entries((datos && datos.segundos) || {})) suma.set(paquete, (suma.get(paquete) || 0) + segundos);
  return [...suma]
    .map(([paquete, segundos]) => ({ paquete, segundos, nombre: nombres.get(paquete) || paquete }))
    .sort((a, b) => b.segundos - a.segundos)
    .slice(0, cuantas);
}

function ordenDeTipo(ordenes, dispositivo, tipo) {
  return ordenes.filter(({ data }) => data.dispositivo === dispositivo && data.tipo === tipo).reduce((ultima, orden) => (ultima && ultima.createdAt >= orden.createdAt ? ultima : orden), null);
}

function faseDeOrden({ data }, ahora) {
  if (data.estado === 'confirmada') return 'hecha';
  if (data.estado === 'fallida') return 'fallida';
  const caducada = data.estado === 'caducada' || ahora > data.pedidaEn + data.vigencia * 1000;
  if (caducada) return data.tipo === 'liberar' || data.estado === 'enviada' ? 'dudosa' : 'caducada';
  if (data.estado === 'enviada') return 'recibida';
  return ahora - data.pedidaEn > ESPERA_RESPUESTA ? 'tarda' : 'pendiente';
}

function ordenEnMarcha(orden, ahora) {
  return Boolean(orden && ['pendiente', 'tarda', 'recibida'].includes(faseDeOrden(orden, ahora)));
}

function faseDeSeguimiento(dispositivo, estado) {
  const pedido = dispositivo.data.seguimiento;
  const aplicado = (estado && estado.data.aplicado && estado.data.aplicado.seguimiento) || null;
  if (pedido && pedido.activo) return aplicado === pedido.id ? 'activo' : 'pendiente';
  return aplicado ? 'quitando' : 'apagado';
}

function faseDePerdido(dispositivo, estado, avisos) {
  const pedido = dispositivo.data.perdido;
  const pantalla = (estado && estado.data.pantalla) || {};
  const activo = Boolean(pedido && pedido.activo);
  if (!activo) return { fase: pantalla.modo === 'perdido' ? 'quitando' : 'apagado' };
  if (pantalla.modo === 'perdido' && pantalla.id === pedido.id) return { fase: 'aplicado' };
  const apertura = avisos.filter(({ data }) => data.dispositivo === dispositivo.id && data.motivo === 'perdido' && data.ocurridoEn >= pedido.desde).sort((a, b) => b.data.ocurridoEn - a.data.ocurridoEn)[0];
  return apertura ? { fase: 'abierto', en: apertura.data.ocurridoEn } : { fase: 'pendiente' };
}

function datosDePerdido(mensaje, telefono) {
  const limpio = { mensaje: mensaje.trim(), telefono: telefono.trim() };
  if (limpio.mensaje.length > MENSAJE_MAXIMO) return { fallo: 'mensaje' };
  if (limpio.telefono && (limpio.telefono.length > TELEFONO_MAXIMO || !TELEFONO_VALIDO.test(limpio.telefono))) return { fallo: 'telefono' };
  return { campos: Object.fromEntries(Object.entries(limpio).filter(([, valor]) => valor)) };
}

function posicionValida(punto) {
  return Boolean(punto) && Number.isFinite(punto.en) && Number.isFinite(punto.lat) && Math.abs(punto.lat) <= 90 && Number.isFinite(punto.lon) && Math.abs(punto.lon) <= 180;
}

function puntosDe(registros) {
  const unicos = new Map(registros.flatMap(({ data }) => (Array.isArray(data.puntos) ? data.puntos : [])).filter(posicionValida).map((punto) => [punto.en, punto]));
  return [...unicos.values()].sort((a, b) => a.en - b.en);
}

function ultimaPosicion(puntos, ordenes, dispositivo) {
  const localizadas = ordenes.filter(({ data }) => data.dispositivo === dispositivo && data.tipo === 'ubicar' && data.estado === 'confirmada').map(({ data }) => data.resultado).filter(posicionValida);
  return [...puntos, ...localizadas].reduce((ultima, punto) => (ultima && ultima.en >= punto.en ? ultima : punto), null);
}

function coordenadas({ lat, lon }) {
  return `${lat.toFixed(5)}, ${lon.toFixed(5)}`;
}

function planoDe(puntos, ancho, alto, margen) {
  const [origen] = puntos;
  const minimo = Math.max(METROS_MINIMOS, 2.5 * (puntos[puntos.length - 1].precision || 0));
  const estrecho = Math.max(0.01, Math.cos((origen.lat * Math.PI) / 180));
  const enMetros = puntos.map(({ lat, lon }) => ({ x: ((((lon - origen.lon + 540) % 360) + 360) % 360 - 180) * METROS_POR_GRADO * estrecho, y: (origen.lat - lat) * METROS_POR_GRADO }));
  const xs = enMetros.map(({ x }) => x);
  const ys = enMetros.map(({ y }) => y);
  const extremos = [xs, ys].map((valores) => valores.reduce(([menor, mayor], valor) => [Math.min(menor, valor), Math.max(mayor, valor)], [Infinity, -Infinity]));
  const [[izquierda, derecha], [arriba, abajo]] = extremos;
  const metrosPorUnidad = Math.max((derecha - izquierda) / (ancho - 2 * margen), (abajo - arriba) / (alto - 2 * margen), minimo / (Math.min(ancho, alto) - 2 * margen));
  const colocados = enMetros.map(({ x, y }, indice) => ({ x: ancho / 2 + (x - (izquierda + derecha) / 2) / metrosPorUnidad, y: alto / 2 + (y - (arriba + abajo) / 2) / metrosPorUnidad, punto: puntos[indice] }));
  return { colocados, metrosPorUnidad, tramos: tramosDe(colocados), escala: escalaPara(metrosPorUnidad * (ancho / 3)) };
}

function tramosDe(colocados) {
  return colocados.slice(1).reduce((tramos, colocado, indice) => {
    const anterior = colocados[indice];
    const hueco = colocado.punto.en - anterior.punto.en > HUECO_DEL_RECORRIDO;
    const ultimo = tramos[tramos.length - 1];
    if (ultimo && ultimo.hueco === hueco && !hueco) ultimo.puntos.push(colocado);
    else tramos.push({ hueco, puntos: [anterior, colocado] });
    return tramos;
  }, []);
}

function escalaPara(metros) {
  const potencia = 10 ** Math.floor(Math.log10(metros));
  return ([5, 2].find((paso) => paso * potencia <= metros) || 1) * potencia;
}
