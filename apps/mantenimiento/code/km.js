const event = params.record;
const result = { vehicle: null, updated: 0, history: false };

async function refreshVehicle(id) {
  const vehicle = await records.get('cosas', id);
  const now = typeof vehicle.data.kmActual === 'number' ? vehicle.data.kmActual : null;
  const page = await records.list('tareas', { where: { cosa: id, estado: T.pending }, limit: 200 });
  for (const task of page.items) {
    const target = typeof task.data.proximaKm === 'number' ? task.data.proximaKm : null;
    const left = now !== null && target !== null ? target - now : null;
    if ((task.data.kmRestantes ?? null) !== left) {
      await records.update('tareas', task.id, { kmRestantes: left }, task.version);
      result.updated += 1;
    }
  }
  result.vehicle = id;
}

if (event.collection === 'cosas' && event.op === 'update') {
  await refreshVehicle(event.id);
} else if (event.collection === 'tareas' && event.op !== 'delete') {
  const task = await records.get('tareas', event.id);
  const vehicleId = typeof task.data.cosa === 'string' ? task.data.cosa : null;
  const done = typeof task.data.ultima === 'number' ? task.data.ultima : null;
  const seenKey = `done:${task.id}`;
  if (done !== null && (await state.get(seenKey)) !== done) {
    await records.create('historial', {
      titulo: task.data.titulo,
      tarea: task.id,
      ...(vehicleId ? { cosa: vehicleId } : {}),
      ...(task.data.categoria ? { categoria: task.data.categoria } : {}),
      fecha: done,
      ...(typeof task.data.km === 'number' ? { km: task.data.km } : {}),
      ...(typeof task.data.coste === 'number' ? { coste: task.data.coste } : {}),
      ...(task.data.proveedor ? { proveedor: task.data.proveedor } : {}),
      ...(task.data.notas ? { notas: task.data.notas } : {}),
    });
    await state.set(seenKey, done);
    result.history = true;
  }
  if (vehicleId) {
    const vehicle = await records.get('cosas', vehicleId);
    const km = typeof task.data.km === 'number' ? task.data.km : null;
    if (km !== null && (typeof vehicle.data.kmActual !== 'number' || km > vehicle.data.kmActual)) {
      await records.update('cosas', vehicleId, { kmActual: km, kmFecha: done ?? Date.now() }, vehicle.version);
    }
    await refreshVehicle(vehicleId);
  }
}

return result;
