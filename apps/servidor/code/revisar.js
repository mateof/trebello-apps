const now = Date.now();
const fill = (template, values) => String(template).replace(/\{(\w+)\}/g, (_match, key) => String(values[key] ?? ''));
const settings = (await records.list('ajustes', { limit: 1 })).items[0];
const page = settings ? String(settings.data.paginaKuma || '').trim() : '';
const labels = String((settings && settings.data.etiquetasFrigate) || 'person').split(',').map((item) => item.trim()).filter(Boolean);
const known = new Map((await records.list('servicios', { limit: 500 })).items.map((item) => [item.data.clave, item]));
const result = { checked: 0, changed: 0, detections: 0, skipped: [] };

async function call(slot, operation, input) {
  try {
    const started = Date.now();
    const answer = await connection(slot).call(operation, input || {});
    return { ...answer, ms: Date.now() - started };
  } catch (error) {
    if (error && error.name === 'connection_missing') return null;
    return { ok: false, status: 0, data: null, error: (error && error.name) || 'error' };
  }
}

async function save(key, data) {
  result.checked++;
  const current = known.get(key);
  const row = { ...data, clave: key, actualizado: now };
  if (!current) {
    known.set(key, await records.create('servicios', { ...row, desde: now }));
    return;
  }
  if (current.data.estado !== row.estado) {
    row.desde = now;
    result.changed++;
    if (current.data.estado !== T.unknown || row.estado === T.down) {
      await records.create('eventos', { fecha: now, servicio: row.nombre, tipo: row.estado === T.down ? T.wentDown : T.cameBack, texto: fill(row.estado === T.down ? T.downText : T.upText, { name: row.nombre }) });
    }
  }
  await records.update('servicios', current.id, row);
}

function failure(answer) {
  return answer.error ? fill(T.unreachable, { error: answer.error }) : fill(T.httpError, { status: answer.status });
}

if (page) {
  const status = await call('kuma', 'status', { slug: page });
  if (status === null) result.skipped.push('kuma');
  else if (!status.ok) await save('kuma', { nombre: 'Uptime Kuma', origen: T.kuma, estado: T.down, detalle: failure(status), latencia: null });
  else {
    const beats = await call('kuma', 'heartbeats', { slug: page });
    const lists = (beats && beats.ok && beats.data && beats.data.heartbeatList) || {};
    for (const group of (status.data && status.data.publicGroupList) || []) {
      for (const monitor of group.monitorList || []) {
        const list = lists[String(monitor.id)] || [];
        const last = list[list.length - 1];
        const estado = !last ? T.unknown : last.status === 1 ? T.up : last.status === 0 ? T.down : T.unknown;
        await save(`kuma:${monitor.id}`, { nombre: String(monitor.name || monitor.id).slice(0, 120), origen: T.kuma, estado, detalle: String((last && last.msg) || group.name || '').slice(0, 300), latencia: last && typeof last.ping === 'number' ? Math.round(last.ping) : null });
      }
    }
  }
} else result.skipped.push('kuma');

const stats = await call('frigate', 'stats');
if (stats === null) result.skipped.push('frigate');
else if (!stats.ok) await save('frigate', { nombre: 'Frigate', origen: T.frigate, estado: T.down, detalle: failure(stats), latencia: null });
else {
  const cameras = Object.keys((stats.data && stats.data.cameras) || {}).length;
  await save('frigate', { nombre: 'Frigate', origen: T.frigate, estado: T.up, detalle: fill(T.cameras, { n: cameras }), latencia: stats.ms });
  const after = Number(await state.get('frigateAfter')) || Math.floor((now - 15 * 60000) / 1000);
  const events = await call('frigate', 'events', { after, labels: labels.join(','), limit: 20 });
  for (const event of (events && events.ok && Array.isArray(events.data) ? events.data : []).slice(0, 20)) {
    await records.create('eventos', { fecha: Math.round(Number(event.start_time) * 1000) || now, servicio: 'Frigate', tipo: T.detection, texto: fill(T.detectionText, { label: event.label || '?', camera: event.camera || '?' }) });
    result.detections++;
  }
  await state.set('frigateAfter', Math.floor(now / 1000));
}

const about = await call('immich', 'about');
if (about === null) result.skipped.push('immich');
else await save('immich', { nombre: 'Immich', origen: T.immich, estado: about.ok ? T.up : T.down, detalle: about.ok ? fill(T.version, { version: (about.data && about.data.version) || '?' }) : failure(about), latencia: about.ok ? about.ms : null });

const documents = await call('paperless', 'documents', { page_size: 1 });
if (documents === null) result.skipped.push('paperless');
else await save('paperless', { nombre: 'Paperless-ngx', origen: T.paperless, estado: documents.ok ? T.up : T.down, detalle: documents.ok ? fill(T.documents, { n: (documents.data && documents.data.count) || 0 }) : failure(documents), latencia: documents.ok ? documents.ms : null });

return result;
