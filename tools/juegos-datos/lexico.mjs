import { createReadStream, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';
import { ABREVIATURAS, DE_DOS, OFENSIVAS, SIN_VOCAL } from './lexico-filtros.mjs';

const AQUI = dirname(fileURLToPath(import.meta.url));
const SALIDA = join(AQUI, '../../apps/fiesta/code');
const LARGO = { minimo: 2, lema: 8, rara: { es: 6, gl: 7, en: 6 }, maximo: 15 };
const FICHAS = 96;
const PARTE_MINIMA = 0.0015;
const ANCHO = 118;
const FRECUENTES = 11000;
const AJENA_AL_GALLEGO = /lh|ss|ç|j|k|w|y|g[eiéí]|(?<!u)nh/;
const DEL_ESPANOL = 'RESGDIX';
const [carpeta, ...pedidos] = process.argv.slice(2);
if (!carpeta) throw new Error('Indica la carpeta de descargas');

const plana = (palabra) => palabra.normalize('NFD').replace(/n\u0303/g, 'ñ').replace(/[\u0300-\u036f]/g, '').normalize('NFC');

function afijos(texto) {
  const reglas = {};
  for (const linea of texto.split(/\r?\n/)) {
    const partes = linea.trim().split(/\s+/);
    if (partes[0] !== 'SFX' || partes.length < 5) continue;
    (reglas[partes[1]] ??= []).push({ quita: partes[2] === '0' ? '' : partes[2], pone: partes[3].split('/')[0].replace(/^0$/, ''), si: new RegExp(`(?:${partes[4]})$`, 'u') });
  }
  return reglas;
}

const derivar = (palabra, reglas = []) => reglas.filter(({ quita, si }) => palabra.endsWith(quita) && si.test(palabra)).map(({ quita, pone }) => palabra.slice(0, palabra.length - quita.length) + pone);
const plural = (palabra) => palabra + (/[aeo]$/.test(palabra) ? 's' : 'es');

function sumar(familias, lema, formas) {
  familias.set(lema, new Set([...(familias.get(lema) ?? []), ...formas]));
}

function deHunspell(ruta, valida, letras) {
  const reglas = afijos(readFileSync(`${ruta}.aff`, 'utf8'));
  const familias = new Map();
  for (const linea of readFileSync(`${ruta}.dic`, 'utf8').split(/\r?\n/).slice(1)) {
    const [palabra, marcas = ''] = linea.trim().split('/');
    if (!valida.test(palabra) || marcas.includes('!')) continue;
    const formas = [palabra];
    for (const marca of marcas) if (!letras || letras.includes(marca)) {
      const nuevas = derivar(palabra, reglas[marca]);
      formas.push(...nuevas, ...(marca === 'G' && marcas.includes('S') ? nuevas.map(plural) : []));
    }
    sumar(familias, palabra, formas.filter((forma) => valida.test(forma)));
  }
  return familias;
}

async function gallego() {
  const valida = /^[a-záéíóúüïñ]+$/;
  const fuera = new Set(['archaic', 'obsolete', 'misspelling', 'abbreviation', 'initialism', 'acronym', 'letter', 'vulgar', 'offensive', 'derogatory', 'slur', 'dated', 'alternative', 'proscribed', 'alt-of', 'rare', 'historical']);
  const sinUso = new Set(['alternative', 'obsolete', 'archaic', 'dialectal', 'proscribed', 'canonical', 'table-tags', 'inflection-template', 'class', 'misspelling', 'dated', 'demonym']);
  const clases = new Set(['verb', 'noun', 'adj', 'adv', 'pron', 'det', 'prep', 'num', 'conj', 'intj', 'article', 'contraction']);
  const familias = new Map();
  for await (const linea of createInterface({ input: createReadStream(join(carpeta, 'gl/kaikki-gl.jsonl')) })) {
    const { word, pos, senses = [], forms = [] } = JSON.parse(linea);
    if (!clases.has(pos) || !valida.test(word) || AJENA_AL_GALLEGO.test(word) || senses.some(({ glosses = [] }) => /reintegra/i.test(glosses.join(' ')))) continue;
    const hasta = forms.findIndex(({ form }) => form === 'gl-reinteg-conj');
    const tabla = forms.findIndex(({ form }) => form === 'gl-conj');
    if (pos === 'verb' && tabla < 0) continue;
    if (!senses.some(({ form_of: deOtra, tags = [] }) => !deOtra && !tags.some((marca) => fuera.has(marca)))) continue;
    const formas = forms.slice(Math.max(0, tabla), hasta < 0 ? undefined : hasta).filter(({ form, tags = [] }) => valida.test(form) && !tags.some((marca) => sinUso.has(marca)) && !(tags.includes('error-unrecognized-form') && tags.length < 3));
    sumar(familias, word, [word, ...formas.map(({ form }) => form)]);
  }
  return familias;
}

function delScowl(tallas) {
  const palabras = new Set();
  for (const clase of ['english', 'british', 'british_z', 'american']) for (const talla of tallas) {
    const ruta = join(carpeta, `scowl/scowl-2020.12.07/final/${clase}-words.${talla}`);
    if (existsSync(ruta)) for (const palabra of readFileSync(ruta, 'latin1').split(/\r?\n/)) if (/^[a-z]+$/.test(palabra)) palabras.add(palabra);
  }
  return palabras;
}

function ingles() {
  const todas = delScowl([10, 20, 35, 40, 50, 55, 60, 70]);
  const libres = new Set([...todas].sort((a, b) => a.length - b.length || a.localeCompare(b)));
  const familias = new Map();
  const finales = ['s', 'es', 'ed', 'd', 'ing', 'ings', 'er', 'ers', 'r', 'rs', 'est', 'st', 'ly', 'ness', 'y', 'ier', 'iest', 'less', 'ful', 'able', 'ment', 'ments'];
  for (const lema of libres) {
    const raices = [lema, ...(/e$/.test(lema) ? [lema.slice(0, -1)] : []), ...(/[^aeiouwxy]$/.test(lema) ? [lema + lema.at(-1)] : []), ...(/[^aeiou]y$/.test(lema) ? [`${lema.slice(0, -1)}i`] : [])];
    const formas = [lema, ...raices.flatMap((raiz) => finales.map((final) => raiz + final))].filter((forma) => libres.delete(forma));
    familias.set(lema, new Set(formas));
  }
  return familias;
}

const FUENTES = {
  es: () => deHunspell(join(carpeta, 'es/es_ES'), /^[a-záéíóúüñ]+$/, DEL_ESPANOL),
  gl: gallego,
  en: ingles,
};

function admite(idioma, palabra) {
  if (palabra.length < LARGO.minimo || palabra.length > LARGO.maximo) return false;
  if (palabra.length === 2) return DE_DOS[idioma].has(palabra);
  if (!/[aeiouy]/.test(palabra)) return SIN_VOCAL.has(palabra);
  return !ABREVIATURAS[idioma].has(palabra) && !OFENSIVAS[idioma].test(palabra);
}

function delTatoeba() {
  const veces = new Map();
  for (const palabra of readFileSync(join(carpeta, 'tatoeba/spa.tsv'), 'utf8').toLowerCase().match(/[a-záéíóúüñ]+/g)) veces.set(plana(palabra), (veces.get(plana(palabra)) ?? 0) + 1);
  return new Map([...veces].filter(([, n]) => n > 1).sort(([a, n], [b, m]) => m - n || a.localeCompare(b, 'es')).map(([palabra], puesto) => [palabra, puesto]));
}

const USO = {
  es: delTatoeba,
  gl: () => new Map(readFileSync(join(carpeta, 'frec/gl.txt'), 'utf8').split(/\r?\n/).map((linea, puesto) => [plana(linea.split(' ')[0]), puesto]).reverse()),
  en: () => new Map([...[...delScowl([10, 20, 35])].map((palabra) => [palabra, 0]), ...[...delScowl([40, 50])].map((palabra) => [palabra, FRECUENTES + 1])].reverse()),
};

function agrupar(familias, idioma) {
  const uso = USO[idioma]();
  const grupos = [new Map(), new Map()];
  const palabras = [new Set(), new Set()];
  for (const [lema, brutas] of familias) {
    if (OFENSIVAS[idioma].test(plana(lema))) continue;
    const formas = [...new Set([...brutas].map(plana))].filter((forma) => admite(idioma, forma)).sort();
    const puesto = Math.min(...formas.map((forma) => uso.get(forma) ?? Infinity));
    if (!formas.length || Math.min(...formas.map((forma) => forma.length)) > (puesto === Infinity ? LARGO.rara[idioma] : LARGO.lema)) continue;
    const comun = puesto <= FRECUENTES ? 0 : 1;
    let raiz = formas[0];
    for (const forma of formas) while (!forma.startsWith(raiz)) raiz = raiz.slice(0, -1);
    const finales = comprimir(formas.map((forma) => forma.slice(raiz.length))).map((final) => final || '-').join(' ');
    grupos[comun].set(finales, (grupos[comun].get(finales) ?? new Set()).add(raiz || '-'));
    for (const forma of formas) palabras[comun].add(forma);
  }
  return { grupos, palabras };
}

const AVISO = {
  es: 'Derivado del diccionario es_ES de RLA-ES (https://github.com/sbosio/rla-es), copyright Santiago Bosio y colaboradores, publicado bajo MPL 1.1 o posterior; aquí se usa la MPL 2.0. This Source Code Form is subject to the terms of the Mozilla Public License, v. 2.0. If a copy of the MPL was not distributed with this file, You can obtain one at https://mozilla.org/MPL/2.0/. Cambios, de diciembre de 2026: formas sin tildes, filtradas y agrupadas por finales. El reparto entre vocabulario común y raro usa frases de Tatoeba (https://tatoeba.org), CC BY 2.0 FR.',
  gl: 'Derivado das táboas de conxugación e dos lemas galegos do Wiktionary en inglés (https://en.wiktionary.org), extraídos por kaikki.org, coa licenza CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/). O reparto entre vocabulario común e raro usa FrequencyWords (https://github.com/hermitdave/FrequencyWords), CC BY-SA 4.0. Cambios: formas sen acentos, filtradas e agrupadas por finais.',
  en: 'Derived from SCOWL 2020.12.07 (http://wordlist.aspell.net), copyright 2000-2018 Kevin Atkinson and others; the full notice follows the rare words. Changes: filtered and grouped by endings.',
};

function comprimir(raices) {
  let previa = '';
  return [...raices].sort().map((raiz) => {
    let iguales = 0;
    while (iguales < Math.min(9, raiz.length, previa.length) && raiz[iguales] === previa[iguales]) iguales += 1;
    previa = raiz;
    return iguales ? `${iguales}${raiz.slice(iguales)}` : raiz;
  });
}

function partir(trozos) {
  const lineas = [''];
  for (const trozo of trozos) {
    if (lineas.at(-1).length + trozo.length > ANCHO) lineas.push('');
    lineas[lineas.length - 1] += `${lineas.at(-1) ? ' ' : ''}${trozo}`;
  }
  return lineas.join('\n');
}

function repartirFichas(palabras) {
  const cuenta = {};
  let total = 0;
  for (const palabra of palabras) if (palabra.length <= LARGO.lema) for (const letra of palabra) {
    cuenta[letra] = (cuenta[letra] ?? 0) + 1;
    total += 1;
  }
  const parte = Object.entries(cuenta).map(([letra, veces]) => ({ letra, parte: veces / total })).filter(({ parte: peso }) => peso >= PARTE_MINIMA).sort((a, b) => b.parte - a.parte);
  const cuantas = Object.fromEntries(parte.map(({ letra, parte: peso }) => [letra, Math.max(1, Math.min(11, Math.round(peso * FICHAS)))]));
  for (let sobran = Object.values(cuantas).reduce((suma, n) => suma + n, 0) - FICHAS, i = 0; sobran !== 0; i = (i + 1) % 9) {
    cuantas[parte[i].letra] -= Math.sign(sobran);
    sobran -= Math.sign(sobran);
  }
  const valor = (peso) => [[0.055, 1], [0.035, 2], [0.022, 3], [0.014, 4], [0.008, 5], [0.004, 7], [0.0025, 8], [0, 10]].find(([suelo]) => peso >= suelo)[1];
  return Object.fromEntries(parte.map(({ letra, parte: peso }) => [letra, [cuantas[letra], valor(peso)]]).sort(([a], [b]) => a.localeCompare(b, 'es')));
}

for (const idioma of pedidos.length ? pedidos : ['es', 'gl', 'en']) {
  const { grupos, palabras } = agrupar(await FUENTES[idioma](), idioma);
  const letras = repartirFichas(new Set([...palabras[0], ...palabras[1]]));
  grupos.forEach((grupo, i) => {
    const texto = [...grupo].sort(([, a], [, b]) => b.size - a.size).map(([finales, raices]) => `= ${finales}\n${partir(comprimir(raices))}`).join('\n');
    const cabecera = i === 0 ? `var LexicoFichas = ${JSON.stringify(letras)};\n` : '';
    writeFileSync(join(SALIDA, `lexico-${['comun', 'resto'][i]}.${idioma}.js`), `var LexicoAviso${['', 'Resto'][i]} = ${JSON.stringify(i === 1 && idioma === 'en' ? readFileSync(join(SALIDA, '..', 'licencias', 'SCOWL.txt'), 'utf8') : AVISO[idioma])};\n${cabecera}var Lexico${['Comun', 'Resto'][i]} = \`\n${texto}\n\`;\n`);
    console.log(idioma, i, 'formas', palabras[i].size, 'finales', grupo.size, 'bytes', Buffer.byteLength(texto));
  });
  console.log(Object.entries(letras).map(([letra, [n, puntos]]) => `${letra}${n}/${puntos}`).join(' '));
}
