const ISBN = /^(97[89]\d{10}|\d{9}[\dX])$/;
const text = (value, max) => String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
const list = (value) => (Array.isArray(value) ? value : value === undefined || value === null ? [] : [value]);
const attr = (node) => (node && typeof node === 'object' ? node['@value'] : undefined);
const result = { books: 0, games: 0, notFound: 0, named: 0 };

async function slot(name) {
  try {
    return connection(name);
  } catch (error) {
    if (error && error.name === 'connection_missing') return null;
    throw error;
  }
}

async function safely(work) {
  try {
    return await work();
  } catch (error) {
    if (error && error.name === 'connection_missing') return null;
    throw error;
  }
}

async function book(code) {
  const library = await slot('libros');
  if (!library) return null;
  const answer = await library.call('books', { bibkeys: `ISBN:${code}`, format: 'json', jscmd: 'data' });
  const found = answer.ok && answer.data ? answer.data[`ISBN:${code}`] : null;
  if (!found || !found.title) return null;
  const year = String(found.publish_date || '').match(/\d{4}/);
  return {
    titulo: text(found.subtitle ? `${found.title}: ${found.subtitle}` : found.title, 200),
    autores: text(list(found.authors).map((item) => item.name).filter(Boolean).join(', '), 200),
    editorial: text(list(found.publishers).map((item) => item.name).filter(Boolean)[0], 120),
    ...(year ? { anio: Number(year[0]) } : {}),
    ...(Number(found.number_of_pages) > 0 ? { paginas: Number(found.number_of_pages) } : {}),
  };
}

async function game(name) {
  const bgg = await slot('juegos');
  if (!bgg || !name) return null;
  let answer = await bgg.call('search', { query: name, type: 'boardgame', exact: 1 });
  let hits = list(answer.ok && answer.data && answer.data.items && answer.data.items.item);
  if (!hits.length) {
    answer = await bgg.call('search', { query: name, type: 'boardgame' });
    hits = list(answer.ok && answer.data && answer.data.items && answer.data.items.item);
  }
  const id = hits[0] && hits[0]['@id'];
  if (!id) return null;
  const details = await bgg.call('thing', { id: String(id), stats: 1 });
  const item = list(details.ok && details.data && details.data.items && details.data.items.item)[0];
  if (!item) return null;
  const names = list(item.name);
  const primary = names.find((entry) => entry['@type'] === 'primary') || names[0];
  const min = Number(attr(item.minplayers)) || 0;
  const max = Number(attr(item.maxplayers)) || 0;
  const rating = Number(attr(item.statistics && item.statistics.ratings && item.statistics.ratings.average));
  return {
    titulo: text(attr(primary) || name, 200),
    bggId: String(id),
    ...(Number(attr(item.yearpublished)) > 0 ? { anio: Number(attr(item.yearpublished)) } : {}),
    ...(min ? { jugadores: min === max || !max ? String(min) : `${min}-${max}` } : {}),
    ...(Number(attr(item.playingtime)) > 0 ? { duracion: Number(attr(item.playingtime)) } : {}),
    ...(Number(attr(item.minage)) > 0 ? { edad: Number(attr(item.minage)) } : {}),
    ...(rating > 0 ? { puntuacion: Math.round(rating * 10) / 10 } : {}),
  };
}

const pending = (await records.list('items', { where: { busqueda: T.searching }, limit: 30 })).items;
for (const item of pending) {
  const code = String(item.data.codigo || '').replace(/[\s-]/g, '').toUpperCase();
  let found = null;
  if (item.data.tipo === T.game) {
    found = await safely(() => game(text(item.data.titulo, 120)));
    if (found) result.games++;
  } else if (ISBN.test(code)) {
    found = await safely(() => book(code));
    if (found) result.books++;
  } else if (text(item.data.titulo, 200)) {
    await records.update('items', item.id, { busqueda: T.manual });
    result.named++;
    continue;
  }
  if (found) {
    const changes = { busqueda: T.found };
    for (const [key, value] of Object.entries(found)) if (key === 'titulo' || key === 'bggId' || item.data[key] === undefined || item.data[key] === null || item.data[key] === '') changes[key] = value;
    await records.update('items', item.id, changes);
  } else {
    await records.update('items', item.id, { busqueda: T.notFound });
    result.notFound++;
  }
}
return result;
