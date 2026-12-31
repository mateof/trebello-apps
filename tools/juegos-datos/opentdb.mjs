import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

const PAUSA_MS = 5500;
const POR_LLAMADA = 50;
const AGENTE = { 'User-Agent': 'trebello-apps-data/1.0' };
const carpeta = process.argv[2];
if (!carpeta) throw new Error('Indica la carpeta de descargas');

const esperar = (ms) => new Promise((listo) => setTimeout(listo, ms));
const leer = (texto) => decodeURIComponent(texto);

async function pedir(ruta) {
  for (let intento = 0; intento < 5; intento += 1) {
    await esperar(PAUSA_MS * (intento + 1));
    const respuesta = await fetch(`https://opentdb.com/${ruta}`, { headers: AGENTE });
    if (respuesta.status === 429) continue;
    if (!respuesta.ok) throw new Error(`${ruta}: ${respuesta.status}`);
    return respuesta.json();
  }
  throw new Error(`${ruta}: demasiadas esperas`);
}

const { token } = await pedir('api_token.php?command=request');
const { trivia_categories: categorias } = await pedir('api_category.php');
const preguntas = [];
for (const { id, name } of categorias) {
  let tanda = POR_LLAMADA;
  while (tanda > 0) {
    const { response_code: codigo, results } = await pedir(`api.php?amount=${tanda}&category=${id}&type=multiple&encode=url3986&token=${token}`);
    if (codigo === 0) preguntas.push(...results.map((una) => ({ categoria: name, dificultad: una.difficulty, pregunta: leer(una.question), respuestas: [una.correct_answer, ...una.incorrect_answers].map(leer) })));
    else if (codigo === 1 || codigo === 4) tanda = Math.floor(tanda / 2);
    else throw new Error(`Open Trivia DB responde ${codigo}`);
  }
  console.log(name, preguntas.length);
  writeFileSync(join(carpeta, 'opentdb.json'), JSON.stringify(preguntas, null, 1));
}
