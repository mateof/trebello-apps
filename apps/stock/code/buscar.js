const PER_RUN = 15;
const UPC_PER_DAY = 95;
const GTIN = /^(\d{8}|\d{12,14})$/;

const clean = (value) => String(value || '').replace(/\s+/g, '');
const text = (value, max) => String(value || '').replace(/\s+/g, ' ').trim().slice(0, max);

async function openProducts(code) {
  const response = await http.get(`https://world.openproductsfacts.org/api/v2/product/${code}.json?fields=product_name,brands,generic_name`);
  if (response.status !== 200) return null;
  const body = await response.json();
  const product = body && body.status === 1 ? body.product || {} : null;
  const name = product && text(product.product_name || product.generic_name, 200);
  if (!name) return null;
  return { nombre: name, marca: text(String(product.brands || '').split(',')[0], 100), referencia: '', fuente: 'Open Products Facts' };
}

async function upcItemDb(code) {
  const response = await http.get(`https://api.upcitemdb.com/prod/trial/lookup?upc=${code}`);
  const body = response.status === 200 || response.status === 429 || response.status === 400 ? await response.json() : null;
  const answer = body && body.code;
  if (response.status === 429 || answer === 'TOO_FAST' || answer === 'EXCEED_LIMIT') return 'limit';
  const item = body && Array.isArray(body.items) ? body.items[0] : null;
  const name = item && text(item.title, 200);
  if (!name) return null;
  return { nombre: name, marca: text(item.brand, 100), referencia: text(item.model, 100), fuente: 'UPCitemdb' };
}

const today = new Date().toISOString().slice(0, 10);
const quota = (await state.get('upcitemdb')) || {};
let upcUsed = quota.day === today ? quota.count : 0;
let upcClosed = upcUsed >= UPC_PER_DAY;

const pending = (await records.list('productos', { where: { busqueda: T.searching }, order: 'createdAt', limit: 100 })).items;
const result = { checked: 0, found: 0, notFound: 0, named: 0, waiting: 0 };

for (const item of pending) {
  const code = clean(item.data.codigo);
  if (text(item.data.nombre, 200)) {
    await records.update('productos', item.id, { busqueda: T.manual });
    result.named++;
    continue;
  }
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
  let found = null;
  let gaveUp = false;
  try {
    found = await openProducts(code);
    if (!found && !upcClosed) {
      upcUsed++;
      const answer = await upcItemDb(code);
      if (answer === 'limit') upcClosed = true;
      else found = answer;
    }
    if (!found && upcClosed) gaveUp = true;
  } catch (error) {
    log('lookup failed', code, error && error.name);
    gaveUp = true;
  }
  if (found) {
    await records.update('productos', item.id, {
      nombre: found.nombre,
      ...(found.marca && !item.data.marca ? { marca: found.marca } : {}),
      ...(found.referencia && !item.data.referencia ? { referencia: found.referencia } : {}),
      fuente: found.fuente,
      busqueda: T.found,
    });
    result.found++;
  } else if (gaveUp) {
    result.waiting++;
  } else {
    await records.update('productos', item.id, { busqueda: T.notFound });
    result.notFound++;
  }
}

await state.set('upcitemdb', { day: today, count: upcUsed });
return result;
