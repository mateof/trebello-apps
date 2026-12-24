function weekRanking(activities, start, end) {
  const people = new Map();
  for (const item of activities) {
    const data = item.data || item;
    if (typeof data.fecha !== 'number' || data.fecha < start || data.fecha >= end) continue;
    const name = String(data.persona || '').trim() || '?';
    const row = people.get(name) || { persona: name, km: 0, minutos: 0, actividades: 0 };
    row.km += Number(data.km) || 0;
    row.minutos += Number(data.minutos) || 0;
    row.actividades += 1;
    people.set(name, row);
  }
  return [...people.values()].map((row) => ({ ...row, km: Math.round(row.km * 10) / 10 })).sort((a, b) => b.km - a.km || b.minutos - a.minutos || a.persona.localeCompare(b.persona));
}

function challengeProgress(challenge, activities) {
  const data = challenge.data || challenge;
  const start = typeof data.desde === 'number' ? data.desde : -Infinity;
  const end = typeof data.hasta === 'number' ? data.hasta + 86400000 : Infinity;
  const sport = String(data.deporte || '').trim().toLowerCase();
  let total = 0;
  for (const item of activities) {
    const entry = item.data || item;
    if (typeof entry.fecha !== 'number' || entry.fecha < start || entry.fecha >= end) continue;
    if (sport && String(entry.deporte || '').toLowerCase() !== sport) continue;
    total += Number(entry.km) || 0;
  }
  const goal = Number(data.objetivoKm) || 0;
  return { km: Math.round(total * 10) / 10, goal, ratio: goal > 0 ? Math.min(1, total / goal) : 0 };
}
