const approved = (await records.list('cambios', { where: { estado: T.approved, aplicado: false }, limit: 100 })).items;
let applied = 0;
let skipped = 0;
for (const item of approved) {
  const shift = await records.get('turnos', item.data.turno);
  if (!shift || !item.data.destino) {
    await records.update('cambios', item.id, { aplicado: true, respuesta: T.missingShift });
    skipped++;
    continue;
  }
  const from = item.data.solicitante || shift.data.persona;
  await records.update('turnos', shift.id, { persona: item.data.destino });
  if (item.data.turnoDestino) {
    const other = await records.get('turnos', item.data.turnoDestino);
    if (other) await records.update('turnos', other.id, { persona: from });
  }
  await records.update('cambios', item.id, { aplicado: true });
  applied++;
}
return { applied, skipped };
