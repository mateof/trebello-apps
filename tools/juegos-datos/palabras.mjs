import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { cargar } from './motores.mjs';

const LARGOS = [4, 5, 6];
const NIVELES_SCOWL = [10, 20, 35, 40, 50, 55, 60];
const AVISOS = {
  es: 'Las palabras que se aceptan salen del diccionario RLA-ES, copyright Santiago Bosio y colaboradores (github.com/sbosio/rla-es), publicado bajo MPL 1.1 o posterior; aquí se usa la MPL 2.0. Cambios, de diciembre de 2026: solo formas de 4, 5 y 6 letras, sin tildes y agrupadas. Las soluciones son de esta app. This Source Code Form is subject to the terms of the Mozilla Public License, v. 2.0. If a copy of the MPL was not distributed with this file, You can obtain one at https://mozilla.org/MPL/2.0/.',
};

const sinTildes = (palabra) => palabra.replaceAll('ñ', '\u0001').normalize('NFD').replace(/\p{M}/gu, '').replaceAll('\u0001', 'ñ');

function reglasDe(texto) {
  const reglas = { PFX: new Map(), SFX: new Map() };
  const cruzan = new Set();
  for (const linea of texto.split('\n')) {
    const partes = linea.trim().split(/\s+/);
    if (!reglas[partes[0]]) continue;
    const [clase, bandera, quita, pone, condicion] = partes;
    if (partes.length === 4 && /^\d+$/.test(pone)) {
      if (quita === 'Y') cruzan.add(bandera);
      continue;
    }
    if (partes.length < 5) continue;
    const [anade, siguen = ''] = pone.split('/');
    const patron = condicion === '.' ? null : new RegExp(clase === 'PFX' ? `^${condicion}` : `${condicion}$`);
    if (!reglas[clase].has(bandera)) reglas[clase].set(bandera, []);
    reglas[clase].get(bandera).push({ quita: quita === '0' ? '' : quita, anade: anade === '0' ? '' : anade, patron, siguen });
  }
  return { ...reglas, cruzan };
}

function formasDe(texto, { PFX, SFX, cruzan }) {
  const formas = new Set();
  const conSufijo = (palabra, banderas) =>
    [...banderas].flatMap((bandera) =>
      (SFX.get(bandera) ?? [])
        .filter(({ quita, patron }) => palabra.endsWith(quita) && (!patron || patron.test(palabra)))
        .flatMap(({ quita, anade, siguen }) => {
          const forma = palabra.slice(0, palabra.length - quita.length) + anade;
          return siguen ? [forma, ...conSufijo(forma, siguen)] : [forma];
        }),
    );
  for (const linea of texto.split('\n').slice(1)) {
    const [palabra, banderas = ''] = linea.split('\t')[0].trim().split('/');
    if (!/^\p{Ll}+$/u.test(palabra)) continue;
    const derivadas = [palabra, ...conSufijo(palabra, banderas)];
    for (const forma of derivadas) formas.add(forma);
    for (const bandera of banderas) {
      for (const { quita, anade, patron } of PFX.get(bandera) ?? []) {
        for (const forma of cruzan.has(bandera) ? derivadas : [palabra]) if (forma.startsWith(quita) && (!patron || patron.test(forma))) formas.add(anade + forma.slice(quita.length));
      }
    }
  }
  return formas;
}

function agrupar(palabras, largo) {
  const corte = largo - 2 > 3 ? 3 : largo - 2;
  const grupos = new Map();
  for (const palabra of [...palabras].sort()) {
    const cabeza = palabra.slice(0, corte);
    grupos.set(cabeza, (grupos.get(cabeza) ?? '') + palabra.slice(corte));
  }
  return [...grupos].map(([cabeza, colas]) => `${cabeza}:${colas}`).join(' ');
}

const enLineas = (texto) => texto.match(/.{1,150}(?: |$)/g)?.map((linea) => linea.trim()) ?? [];

function trozos(texto) {
  return texto.split(' ').flatMap((grupo) => {
    const [cabeza, colas] = grupo.split(':');
    return colas === undefined || colas.length <= 120 ? [grupo] : colas.match(/.{1,120}/g).map((parte) => `${cabeza}:${parte}`);
  }).join(' ');
}

const bloque = (nombre, porLargo) => `  ${nombre}: {\n${Object.entries(porLargo).map(([largo, texto]) => `    ${largo}: \`\n${enLineas(trozos(texto)).join('\n')}\`,`).join('\n')}\n  },`;

function escribir(idioma, aceptadas) {
  const nombre = `palabras-${idioma}.js`;
  const { Palabras: previas } = cargar([nombre], ['Palabras']);
  const Palabras = { ...previas, aviso: AVISOS[idioma] ?? previas.aviso };
  const lista = (texto) => texto.trim().split(/\s+/);
  const porLargo = Object.fromEntries(LARGOS.map((largo) => {
    const validas = new Set([...aceptadas].map(sinTildes).filter((palabra) => palabra.length === largo && /^[a-zñ]+$/.test(palabra)));
    for (const palabra of lista(Palabras.soluciones[largo])) validas.add(sinTildes(palabra));
    return [largo, agrupar(validas, largo)];
  }));
  const soluciones = Object.fromEntries(LARGOS.map((largo) => [largo, lista(Palabras.soluciones[largo]).join(' ')]));
  const avisos = ['aviso', 'licencia'].filter((campo) => Palabras[campo]).map((campo) => `  ${campo}: ${JSON.stringify(Palabras[campo]).replace(/^"|"$/g, "'")},`).join('\n');
  const codigo = `const Palabras = {\n${avisos}\n${bloque('soluciones', soluciones)}\n${bloque('aceptadas', porLargo)}\n};\n`;
  writeFileSync(new URL(`../../apps/pasatiempos/code/${nombre}`, import.meta.url), codigo);
  console.log(`${nombre}: ${Math.round(Buffer.byteLength(codigo) / 1024)} KiB`);
}

const [idioma, carpeta] = process.argv.slice(2);
const leer = (nombre, codificacion = 'utf8') => readFileSync(join(carpeta, nombre), codificacion);
if (idioma === 'es') escribir('es', formasDe(leer('es_ES.dic'), reglasDe(leer('es_ES.aff'))));
else if (idioma === 'en') {
  const listas = NIVELES_SCOWL.flatMap((nivel) => ['english', 'american', 'british'].map((variante) => leer(`${variante}-words.${nivel}`, 'latin1')));
  escribir('en', listas.flatMap((texto) => texto.split(/\s+/)).filter((palabra) => /^[a-z]+$/.test(palabra)));
} else throw new Error('usage: node tools/juegos-datos/palabras.mjs es <folder with es_ES.aff and es_ES.dic> | en <SCOWL final folder>');
