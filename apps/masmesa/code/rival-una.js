(() => {
  const { COLORS, WILD, colorOf, faceOf, isWild, isNumber, without, countColor, pointsOf } = Una;
  const LEVELS = {
    easy: { careless: 100, forgets: 5, misses: 60 },
    normal: { careless: 50, forgets: 12, misses: 30 },
    hard: { careless: 0, forgets: 0, misses: 10 },
  };
  const WINS = 1e6;
  const PER_CARD = 4;
  const PER_COLOR = 1.6;
  const PER_POINT = 0.15;
  const KEEP_WILD = 12;
  const SPEND_WILD = 2;
  const HURRY = 14;
  const NEAR_END = 3;
  const PER_SWAPPED = 2.5;
  const STUCK = 10;
  const NO_MATCH = 0.78;
  const SUSPICION = 0.72;

  const isPlay = ({ type }) => type === 'play';
  const inPlay = ({ active, place }) => active && place === null;
  const sitting = (view) => view.players.map(inPlay);

  function best(list, valueOf, ctx) {
    const values = list.map(valueOf);
    const top = Math.max(...values);
    return ctx.random.pick(list.filter((_item, index) => values[index] === top));
  }

  function lightestRival(view, seat, ctx) {
    const rivals = view.players.flatMap((player, other) => (other !== seat && inPlay(player) ? [other] : []));
    return best(rivals, (other) => -view.players[other].count, ctx);
  }

  function handChange(view, seat, cards, left, options) {
    if (!options.hands || !['7', '0'].includes(faceOf(cards[0]))) return 0;
    const counts = view.players.filter((player, other) => other !== seat && inPlay(player)).map(({ count }) => count);
    const received = faceOf(cards[0]) === '7' ? Math.min(...counts) : view.players[Una.follow(sitting(view), seat, -view.direction)].count;
    return PER_SWAPPED * (left - received);
  }

  function valueOf(view, seat, cards, ctx) {
    const { options } = ctx;
    const rest = without(view.hand, cards);
    if (!rest.length) return WINS;
    const [first] = cards;
    const color = colorOf(cards[cards.length - 1]);
    let value = ctx.random.int(4) / 2 + cards.length * PER_CARD + handChange(view, seat, cards, rest.length, options);
    if (isWild(first)) value -= view.hand.length > 2 ? KEEP_WILD : SPEND_WILD;
    else value += PER_COLOR * countColor(rest, color) + (options.final === 200 || options.final === 500 ? PER_POINT * pointsOf(first) : 0);
    if (!isNumber(first) && faceOf(first) !== WILD) value += view.players[view.next].count < NEAR_END ? HURRY : 1;
    if (!options.end && rest.every((card) => !isNumber(card))) value -= STUCK;
    return value;
  }

  function complete(view, seat, cards, ctx) {
    const rest = without(view.hand, cards);
    const action = { type: 'play', cards };
    if (isWild(cards[0])) action.color = best(COLORS, (color) => countColor(rest, color), ctx);
    else if (ctx.options.hands && faceOf(cards[0]) === '7' && rest.length) action.with = lightestRival(view, seat, ctx);
    return action;
  }

  function leavingBestColor([first, ...others], hand) {
    return [first, ...others.sort((one, other) => countColor(hand, colorOf(one)) - countColor(hand, colorOf(other)))];
  }

  function carefully(view, seat, ctx) {
    const plays = view.legal.filter(isPlay);
    if (plays.length) {
      const ways = [...new Map(plays.map(({ cards }) => [cards.join(), leavingBestColor(cards, view.hand)])).values()];
      return complete(view, seat, best(ways, (cards) => valueOf(view, seat, cards, ctx), ctx), ctx);
    }
    if (view.claim && 1 - NO_MATCH ** view.claim.count > SUSPICION) return { type: 'challenge' };
    return view.legal.find(({ type }) => type !== 'challenge');
  }

  function carelessly(view, ctx) {
    const plays = view.legal.filter(isPlay);
    if (view.claim && (!plays.length || ctx.random.int(2))) return { type: ctx.random.int(4) ? 'draw' : 'challenge' };
    if (!plays.length) return view.legal[0];
    const { cards } = ctx.random.pick([...new Map(plays.map((play) => [play.cards.join(), play])).values()]);
    return ctx.random.pick(plays.filter((play) => play.cards.join() === cards.join()));
  }

  function decide(view, seat, ctx) {
    if (view.legal.length === 1) return { action: view.legal[0], hard: 0 };
    const { careless, forgets } = LEVELS[ctx.level];
    const action = ctx.random.int(100) < careless ? carelessly(view, ctx) : carefully(view, seat, ctx);
    const calls = ctx.options.call !== 'off' && isPlay(action) && view.hand.length - action.cards.length === 1 && !(forgets && ctx.random.int(forgets) === 0);
    return { action: calls ? { ...action, call: true } : action, hard: 0, nodes: view.legal.length };
  }

  function react(view, seat, ctx) {
    const silent = view.alone.filter(({ called }) => !called).map((item) => item.seat);
    const others = silent.filter((other) => other !== seat);
    if ((!view.jump && !silent.length) || ctx.random.int(100) < LEVELS[ctx.level].misses) return null;
    if (view.jump) return { type: 'jump', card: view.jump[0], call: true };
    return silent.includes(seat) ? { type: 'call' } : { type: 'catch', seat: ctx.random.pick(others) };
  }

  defineBot('una', { options: (view) => view.legal, decide, react });
})();
