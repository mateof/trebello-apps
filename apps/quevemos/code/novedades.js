const say = (text, values) => String(text).replace(/\{(\w+)\}/g, (_, key) => (values[key] ?? ''));
const found = [];
const notes = [];

async function attempt(run) {
  try {
    await run();
  } catch (error) {
    if (error && error.name === 'connection_missing') return;
    notes.push(String((error && (error.name || error.message)) || 'error'));
  }
}

await attempt(async () => {
  const jellyfin = connection('jellyfin');
  const users = await jellyfin.call('users', {});
  if (!users.ok) throw new Error(`jellyfin_${users.status}`);
  const list = Array.isArray(users.data) ? users.data : [];
  const user = list.find((item) => item.Policy && item.Policy.IsAdministrator) || list[0];
  if (!user) return;
  const latest = await jellyfin.call('latest', { userId: user.Id, limit: 40, fields: 'Overview,Genres,DateCreated,ProductionYear,RunTimeTicks' });
  if (!latest.ok) throw new Error(`jellyfin_${latest.status}`);
  for (const item of Array.isArray(latest.data) ? latest.data : []) {
    const kind = item.Type === 'Movie' ? T.movie : item.Type === 'Series' ? T.series : item.Type === 'Episode' ? T.episode : null;
    if (!kind) continue;
    found.push({
      clave: `jellyfin|${item.Id}`,
      titulo: item.Type === 'Episode' && item.SeriesName ? `${item.SeriesName}: ${item.Name}` : item.Name,
      tipo: kind,
      serie: item.SeriesName || '',
      anio: item.ProductionYear,
      generos: (item.Genres || []).join(', '),
      minutos: item.RunTimeTicks ? Math.round(item.RunTimeTicks / 600000000) : undefined,
      resumen: item.Overview || '',
      servidor: T.jellyfin,
      anadido: item.DateCreated ? Date.parse(item.DateCreated) : Date.now(),
    });
  }
});

await attempt(async () => {
  const plex = connection('plex');
  for (const type of [1, 2]) {
    const answer = await plex.call('recent', { type });
    if (!answer.ok) throw new Error(`plex_${answer.status}`);
    const container = (answer.data && answer.data.MediaContainer) || {};
    const hubs = container.Hub || [];
    const items = [].concat(container.Metadata || [], ...hubs.map((hub) => hub.Metadata || []));
    for (const item of items.slice(0, 40)) {
      const kind = item.type === 'movie' ? T.movie : item.type === 'show' || item.type === 'season' ? T.series : item.type === 'episode' ? T.episode : null;
      if (!kind) continue;
      const series = item.grandparentTitle || item.parentTitle || '';
      found.push({
        clave: `plex|${item.ratingKey}`,
        titulo: item.type === 'episode' && series ? `${series}: ${item.title}` : item.type === 'season' && series ? `${series}: ${item.title}` : item.title,
        tipo: kind,
        serie: series,
        anio: item.year,
        generos: (item.Genre || []).map((genre) => genre.tag).join(', '),
        minutos: item.duration ? Math.round(item.duration / 60000) : undefined,
        resumen: item.summary || '',
        servidor: T.plex,
        anadido: item.addedAt ? item.addedAt * 1000 : Date.now(),
      });
    }
  }
});

const fresh = [];
for (const item of found) {
  const existing = (await records.list('titulos', { where: { clave: item.clave }, limit: 1 })).items[0];
  if (existing) continue;
  const data = Object.fromEntries(Object.entries(item).filter(([, value]) => value !== undefined && value !== null && value !== ''));
  data.titulo = String(data.titulo || T.untitled).slice(0, 300);
  if (data.resumen) data.resumen = String(data.resumen).slice(0, 4000);
  if (data.generos) data.generos = String(data.generos).slice(0, 300);
  if (!Number.isInteger(data.anio) || data.anio < 1880) delete data.anio;
  await records.create('titulos', data);
  fresh.push(data.titulo);
}

if (fresh.length) await notify({ title: say(T.notifyTitle, { count: fresh.length }), text: fresh.slice(0, 6).join(', ') + (fresh.length > 6 ? '…' : '') });

return { found: found.length, added: fresh.length, notes };
