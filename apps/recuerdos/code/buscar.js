const HOUR = 3600000;
const DAY = 24 * HOUR;

function madridOffset(ms) {
  const year = new Date(ms).getUTCFullYear();
  const lastSunday = (month) => {
    const end = new Date(Date.UTC(year, month + 1, 0, 1));
    return end.getTime() - end.getUTCDay() * DAY;
  };
  return ms >= lastSunday(2) && ms < lastSunday(9) ? 2 : 1;
}

const pad = (value) => String(value).padStart(2, '0');
const fill = (template, values) => String(template).replace(/\{(\w+)\}/g, (_match, key) => String(values[key] ?? ''));
const local = new Date(Date.now() + madridOffset(Date.now()) * HOUR);
const month = local.getUTCMonth();
const day = local.getUTCDate();
const key = `${pad(month + 1)}-${pad(day)}`;

const settings = (await records.list('ajustes', { limit: 1 })).items[0];
const perYear = Math.min(20, Math.max(1, Number(settings && settings.data.porAnio) || 4));
const years = Math.min(30, Math.max(1, Number(settings && settings.data.anios) || 10));

for (const item of (await records.list('recuerdos', { limit: 500 })).items) await records.delete('recuerdos', item.id);

const photos = connection('fotos');
let found = 0;
for (let back = 1; back <= years; back++) {
  const year = local.getUTCFullYear() - back;
  if (month === 1 && day === 29 && new Date(Date.UTC(year, 1, 29)).getUTCMonth() !== 1) continue;
  const start = Date.UTC(year, month, day) - madridOffset(Date.UTC(year, month, day)) * HOUR;
  const answer = await photos.call('search', { query: { takenAfter: new Date(start).toISOString(), takenBefore: new Date(start + DAY).toISOString(), size: 100, withExif: true } });
  if (!answer.ok) throw new Error(`immich_${answer.status}`);
  const items = (answer.data && answer.data.assets && answer.data.assets.items) || [];
  const chosen = [...items].sort((a, b) => Number(Boolean(b.isFavorite)) - Number(Boolean(a.isFavorite))).slice(0, perYear);
  for (const asset of chosen) {
    const exif = asset.exifInfo || {};
    await records.create('recuerdos', {
      dia: key,
      fecha: Date.parse(asset.localDateTime || asset.fileCreatedAt) || start,
      anios: back,
      titulo: fill(back === 1 ? T.oneYear : T.years, { n: back }),
      lugar: [exif.city, exif.country].filter(Boolean).join(', ').slice(0, 200),
      archivo: String(asset.originalFileName || '').slice(0, 200),
      assetId: String(asset.id || '').slice(0, 64),
      tipo: asset.type === 'VIDEO' ? T.video : T.photo,
      favorito: Boolean(asset.isFavorite),
    });
    found++;
  }
}
return { day: key, found };
