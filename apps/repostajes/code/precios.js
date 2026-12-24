const PROVINCES = ['Araba/Álava', 'Albacete', 'Alicante/Alacant', 'Almería', 'Ávila', 'Badajoz', 'Illes Balears', 'Barcelona', 'Burgos', 'Cáceres', 'Cádiz', 'Castellón/Castelló', 'Ciudad Real', 'Córdoba', 'A Coruña', 'Cuenca', 'Girona', 'Granada', 'Guadalajara', 'Gipuzkoa', 'Huelva', 'Huesca', 'Jaén', 'León', 'Lleida', 'La Rioja', 'Lugo', 'Madrid', 'Málaga', 'Murcia', 'Navarra', 'Ourense', 'Asturias', 'Palencia', 'Las Palmas', 'Pontevedra', 'Salamanca', 'Santa Cruz de Tenerife', 'Cantabria', 'Segovia', 'Sevilla', 'Soria', 'Tarragona', 'Teruel', 'Toledo', 'Valencia/València', 'Valladolid', 'Bizkaia', 'Zamora', 'Zaragoza', 'Ceuta', 'Melilla'];
const FUELS = [
  [T.petrol95, /^gasolina 95 e5$/i],
  [T.petrol98, /^gasolina 98 e5$/i],
  [T.diesel, /^gas[oó]leo a( habitual)?$/i],
  [T.lpg, /licuados|glp/i],
];
const KEEP = 40;
const number = (value) => {
  const parsed = Number(String(value ?? '').replace(/\./g, '').replace(',', '.'));
  return Number.isFinite(parsed) ? parsed : NaN;
};
const coordinate = (value) => Number(String(value ?? '').replace(',', '.'));
const fill = (template, values) => String(template).replace(/\{(\w+)\}/g, (_match, key) => String(values[key] ?? ''));

const fuel = connection('carburantes');
const productsAnswer = await fuel.call('products', {});
if (!productsAnswer.ok) throw new Error(`fuel_${productsAnswer.status}`);
const products = Array.isArray(productsAnswer.data) ? productsAnswer.data : [];
const productOf = new Map();
for (const [name, pattern] of FUELS) {
  const found = products.find((item) => pattern.test(String(item.NombreProducto || '').trim()));
  if (found) productOf.set(name, String(found.IDProducto));
}

const now = Date.now();
const result = { zones: 0, stations: 0, alerts: 0 };
const today = new Date(now).toISOString().slice(0, 10);
const alerted = (await state.get('alerted')) || {};
for (const zone of (await records.list('zonas', { limit: 20 })).items) {
  const index = PROVINCES.indexOf(zone.data.provincia);
  const product = productOf.get(zone.data.combustible);
  if (index < 0 || !product) continue;
  const answer = await fuel.call('stations.provinceProduct', { province: String(index + 1).padStart(2, '0'), product });
  if (!answer.ok) throw new Error(`fuel_${answer.status}`);
  const list = (answer.data && answer.data.ListaEESSPrecio) || [];
  const stations = list
    .map((item) => ({ item, price: number(item.PrecioProducto) }))
    .filter((entry) => entry.price > 0)
    .sort((a, b) => a.price - b.price)
    .slice(0, KEEP);
  for (const old of (await records.list('gasolineras', { where: { zona: zone.id }, limit: 200 })).items) await records.delete('gasolineras', old.id);
  for (const { item, price } of stations) {
    await records.create('gasolineras', {
      zona: zone.id,
      rotulo: String(item['Rótulo'] || '').trim().slice(0, 80) || '?',
      direccion: String(item['Dirección'] || '').trim().slice(0, 160),
      localidad: String(item.Localidad || item.Municipio || '').trim().slice(0, 80),
      lat: coordinate(item.Latitud),
      lng: coordinate(item['Longitud (WGS84)']),
      precio: price,
      combustible: zone.data.combustible,
      actualizado: now,
      idEess: String(item.IDEESS || '').slice(0, 20),
    });
    result.stations++;
  }
  await records.update('zonas', zone.id, { actualizado: now, mejorPrecio: stations.length ? stations[0].price : null });
  result.zones++;
  const limit = Number(zone.data.avisoPrecio);
  if (stations.length && limit > 0 && stations[0].price <= limit && alerted[zone.id] !== today) {
    const best = stations[0].item;
    await notify({ title: fill(T.alertTitle, { price: stations[0].price.toFixed(3), zone: zone.data.nombre }), text: `${String(best['Rótulo'] || '').trim()} · ${String(best['Dirección'] || '').trim()}, ${String(best.Localidad || '').trim()}` });
    alerted[zone.id] = today;
    result.alerts++;
  }
}
await state.set('alerted', alerted);
return result;
