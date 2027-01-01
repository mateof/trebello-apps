import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import { expect, test } from '@playwright/test';

const LOCALES = ['es', 'gl', 'en'];
const MODULES = { preguntas: 'Preguntas', 'preguntas-otdb': 'PreguntasOtdb', 'preguntas-clasico': 'PreguntasClasico' };
const USUAL = { geo: 'g', his: 'h', cie: 'c', nat: 'c', art: 'a', cin: 'e', dep: 'd' };
const KIB = 1024;

const sourceOf = (file, locale) => readFileSync(new URL(`../code/${file}.${locale}.js`, import.meta.url), 'utf8');

function readModule(file, locale) {
  const sandbox = createContext({});
  runInContext(sourceOf(file, locale), sandbox);
  return sandbox[MODULES[file]].trim().split('\n').map((line) => {
    const [head, text, ...answers] = line.split('|');
    return { head, text, answers, category: head.slice(0, 3), level: Number(head[3]), classic: head[4] ?? USUAL[head.slice(0, 3)] };
  });
}

const allOf = (locale) => Object.keys(MODULES).flatMap((file) => readModule(file, locale));

for (const file of Object.keys(MODULES)) test(`${file} has the same questions in the same order in every language`, () => {
  const heads = readModule(file, 'es').map(({ head }) => head);
  for (const locale of LOCALES) expect(readModule(file, locale).map(({ head }) => head)).toEqual(heads);
});

test('every header says the category, the level and the classic category only when it is needed', () => {
  for (const locale of LOCALES) {
    expect(allOf(locale).filter(({ head }) => !/^(?:(?:geo|his|cie|nat|cin|dep)[0-3]|art[0-3]e?|(?:cas|dia)[0-3][ghcaed])$/.test(head))).toEqual([]);
  }
});

test('every question of the three modules is different and has four different answers that fit', () => {
  for (const locale of LOCALES) {
    const questions = allOf(locale);
    expect(new Set(questions.map(({ text }) => text.toLowerCase())).size).toBe(questions.length);
    expect(questions.filter(({ text, answers }) => !text.endsWith('?') || text.length > 110 || answers.length !== 4 || answers.some((answer) => !answer || answer.length > 48) || new Set(answers.map((answer) => answer.toLowerCase())).size !== 4)).toEqual([]);
  }
});

test('the classic questions add at least 285 and leave every classic category with 25 or more for each level', () => {
  expect(readModule('preguntas-clasico', 'es').length).toBeGreaterThanOrEqual(285);
  const questions = allOf('es');
  for (const classic of 'ghcaed') for (const level of [0, 1, 2, 3]) {
    expect(questions.filter((question) => question.classic === classic && question.level === level).length, `${classic}${level}`).toBeGreaterThanOrEqual(25);
  }
});

test('the length of an answer does not give away the right one in the classic questions', () => {
  for (const locale of LOCALES) {
    const questions = readModule('preguntas-clasico', locale);
    const share = (wins) => questions.filter(({ answers: [right, ...wrong] }) => wrong.every((answer) => wins(right.length, answer.length))).length / questions.length;
    expect(share((right, wrong) => right > wrong)).toBeLessThan(0.3);
    expect(share((right, wrong) => right < wrong)).toBeLessThan(0.3);
  }
});

test('each question module fits in the limit of a module', () => {
  for (const locale of LOCALES) for (const file of Object.keys(MODULES)) expect(Buffer.byteLength(sourceOf(file, locale)), `${file}.${locale}`).toBeLessThanOrEqual(128 * KIB);
});
