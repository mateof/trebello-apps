import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url));
const SALIDA = join(AQUI, '..', '..', 'apps', 'fiesta', 'code');
const IDIOMAS = ['es', 'gl', 'en'];
const CATEGORIAS = ['geo', 'his', 'cie', 'nat', 'art', 'cin', 'dep', 'cas', 'dia'];
const CLASICAS = { g: 'geografía', h: 'historia', c: 'ciencia y naturaleza', a: 'arte y literatura', e: 'entretenimiento', d: 'deportes' };
const CLASICA_HABITUAL = { geo: 'g', his: 'h', cie: 'c', nat: 'c', art: 'a', cin: 'e', dep: 'd' };

const AVISOS = {
  Preguntas: {
    es: 'Las preguntas de capitales, países, obras y autores salen de Wikidata (https://www.wikidata.org), con licencia CC0. El resto de las preguntas de este bloque son propias de la aplicación.',
    gl: 'As preguntas de capitais, países, obras e autores saen de Wikidata (https://www.wikidata.org), con licenza CC0. O resto das preguntas deste bloque son propias da aplicación.',
    en: 'The questions about capitals, countries, works and authors come from Wikidata (https://www.wikidata.org), under CC0. The other questions in this group were written for this app.',
  },
  PreguntasOtdb: {
    es: 'Otra parte de las preguntas adapta las de Open Trivia DB (https://opentdb.com), de PIXELTAIL GAMES LLC y sus colaboradores, con licencia CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/deed.es). Cambios: selección, traducción, correcciones y respuestas nuevas. Estas preguntas se comparten con la misma licencia.',
    gl: 'Outra parte das preguntas adapta as de Open Trivia DB (https://opentdb.com), de PIXELTAIL GAMES LLC e os seus colaboradores, con licenza CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/deed.gl). Cambios: selección, tradución, correccións e respostas novas. Estas preguntas compártense coa mesma licenza.',
    en: 'Another part of the questions adapts Open Trivia DB (https://opentdb.com), by PIXELTAIL GAMES LLC and its contributors, under CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/). Changes: selection, translation, corrections and new answers. These questions are shared under the same licence.',
  },
  PreguntasClasico: {
    es: 'Las preguntas de este bloque, de historia, arte, entretenimiento y deportes, son propias de la aplicación.',
    gl: 'As preguntas deste bloque, de historia, arte, entretemento e deportes, son propias da aplicación.',
    en: 'The questions in this group, about history, art, entertainment and sport, were written for this app.',
  },
};

const CON_ARTICULO = {
  es: { 'Reino Unido': 'el', 'Países Bajos': 'los', 'República Checa': 'la', India: 'la' },
  gl: { 'Reino Unido': 'o', 'Países Baixos': 'os', 'República Checa': 'a', India: 'a', China: 'a', Arxentina: 'a', Xapón: 'o', Brasil: 'o', Perú: 'o', Canadá: 'o', Uruguai: 'o', Paraguai: 'o', Filipinas: 'as', Irán: 'o', Iraq: 'o', Nepal: 'o', Senegal: 'o', Paquistán: 'o', prata: 'a', ouro: 'o', 'A Coruña': 'a' },
  en: { 'United Kingdom': 'the', Netherlands: 'the', 'Czech Republic': 'the', Philippines: 'the' },
};
const UNIDAS = { de: { el: 'del', o: 'do', a: 'da', os: 'dos', as: 'das' }, en: { o: 'no', a: 'na', os: 'nos', as: 'nas' } };

function articular(nombre, idioma) {
  const articulo = CON_ARTICULO[idioma][nombre];
  return articulo ? `${articulo} ${nombre}` : nombre;
}

function unir(preposicion, nombre, idioma) {
  const [articulo, ...resto] = articular(nombre, idioma).split(' ');
  const unida = idioma !== 'en' && resto.length ? UNIDAS[preposicion][articulo] : null;
  if (unida && !(idioma === 'es' && preposicion === 'en')) return `${unida} ${resto.join(' ')}`;
  return `${preposicion} ${articular(nombre, idioma)}`;
}

