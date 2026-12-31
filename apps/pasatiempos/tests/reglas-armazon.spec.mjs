import { runInContext } from 'node:vm';
import { expect, test } from '@playwright/test';
import { loadModules } from '../../../tests/harness/modules.mjs';

const contexto = loadModules('pasatiempos', ['code/azar.js', 'code/reloj.js', 'code/guardado.js', 'code/marcas.js'], { globals: { setTimeout, clearTimeout, setInterval, clearInterval, performance } });
const de = (nombre) => runInContext(nombre, contexto);
const Azar = de('Azar');
const Reloj = de('Reloj');
const Guardado = de('Guardado');
const Marcas = de('Marcas');

test('the same seed gives the same numbers and another seed gives others', () => {
  const lista = (semilla) => {
    const azar = Azar.crear(semilla);
    return Array.from({ length: 50 }, () => azar.entero(1000));
  };
  expect(lista('reto:sudoku:2026-05-01:normal')).toEqual(lista('reto:sudoku:2026-05-01:normal'));
  expect(lista('reto:sudoku:2026-05-01:normal')).not.toEqual(lista('reto:sudoku:2026-05-02:normal'));
});

test('the seeded numbers never change between releases, so a daily board is the same for everybody', () => {
  const azar = Azar.crear('reto:sudoku:2026-05-01:normal');
  expect(Array.from({ length: 6 }, () => azar.entero(100))).toEqual([98, 30, 72, 42, 28, 37]);
});

test('the seeded numbers are spread evenly', () => {
  const azar = Azar.crear('reparto');
  const cubos = Array(10).fill(0);
  for (let i = 0; i < 20000; i += 1) cubos[azar.entero(10)] += 1;
  for (const cubo of cubos) expect(Math.abs(cubo - 2000)).toBeLessThan(220);
});

test('a shuffle keeps every item and leaves the original list alone', () => {
  const lista = [1, 2, 3, 4, 5, 6, 7];
  const barajada = Azar.crear('x').barajar(lista);
  expect([...barajada].sort()).toEqual(lista);
  expect(lista).toEqual([1, 2, 3, 4, 5, 6, 7]);
});

test('days are added across months, years and clock changes', () => {
  expect(Azar.sumarDias('2026-12-31', 1)).toBe('2027-01-01');
  expect(Azar.sumarDias('2026-03-01', -1)).toBe('2026-02-28');
  expect(Azar.sumarDias('2026-03-28', 2)).toBe('2026-03-30');
  expect(Azar.sumarDias('2026-10-24', 2)).toBe('2026-10-26');
  expect(Azar.diaDeLaSemana('2026-12-28')).toBe(0);
  expect(Azar.diaDeLaSemana('2027-01-03')).toBe(6);
});

test('a streak stays alive until the day ends and breaks after a missed day', () => {
  expect({ ...Azar.racha(['2026-05-01', '2026-05-02', '2026-05-03'], '2026-05-03') }).toEqual({ actual: 3, mejor: 3 });
  expect({ ...Azar.racha(['2026-05-01', '2026-05-02', '2026-05-03'], '2026-05-04') }).toEqual({ actual: 3, mejor: 3 });
  expect({ ...Azar.racha(['2026-05-01', '2026-05-02', '2026-05-03'], '2026-05-05') }).toEqual({ actual: 0, mejor: 3 });
  expect({ ...Azar.racha([], '2026-05-05') }).toEqual({ actual: 0, mejor: 0 });
});

test('the clock only counts while nothing holds it', () => {
  let ahora = 0;
  const reloj = Reloj.crear({ inicial: 5000, ahora: () => ahora });
  ahora = 1000;
  expect(reloj.ms()).toBe(5000);
  reloj.arrancar();
  ahora = 3000;
  expect(reloj.ms()).toBe(7000);
  reloj.parar('oculta');
  reloj.parar('hoja');
  ahora = 9000;
  reloj.seguir('oculta');
  ahora = 10000;
  expect(reloj.ms()).toBe(7000);
  reloj.seguir('hoja');
  ahora = 11000;
  expect(reloj.ms()).toBe(8000);
  reloj.sumar(20000);
  expect(reloj.ms()).toBe(28000);
  reloj.quitar();
  expect(Reloj.formato(3725000)).toBe('1:02:05');
  expect(Reloj.formato(65000)).toBe('1:05');
});

test('a saved game keeps its state and only the latest undo steps that fit', () => {
  const paso = (n) => `${n}`.padStart(3, '0').repeat(30);
  const guardada = Guardado.encoger({ juego: 'sudoku', estado: paso(99), antes: Array.from({ length: 60 }, (_nada, i) => paso(i)) });
  expect(guardada.estado).toBe(paso(99));
  expect(guardada.antes.length).toBeGreaterThan(5);
  expect(guardada.antes.at(-1)).toBe(paso(59));
  expect(JSON.stringify(guardada).length).toBeLessThanOrEqual(Guardado.BYTES_PARTIDA);
  expect(Guardado.encoger({ estado: 'x'.repeat(5000) })).toBeNull();
});

test('solved comes before not solved, then the measure of the game decides', () => {
  const marcas = [
    { nombre: 'a', ganada: false, tiempo: 10, puntos: 900 },
    { nombre: 'b', ganada: true, tiempo: 90, puntos: 100 },
    { nombre: 'c', ganada: true, tiempo: 60, puntos: 50 },
  ];
  expect([...marcas].sort(Marcas.comparar({ por: 'tiempo' })).map(({ nombre }) => nombre)).toEqual(['c', 'b', 'a']);
  expect([...marcas].sort(Marcas.comparar({ por: 'puntos', mayorEsMejor: true })).map(({ nombre }) => nombre)).toEqual(['b', 'c', 'a']);
  expect(Array.from(Marcas.puestos([{ v: 5 }, { v: 5 }, { v: 3 }], (fila) => fila.v), ({ puesto }) => puesto)).toEqual([1, 1, 3]);
});

test('what each device discovered or beat in a game is joined, and the other settings keep the last choice', () => {
  expect(Guardado.unirAjuste('vistos', 'gato casa', 'gato pez')).toBe('gato casa pez');
  expect(Guardado.unirAjuste('mejor-normal', 900, 400)).toBe(900);
  expect(Guardado.unirAjuste('mejor-normal', undefined, 400)).toBe(400);
  expect(Guardado.unirAjuste('avisar', true, false)).toBe(false);
});
