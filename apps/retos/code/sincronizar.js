const DAY = 86400000;
const settings = (await records.list('ajustes', { limit: 1 })).items[0];
const club = settings ? String(settings.data.clubId || '').trim() : '';
const strava = connection('strava');
const now = Date.now();
const today = new Date(now);
const monday = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()) - ((today.getUTCDay() + 6) % 7) * DAY;
const known = new Set((await records.list('actividades', { where: { fecha: { $gte: monday - 7 * DAY } }, limit: 1000 })).items.map((item) => item.data.clave));
const km = (meters) => Math.round((Number(meters) || 0) / 10) / 100;
const minutes = (seconds) => Math.round((Number(seconds) || 0) / 60);
const signature = (item) => `${item.name}|${Math.round(Number(item.distance) || 0)}|${Number(item.moving_time) || 0}`;
const result = { own: 0, club: 0 };

const me = await strava.call('athlete', {});
if (!me.ok) throw new Error(`strava_${me.status}`);
const myName = [me.data.firstname, me.data.lastname].filter(Boolean).join(' ').trim() || T.me;
const mine = await strava.call('activities', { after: Math.floor((monday - 7 * DAY) / 1000), per_page: 100 });
const ownSignatures = new Set();
for (const item of (mine.ok && Array.isArray(mine.data) ? mine.data : [])) {
  ownSignatures.add(signature(item));
  const clave = `strava:${item.id}`;
  if (known.has(clave)) continue;
  await records.create('actividades', { persona: myName.slice(0, 80), fecha: Date.parse(item.start_date) || now, km: km(item.distance), minutos: minutes(item.moving_time), deporte: String(item.sport_type || item.type || '').slice(0, 40), nombre: String(item.name || '').slice(0, 120), origen: T.fromStrava, clave });
  known.add(clave);
  result.own++;
}

if (club) {
  const seen = new Set((await state.get('seen')) || []);
  const answer = await strava.call('club.activities', { id: club, per_page: 100 });
  if (!answer.ok) throw new Error(`strava_club_${answer.status}`);
  const fresh = [];
  for (const item of Array.isArray(answer.data) ? answer.data : []) {
    const athlete = item.athlete || {};
    const person = [athlete.firstname, athlete.lastname].filter(Boolean).join(' ').trim() || '?';
    const key = `club:${person}|${signature(item)}`;
    fresh.push(key);
    if (seen.has(key) || known.has(key) || ownSignatures.has(signature(item))) continue;
    await records.create('actividades', { persona: person.slice(0, 80), fecha: now, km: km(item.distance), minutos: minutes(item.moving_time), deporte: String(item.sport_type || item.type || '').slice(0, 40), nombre: String(item.name || '').slice(0, 120), origen: T.fromClub, clave: key });
    known.add(key);
    result.club++;
  }
  await state.set('seen', [...new Set([...fresh, ...seen])].slice(0, 400));
}
return result;
