const PER_RUN = 25;
const GTIN = /^(\d{8}|\d{12,14})$/;
const FIELDS = ['product_name', `product_name_${T.lang}`, 'generic_name', 'brands', 'quantity', 'allergens_tags', 'image_front_small_url'].join(',');

const clean = (value) => String(value || '').replace(/\s+/g, '');
const text = (value, max) => String(value || '').replace(/\s+/g, ' ').trim().slice(0, max);
const allergenNames = new Map(
  String(T.allergenNames || '')
    .split('|')
    .map((pair) => pair.split('='))
    .filter((pair) => pair.length === 2),
);

function allergens(tags) {
  if (!Array.isArray(tags)) return '';
  const names = [];
  for (const tag of tags) {
    const key = String(tag).replace(/^[a-z]{2}:/, '');
    const name = allergenNames.get(key) || key.replace(/-/g, ' ');
    if (name && !names.includes(name)) names.push(name);
  }
  return names.join(', ').slice(0, 300);
}

function productData(product) {
  const name = text(product[`product_name_${T.lang}`] || product.product_name || product.generic_name, 100);
  if (!name) return null;
  const size = text(product.quantity, 18);
  const photo = typeof product.image_front_small_url === 'string' && product.image_front_small_url.startsWith('https://images.openfoodfacts.org/') ? product.image_front_small_url.slice(0, 500) : '';
  return {
    nombre: size && !name.toLowerCase().includes(size.toLowerCase()) ? `${name} ${size}` : name,
    marca: text(String(product.brands || '').split(',')[0], 100),
    alergenos: allergens(product.allergens_tags),
    fotoUrl: photo,
  };
}

const pending = (await records.list('productos', { where: { busqueda: T.searching }, order: 'createdAt', limit: 100 })).items;
const result = { checked: 0, found: 0, notFound: 0, waiting: 0 };

for (const item of pending) {
  const code = clean(item.data.codigo);
  if (!GTIN.test(code)) {
    await records.update('productos', item.id, { busqueda: T.notFound });
    result.notFound++;
    continue;
  }
  if (result.checked >= PER_RUN) {
    result.waiting++;
    continue;
  }
  result.checked++;
  let answer;
  try {
    answer = await connection('alimentos').call('product', { code, fields: FIELDS });
  } catch (error) {
    if (error && error.name === 'connection_missing') return { ...result, waiting: pending.length - result.found - result.notFound, error: 'connection_missing' };
    result.waiting++;
    continue;
  }
  const body = answer && answer.data;
  const found = answer && answer.ok && body && body.status === 1 && body.product ? productData(body.product) : null;
  if (found) {
    const data = { nombre: found.nombre, busqueda: T.found };
    if (found.marca) data.marca = found.marca;
    if (found.alergenos) data.alergenos = found.alergenos;
    if (found.fotoUrl) data.fotoUrl = found.fotoUrl;
    await records.update('productos', item.id, data);
    result.found++;
  } else if (answer && !answer.ok && answer.status !== 404) {
    result.waiting++;
  } else {
    await records.update('productos', item.id, { busqueda: T.notFound });
    result.notFound++;
  }
}

return result;
