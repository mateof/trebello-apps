function distanceKm(a, b) {
  const rad = (value) => (value * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.min(1, Math.sqrt(h)));
}

function nearby(stations, origin, radiusKm) {
  return stations
    .map((item) => {
      const data = item.data || item;
      const distance = origin && Number.isFinite(data.lat) && Number.isFinite(data.lng) ? distanceKm(origin, data) : null;
      return { ...data, id: item.id, distance };
    })
    .filter((item) => !origin || (item.distance !== null && item.distance <= radiusKm))
    .sort((a, b) => a.precio - b.precio || (a.distance ?? 0) - (b.distance ?? 0));
}

function consumption(fills) {
  const ordered = fills
    .map((item) => item.data || item)
    .filter((item) => Number(item.km) > 0 && Number(item.litros) > 0)
    .sort((a, b) => a.km - b.km);
  const legs = [];
  let lastFull = null;
  let litres = 0;
  let cost = 0;
  for (const fill of ordered) {
    if (lastFull) {
      litres += Number(fill.litros);
      cost += Number(fill.importe) || 0;
    }
    if (fill.lleno !== false) {
      if (lastFull && fill.km > lastFull.km) legs.push({ km: fill.km - lastFull.km, litres, cost, at: fill.fecha });
      lastFull = fill;
      litres = 0;
      cost = 0;
    }
  }
  const km = legs.reduce((sum, leg) => sum + leg.km, 0);
  const totalLitres = legs.reduce((sum, leg) => sum + leg.litres, 0);
  const totalCost = legs.reduce((sum, leg) => sum + leg.cost, 0);
  return {
    legs: legs.map((leg) => ({ ...leg, per100: Math.round((leg.litres / leg.km) * 1000) / 10 })),
    per100: km ? Math.round((totalLitres / km) * 1000) / 10 : null,
    costPer100: km ? Math.round((totalCost / km) * 100) : null,
  };
}
