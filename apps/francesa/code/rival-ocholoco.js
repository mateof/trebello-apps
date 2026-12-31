{
  const { SUITS, suitOf, rankOf } = Mesa52;
  const LEVELS = {
    easy: { sims: 24, slip: 0.8, loss: 0.3, recalls: false, forgets: 5 },
    normal: { sims: 260, slip: 0.3, loss: 0.08, recalls: false },
    hard: { sims: 2600, slip: 0, loss: 0, recalls: true },
  };
  const SPARE_MS = 12;
  const LONGEST = 260;
  const WAVES = 4;

  const suitIn = (card) => ((card % 52) / 13) | 0;
  const rankIn = (card) => (card % 13) + 1;
  const cardOf = (name) => SUITS.indexOf(suitOf(name)) * 13 + rankOf(name) - 1 + (name.endsWith('b') ? 52 : 0);
  const NAMES = ['', 'b'].flatMap((mark) => [...SUITS].flatMap((suit) => Mesa52.RANKS.map((rank) => suit + rank + mark)));

  let mark = 1;
  function roll(n) {
    mark ^= mark << 13;
    mark ^= mark >>> 17;
    mark ^= mark << 5;
    return ((mark & 65535) * n) >>> 16;
  }

  function shuffle(cards) {
    for (let i = cards.length - 1; i > 0; i -= 1) {
      const j = roll(i + 1);
      const held = cards[i];
      cards[i] = cards[j];
      cards[j] = held;
    }
    return cards;
  }

  const fits = (game, card) => {
    const rank = rankIn(card);
    if (game.pending) return rank === 2;
    return rank === 8 || suitIn(card) === game.suit || rank === rankIn(game.top);
  };

  function step(game, times) {
    for (let i = 0; i < times; i += 1) do game.turn = (game.turn + game.way + game.seats) % game.seats;
    while (game.out[game.turn]);
  }

  function take(game, seat, count) {
    for (let i = 0; i < count; i += 1) {
      if (!game.stock.length) {
        if (!game.pile.length) return;
        game.stock = shuffle(game.pile);
        game.pile = [];
      }
      game.hands[seat].push(game.stock.pop());
    }
  }

  function bestSuit(hand) {
    const many = [0, 0, 0, 0];
    for (const card of hand) if (rankIn(card) !== 8) many[suitIn(card)] += 1;
    let best = roll(4);
    for (let suit = 0; suit < 4; suit += 1) if (many[suit] > many[best]) best = suit;
    return best;
  }

  function lay(game, card, suit) {
    const { rules, turn: seat } = game;
    const hand = game.hands[seat];
    hand.splice(hand.indexOf(card), 1);
    game.pile.push(game.top);
    game.top = card;
    const rank = rankIn(card);
    game.suit = rank === 8 ? suit : suitIn(card);
    if (!hand.length) {
      game.winner = seat;
      return;
    }
    let times = 1;
    if (rank === 2 && rules.two) game.pending += 2;
    if (rank === 1 && rules.ace) {
      game.way = -game.way;
      if (game.alive === 2) times = 2;
    }
    if (rank === 11 && rules.jack) times = 2;
    step(game, times);
  }

  function pickCard(game, hand, only) {
    let most = -1e9;
    let chosen = -1;
    const next = (game.turn + game.way + game.seats) % game.seats;
    const hurry = game.hands[next].length < 3;
    for (let i = 0; i < hand.length; i += 1) {
      const card = hand[i];
      if ((only >= 0 && card !== only) || !fits(game, card)) continue;
      const rank = rankIn(card);
      let value = roll(6);
      if (rank === 8) value -= hand.length > 2 ? 14 : 2;
      else for (const other of hand) if (suitIn(other) === suitIn(card)) value += 2;
      if ((rank === 2 && game.rules.two) || (rank === 11 && game.rules.jack)) value += hurry ? 14 : 1;
      if (value > most) {
        most = value;
        chosen = card;
      }
    }
    return chosen;
  }

  function drawTurn(game) {
    const { turn } = game;
    if (game.pending) {
      take(game, turn, game.pending);
      game.pending = 0;
      step(game, 1);
      return;
    }
    const hand = game.hands[turn];
    for (let tries = 0; tries < 12; tries += 1) {
      const before = hand.length;
      take(game, turn, 1);
      if (hand.length === before) {
        game.stuck += 1;
        break;
      }
      const card = hand[hand.length - 1];
      if (fits(game, card)) {
        lay(game, card, bestSuit(hand));
        return;
      }
      if (game.rules.draw === 'one') break;
    }
    step(game, 1);
  }

  function playOn(game) {
    for (let move = 0; game.winner < 0 && move < LONGEST && game.stuck < 12; move += 1) {
      const hand = game.hands[game.turn];
      const card = pickCard(game, hand, -1);
      if (card < 0) drawTurn(game);
      else lay(game, card, bestSuit(hand));
    }
  }

  const valueOf = (rules, card) => {
    const rank = rankIn(card);
    if (rank === 8) return 50;
    return (rank === 2 && rules.two) || (rank === 11 && rules.jack) || (rank === 1 && rules.ace) ? 20 : Math.min(10, rank);
  };

  function judge(game, seat, totals) {
    const count = (who) => game.hands[who].reduce((total, card) => total + valueOf(game.rules, card), 0);
    const { winner, rules } = game;
    if (winner < 0) return 0.3;
    if (!rules.target) return winner === seat ? 1 : 0;
    const won = game.hands.reduce((total, _hand, who) => total + (who === winner ? 0 : count(who)), 0);
    const after = totals[winner] + won;
    if (winner === seat) return after >= rules.target ? 1 : 0.55 + 0.4 * (after / rules.target);
    return after >= rules.target ? 0 : 0.35 * (1 - after / rules.target);
  }

  function tableFor(view, seat, memory, level) {
    const top = cardOf(view.top);
    const mine = view.hand.map(cardOf);
    const seen = level.recalls && memory ? memory.seen.filter((card) => card !== top && !mine.includes(card)) : [];
    const pool = [];
    for (let card = 0; card < 52 * view.decks; card += 1) if (card !== top && !mine.includes(card) && !seen.includes(card)) pool.push(card);
    const lacks = level.recalls && memory ? memory.lacks : view.players.map(() => 0);
    return () => {
      const cards = shuffle(pool.slice());
      const hands = view.players.map(({ cards: count }, who) => {
        if (who === seat) return mine.slice();
        const hand = [];
        for (let i = cards.length - 1; i >= 0 && hand.length < count; i -= 1) if (!(lacks[who] & (1 << suitIn(cards[i])))) hand.push(...cards.splice(i, 1));
        while (hand.length < count && cards.length) hand.push(cards.pop());
        return hand;
      });
      const stock = cards.splice(0, view.stock);
      const out = view.players.map(({ left }) => left);
      return { rules: view.options, seats: hands.length, alive: out.filter((gone) => !gone).length, out, hands, stock, pile: cards.concat(seen), top, suit: SUITS.indexOf(view.suit), way: view.direction, pending: view.pending, turn: seat, winner: -1, stuck: 0 };
    };
  }

  const copy = (game) => ({ ...game, hands: game.hands.map((hand) => hand.slice()), stock: game.stock.slice(), pile: game.pile.slice() });

  function worthNaming(view, seat, memory) {
    const many = SUITS.map((suit) => view.hand.filter((card) => rankOf(card) !== 8 && suitOf(card) === suit).length);
    const most = Math.max(...many);
    let next = seat;
    do next = (next + view.direction + view.players.length) % view.players.length;
    while (view.players[next].left && next !== seat);
    const lacks = memory?.lacks?.[next] ?? 0;
    return (suit) => many[SUITS.indexOf(suit)] === most || (lacks & (1 << SUITS.indexOf(suit))) !== 0;
  }

  function rootsOf(view, names = () => true) {
    return view.legal.flatMap((option) => {
      if (option.type === 'draw') return [{ action: { type: 'draw' }, play: drawTurn }];
      if (option.type === 'pass') return [{ action: { type: 'pass' }, play: (game) => step(game, 1) }];
      const card = cardOf(option.card);
      return (option.suits?.filter(names) ?? [null]).map((suit) => ({ action: { type: 'play', card: option.card, ...(suit ? { suit } : {}) }, play: (game) => lay(game, card, SUITS.indexOf(suit)) }));
    });
  }

  function options(view) {
    if (view.phase === 'between') return [{ type: 'continue' }];
    const call = view.options.call && view.hand.length === 2;
    return rootsOf(view).map(({ action }) => (call && action.type === 'play' ? { ...action, call: true } : action));
  }

  function remember(memory, events, view) {
    const fresh = () => ({ round: view.round, seen: [], lacks: view.players.map(() => 0) });
    let kept = memory?.round === view.round ? memory : fresh();
    let suit = memory?.suit ?? view.suit;
    for (const event of events) {
      if (event.type === 'round') kept = fresh();
      else if (event.type === 'open') suit = suitOf(event.card);
      else if (event.type === 'reshuffle') kept.seen = [];
      else if (event.type === 'play') {
        kept.seen.push(cardOf(event.card));
        suit = event.suit;
      } else if (event.type === 'draw') kept.lacks[event.seat] = event.why === 'turn' ? 1 << SUITS.indexOf(suit) : 0;
    }
    return { ...kept, suit };
  }

  defineBot('ocholoco', {
    levels: LEVELS,
    options,
    remember,
    decide(view, seat, ctx) {
      const level = LEVELS[ctx.level];
      const forgets = level.forgets && ctx.random.int(level.forgets) === 0;
      const finish = (action) => (view.options.call && view.hand.length === 2 && action.type === 'play' && !forgets ? { ...action, call: true } : action);
      const actions = options(view);
      if (actions.length === 1) return { action: view.phase === 'between' ? actions[0] : finish(actions[0]), hard: 0 };
      mark = 1 + ctx.random.int(2147483646);
      const deal = tableFor(view, seat, ctx.memory, level);
      const all = rootsOf(view, worthNaming(view, seat, level.recalls ? ctx.memory : null)).map((root) => ({ ...root, total: 0, squares: 0, runs: 0, value: 0 }));
      let alive = all;
      let nodes = 0;
      for (let wave = 1; wave <= WAVES && alive.length > 1; wave += 1) {
        do {
          const world = deal();
          for (const root of alive) {
            const game = copy(world);
            root.play(game);
            playOn(game);
            const value = judge(game, seat, view.totals);
            root.total += value;
            root.squares += value * value;
            root.runs += 1;
            nodes += 1;
          }
        } while (nodes < (level.sims * wave) / WAVES && ctx.left() > SPARE_MS);
        for (const root of alive) root.value = root.total / root.runs;
        alive.sort((one, other) => other.value - one.value);
        const [top] = alive;
        ctx.propose(finish(top.action));
        const noise = ({ total, squares, runs }) => Math.max(0, squares / runs - (total / runs) ** 2);
        alive = alive.filter((root) => root.value >= top.value - 2.5 * Math.sqrt((noise(root) + noise(top)) / root.runs));
      }
      return { action: finish(ctx.bots.choose(all.map(({ action, value }) => ({ action, value })), ctx, { slip: level.slip, loss: level.loss })), hard: 0, nodes, depth: 1 };
    },
  });
}
