import { existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { TEMAS } from './temas.mjs';

const PAUSA_MS = 3000;
const TANDA = 25;
const ESPERA_MS = 70000;
const IDIOMAS = ['es', 'gl', 'en', 'mul'];
const DE_BUSQUEDA = ['en', 'mul'];
const CABECERAS = { 'User-Agent': 'trebello-apps-data/1.0', Accept: 'application/sparql-results+json', 'Content-Type': 'application/x-www-form-urlencoded' };
const carpeta = process.argv[2];
if (!carpeta) throw new Error('Indica la carpeta de descargas');

const esperar = (ms) => new Promise((listo) => setTimeout(listo, ms));
const literales = (nombre) => DE_BUSQUEDA.map((idioma) => `${JSON.stringify(nombre)}@${idioma}`);
const nombres = (variable) => IDIOMAS.map((idioma) => `OPTIONAL { ?${variable} rdfs:label ?${variable}_${idioma} FILTER(LANG(?${variable}_${idioma}) = "${idioma}") }`).join(' ');

function consulta({ relacion, destino, destinoPorNombre }, tanda) {
  const parejas = destinoPorNombre ? tanda.map((pareja) => pareja.split(' > ')) : null;
  const sujeto = parejas ? `VALUES (?nombre ?meta) { ${parejas.flatMap(([sitio, ciudad]) => literales(sitio).flatMap((uno) => literales(ciudad).map((otro) => `(${uno} ${otro})`))).join(' ')} } ?b rdfs:label ?meta.` : `VALUES ?nombre { ${tanda.flatMap(literales).join(' ')} }`;
  const meta = destino ? `VALUES ?meta { ${destino.split('; ').flatMap(literales).join(' ')} } ?b rdfs:label ?meta.` : '';
  return `SELECT DISTINCT ?nombre ?a ?b ?fama ${['a', 'b'].flatMap((variable) => IDIOMAS.map((idioma) => `?${variable}_${idioma}`)).join(' ')} WHERE { ${sujeto} ?a rdfs:label ?nombre. ?a (${relacion}) ?b. ${meta} ?a wikibase:sitelinks ?fama. ${nombres('a')} ${nombres('b')} }`;
}

async function pedir(query) {
  for (let intento = 1; intento <= 3; intento += 1) {
    const respuesta = await fetch('https://query.wikidata.org/sparql', { method: 'POST', headers: CABECERAS, body: new URLSearchParams({ query }), signal: AbortSignal.timeout(ESPERA_MS) }).catch(() => null);
    if (respuesta?.ok) return (await respuesta.json()).results.bindings;
    await esperar(PAUSA_MS * 2 ** intento);
  }
  throw new Error('Wikidata no responde');
}

for (const [tema, datos] of Object.entries(TEMAS)) {
  const ruta = join(carpeta, `tema-${tema}.json`);
  if (existsSync(ruta)) continue;
  const buscados = datos.niveles.flat();
  const filas = [];
  try {
    for (let desde = 0; desde < buscados.length; desde += TANDA) {
      filas.push(...(await pedir(consulta(datos, buscados.slice(desde, desde + TANDA)))));
      await esperar(PAUSA_MS);
    }
    writeFileSync(ruta, JSON.stringify(filas.map((fila) => Object.fromEntries(Object.entries(fila).map(([clave, { value }]) => [clave, value.replace('http://www.wikidata.org/entity/', '')]))), null, 1));
    const hallados = new Set(filas.map(({ nombre }) => nombre.value));
    console.log(tema, filas.length, 'faltan:', buscados.filter((nombre) => !hallados.has(nombre.split(' > ')[0])).join('; ') || 'ninguno');
  } catch (fallo) {
    console.error(tema, fallo.message);
    process.exitCode = 1;
  }
}