const plural = (nombre) => /^(los|las|os|as) /.test(nombre);
const citar = (titulo, abre, cierra) => (titulo.includes(abre) ? titulo : titulo.replace(/^(.+?)( \(\d{4}\))?$/, `${abre}$1${cierra}$2`));
const entreComillas = (es, gl, en) => [(x) => `${es} ${citar(x, '«', '»')}?`, (x) => `${gl} ${citar(x, '«', '»')}?`, (x) => `${en} ${citar(x, '“', '”')}?`];
const PLANETAS = [['Marte', 'Marte', 'Mars'], ['Júpiter', 'Xúpiter', 'Jupiter'], ['Saturno', 'Saturno', 'Saturn'], ['Urano', 'Urano', 'Uranus'], ['Neptuno', 'Neptuno', 'Neptune']];
const PROVINCIAS = ['A Coruña', 'Lugo', 'Ourense', 'Pontevedra'].map((x) => [x, x, x]);
const CONTINENTES = [['Oceanía', 'Oceanía', 'Oceania'], ['Antártida', 'Antártida', 'Antarctica']];
const REGIONES = [['Asturias', 'Asturias', 'Asturias'], ['Comunidad de Madrid', 'Comunidade de Madrid', 'Madrid'], ['Navarra', 'Navarra', 'Navarre'], ['Región de Murcia', 'Rexión de Murcia', 'Murcia']];

const TEMAS = {
  capital: { categoria: 'geo', frases: [(x) => `¿Cuál es la capital ${unir('de', x, 'es')}?`, (x) => `Cal é a capital ${unir('de', x, 'gl')}?`, (x) => `What is the capital of ${articular(x, 'en')}?`] },
  continente: { categoria: 'geo', frases: [(x) => `¿En qué parte del mundo está ${x}?`, (x) => `En que parte do mundo está ${articular(x, 'gl')}?`, (x) => `In which part of the world is ${x}?`], mas: CONTINENTES },
  moneda: { categoria: 'geo', frases: [(x) => `¿Qué moneda se usa ${unir('en', x, 'es')}?`, (x) => `Que moeda se usa ${unir('en', x, 'gl')}?`, (x) => `Which currency is used in ${articular(x, 'en')}?`] },
  elemento: { categoria: 'cie', frases: [(x) => `¿Cuál es el símbolo químico ${x === 'plata' ? 'de la' : 'del'} ${x}?`, (x) => `Cal é o símbolo químico ${x === 'prata' ? 'da' : 'do'} ${x}?`, (x) => `What is the chemical symbol for ${x}?`], reves: [(x) => `¿Qué elemento químico tiene el símbolo ${x}?`, (x) => `Que elemento químico ten o símbolo ${x}?`, (x) => `Which chemical element has the symbol ${x}?`] },
  cuadro: { categoria: 'art', frases: entreComillas('¿Quién pintó', 'Quen pintou', 'Who painted') },
  pelicula: { categoria: 'cin', frases: entreComillas('¿Quién dirigió', 'Quen dirixiu', 'Who directed') },
  libro: { categoria: 'art', frases: entreComillas('¿Quién escribió', 'Quen escribiu', 'Who wrote') },
  obra: { categoria: 'art', frases: entreComillas('¿Quién compuso', 'Quen compuxo', 'Who composed') },
  juegos: { categoria: 'dep', frases: [(x) => `¿Qué ciudad organizó los Juegos Olímpicos de verano de ${x}?`, (x) => `Que cidade organizou os Xogos Olímpicos de verán de ${x}?`, (x) => `Which city hosted the ${x} Summer Olympics?`] },
  mundial: { categoria: 'dep', frases: [(x) => `¿Qué selección ganó el Mundial masculino de fútbol de ${x}?`, (x) => `Que selección gañou o Mundial masculino de fútbol de ${x}?`, (x) => `Which team won the ${x} men's football World Cup?`] },
  rio: { categoria: 'geo', frases: [(x) => `¿A qué mar u océano llega el río ${x}?`, (x) => `A que mar ou océano chega o río ${x}?`, (x) => `Which sea or ocean does the River ${x} reach?`] },
  club: { categoria: 'dep', frases: [(x) => `¿De qué país es el club de fútbol ${x}?`, (x) => `De que país é o club de fútbol ${x}?`, (x) => `Which country is the football club ${x} from?`] },
  luna: { categoria: 'cie', frases: [(x) => `¿De qué planeta es luna ${x}?`, (x) => `De que planeta é lúa ${x}?`, (x) => `${x} is a moon of which planet?`], mas: PLANETAS },
  provincia: { categoria: 'cas', clasica: 'g', frases: [(x) => `¿En qué comunidad autónoma está la provincia de ${x}?`, (x) => `En que comunidade autónoma está a provincia de ${x}?`, (x) => `In which Spanish region is the province of ${x}?`], mas: REGIONES },
  concello: { categoria: 'cas', clasica: 'g', frases: [(x) => `¿En qué provincia gallega está ${x}?`, (x) => `En que provincia galega está ${x}?`, (x) => `In which Galician province is ${x}?`], mas: PROVINCIAS },
  grupo: { categoria: 'art', clasica: 'e', frases: [(x) => `¿De qué país es el grupo musical ${x}?`, (x) => `De que país é o grupo musical ${x}?`, (x) => `Which country is the band ${x} from?`] },
  personaje: { categoria: 'art', frases: [(x) => `¿Quién creó el personaje ${unir('de', x, 'es')}?`, (x) => `Quen creou o personaxe ${unir('de', x, 'gl')}?`, (x) => `Who created the character ${x}?`] },
  lugar: { categoria: 'geo', frases: [(x) => `¿En qué ciudad ${plural(x) ? 'están' : 'está'} ${x}?`, (x) => `En que cidade ${plural(x) ? 'están' : 'está'} ${x}?`, (x) => `In which city ${/Towers|Museums/.test(x) ? 'are' : 'is'} ${x}?`] },
};
const REGION = Object.fromEntries(Object.entries({
  europa: 'France Italy Portugal United_Kingdom Germany Greece Russia Ireland Belgium Austria Sweden Poland Denmark Norway Netherlands Hungary Finland Switzerland Czech_Republic Croatia Romania Bulgaria Iceland Ukraine Serbia Slovenia Slovakia Lithuania Latvia Estonia Malta Cyprus Albania North_Macedonia',
  america: 'Argentina Cuba Peru Colombia Venezuela Canada Brazil Uruguay Ecuador Chile Jamaica Paraguay Nicaragua',
  asia: 'Japan Turkey India South_Korea Thailand Vietnam Philippines Iran Iraq Nepal Kazakhstan Azerbaijan Georgia Armenia Pakistan Afghanistan Cambodia Qatar Syria Australia New_Zealand',
  africa: 'Egypt Morocco Kenya Algeria Senegal Ethiopia Angola Mozambique',
}).flatMap(([region, paises]) => paises.split(' ').map((pais) => [pais.replaceAll('_', ' '), region])));
const TRAMPAS = {
  Italy: ['Milán', 'Milán', 'Milan'], Portugal: ['Oporto', 'Porto', 'Porto'], Germany: ['Múnich', 'Múnic', 'Munich'], Australia: ['Sídney', 'Sidney', 'Sydney'], Canada: ['Toronto', 'Toronto', 'Toronto'], Turkey: ['Estambul', 'Istambul', 'Istanbul'],
  Brazil: ['Río de Janeiro', 'Río de Xaneiro', 'Rio de Janeiro'], Switzerland: ['Zúrich', 'Zúric', 'Zurich'], Morocco: ['Casablanca', 'Casablanca', 'Casablanca'], 'New Zealand': ['Auckland', 'Auckland', 'Auckland'], India: ['Bombay', 'Bombai', 'Mumbai'],
  Ecuador: ['Guayaquil', 'Guayaquil', 'Guayaquil'], Pakistan: ['Karachi', 'Karachi', 'Karachi'], Kazakhstan: ['Almaty', 'Almaty', 'Almaty'], Russia: ['San Petersburgo', 'San Petersburgo', 'Saint Petersburg'], Netherlands: ['Róterdam', 'Rotterdam', 'Rotterdam'],
};
const VECES_MINIMAS = 3;
const INCOMPATIBLES = [['Germany', 'West Germany'], ['Atlantic', 'North Sea'], ['Mediterranean', 'Adriatic'], ['Bay of Bengal', 'Arabian Sea']];

