const ANTES_DE_REGEX = /(?:^|[-+*/%=<>!&|^~?:;,([{}]|=>|\b(?:return|typeof|case|in|of|new|delete|void|throw|else|do|await|yield))\s*$/;
const FICHA = /[$\w]/;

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

export function sangradoCorto(texto) {
  let salida = '';
  let copiado = 0;
  let i = 0;
  const llaves = [];
  const plantilla = (desde) => {
    const { i: fin, abierta } = saltarPlantilla(texto, desde);
    if (abierta) llaves.push('`');
    return fin;
  };
  const sangrar = () => {
    const [espacios] = /^ */.exec(texto.slice(i, i + 200));
    salida += texto.slice(copiado, i) + ' '.repeat(Math.ceil(espacios.length / 2));
    i += espacios.length;
    copiado = i;
  };
  sangrar();
  while (i < texto.length) {
    const letra = texto[i];
    if (letra === '\n') {
      i += 1;
      sangrar();
    } else if (letra === "'" || letra === '"') i = saltarCadena(texto, i, letra);
    else if (letra === '`') i = plantilla(i + 1);
    else if (letra === '/' && texto[i + 1] === '/') i = texto.indexOf('\n', i) < 0 ? texto.length : texto.indexOf('\n', i);
    else if (letra === '/' && texto[i + 1] === '*') i = texto.indexOf('*/', i) + 2;
    else if (letra === '/' && ANTES_DE_REGEX.test(texto.slice(Math.max(0, i - 80), i))) i = saltarRegex(texto, i);
    else {
      if (letra === '{') llaves.push('{');
      i += 1;
      if (letra === '}' && llaves.pop() === '`') i = plantilla(i);
    }
  }
  return salida + texto.slice(copiado);
}
