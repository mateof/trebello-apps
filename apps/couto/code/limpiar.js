const DIA = 86400000;
const DIAS_GUARDADOS = { ubicaciones: 30, mensajes: 30, uso: 90, avisos: 90, solicitudes: 90, ordenes: 90, estados: null, claves: null, inventarios: null };
const DIAS_DE_ORDEN = { ubicar: 30, liberar: null };
const OPERACIONES = 450;
const ahora = Date.now();
let gastadas = 0;
let borrados = 0;
let caducadas = 0;

async function todos(coleccion) {
  const salida = [];
  let cursor;
  do {
    if (gastadas >= OPERACIONES) return salida;
    const pagina = await records.list(coleccion, { order: 'createdAt', limit: 200, ...(cursor ? { cursor } : {}) });
    gastadas += 1;
    salida.push(...pagina.items);
    cursor = pagina.cursor;
  } while (cursor);
  return salida;
}

async function borrar(coleccion, registro) {
  if (gastadas >= OPERACIONES) return;
  await records.delete(coleccion, registro.id);
  gastadas += 1;
  borrados += 1;
}

const hijos = new Set((await todos('hijos')).map((registro) => registro.id));
const dispositivos = new Set((await todos('dispositivos')).map((registro) => registro.id));

for (const [coleccion, dias] of Object.entries(DIAS_GUARDADOS)) {
  for (const registro of await todos(coleccion)) {
    const guardados = coleccion === 'ordenes' && registro.data.tipo in DIAS_DE_ORDEN ? DIAS_DE_ORDEN[registro.data.tipo] : dias;
    const caduco = guardados !== null && registro.createdAt < ahora - guardados * DIA;
    if (caduco || !dispositivos.has(registro.data.dispositivo)) await borrar(coleccion, registro);
    else if (coleccion === 'ordenes' && registro.data.estado === 'creada' && registro.createdAt + registro.data.vigencia * 1000 < ahora - DIA && gastadas < OPERACIONES) {
      await records.update('ordenes', registro.id, { estado: 'caducada' });
      gastadas += 1;
      caducadas += 1;
    }
  }
}

for (const coleccion of ['reglas', 'zonas']) {
  for (const registro of await todos(coleccion)) {
    const { hijo, dispositivo } = registro.data;
    if (dispositivo ? !dispositivos.has(dispositivo) : !hijos.has(hijo)) await borrar(coleccion, registro);
  }
}

log(`${borrados} / ${caducadas}`);
return { borrados, caducadas };
