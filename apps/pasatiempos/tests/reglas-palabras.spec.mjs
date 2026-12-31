import { expect, test } from '@playwright/test';
import { runInContext } from 'node:vm';
import { loadModules } from '../../../tests/harness/modules.mjs';

const IDIOMAS = ['es', 'gl', 'en'];
const motores = Object.fromEntries(IDIOMAS.map((idioma) => {
  const contexto = loadModules('pasatiempos', ['code/azar.js', `code/palabras-${idioma}.js`, 'code/motor-palabradia.js'], { locale: idioma, globals: { performance, setTimeout } });
  return [idioma, runInContext('({ Motor: MotorPalabraDia, Azar, Palabras })', contexto)];
}));
const igual = (valor) => JSON.parse(JSON.stringify(valor));
const { Motor } = motores.es;

test('repeated letters are only marked as often as the word has them', () => {
  expect(igual(Motor.evaluar('perro', 'ratón'))).toEqual(['no', 'no', 'cerca', 'no', 'cerca']);
  expect(igual(Motor.evaluar('carro', 'arroz'))).toEqual(['no', 'cerca', 'bien', 'cerca', 'cerca']);
  expect(igual(Motor.evaluar('llama', 'salón'))).toEqual(['cerca', 'no', 'cerca', 'no', 'no']);
  expect(igual(Motor.evaluar('osado', 'mundo'))).toEqual(['no', 'no', 'no', 'bien', 'bien']);
});

test('accents do not count but ñ is its own letter', () => {
  expect(Motor.normalizar('ÁRBOL')).toBe('arbol');
  expect(Motor.normalizar('Pingüino')).toBe('pinguino');
  expect(Motor.normalizar('Ñu')).toBe('ñu');
  expect(Motor.acertada(['arbol'], 'árbol')).toBe(true);
  expect(Motor.acertada(['canon'], 'cañón')).toBe(false);
});

for (const idioma of IDIOMAS) {
  const { Motor: suyo, Azar } = motores[idioma];

  test(`${idioma}: there are plenty of common solutions and every one can be typed and is accepted`, () => {
    const teclas = { es: /^[a-zñ]+$/, gl: /^[abcdefghilmnñopqrstuvxz]+$/, en: /^[a-z]+$/ }[idioma];
    for (const [largo, minimo] of [[4, 300], [5, 800], [6, 350]]) {
      const lista = suyo.soluciones(largo);
      expect(lista.length).toBeGreaterThanOrEqual(minimo);
      const limpias = [...lista].map(suyo.normalizar);
      expect(new Set(limpias).size).toBe(limpias.length);
      expect(limpias.filter((palabra) => !teclas.test(palabra) || !suyo.vale(palabra, largo))).toEqual([]);
    }
  });

  test(`${idioma}: the word of the day does not repeat for more than two years and is the same on every device`, () => {
    const dias = Array.from({ length: 800 }, (_nada, i) => Azar.sumarDias('2026-06-01', i));
    const palabras = dias.map((dia) => suyo.deHoy(dia, 5));
    expect(new Set(palabras).size).toBe(800);
    expect(suyo.deHoy('2026-06-01', 5)).toBe(palabras[0]);
    expect(suyo.deHoy('2025-01-01', 5)).toBeTruthy();
  });
}

test('Spanish and English reject made up words and Galician takes any letters', () => {
  expect(Motor.vale('xqzwk', 5)).toBe(false);
  expect(Motor.vale('cantas', 6)).toBe(true);
  expect(Motor.vale('comio', 5)).toBe(true);
  expect(motores.en.Motor.vale('xqzvk', 5)).toBe(false);
  expect(motores.en.Motor.vale('whelk', 5)).toBe(true);
  expect(motores.gl.Motor.vale('xqzvt', 5)).toBe(true);
  expect(Motor.vale('casa', 5)).toBe(false);
});

test('the keyboard keeps the best mark of each letter', () => {
  expect(igual(Motor.teclado(['carro', 'arroz'], 'arroz'))).toEqual({ c: 'no', a: 'bien', r: 'bien', o: 'bien', z: 'bien' });
});

test('the hint never gives away a letter already in place nor the last one missing', () => {
  const azar = motores.es.Azar.crear('pista');
  for (let vuelta = 0; vuelta < 100; vuelta += 1) expect([3, 4]).toContain(Motor.ayudar(['arras'], 'arroz', azar));
  expect(Motor.ayudar(['arrox'], 'arroz', azar)).toBeNull();
});

test('the shared text has the squares and never the words', () => {
  const texto = Motor.resumen('Palabra escondida', ['carro', 'arroz'], 'arroz');
  expect(texto).toBe('Palabra escondida 2/6\n\n⬜🟡🟩🟡🟡\n🟩🟩🟩🟩🟩');
  expect(Motor.resumen('Palabra escondida', Array(6).fill('carro'), 'arroz')).toContain('X/6');
});
