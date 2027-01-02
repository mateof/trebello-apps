const ESPERAN_VALOR = new Set(['return', 'typeof', 'case', 'in', 'of', 'new', 'delete', 'void', 'throw', 'else', 'do', 'await', 'yield', 'instanceof']);
const CON_CABECERA = new Set(['if', 'while', 'for', 'with']);
const FICHA = /[$\w]/;
const PALABRA = /[$\w\u0080-\uffff]+/y;

function saltarCadena(texto, desde, comilla) {
  let i = desde + 1;
  while (i < texto.length && texto[i] !== comilla) i += texto[i] === '\\' ? 2 : 1;
  return i + 1;
}

function saltarRegex(texto, desde) {
  let i = desde + 1;
  let clase = false;
  while (i < texto.length && (clase || texto[i] !== '/')) {
    if (texto[i] === '\n') return desde + 1;
    if (texto[i] === '[') clase = true;
    else if (texto[i] === ']') clase = false;
    i += texto[i] === '\\' ? 2 : 1;
  }
  i += 1;
  while (FICHA.test(texto[i] ?? '')) i += 1;
  return i;
}

function saltarComentario(texto, desde) {
  const fin = texto[desde + 1] === '/' ? texto.indexOf('\n', desde) : texto.indexOf('*/', desde + 2) + 2;
  return fin < desde + 2 ? texto.length : fin;
}

function saltarPlantilla(texto, desde) {
  let i = desde;
  while (i < texto.length) {
    if (texto[i] === '\\') i += 2;
    else if (texto[i] === '`') return { i: i + 1, abierta: false };
    else if (texto[i] === '$' && texto[i + 1] === '{') return { i: i + 2, abierta: true };
    else i += 1;
  }
  return { i, abierta: false };
}

export function sangradoCorto(texto, porNivel = 1) {
  let salida = '';
  let copiado = 0;
  let i = 0;
  let previa = '';
  let cabeRegex = true;
  const llaves = [];
  const parentesis = [];
  const seguir = (hasta, ficha, esperaValor) => {
    i = hasta;
    previa = ficha;
    cabeRegex = esperaValor;
  };
  const plantilla = (desde) => {
    const { i: fin, abierta } = saltarPlantilla(texto, desde);
    if (abierta) llaves.push('`');
    seguir(fin, '`', abierta);
  };
  const palabra = () => {
    PALABRA.lastIndex = i;
    const [entera] = PALABRA.exec(texto);
    const esPropiedad = previa === '.';
    seguir(i + entera.length, esPropiedad ? '' : entera, !esPropiedad && ESPERAN_VALOR.has(entera));
  };
  const signo = (letra) => {
    if (texto.startsWith('...', i)) seguir(i + 3, '...', true);
    else if ((letra === '+' || letra === '-') && texto[i + 1] === letra) seguir(i + 2, letra, cabeRegex);
    else if (letra === '(') {
      parentesis.push(CON_CABECERA.has(previa));
      seguir(i + 1, letra, true);
    } else if (letra === ')') seguir(i + 1, letra, parentesis.pop() === true);
    else if (letra === '}' && llaves.pop() === '`') plantilla(i + 1);
    else {
      if (letra === '{') llaves.push('{');
      seguir(i + 1, letra, letra !== ']' && letra !== '.');
    }
  };
  const sangrar = () => {
    const [espacios] = /^ */.exec(texto.slice(i, i + 200));
    salida += texto.slice(copiado, i) + ' '.repeat(Math.ceil(espacios.length / 2) * porNivel);
    i += espacios.length;
    copiado = i;
  };
  sangrar();
  while (i < texto.length) {
    const letra = texto[i];
    PALABRA.lastIndex = i;
    if (letra === '\n') {
      i += 1;
      sangrar();
    } else if (/\s/.test(letra)) i += 1;
    else if (letra === "'" || letra === '"') seguir(saltarCadena(texto, i, letra), letra, false);
    else if (letra === '`') plantilla(i + 1);
    else if (letra === '/' && (texto[i + 1] === '/' || texto[i + 1] === '*')) i = saltarComentario(texto, i);
    else if (letra === '/' && cabeRegex) seguir(saltarRegex(texto, i), letra, false);
    else if (PALABRA.test(texto)) palabra();
    else signo(letra);
  }
  return salida + texto.slice(copiado);
}
