var Rival52 = (() => {
  const { suitOf, height } = Mesa52;
  const SUITS = Mesa52.SUITS.join('');
  const ALL = 8191;
  const NAMES = [...SUITS].flatMap((suit) => Array.from({ length: 13 }, (_, power) => suit + (power === 12 ? 1 : power + 2)));
  const SPARE_MS = 12;
  const TRIES = 10;
  const WAVES = 4;
  const DOUBT = 2.5;

  const table = (make) => Array.from({ length: ALL + 1 }, (_, mask) => make(mask));
  const TOP = table((mask) => 31 - Math.clz32(mask));
  const LOW = table((mask) => 31 - Math.clz32(mask & -mask));
  const COUNT = [0];
  for (let mask = 1; mask <= ALL; mask += 1) COUNT.push(COUNT[mask >> 1] + (mask & 1));
  const OVER = Array.from({ length: 13 }, (_, power) => ALL & ~((2 << power) - 1));

  const cardOf = (name) => SUITS.indexOf(suitOf(name)) * 13 + height(name) - 2;
  const suitFrom = (card) => (card / 13) | 0;
  const list = (count, value = 0) => new Array(count).fill(value);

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

  function put(hands, seat, card) {
    const suit = suitFrom(card);
    hands[seat * 4 + suit] |= 1 << (card - suit * 13);
  }

  function take(hands, seat, card) {
    const suit = suitFrom(card);
    hands[seat * 4 + suit] &= ~(1 << (card - suit * 13));
  }

  const can = [0, 0, 0, 0];
  function legal(game) {
    const { hands, led, locked } = game;
    const at = game.turn * 4;
    for (let suit = 0; suit < 4; suit += 1) can[suit] = hands[at + suit];
    if (game.placed) {
      const mine = can[led];
      if (mine) {
        can[0] = can[1] = can[2] = can[3] = 0;
        can[led] = mine;
      } else if (game.clean && game.first && ((can[0] & ~1024) | can[2] | can[3])) {
        can[1] = 0;
        can[0] &= ~1024;
      }
      return can;
    }
    if (!game.broken) {
      let rest = 0;
      for (let suit = 0; suit < 4; suit += 1) if (suit !== locked) rest |= can[suit];
      if (rest) can[locked] = 0;
    }
    return can;
  }

  function lay(game, card) {
    const { turn: seat, trump } = game;
    const suit = suitFrom(card);
    const power = card - suit * 13;
    const bit = 1 << power;
    game.hands[seat * 4 + suit] &= ~bit;
    game.gone[suit] |= bit;
    if (suit === game.locked) game.broken = true;
    if (!game.placed) game.led = suit;
    if (!game.placed || (suit === game.suit ? power > game.power : suit === trump)) {
      game.suit = suit;
      game.power = power;
      game.best = seat;
    }
    game.pot += game.worth(card);
    if (card === 35) game.jackIn = true;
    game.placed += 1;
    if (game.placed < 4) {
      game.turn = (seat + 1) & 3;
      return;
    }
    const { best } = game;
    game.tricks[best] += 1;
    game.points[best] += game.pot;
    if (game.jackIn) game.jack = best;
    game.placed = 0;
    game.pot = 0;
    game.jackIn = false;
    game.first = false;
    game.turn = best;
    game.left -= 1;
  }

  function anyCard(cards) {
    let left = roll(COUNT[cards[0]] + COUNT[cards[1]] + COUNT[cards[2]] + COUNT[cards[3]]);
    for (let suit = 0; suit < 4; suit += 1) {
      let mask = cards[suit];
      if (left >= COUNT[mask]) {
        left -= COUNT[mask];
        continue;
      }
      while (left) {
        mask &= mask - 1;
        left -= 1;
      }
      return suit * 13 + LOW[mask];
    }
    return -1;
  }

  const copy = (game) => ({ ...game, hands: game.hands.slice(), gone: game.gone.slice(), tricks: game.tricks.slice(), points: game.points.slice() });

  const fresh = (view) => ({ round: view.round, gone: list(4), void: list(4), trick: [], given: null });

  function remember(memory, events, view, ctx) {
    let kept = memory && memory.round <= view.round ? memory : fresh(view);
    let trick = ctx.missed ? null : kept.trick;
    for (const event of events) {
      if (event.type === 'round') {
        kept = fresh(event);
        trick = [];
      } else if (event.type === 'swapped') kept.given = { seat: (event.seat + view.shift) % 4, cards: event.gave.map(cardOf) };
      else if (event.type === 'trick') trick = [];
      else if (event.type === 'play') {
        const card = cardOf(event.card);
        put(kept.gone, 0, card);
        if (trick?.length && suitFrom(trick[0]) !== suitFrom(card)) kept.void[event.seat] |= 1 << suitFrom(trick[0]);
        trick?.push(card);
      }
    }
    if (kept.round !== view.round) kept = fresh(view);
    for (const { card } of [...view.trick, ...(view.lastTrick?.cards ?? [])]) put(kept.gone, 0, cardOf(card));
    for (const { taken = [] } of view.players) for (const card of taken) put(kept.gone, 0, cardOf(card));
    return { ...kept, trick: view.trick.map(({ card }) => cardOf(card)) };
  }

  function tableFor(view, seat, kept, recall, base) {
    const hands = list(16);
    const gone = kept.gone.map((mask) => mask & recall);
    for (const card of view.hand) put(hands, seat, cardOf(card));
    for (const { card } of [...view.trick, ...(view.lastTrick?.cards ?? [])]) put(gone, 0, cardOf(card));
    const needs = view.players.map((player) => (player.seat === seat ? 0 : player.cards));
    const given = recall === ALL ? kept.given : null;
    if (given) for (const card of given.cards) if (!(kept.gone[suitFrom(card)] & (1 << card % 13)) && needs[given.seat]) {
      put(hands, given.seat, card);
      needs[given.seat] -= 1;
    }
    const pool = [];
    for (let card = 0; card < 52; card += 1) {
      const suit = suitFrom(card);
      if (!((gone[suit] | hands[suit] | hands[4 + suit] | hands[8 + suit] | hands[12 + suit]) & (1 << card % 13))) pool.push(card);
    }
    const game = { hands, gone: list(4), trump: -1, locked: 0, clean: false, worth: () => 0, turn: view.trick[0]?.seat ?? seat, placed: 0, led: 0, suit: 0, power: 0, best: 0, pot: 0, jackIn: false, jack: -1, broken: view.broken, first: view.players.every(({ tricks }) => !tricks), tricks: view.players.map(({ tricks }) => tricks), points: view.players.map(({ points = 0 }) => points), left: Math.max(...view.players.map(({ cards }) => cards)), ...base };
    game.gone = gone;
    const broken = view.broken;
    for (const { card } of view.trick) lay(game, cardOf(card));
    game.broken = broken;
    return { game, pool, needs, voids: recall === ALL ? kept.void : list(4) };
  }

  function dealer({ game, pool, needs, voids, likely, guesses = 1 }) {
    const seats = [0, 1, 2, 3].filter((who) => needs[who]);
    const tight = seats.some((who) => voids[who]);
    const fits = list(52).map((_, card) => seats.filter((who) => !(voids[who] & (1 << suitFrom(card)))));
    const cards = pool.slice();
    const fitted = (world) => {
      const left = needs.slice();
      for (let few = 0; few <= seats.length; few += 1) for (const card of cards) {
        const able = fits[card];
        if (able.length !== few) continue;
        let room = 0;
        for (const who of able) room += left[who];
        if (!room) {
          if (few) return false;
          continue;
        }
        let pick = roll(room);
        for (const who of able) {
          pick -= left[who];
          if (pick < 0) {
            left[who] -= 1;
            put(world.hands, who, card);
            break;
          }
        }
      }
      return seats.every((who) => !left[who]);
    };
    const deal = () => {
      for (let again = 0; tight && again < TRIES; again += 1) {
        const world = copy(game);
        shuffle(cards);
        if (fitted(world)) return world;
      }
      const world = copy(game);
      shuffle(cards);
      let at = 0;
      for (const who of seats) for (let need = needs[who]; need > 0; need -= 1) put(world.hands, who, cards[at++]);
      return world;
    };
    if (!likely || guesses < 2) return deal;
    return () => {
      let best = deal();
      let top = likely(best);
      for (let more = 1; more < guesses; more += 1) {
        const world = deal();
        const value = likely(world);
        if (value > top) {
          top = value;
          best = world;
        }
      }
      return best;
    };
  }

  const spread = ({ total, squares, runs }) => Math.max(0, squares / runs - (total / runs) ** 2);

  function weigh(roots, deal, ctx, { sims, policy, judge }) {
    const all = roots.map((root) => ({ ...root, total: 0, squares: 0, runs: 0 }));
    let alive = all;
    let done = 0;
    for (let wave = 1; wave <= WAVES && alive.length > 1; wave += 1) {
      do {
        const world = deal();
        for (const root of alive) {
          const game = copy(world);
          root.play(game);
          while (game.left) lay(game, policy(game));
          const value = judge(game);
          root.total += value;
          root.squares += value * value;
          root.runs += 1;
          done += 1;
        }
      } while (done < (sims * wave) / WAVES && ctx.left() > SPARE_MS);
      for (const root of alive) root.value = root.total / root.runs;
      alive.sort((one, other) => other.value - one.value);
      const [top] = alive;
      ctx.propose(top.action);
      alive = alive.filter((root) => root.value >= top.value - DOUBT * Math.sqrt((spread(root) + spread(top)) / root.runs));
    }
    return { nodes: done, found: all.map(({ action, value }) => ({ action, value })) };
  }

  function cardRoots(game, apart = []) {
    const cards = legal(game).slice();
    const roots = [];
    for (let suit = 0; suit < 4; suit += 1) {
      const winning = game.placed && suit === game.suit ? 1 << game.power : 0;
      const known = (game.gone[suit] | game.hands[game.turn * 4 + suit]) & ~winning;
      for (let power = 0, twin = false; power < 13; power += 1) {
        const bit = 1 << power;
        const card = suit * 13 + power;
        if (!(cards[suit] & bit)) {
          if (!(known & bit)) twin = false;
          continue;
        }
        const alone = apart.includes(card);
        if (!twin || alone) roots.push({ card, action: { type: 'play', card: NAMES[card] }, play: (world) => lay(world, card) });
        twin = !alone;
      }
    }
    return roots;
  }

  function define(id, rival) {
    defineBot(id, {
      levels: rival.levels,
      options: rival.options,
      remember,
      decide(view, seat, ctx) {
        const actions = rival.options(view);
        if (actions.length === 1) return { action: actions[0], hard: 0 };
        mark = 1 + ctx.random.int(2147483646);
        const level = rival.levels[ctx.level];
        const spec = tableFor(view, seat, ctx.memory ?? fresh(view), level.recall, rival.base(view));
        const turn = { view, seat, level, spec, actions };
        const { judge, policy, roots } = rival.prepare(turn);
        const options = roots ?? cardRoots(spec.game, rival.apart);
        if (options.length === 1) return { action: options[0].action, hard: 0 };
        const { found, nodes } = weigh(options, dealer({ ...spec, guesses: level.guesses }), ctx, { sims: level.sims, policy, judge });
        return { action: ctx.bots.choose(found, ctx, { slip: level.slip, loss: level.loss }), hard: 0, nodes, depth: 1 };
      },
    });
  }

  return { ALL, TOP, LOW, COUNT, OVER, NAMES, cardOf, suitFrom, roll, put, take, legal, lay, copy, anyCard, tableFor, dealer, fresh, cardRoots, define };
})();
