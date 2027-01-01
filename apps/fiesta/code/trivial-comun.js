var Trivial = (() => {
  const THEMES = {
    all: ['geo', 'his', 'cie', 'nat', 'art', 'cin', 'dep', 'cas', 'dia'],
    world: ['geo', 'his'],
    science: ['cie', 'nat'],
    culture: ['art', 'cin'],
    sport: ['dep'],
    home: ['cas', 'dia'],
  };
  const PLANS = { kids: [0], easy: [1], mixed: [1, 1, 2, 2, 3], hard: [3, 2, 3] };
  const CLASSIC = { geo: 'g', his: 'h', cie: 'c', nat: 'c', art: 'a', cin: 'e', dep: 'd', cas: 'g', dia: 'e' };
  const FAMILY = { perPlayer: 12, total: 40, share: 0.5, question: 110, answer: 48 };
  const SECONDS = [10, 20, 30, 45];
  let bank = null;

  const isRecord = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
  const oneOf = (value, list, usual) => (list.includes(value) ? value : usual);

  function readText(packed) {
    const [, start, rest] = /^(?:([a-z])~)?(.*)$/.exec(packed);
    return `${start ? PreguntasComienzos[start] : ''}${rest}?`;
  }

  function questions() {
    if (bank) return bank;
    const repeated = PreguntasRespuestas.split('|');
    let head = '';
    bank = [Preguntas, PreguntasOtdb, PreguntasClasico].flatMap((block) => block.trim().split('\n')).map((line, id) => {
      const [own, packed, ...answers] = line.split('|');
      head = own || head;
      const category = head.slice(0, 3);
      return { id, category, level: Number(head[3]), classic: head[4] ?? CLASSIC[category], text: readText(packed), answers: answers.map((answer) => (answer[0] === '~' ? repeated[parseInt(answer.slice(1), 36)] : answer)) };
    });
    return bank;
  }

  const tidy = (value, longest) => {
    if (typeof value !== 'string') return null;
    const text = value.replace(/\s+/g, ' ').trim();
    return text.length >= 1 && text.length <= longest ? text : null;
  };

  function readFamily(entry) {
    if (!isRecord(entry) || !Array.isArray(entry.wrong) || entry.wrong.length !== 3) return null;
    const text = tidy(entry.text, FAMILY.question);
    const answers = [entry.right, ...entry.wrong].map((answer) => tidy(answer, FAMILY.answer));
    if (!text || answers.includes(null) || new Set(answers.map((answer) => answer.toLowerCase())).size !== 4) return null;
    return { id: null, category: oneOf(entry.category, THEMES.all, 'dia'), text, answers };
  }

  function addFamily(family, sent, theme) {
    const read = sent.slice(0, FAMILY.perPlayer).map(readFamily).filter((entry) => entry && THEMES[theme].includes(entry.category));
    for (const entry of read) if (family.length < FAMILY.total && !family.some(({ text }) => text.toLowerCase() === entry.text.toLowerCase())) family.push(entry);
  }

  const isSeen = (seen) => typeof seen === 'string' && seen.length <= Math.ceil(questions().length / 4) && /^[0-9a-f]*$/.test(seen);

  function mergeSeen(a, b) {
    return Array.from({ length: Math.max(a.length, b.length) }, (_, i) => (parseInt(a[i] ?? '0', 16) | parseInt(b[i] ?? '0', 16)).toString(16)).join('');
  }

  const wasSeen = (seen, id) => ((parseInt(seen[id >> 2] ?? '0', 16) >> (id & 3)) & 1) === 1;
  const kindOf = ({ text }) => text.split(' ').slice(0, 4).join(' ');

  function countKind(kinds, question) {
    kinds[kindOf(question)] = (kinds[kindOf(question)] ?? 0) + 1;
  }

  function pickByKind(list, kinds, ctx) {
    const fewest = Math.min(...list.map((question) => kinds[kindOf(question)] ?? 0));
    const fresh = list.filter((question) => (kinds[kindOf(question)] ?? 0) === fewest);
    return fresh[ctx.random.int(fresh.length)];
  }

  function nearLevel(list, wanted) {
    const closest = Math.min(...list.map((question) => Math.abs(question.level - wanted)));
    return list.filter((question) => Math.abs(question.level - wanted) === closest);
  }

  function deal({ id, category, text, answers }, ctx) {
    const order = ctx.random.shuffle([0, 1, 2, 3]);
    return { id, category, text, options: order.map((at) => answers[at]), correct: order.indexOf(0) };
  }

  return { THEMES, PLANS, CLASSIC, FAMILY, SECONDS, isRecord, oneOf, questions, addFamily, isSeen, mergeSeen, wasSeen, countKind, pickByKind, nearLevel, deal };
})();
