const approved = (await records.list('correcciones', { where: { estado: T.approved, aplicada: false }, limit: 100 })).items;
let applied = 0;
for (const item of approved) {
  const data = item.data;
  const entry = { tipo: data.tipo, momento: data.momento, origen: T.originFix, correccion: item.id, nota: String(data.motivo || '').slice(0, 200) };
  if (data.persona) entry.persona = data.persona;
  await records.create('fichajes', entry);
  if (data.fichaje) {
    const original = await records.get('fichajes', data.fichaje);
    if (original) await records.update('fichajes', original.id, { sustituido: true });
  }
  await records.update('correcciones', item.id, { aplicada: true });
  applied++;
}
return { applied };