function sorteo(semilla) {
  let estado = [...semilla].reduce((suma, letra) => Math.imul(suma ^ letra.codePointAt(0), 16777619) >>> 0, 2166136261);
  return () => {
    estado = (estado + 0x6d2b79f5) >>> 0;
    let t = Math.imul(estado ^ (estado >>> 15), estado | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const mayuscula = (texto) => texto[0].toUpperCase() + texto.slice(1);
const seConfunden = (a, b) => a[2] === b[2] || INCOMPATIBLES.some(([x, y]) => (a[2].includes(x) && b[2].includes(y)) || (a[2].includes(y) && b[2].includes(x)));

function elegirFalsas(correcta, candidatas, clave) {
  const azar = sorteo(clave);
  const unicas = [...new Map(candidatas.filter(({ texto }) => !seConfunden(texto, correcta.texto)).map((una) => [una.texto[2], una])).values()];
  const parecido = ({ texto, nivel, region, trampa }) => Math.abs(nivel - correcta.nivel) + Math.abs(texto[0].length - correcta.texto[0].length) / 12 + azar() * 1.6 + (region && region !== correcta.region ? 3 : 0) - (trampa ? 9 : 0);
  const elegidas = [];
  for (const { una } of unicas.map((una) => ({ una, peso: parecido(una) })).sort((a, b) => a.peso - b.peso)) {
    if (elegidas.length < 3 && elegidas.every((otra) => !seConfunden(otra.texto, una.texto))) elegidas.push(una);
  }
  return elegidas.map(({ texto }) => texto);
}

function deWikidata() {
  const filas = readFileSync(join(AQUI, 'fichas-wikidata.tsv'), 'utf8').trim().split('\n').slice(1).map((linea) => linea.split('\t'));
  const cuenta = {};
  return filas.map(([tema, nivel, ...textos]) => {
    const { categoria, clasica, frases, mas = [], reves } = TEMAS[tema];
    const cosa = textos.slice(0, 3);
    const valor = textos.slice(3);
    cuenta[tema] = (cuenta[tema] ?? 0) + 1;
    const invertida = reves && cuenta[tema] % 2 === 0;
    const lado = (fila) => (invertida ? fila.slice(2, 5) : fila.slice(5, 8));
    const deCapital = (pais) => (tema === 'capital' ? REGION[pais] : undefined);
    const correcta = { texto: invertida ? cosa : valor, nivel: Number(nivel), region: deCapital(cosa[2]) };
    const trampas = tema === 'capital' && TRAMPAS[cosa[2]] ? [{ texto: TRAMPAS[cosa[2]], nivel: Number(nivel), trampa: true }] : [];
    const candidatas = [...filas.filter(([otro]) => otro === tema).map((fila) => ({ texto: lado(fila), nivel: Number(fila[1]), region: deCapital(fila[4]) })), ...mas.map((texto) => ({ texto, nivel: Number(nivel) })), ...trampas];
    const falsas = elegirFalsas(correcta, candidatas, `${tema}|${cosa[2]}`);
    return { categoria, nivel, clasica, textos: IDIOMAS.map((_, i) => [(invertida ? reves : frases)[i]((invertida ? valor : cosa)[i]), mayuscula(correcta.texto[i]), ...falsas.map((falsa) => mayuscula(falsa[i]))]) };
  });
}

function deTexto(fichero) {
  return readFileSync(join(AQUI, fichero), 'utf8').replace(/^#.*\n+/gm, '').trim().split(/\n\n+/).map((bloque) => {
    const [cabecera, ...lineas] = bloque.split('\n');
    const [categoria, nivel, clasica, ...sobra] = cabecera.split(' ');
    const comunes = lineas[0].split('|').slice(1);
    return { categoria, nivel, clasica, sobra, textos: lineas.map((linea) => { const [pregunta, ...respuestas] = linea.split('|'); return [pregunta, ...(respuestas.length ? respuestas : comunes)]; }) };
  });
}

const clasicaDe = ({ categoria, clasica }) => clasica ?? CLASICA_HABITUAL[categoria];

function clasicaValida(categoria, clasica) {
  if (categoria === 'cas' || categoria === 'dia') return Object.hasOwn(CLASICAS, clasica ?? '');
  return clasica === undefined || (categoria === 'art' && clasica === 'e');
}

function revisar(preguntas) {
  const fallos = [];
  const vistas = new Set();
  for (const { categoria, nivel, clasica, sobra = [], textos } of preguntas) {
    const nombre = textos[0]?.[0];
    if (!CATEGORIAS.includes(categoria) || !/^[0-3]$/.test(nivel) || sobra.length || !clasicaValida(categoria, clasica)) fallos.push(`cabecera: ${nombre}`);
    if (textos.length !== IDIOMAS.length) fallos.push(`idiomas: ${nombre}`);
    textos.forEach(([pregunta, ...respuestas], i) => {
      if (respuestas.length !== 4 || new Set(respuestas.map((x) => x.toLowerCase())).size !== 4) fallos.push(`respuestas ${IDIOMAS[i]}: ${pregunta} ${respuestas.join('/')}`);
      if ([pregunta, ...respuestas].some((x) => !x || x !== x.trim() || /[`\\—$~]/.test(x))) fallos.push(`texto ${IDIOMAS[i]}: ${pregunta}`);
      if (!pregunta.endsWith('?') || pregunta.length > 110 || respuestas.some((x) => x.length > 48)) fallos.push(`largo ${IDIOMAS[i]}: ${pregunta} ${respuestas.join('/')}`);
      if (vistas.has(`${i}${pregunta.toLowerCase()}`)) fallos.push(`repetida: ${pregunta}`);
      vistas.add(`${i}${pregunta.toLowerCase()}`);
    });
  }
  if (fallos.length) throw new Error(fallos.join('\n'));
}

const BLOQUES = {
  Preguntas: { fichero: 'preguntas', preguntas: [...deTexto('preguntas-propias.txt'), ...deWikidata()] },
  PreguntasOtdb: { fichero: 'preguntas-otdb', preguntas: deTexto('preguntas-opentdb.txt') },
  PreguntasClasico: { fichero: 'preguntas-clasico', preguntas: deTexto('preguntas-clasico.txt') },
};
revisar(Object.values(BLOQUES).flatMap(({ preguntas }) => preguntas));

const todas = Object.values(BLOQUES).flatMap(({ preguntas }) => preguntas);

function masRepetido(textos) {
  const veces = new Map();
  for (const texto of textos) for (const { index } of texto.slice(0, -1).matchAll(/(?<=[ «“])/g)) {
    const comienzo = texto.slice(0, index);
    veces.set(comienzo, (veces.get(comienzo) ?? 0) + 1);
  }
  const ahorro = ([comienzo, cuantas]) => cuantas * (Buffer.byteLength(comienzo) - 2) - Buffer.byteLength(comienzo) - 6;
  return [...veces].reduce((mejor, uno) => (ahorro(uno) > ahorro(mejor) ? uno : mejor), ['', 0]);
}

function comienzosRepetidos(textos) {
  const comienzos = {};
  let sueltos = textos;
  for (const letra of 'abcdefghijklmnopqrstuvwxyz') {
    const [comienzo, veces] = masRepetido(sueltos);
    if (veces < VECES_MINIMAS) break;
    comienzos[letra] = comienzo;
    sueltos = sueltos.filter((texto) => !texto.startsWith(comienzo));
  }
  return comienzos;
}

function abreviar(pregunta, comienzos) {
  const sinCierre = pregunta.slice(0, -1);
  const usado = Object.entries(comienzos).find(([, comienzo]) => pregunta.startsWith(comienzo));
  return usado ? `${usado[0]}~${sinCierre.slice(usado[1].length)}` : sinCierre;
}

function respuestasRepetidas(respuestas) {
  const veces = new Map();
  for (const respuesta of respuestas) veces.set(respuesta, (veces.get(respuesta) ?? 0) + 1);
  const repetidas = [];
  for (const [respuesta, cuantas] of [...veces].sort((a, b) => b[1] - a[1])) {
    const largo = Buffer.byteLength(respuesta);
    if (cuantas * (largo - marcaDe(repetidas.length).length) > largo + 1) repetidas.push(respuesta);
  }
  return repetidas;
}

const marcaDe = (puesto) => `~${puesto.toString(36)}`;

IDIOMAS.forEach((idioma, i) => {
  const comienzos = comienzosRepetidos(todas.map(({ textos }) => textos[i][0]));
  const repetidas = respuestasRepetidas(todas.flatMap(({ textos }) => textos[i].slice(1)));
  const marcas = new Map(repetidas.map((respuesta, puesto) => [respuesta, marcaDe(puesto)]));
  for (const [nombre, { fichero, preguntas }] of Object.entries(BLOQUES)) {
    const cabeceras = preguntas.map(({ categoria, nivel, clasica = '' }) => `${categoria}${nivel}${clasica}`);
    const lineas = preguntas.map(({ textos: { [i]: [pregunta, ...respuestas] } }, n) => `${cabeceras[n] === cabeceras[n - 1] ? '' : cabeceras[n]}|${[abreviar(pregunta, comienzos), ...respuestas.map((respuesta) => marcas.get(respuesta) ?? respuesta)].join('|')}`).join('\n');
    const tabla = nombre === 'Preguntas' ? `var PreguntasComienzos = ${JSON.stringify(comienzos, null, 2)};\nvar PreguntasRespuestas = ${JSON.stringify(repetidas.join('|'))};\n` : '';
    writeFileSync(join(SALIDA, `${fichero}.${idioma}.js`), `var ${nombre}Aviso = ${JSON.stringify(AVISOS[nombre][idioma])};\n${tabla}var ${nombre} = \`\n${lineas}\n\`;\n`);
    console.log(fichero, idioma, preguntas.length, Buffer.byteLength(lineas));
  }
});
for (const categoria of CATEGORIAS) console.log(categoria, [0, 1, 2, 3].map((nivel) => todas.filter((una) => una.categoria === categoria && una.nivel === String(nivel)).length).join(' '));
for (const [letra, nombre] of Object.entries(CLASICAS)) console.log(nombre, [0, 1, 2, 3].map((nivel) => todas.filter((una) => clasicaDe(una) === letra && una.nivel === String(nivel)).length).join(' '));
