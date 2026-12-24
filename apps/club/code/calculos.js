const DAY_MS = 86400000;

function upcoming(events, now, days) {
  return events
    .filter((event) => typeof event.data.inicio === 'number' && event.data.inicio >= now - 3 * 3600000 && event.data.inicio <= now + days * DAY_MS)
    .sort((a, b) => a.data.inicio - b.data.inicio);
}

function attendance(event, players, answers, labels) {
  const team = players.filter((player) => !event.data.equipo || player.data.equipo === event.data.equipo);
  const byPlayer = new Map(answers.filter((answer) => answer.data.evento === event.id).map((answer) => [answer.data.jugador, answer]));
  const rows = team.map((player) => ({ player, answer: byPlayer.get(player.id) || null }));
  const count = (value) => rows.filter((row) => row.answer && row.answer.data.respuesta === value).length;
  return { rows, yes: count(labels.yes), no: count(labels.no), maybe: count(labels.maybe), none: rows.filter((row) => !row.answer).length };
}

function icsEvents(events, teamNames) {
  return events.map((event) => ({
    id: event.id,
    title: [event.data.titulo, teamNames.get(event.data.equipo)].filter(Boolean).join(' · '),
    start: event.data.inicio,
    end: typeof event.data.fin === 'number' ? event.data.fin : event.data.inicio + 90 * 60000,
    location: event.data.lugar || undefined,
    description: event.data.rival || undefined,
  }));
}
