import { expect, test } from '@playwright/test';
import { Azar, cartasDe, JUEGOS, MotorCartaBlanca, MotorKlondike, MotorSpider, Repartos, ResolverCartaBlanca, Solitario } from './solitarios.mjs';

const igual = (valor) => JSON.parse(JSON.stringify(valor));
const fuera = (lista) => igual(lista);

for (const [lista, { motor, opciones }] of Object.entries(JUEGOS)) {
  test(`${lista}: random legal games never lose or repeat a card and never get past the rules`, () => {
    for (let semilla = 1; semilla <= 120; semilla += 1) {
      const azar = Azar.crear(`partida:${semilla}`);
      let estado = motor.empezar({ semilla, ...opciones });
      const todas = cartasDe(estado);
      expect(new Set(todas).size).toBe(motor === MotorSpider ? 104 : 52);
      for (let paso = 0; paso < 80; paso += 1) {
        const posibles = motor.jugadas(estado);
        if (!posibles.length) break;
        const antes = JSON.stringify(estado);
        const siguiente = motor.mover(estado, azar.elegir(posibles));
        expect(JSON.stringify(estado)).toBe(antes);
        estado = siguiente;
      }
      expect(cartasDe(estado)).toEqual(todas);
    }
  });

  test(`${lista}: every tap and every hint is a legal move`, () => {
    for (let semilla = 1; semilla <= (motor === MotorSpider ? 6 : 60); semilla += 1) {
      const azar = Azar.crear(`toque:${semilla}`);
      let estado = motor.empezar({ semilla, ...opciones });
      for (let paso = 0; paso < 25; paso += 1) {
        const posibles = motor.jugadas(estado);
        if (!posibles.length) break;
        for (const jugada of posibles) {
          const { de, n } = Solitario.partir(jugada);
          const toque = de === 'mz' || de === 'ds' && jugada[2] === 'm' ? null : motor.alTocar(estado, de, n);
          if (toque) expect(motor.vale(estado, toque)).toBe(true);
        }
        const pista = motor.pista?.(estado);
        if (pista) expect(motor.vale(estado, pista)).toBe(true);
        estado = motor.mover(estado, azar.elegir(posibles));
      }
    }
  });

  test(`${lista}: moves are written in two characters each and read back the same`, () => {
    let estado = motor.empezar({ semilla: 5, ...opciones });
    const azar = Azar.crear('escribir');
    const hechas = [];
    for (let paso = 0; paso < 200 && motor.jugadas(estado).length; paso += 1) {
      const jugada = azar.elegir(motor.jugadas(estado));
      hechas.push({ jugada, sola: azar.probable(0.3) });
      estado = motor.mover(estado, jugada);
    }
    const texto = hechas.map(({ jugada, sola }) => Solitario.escribir(motor.montones, jugada, sola)).join('');
    expect(texto).toHaveLength(hechas.length * 2);
    expect(JSON.stringify(texto)).toHaveLength(texto.length + 2);
    expect(fuera(Solitario.leer(motor.montones, texto))).toEqual(hechas);
  });

  test(`${lista}: listed deals are won move by move under the same rules`, () => {
    const semillas = Repartos.lista(lista);
    expect(semillas.length).toBeGreaterThanOrEqual(lista === 'spider2' ? 150 : 300);
    expect(new Set(semillas).size).toBe(semillas.length);
    const cuantas = lista === 'spider2' ? 2 : motor === MotorSpider ? 6 : lista === 'cartablancaDificil' ? 8 : 40;
    for (let i = 0; i < cuantas; i += 1) {
      const semilla = semillas[Math.floor((i * semillas.length) / cuantas)];
      const salida = JUEGOS[lista].resolver(motor.empezar({ semilla, ...opciones }));
      expect(salida.gana, `${lista} ${semilla}`).toBe(true);
      expect(motor.ganada(Solitario.repetir(motor, { semilla, ...opciones }, fuera(salida.pasos)))).toBe(true);
    }
  });
}

const klondike = (datos) => ({ ...MotorKlondike.empezar({ semilla: 1 }), mazo: [], descarte: [], columnas: [[], [], [], [], [], [], []], tapadas: [0, 0, 0, 0, 0, 0, 0], ...datos });

test('klondike: only kings go to an empty column and colours alternate', () => {
  const estado = klondike({ columnas: [[12], [24], [11], [], [], [], []] });
  expect(MotorKlondike.vale(estado, 'c0c31')).toBe(true);
  expect(MotorKlondike.vale(estado, 'c1c31')).toBe(false);
  expect(MotorKlondike.vale(estado, 'c1c01')).toBe(true);
  expect(MotorKlondike.vale(estado, 'c2c01')).toBe(false);
});

test('klondike: turning a card over gives 5 points, a foundation 10, and going through the stock one by one costs 100', () => {
  let estado = klondike({ columnas: [[7, 0], [], [], [], [], [], []], tapadas: [1, 0, 0, 0, 0, 0, 0], puntos: 120, descarte: [30, 31] });
  estado = MotorKlondike.mover(estado, 'c0b01');
  expect(estado.puntos).toBe(135);
  expect(fuera(estado.tapadas)).toEqual([0, 0, 0, 0, 0, 0, 0]);
  expect(MotorKlondike.mover(estado, 'dsmz1').puntos).toBe(35);
  expect(MotorKlondike.mover({ ...estado, robar: 3 }, 'dsmz1').puntos).toBe(135);
});

