(() => {
  const { SIZE, CELLS, CENTER, RACK, ALL_TILES, BLANK, EMPTY, premiums, alphabet, valueOf, valueOn, families, known } = Cruzadas;
  const LEVELS = {
    easy: { sources: ['LexicoComun'], longest: 5, lines: 14, from: 0.3, to: 0.6, crosses: false, wise: false },
    normal: { sources: ['LexicoComun'], longest: 7, lines: 30, from: 0.72, to: 0.97, crosses: true, wise: false },
    hard: { sources: ['LexicoComun', 'LexicoResto'], longest: 9, lines: 30, from: 1, to: 1, crosses: true, wise: true },
  };
  const SPARE_MS = 60;
  const WORD = { W: 3, w: 2 };
  const LETTER = { L: 3, l: 2 };
  const VOWELS = 'aeiou';
  const lines = [1, SIZE].flatMap((step) => Array.from({ length: SIZE }, (_, line) => Array.from({ length: SIZE }, (_cell, at) => (step === 1 ? line * SIZE + at : at * SIZE + line))));
  const LAST_CODE = 256;
  const order = new Int8Array(LAST_CODE).fill(-1);
  alphabet.forEach((letter, index) => {
    order[letter.charCodeAt(0)] = index;
  });
  const worth = alphabet.map(valueOf);
  const ANY = -1;

  function maskOf(word) {
    let mask = 0;
    for (let i = 0; i < word.length; i += 1) mask |= 1 << order[word.charCodeAt(i)];
    return mask;
  }

  function lacks(mask, blanks) {
    let rest = mask;
    for (let spare = blanks; rest && spare; spare -= 1) rest &= rest - 1;
    return rest !== 0;
  }

  function vocabulary({ sources }, extra) {
    const texts = { LexicoComun, LexicoResto };
    const groups = sources.flatMap((source) => families(texts[source])).map(({ endings, stems }) => ({ endings, stems, tails: endings.map(maskOf), roots: stems.map(maskOf), common: endings.map(maskOf).reduce((all, mask) => all & mask) }));
    return extra.length ? [...groups, { endings: [''], stems: extra, tails: [0], roots: extra.map(maskOf), common: 0 }] : groups;
  }

  function crossings(marks, line, across, extra, checked) {
    return line.map((cell) => {
      if (marks[cell] !== EMPTY) return null;
      const reach = (step) => {
        const found = [];
        for (let at = cell + step; at >= 0 && at < CELLS && marks[at] !== EMPTY && (across !== 1 || Math.floor(at / SIZE) === Math.floor(cell / SIZE)); at += step) found.push(at);
        return found;
      };
      const before = reach(-across).reverse();
      const after = reach(across);
      if (!before.length && !after.length) return null;
      if (!checked) return { allowed: 0, points: 0 };
      const read = (cells) => cells.map((at) => marks[at].toLowerCase()).join('');
      const [head, tail] = [read(before), read(after)];
      let allowed = 0;
      alphabet.forEach((letter, index) => {
        if (extra.includes(head + letter + tail) || known(head + letter + tail)) allowed |= 1 << index;
      });
      return { allowed, points: [...before, ...after].reduce((total, at) => total + valueOn(marks[at]), 0) };
    });
  }

  function studyLine(marks, line, cross, first, rackSize) {
    const empty = line.map((cell) => marks[cell] === EMPTY);
    const anchor = line.map((cell, at) => empty[at] && (first ? cell === CENTER : Boolean(cross[at]) || (at > 0 && !empty[at - 1]) || (at < SIZE - 1 && !empty[at + 1])));
    const starts = Array.from({ length: SIZE + 1 }, (_, length) => {
      const found = [];
      for (let start = 0; length > 1 && start + length <= SIZE; start += 1) {
        if ((start > 0 && !empty[start - 1]) || (start + length < SIZE && !empty[start + length])) continue;
        const free = empty.slice(start, start + length).filter(Boolean).length;
        if (free && free <= rackSize && anchor.slice(start, start + length).includes(true)) found.push(start);
      }
      return found;
    });
    return {
      starts,
      busy: starts.some((found) => found.length),
      fixed: line.map((cell, at) => (empty[at] ? -1 : order[marks[cell].toLowerCase().charCodeAt(0)])),
      base: line.map((cell, at) => (empty[at] ? 0 : valueOn(marks[cell]))),
      allowed: cross.map((found) => (found ? found.allowed : ANY)),
      letter: line.map((cell) => LETTER[premiums[cell]] ?? 1),
      word: line.map((cell) => WORD[premiums[cell]] ?? 1),
      side: cross.map((found) => (found ? found.points : -1)),
    };
  }

  function fits(codes, start, { fixed, allowed }) {
    for (let i = 0; i < codes.length; i += 1) {
      const mark = fixed[start + i];
      if (mark >= 0 ? mark !== codes[i] : !(allowed[start + i] & (1 << codes[i]))) return false;
    }
    return true;
  }

  function weigh(codes, start, table, counts, line) {
    const left = counts.slice();
    const blankAt = alphabet.length;
    const tiles = [];
    let main = 0;
    let factor = 1;
    let side = 0;
    for (let i = 0; i < codes.length; i += 1) {
      const at = start + i;
      const code = codes[i];
      if (table.fixed[at] >= 0) {
        main += table.base[at];
        continue;
      }
      const blank = !left[code];
      if (blank && !left[blankAt]) return null;
      left[blank ? blankAt : code] -= 1;
      const points = blank ? 0 : worth[code] * table.letter[at];
      main += points;
      factor *= table.word[at];
      if (table.side[at] >= 0) side += (table.side[at] + points) * table.word[at];
      tiles.push({ at: line[at], letter: alphabet[code], blank });
    }
    return { tiles, left, points: main * factor + side + (tiles.length === RACK ? ALL_TILES : 0) };
  }

  function movesOf(view, level, ctx) {
    const marks = [...view.board];
    const counts = new Array(alphabet.length + 1).fill(0);
    for (const letter of view.rack) counts[letter === BLANK ? alphabet.length : order[letter.charCodeAt(0)]] += 1;
    const blanks = counts[alphabet.length];
    const inHand = maskOf(view.rack.filter((letter) => letter !== BLANK).join(''));
    const first = view.board === EMPTY.repeat(CELLS);
    const groups = vocabulary(level, view.extra);
    const moves = [];
    for (const index of ctx.random.shuffle(lines.map((_, at) => at)).slice(0, first ? lines.length : level.lines)) {
      if (ctx.left() < SPARE_MS) break;
      const line = lines[index];
      const table = studyLine(marks, line, crossings(marks, line, index < SIZE ? SIZE : 1, view.extra, level.crosses), first, view.rack.length);
      if (!table.busy) continue;
      const mask = inHand | maskOf(line.filter((cell) => marks[cell] !== EMPTY).map((cell) => marks[cell].toLowerCase()).join(''));
      for (const { endings, stems, tails, roots, common } of groups) {
        if (lacks(common & ~mask, blanks)) continue;
        const usable = endings.flatMap((_, at) => (lacks(tails[at] & ~mask, blanks) ? [] : [at]));
        for (let i = 0; usable.length && i < stems.length; i += 1) {
          if (roots[i] & ~mask && lacks(roots[i] & ~mask, blanks)) continue;
          for (const at of usable) {
            const length = stems[i].length + endings[at].length;
            if (length > level.longest || !table.starts[length]?.length || lacks((roots[i] | tails[at]) & ~mask, blanks)) continue;
            const word = stems[i] + endings[at];
            const codes = Array.from({ length }, (_, place) => order[word.charCodeAt(place)]);
            for (const start of table.starts[length]) {
              const move = fits(codes, start, table) && weigh(codes, start, table, counts, line);
              if (move) moves.push(move);
            }
          }
        }
      }
    }
    return moves;
  }

  function keep(left, bag) {
    const blank = left[alphabet.length];
    let value = blank * 22 + (left[order['s'.charCodeAt(0)]] ? 5 : 0);
    let vowels = 0;
    let others = 0;
    let pending = blank;
    for (let code = 0; code < alphabet.length; code += 1) if (left[code]) {
      pending += left[code] * worth[code];
      value -= (left[code] - 1) * 3 + (worth[code] >= 7 ? 3 : 0);
      if (VOWELS.includes(alphabet[code])) vowels += left[code];
      else others += left[code];
    }
    if (!bag) return pending ? -2 * pending : 12;
    return value - Math.abs(vowels - others) * 1.6;
  }

  function change(view) {
    if (!view.legal.exchange) return { type: 'pass' };
    const spare = view.rack.filter((letter, at) => letter !== BLANK && (valueOf(letter) > 2 || view.rack.indexOf(letter) !== at));
    return { type: 'exchange', tiles: spare.length ? spare : view.rack.slice(0, 3) };
  }

  function decide(view, seat, ctx) {
    if (view.phase === 'vote') return { action: { type: 'vote', choice: 'pass' }, hard: 0 };
    ctx.propose({ type: 'pass' });
    const level = LEVELS[ctx.level] ?? LEVELS.hard;
    const moves = movesOf(view, level, ctx).map((move) => ({ ...move, value: move.points + (level.wise ? keep(move.left, view.bag) : 0) })).sort((a, b) => a.value - b.value);
    if (!moves.length) return { action: change(view), hard: 0, nodes: 0 };
    const share = level.from + ((level.to - level.from) * ctx.random.int(1001)) / 1000;
    const { tiles } = moves[Math.round(share * (moves.length - 1))];
    return { action: { type: 'play', tiles }, hard: 0, nodes: moves.length };
  }

  defineBot('cruzadas', {
    options: (view) => (view.phase === 'vote' ? [{ type: 'vote', choice: 'pass' }] : [{ type: 'pass' }]),
    decide,
  });
})();
