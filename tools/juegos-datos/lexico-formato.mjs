const ANCHO = 118;
const empiezaPorLetra = (trozo) => /^[a-zñ]/.test(trozo);

export function comprimir(partes) {
  let previa = '';
  return [...partes].sort().map((parte) => {
    let iguales = 0;
    while (iguales < Math.min(9, parte.length, previa.length) && parte[iguales] === previa[iguales]) iguales += 1;
    previa = parte;
    if (!parte) return '-';
    return iguales ? `${iguales}${parte.slice(iguales)}` : parte;
  });
}

function juntar(trozos, ancho = Infinity) {
  const lineas = [''];
  let previo = '-';
  for (const trozo of trozos) {
    const hueco = empiezaPorLetra(trozo) && previo !== '-' ? ' ' : '';
    if (lineas.at(-1).length + trozo.length > ancho) lineas.push(trozo);
    else lineas[lineas.length - 1] += hueco + trozo;
    previo = trozo;
  }
  return lineas.join('\n');
}

export const medir = (trozos) => trozos.reduce((total, trozo) => total + trozo.length + (empiezaPorLetra(trozo) ? 1 : 0), 0);

export function empaquetar(familias) {
  const grupos = new Map();
  for (const { raiz, finales } of familias) {
    const clave = juntar(comprimir(finales));
    grupos.set(clave, (grupos.get(clave) ?? new Set()).add(raiz));
  }
  const compartidos = [...grupos].filter(([, raices]) => raices.size > 1).sort(([, a], [, b]) => b.size - a.size);
  const sueltas = [...grupos].filter(([, raices]) => raices.size === 1).map(([finales, [raiz]]) => ({ raiz, finales })).sort((a, b) => (a.raiz < b.raiz ? -1 : a.raiz > b.raiz ? 1 : 0));
  const raicesSueltas = comprimir(sueltas.map(({ raiz }) => raiz));
  return `${compartidos.map(([finales, raices]) => `\n=${finales}\n${juntar(comprimir(raices), ANCHO)}`).join('')}\n==\n${sueltas.map(({ finales }, i) => `${raicesSueltas[i]}=${finales}`).join('\n')}\n`;
}