test('klondike: once every card is face up the game finishes on its own and always wins', () => {
  let rematadas = 0;
  for (const semilla of Repartos.lista('klondike1').slice(0, 40)) {
    const { pasos } = JUEGOS.klondike1.resolver(MotorKlondike.empezar({ semilla }));
    let estado = MotorKlondike.empezar({ semilla });
    for (const paso of pasos) {
      if (MotorKlondike.resuelta(estado)) break;
      estado = MotorKlondike.mover(estado, paso);
    }
    for (let vuelta = 0; vuelta < 400 && !MotorKlondike.ganada(estado); vuelta += 1) estado = MotorKlondike.mover(estado, MotorKlondike.rematar(estado));
    expect(MotorKlondike.ganada(estado)).toBe(true);
    rematadas += 1;
  }
  expect(rematadas).toBe(40);
});

test('klondike: following the hints never goes round in circles', () => {
  for (let semilla = 1; semilla <= 60; semilla += 1) {
    let estado = MotorKlondike.empezar({ semilla });
    let pasos = 0;
    for (; pasos < 600; pasos += 1) {
      const pista = MotorKlondike.pista(estado);
      if (!pista) break;
      estado = MotorKlondike.mover(estado, pista);
    }
    expect(pasos).toBeLessThan(600);
  }
});

test('spider: only cards of one suit in order move together and a full run leaves the table', () => {
  const vacias = Array.from({ length: 10 }, () => []);
  const base = { ...MotorSpider.empezar({ semilla: 1, palos: 2 }), mazo: [], tapadas: Array(10).fill(0) };
  const mezcla = { ...base, columnas: [[8, 20], [9], ...vacias.slice(2)] };
  expect(MotorSpider.vale(mezcla, 'c0c12')).toBe(false);
  expect(MotorSpider.vale({ ...base, columnas: [[8, 7], [9], ...vacias.slice(2)] }, 'c0c12')).toBe(true);
  const casi = { ...base, columnas: [[60, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1], [0], ...vacias.slice(2)], tapadas: [1, ...Array(9).fill(0)] };
  const lista = MotorSpider.mover(casi, 'c1c01');
  expect(lista.completas).toHaveLength(1);
  expect(fuera(lista.columnas[0])).toEqual([60]);
  expect(lista.tapadas[0]).toBe(0);
  expect(lista.puntos).toBe(599);
});

test('spider: a new row waits until no column is empty', () => {
  const estado = MotorSpider.empezar({ semilla: 3 });
  expect(MotorSpider.vale(estado, 'mzcc1')).toBe(true);
  const conHueco = { ...estado, columnas: [[], [...estado.columnas[0], ...estado.columnas[1]], ...estado.columnas.slice(2)] };
  expect(MotorSpider.vale(conHueco, 'mzcc1')).toBe(false);
  const { pasos } = MotorSpider.rellenar(conHueco);
  expect(pasos.length).toBe(1);
  expect(MotorSpider.vale(MotorSpider.mover(conHueco, pasos[0]), 'mzcc1')).toBe(true);
});

test('carta blanca: free cells and empty columns set how many cards move at once', () => {
  const base = { ...MotorCartaBlanca.empezar({ semilla: 1 }), bases: [0, 0, 0, 0] };
  const estado = { ...base, celdas: [30, 31, 32, null], columnas: [[12, 24, 10], [25], [5], [6], [7], [8], [9], [26]] };
  expect(MotorCartaBlanca.caben(estado, 'c1')).toBe(2);
  expect(MotorCartaBlanca.vale({ ...estado, columnas: [[24, 10], [51], ...estado.columnas.slice(2)] }, 'c0c12')).toBe(true);
  expect(MotorCartaBlanca.vale({ ...estado, celdas: [30, 31, 32, 33], columnas: [[24, 10], [51], ...estado.columnas.slice(2)] }, 'c0c12')).toBe(false);
  expect(MotorCartaBlanca.caben({ ...estado, columnas: [[24, 10], [], [], [6], [7], [8], [9], [26]] }, 'c1')).toBe(4);
});

test('carta blanca: the hint says so when a position can no longer be won', () => {
  const rojas = [17, 30, 19, 32, 21, 34, 23, 36];
  const reyes = [12, 25, 38, 51];
  const otras = Array.from({ length: 52 }, (_nada, carta) => carta).filter((carta) => !rojas.includes(carta) && !reyes.includes(carta));
  const perdida = { columnas: rojas.map((roja, cual) => [...otras.filter((_carta, i) => i % 8 === cual), roja]), celdas: reyes, bases: [0, 0, 0, 0] };
  expect(ResolverCartaBlanca.resolver(perdida, { nodos: 20000 }).gana).toBe(false);
});

for (const [lista, { motor, opciones }] of Object.entries(JUEGOS)) {
  test(`${lista}: a very long game still fits in the 1400 bytes each saved game has`, () => {
    let mayor = 0;
    for (let semilla = 1; semilla <= 40; semilla += 1) {
      const azar = Azar.crear(`largo-${semilla}`);
      let estado = motor.empezar({ semilla, ...opciones });
      for (let i = 0; i < 300; i += 1) {
        const jugadas = [...motor.jugadas(estado)];
        if (!jugadas.length) break;
        estado = motor.mover(estado, azar.elegir(jugadas));
        mayor = Math.max(mayor, JSON.stringify({ s: 2001000000, b: estado, j: 'x'.repeat(800) }).length);
      }
    }
    expect(mayor).toBeLessThanOrEqual(1400);
  });
}
