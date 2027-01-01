var Cruzadas = (() => {
  const SIZE = 15;
  const CELLS = SIZE * SIZE;
  const CENTER = (CELLS - 1) / 2;
  const RACK = 7;
  const ALL_TILES = 40;
  const BLANKS = 2;
  const EMPTY = '.';
  const BLANK = '*';
  const SHORT_GAME = 0.6;
  const QUARTER = {
    W: [[0, 4], [2, 13]],
    w: [[1, 8], [3, 3], [4, 9], [6, 1]],
    L: [[0, 11], [2, 6], [5, 5], [3, 12]],
    l: [[0, 7], [1, 5], [6, 6], [2, 9], [4, 6], [0, 1]],
  };
  const FACTORS = { W: { word: 3, letter: 1 }, w: { word: 2, letter: 1 }, L: { word: 1, letter: 3 }, l: { word: 1, letter: 2 }, [EMPTY]: { word: 1, letter: 1 } };

  const premiums = Array(CELLS).fill(EMPTY);
  for (const [kind, spots] of Object.entries(QUARTER)) for (const spot of spots) for (let turn = 0, [row, col] = spot; turn < 4; turn += 1, [row, col] = [col, SIZE - 1 - row]) premiums[row * SIZE + col] = kind;
  premiums[CENTER] = 'w';

  const letters = Object.keys(LexicoFichas);
  const alphabet = [...`abcdefghijklmn${letters.includes('ñ') ? 'ñ' : ''}opqrstuvwxyz`];
  const isBlank = (mark) => mark !== mark.toUpperCase();
  const valueOf = (letter) => LexicoFichas[letter]?.[1] ?? 0;
  const valueOn = (mark) => (isBlank(mark) ? 0 : valueOf(mark.toLowerCase()));
  const tilesOf = (length) => [...letters.flatMap((letter) => Array(Math.ceil(LexicoFichas[letter][0] * (length === 'short' ? SHORT_GAME : 1))).fill(letter)), ...Array(BLANKS).fill(BLANK)];
  const rackValue = (rack) => rack.reduce((total, letter) => total + valueOf(letter), 0);

  function inside(at, step) {
    const next = at + step;
    if (next < 0 || next >= CELLS) return -1;
    return Math.abs(step) === 1 && Math.floor(next / SIZE) !== Math.floor(at / SIZE) ? -1 : next;
  }

  function run(marks, at, step) {
    let start = at;
    for (let back = inside(start, -step); back >= 0 && marks[back] !== EMPTY; back = inside(back, -step)) start = back;
    const cells = [];
    for (let next = start; next >= 0 && marks[next] !== EMPTY; next = inside(next, step)) cells.push(next);
    return cells;
  }

  function wordAt(marks, cells, fresh) {
    let points = 0;
    let factor = 1;
    for (const cell of cells) {
      const bonus = FACTORS[fresh.has(cell) ? premiums[cell] : EMPTY];
      points += valueOn(marks[cell]) * bonus.letter;
      factor *= bonus.word;
    }
    return { word: cells.map((cell) => marks[cell].toLowerCase()).join(''), cells, points: points * factor };
  }

  function resolve(board, tiles) {
    const marks = [...board];
    const fresh = new Set(tiles.map(({ at }) => at));
    if (!tiles.length) return { error: 'no_tiles' };
    if (fresh.size !== tiles.length || tiles.some(({ at }) => marks[at] !== EMPTY)) return { error: 'occupied' };
    const cells = [...fresh].sort((a, b) => a - b);
    const sameRow = cells.every((cell) => Math.floor(cell / SIZE) === Math.floor(cells[0] / SIZE));
    const sameCol = cells.every((cell) => cell % SIZE === cells[0] % SIZE);
    if (!sameRow && !sameCol) return { error: 'not_in_line' };
    const first = board === EMPTY.repeat(CELLS);
    for (const { at, letter, blank } of tiles) marks[at] = blank ? letter.toLowerCase() : letter.toUpperCase();
    let step = sameRow ? 1 : SIZE;
    if (tiles.length === 1 && run(marks, cells[0], 1).length === 1) step = SIZE;
    const main = run(marks, cells[0], step);
    if (cells.some((cell) => !main.includes(cell))) return { error: 'gap' };
    if (first && !fresh.has(CENTER)) return { error: 'center' };
    if (first && tiles.length < 2) return { error: 'too_short' };
    const across = cells.map((cell) => run(marks, cell, step === 1 ? SIZE : 1)).filter((found) => found.length > 1);
    if (!first && main.length === tiles.length && !across.length) return { error: 'alone' };
    const words = [main, ...across].filter((found) => found.length > 1).map((found) => wordAt(marks, found, fresh));
    const bonus = tiles.length === RACK ? ALL_TILES : 0;
    return { board: marks.join(''), words, bonus, points: words.reduce((total, { points }) => total + points, bonus) };
  }

  function unfold(packed) {
    let previous = '';
    return (packed.match(/-|\d[a-zñ]*|[a-zñ]+/g) ?? []).map((piece) => {
      const shared = piece.charCodeAt(0) < 58 && piece !== '-' ? Number(piece[0]) : 0;
      previous = piece === '-' ? '' : previous.slice(0, shared) + (shared ? piece.slice(1) : piece);
      return previous;
    });
  }

  function families(source) {
    const [shared, single] = source.split('\n==\n');
    const lines = single.split('\n').filter(Boolean).map((line) => line.split('='));
    const stems = unfold(lines.map(([stem]) => stem).join(' '));
    return [
      ...shared.split('\n=').slice(1).map((block) => {
        const cut = block.indexOf('\n');
        return { endings: unfold(block.slice(0, cut)), stems: unfold(block.slice(cut + 1)) };
      }),
      ...lines.map(([, endings], at) => ({ endings: unfold(endings), stems: [stems[at]] })),
    ];
  }

  let index = null;
  function known(word) {
    if (!index) {
      index = new Map();
      for (const source of [LexicoComun, LexicoResto]) for (const { endings, stems } of families(source)) {
        const set = new Set(endings);
        for (const stem of stems) index.set(stem, [...(index.get(stem) ?? []), set]);
      }
    }
    for (let cut = 0; cut <= word.length; cut += 1) if (index.get(word.slice(0, cut))?.some((endings) => endings.has(word.slice(cut)))) return true;
    return false;
  }

  return { SIZE, CELLS, CENTER, RACK, ALL_TILES, BLANK, EMPTY, premiums: premiums.join(''), alphabet, letters, isBlank, valueOf, valueOn, tilesOf, rackValue, resolve, families, known };
})();
