const DOS_HORAS = 2 * 3600000;
const ahora = Date.now();
const { items: dispositivos } = await records.list('dispositivos', { limit: 200 });
const { items: estados } = await records.list('estados', { limit: 200 });
const { items: liberaciones } = await records.list('ordenes', { where: { tipo: 'liberar' }, order: '-updatedAt', limit: 200 });
const liberado = (estado) => liberaciones.some(({ data, updatedAt }) => data.dispositivo === estado.data.dispositivo && (data.estado === 'confirmada' || (data.estado === 'fallida' && data.error === 'incompleta')) && updatedAt >= estado.updatedAt);
let avisados = 0;
for (const estado of estados) {
  const dispositivo = dispositivos.find((item) => item.id === estado.data.dispositivo);
  if (!dispositivo || ahora - estado.updatedAt < DOS_HORAS || liberado(estado)) continue;
  if ((await state.get(dispositivo.id)) === estado.updatedAt) continue;
  await records.create('avisos', { dispositivo: dispositivo.id, tipo: 'sin_conexion', nombre: dispositivo.data.nombre, ocurridoEn: estado.updatedAt });
  await state.set(dispositivo.id, estado.updatedAt);
  avisados += 1;
}
log(`${avisados} / ${estados.length}`);
return { avisados };
