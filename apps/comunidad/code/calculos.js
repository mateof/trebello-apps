const monthKey = (ms) => {
  const date = new Date(ms);
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
};

function monthStart(ms) {
  const date = new Date(ms);
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1);
}

function feesToCreate(flats, fees, start, concept) {
  const key = monthKey(start);
  const done = new Set(fees.filter((fee) => typeof fee.data.mes === 'number' && monthKey(fee.data.mes) === key).map((fee) => fee.data.piso));
  return flats
    .filter((flat) => Number(flat.data.cuota) > 0 && !done.has(flat.id))
    .map((flat) => ({ concepto: concept, piso: flat.id, mes: start, importe: flat.data.cuota, pagada: false }));
}

function debtsByFlat(flats, fees) {
  const names = new Map(flats.map((flat) => [flat.id, flat.data.piso]));
  const out = new Map();
  for (const fee of fees) {
    if (fee.data.pagada) continue;
    const entry = out.get(fee.data.piso) || { flat: fee.data.piso, name: names.get(fee.data.piso) || '?', count: 0, amount: 0 };
    entry.count += 1;
    entry.amount += Number(fee.data.importe) || 0;
    out.set(fee.data.piso, entry);
  }
  return [...out.values()].sort((a, b) => b.amount - a.amount || a.name.localeCompare(b.name));
}

function pollOptions(text) {
  return [...new Set(String(text || '').split('\n').map((line) => line.trim()).filter(Boolean))];
}

function tally(poll, ballots, flats) {
  const options = pollOptions(poll.data.opciones);
  const mine = ballots.filter((ballot) => ballot.data.votacion === poll.id);
  const counts = options.map((option) => ({ option, count: mine.filter((ballot) => ballot.data.opcion === option).length }));
  const voted = new Set(mine.map((ballot) => ballot.data.piso));
  const missing = flats.filter((flat) => !voted.has(flat.id)).map((flat) => flat.data.piso);
  return { options: counts, total: mine.length, missing };
}
