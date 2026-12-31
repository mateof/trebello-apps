var Bazas = (() => {
  const SUITS = 'oceb';
  const RANKS = [2, 4, 5, 6, 7, 10, 11, 12, 3, 1];
  const WORTH = [0, 0, 0, 0, 0, 2, 3, 4, 10, 11];
  const NAMES = [...SUITS].flatMap((suit) => RANKS.map((rank) => suit + rank));
  const ALL = 1023;
  const SWAPS = ['none', 'seven', 'seven_two'];
  const MELDS = ['kings', 'knights'];
  const TWO = 1;
  const SEVEN = 1 << 4;
  const KNIGHT = 1 << 6;
  const KING = 1 << 7;
  const PAIR = KNIGHT | KING;
  const HUGE = 0b1100000000;
  const TRUMP_COST = 25;
  const PAIR_COST = 60;
  const SPARE_MS = 12;
  const TRIES = 12;
  const WAVES = 4;
  const DOUBT = 2.5;

  const table = (make) => Array.from({ length: ALL + 1 }, (_, mask) => make(mask));
  const TOP = table((mask) => 31 - Math.clz32(mask));
  const LOW = table((mask) => 31 - Math.clz32(mask & -mask));
  const COUNT = [0];
  for (let mask = 1; mask <= ALL; mask += 1) COUNT.push(COUNT[mask >> 1] + (mask & 1));
  const OVER = RANKS.map((_, power) => ALL & ~((2 << power) - 1));
  const COST = WORTH.map((worth, power) => worth * 10 + power);

  const suitOf = (name) => SUITS.indexOf(name[0]);
  const cardOf = (name) => suitOf(name) * 10 + RANKS.indexOf(Number(name.slice(1)));
  const suitFrom = (card) => (card / 10) | 0;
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
    hands[seat * 4 + suit] |= 1 << (card - suit * 10);
  }

  const can = [0, 0, 0, 0];
  function legal(game) {
    const { hands, led, trump, suit, rule } = game;
    const at = game.turn * 4;
    for (let i = 0; i < 4; i += 1) can[i] = hands[at + i];
    if (!game.placed || !rule) return can;
    const mine = can[led];
    let only = mine;
    let from = led;
    if (mine) only = (rule > 1 && suit === led && mine & OVER[game.power]) || mine;
    else {
      from = trump;
      only = rule > 1 ? (suit === trump ? can[trump] & OVER[game.power] : can[trump]) : 0;
      if (!only) return can;
    }
    can[0] = can[1] = can[2] = can[3] = 0;
    can[from] = only;
    return can;
  }

  function lay(game, card) {
    const { turn: seat, trump } = game;
    const suit = suitFrom(card);
    const power = card - suit * 10;
    const bit = 1 << power;
    game.hands[seat * 4 + suit] &= ~bit;
    game.gone[suit] |= bit;
    game.pot += WORTH[power];
    if (!game.placed) game.led = suit;
    if (!game.placed || (suit === game.suit ? power > game.power : suit === trump)) {
      game.suit = suit;
      game.power = power;
      game.best = seat;
    }
    game.placed += 1;
    if (game.placed < game.count) game.turn = game.next[seat];
    else gather(game);
  }

  function gather(game) {
    const { hands, stock, trump, best: seat, side } = game;
    const at = seat * 4;
    const mine = side[seat];
    game.points[mine] += game.pot;
    game.tricks[seat] += 1;
    game.placed = 0;
    game.pot = 0;
    game.turn = seat;
    if (game.goal && game.points[mine] >= game.goal) {
      game.champion = mine;
      return;
    }
    if (stock.length) {
      let who = seat;
      do {
        put(hands, who, stock.pop());
        who = game.next[who];
      } while (who !== seat);
      if (!stock.length) game.rule = game.end;
    } else if (!(hands[at] | hands[at + 1] | hands[at + 2] | hands[at + 3])) {
      game.points[mine] += game.last;
      game.closer = mine;
      game.over = true;
      if (game.goal && game.points[mine] >= game.goal) game.champion = mine;
      return;
    }
    while (game.swap > 0 && stock.length) {
      const face = stock[0] - trump * 10;
      const gives = face > 4 ? SEVEN : game.swap > 1 && face > 0 ? TWO : 0;
      if (!(gives & hands[at + trump])) break;
      hands[at + trump] ^= gives | (1 << face);
      stock[0] = trump * 10 + LOW[gives];
    }
    if (game.melder[seat]) meld(game, seat);
  }

  function meld(game, seat) {
    const { hands, trump } = game;
    const at = seat * 4;
    const mine = game.side[seat];
    if (game.fours && hands[at] & hands[at + 1] & hands[at + 2] & hands[at + 3] & PAIR) {
      game.champion = mine;
      return;
    }
    let found = -1;
    for (let suit = 0; suit < 4; suit += 1) if ((hands[at + suit] & PAIR) === PAIR && !(game.sung & (1 << suit)) && (found < 0 || suit === trump)) found = suit;
    if (found < 0) return;
    game.sung |= 1 << found;
    game.points[mine] += found === trump ? 40 : 20;
    if (game.goal && game.points[mine] >= game.goal) game.champion = mine;
  }

  function anyCard(cards) {
    let left = roll(COUNT[cards[0]] + COUNT[cards[1]] + COUNT[cards[2]] + COUNT[cards[3]]);
    for (let suit = 0; ; suit += 1) {
      let mask = cards[suit];
      const count = COUNT[mask];
      if (left >= count) {
        left -= count;
        continue;
      }
      while (left) {
        mask &= mask - 1;
        left -= 1;
      }
      return suit * 10 + LOW[mask];
    }
  }

  function cheapest(game, cards) {
    let least = 1e9;
    let card = -1;
    const saves = game.melder[game.turn];
    for (let suit = 0; suit < 4; suit += 1) {
      const mask = cards[suit];
      if (!mask) continue;
      const power = LOW[mask];
      let cost = COST[power];
      if (suit === game.trump) cost += TRUMP_COST;
      if (saves && (power === 6 || power === 7) && !(game.gone[suit] & PAIR) && !(game.sung & (1 << suit))) cost += PAIR_COST;
      if (cost < least) {
        least = cost;
        card = suit * 10 + power;
      }
    }
    return card;
  }

  function richest(game, cards) {
    let most = 0;
    let card = -1;
    for (let suit = 0; suit < 4; suit += 1) {
      if (suit === game.trump || !cards[suit]) continue;
      const power = TOP[cards[suit]];
      if (WORTH[power] > most) {
        most = WORTH[power];
        card = suit * 10 + power;
      }
    }
    return card;
  }

  function opening(game, cards) {
    if (!game.rule) return cheapest(game, cards);
    const { gone, trump } = game;
    const trumps = ALL & ~(gone[trump] | cards[trump]);
    let most = 0;
    let card = -1;
    for (let suit = 0; suit < 4; suit += 1) {
      const mask = cards[suit];
      if (!mask) continue;
      const power = TOP[mask];
      const others = ALL & ~(gone[suit] | mask);
      if (others & OVER[power]) continue;
      const good = suit === trump ? (trumps && COUNT[mask] * (game.count - 1) >= COUNT[trumps] ? 5 : 0) : !trumps || COUNT[others] >= game.count ? 1 + WORTH[power] : 0;
      if (good > most) {
        most = good;
        card = suit * 10 + power;
      }
    }
    return card < 0 ? cheapest(game, cards) : card;
  }

  function sensible(game, calm) {
    const cards = legal(game);
    if (!calm && !roll(12)) return anyCard(cards);
    if (!game.placed) return opening(game, cards);
    const { suit, power, trump, turn, camp, pot } = game;
    const last = game.placed === game.count - 1;
    if (camp[game.best] === camp[turn]) {
      const safe = last || (suit === trump ? power > 6 : game.rule && !(OVER[power] & ~(game.gone[suit] | game.hands[turn * 4 + suit])));
      const gift = safe ? richest(game, cards) : -1;
      return gift < 0 ? cheapest(game, cards) : gift;
    }
    const over = cards[suit] & OVER[power];
    if (over && suit !== trump) {
      const top = TOP[over];
      if (last || game.rule || !roll(3)) return suit * 10 + top;
      const low = LOW[over];
      if (pot + WORTH[low] > 0 && low < 8) return suit * 10 + low;
    }
    const trumps = suit === trump ? over : cards[trump];
    if (trumps) {
      const low = LOW[trumps];
      if (pot >= 10 || (pot > 1 && low < 5) || (last && pot > 3 && low < 8)) return trump * 10 + low;
    }
    return cheapest(game, cards);
  }

  const copy = (game) => ({ ...game, hands: game.hands.slice(), gone: game.gone.slice(), points: game.points.slice(), tricks: game.tricks.slice(), stock: game.stock.slice() });

  function fresh(view) {
    const { round, players } = view;
    return { round, gone: list(4), held: list(players.length * 4), tops: list(players.length * 4, 9), trick: [], shut: !view.stock };
  }

  function remember(memory, events, view, ctx) {
    let kept = memory ?? fresh(view);
    const trump = view.trump ? suitOf(view.trump.suit) : -1;
    let trick = ctx.missed ? null : kept.trick;
    const lower = (at, power) => {
      kept.tops[at] = Math.min(kept.tops[at], power);
    };
    for (const event of events) {
      if (event.type === 'round') {
        kept = fresh({ ...view, round: event.round, stock: view.players.length === 4 && view.game === 'tute' ? 0 : 1 });
        trick = [];
      } else if (event.type === 'trick') trick = [];
      else if (event.type === 'swap') put(kept.held, event.seat, cardOf(event.took));
      else if (event.type === 'draw' && event.card) {
        put(kept.held, event.seat, cardOf(event.card));
        kept.shut = true;
      } else if (event.type === 'declare' && SUITS.includes(event.meld)) kept.held[event.seat * 4 + suitOf(event.meld)] |= PAIR;
      else if (event.type === 'play') {
        const card = cardOf(event.card);
        const suit = suitFrom(card);
        const power = card - suit * 10;
        const at = event.seat * 4;
        const rule = ruleOf(view, kept.shut);
        if (trick?.length && rule) {
          const led = suitFrom(trick[0]);
          const best = trick.reduce((top, other) => (suitFrom(other) === suitFrom(top) ? Math.max(other, top) : suitFrom(other) === trump ? other : top));
          const over = suitFrom(best);
          const below = best - over * 10 - 1;
          if (suit === led) {
            if (rule > 1 && over === led && card < best) lower(at + led, below);
          } else {
            lower(at + led, -1);
            if (rule > 1 && (suit !== trump || (over === trump && card < best))) lower(at + trump, over === trump ? below : -1);
          }
        }
        kept.gone[suit] |= 1 << power;
        kept.held[at + suit] &= ~(1 << power);
        trick?.push(card);
      }
    }
    if (kept.round !== view.round) kept = fresh(view);
    for (const { card } of [...view.trick, ...(view.lastTrick?.cards ?? [])]) put(kept.gone, 0, cardOf(card));
    return { ...kept, trick: view.trick.map(({ card }) => cardOf(card)), shut: !view.stock };
  }

  function ruleOf(view, shut) {
    if (view.game === 'brisca') return 0;
    if (view.game === 'pocha') return view.options.strict ? 2 : 1;
    return view.game === 'tute' && !shut ? 0 : 2;
  }

  function tableFor(view, seat, kept, recall) {
    const { players, order, trick } = view;
    const seats = players.length;
    const trump = view.trump ? suitOf(view.trump.suit) : -1;
    const hands = list(seats * 4);
    const gone = [0, 1, 2, 3].map((suit) => kept.gone[suit] & (suit === trump ? recall && ALL : recall));
    const seen = list(4);
    const next = list(seats);
    for (const card of view.hand) put(hands, seat, cardOf(card));
    for (const { card } of [...trick, ...(view.lastTrick?.cards ?? [])]) put(gone, 0, cardOf(card));
    for (const card of view.removed ?? []) put(seen, 0, cardOf(card));
    order.forEach((who, index) => {
      next[who] = order[(index + 1) % order.length];
    });
    const face = view.trump?.card ? cardOf(view.trump.card) : -1;
    const stock = view.stock && view.game !== 'pocha' ? [face] : [];
    const held = kept.held.slice();
    if (face >= 0) {
      if (view.trump.seat === null) put(seen, 0, face);
      else if (!(kept.gone[trump] & (1 << (face - trump * 10)))) put(held, view.trump.seat, face);
    }
    const needs = players.map((player) => (player.seat === seat || !order.includes(player.seat) ? 0 : player.cards));
    for (const who of order) {
      if (who === seat) continue;
      for (let suit = 0; suit < 4; suit += 1) {
        const known = held[who * 4 + suit] & ~(gone[suit] | seen[suit] | hands[seat * 4 + suit]);
        if (COUNT[known] > needs[who]) continue;
        hands[who * 4 + suit] = known;
        needs[who] -= COUNT[known];
      }
    }
    let sung = 0;
    for (const { meld: suit } of view.melds ?? []) if (SUITS.includes(suit)) sung |= 1 << suitOf(suit);
    const pool = [];
    for (let card = 0; card < 40; card += 1) {
      const suit = suitFrom(card);
      let taken = gone[suit] | seen[suit];
      for (const who of order) taken |= hands[who * 4 + suit];
      if (!(taken & (1 << (card - suit * 10)))) pool.push(card);
    }
    const game = {
      count: order.length, next, side: players.map((player) => player.side), camp: players.map((player) => player.side), melder: list(seats, false),
      hands, gone, stock, trump, turn: order[0], placed: 0, led: 0, suit: 0, power: 0, best: 0, pot: 0, rule: ruleOf(view, !stock.length), end: ruleOf(view, true),
      points: view.points?.slice() ?? list(seats), tricks: players.map((player) => player.tricks), last: 0, goal: 0, swap: SWAPS.indexOf(view.options.swap), fours: false, sung, champion: -1, closer: -1, over: false,
    };
    if (trick.length) {
      game.turn = trick[0].seat;
      for (const { card } of trick) lay(game, cardOf(card));
    } else game.turn = seat;
    return { game, pool, needs, tops: recall === ALL ? kept.tops : null, drawn: stock.length ? view.stock - 1 : 0 };
  }

  function dealer({ game, pool, needs, tops, drawn, likely, guesses = 1 }) {
    const seats = needs.map((_, who) => who).filter((who) => needs[who]);
    const cards = pool.slice();
    const fits = tops && seats.some((who) => [0, 1, 2, 3].some((suit) => tops[who * 4 + suit] < 9)) ? list(40).map((_, card) => seats.filter((who) => card % 10 <= tops[who * 4 + suitFrom(card)])) : null;
    const spare = pool.length - needs.reduce((total, need) => total + need, 0);

    const fitted = (world) => {
      const left = needs.slice();
      let rest = spare;
      for (let few = 0; few <= seats.length; few += 1) for (const card of cards) {
        const able = fits[card];
        if (able.length !== few) continue;
        let room = rest;
        for (const who of able) room += left[who];
        if (!room) return false;
        let pick = roll(room) - rest;
        if (pick < 0) {
          rest -= 1;
          continue;
        }
        for (const who of able) {
          pick -= left[who];
          if (pick < 0) {
            left[who] -= 1;
            put(world.hands, who, card);
            break;
          }
        }
      }
      return true;
    };

    const deal = () => {
      for (let again = 0; fits && again < TRIES; again += 1) {
        const world = copy(game);
        shuffle(cards);
        if (fitted(world)) return world;
      }
      const world = copy(game);
      shuffle(cards);
      let at = 0;
      for (const who of seats) for (let need = needs[who]; need > 0; need -= 1) put(world.hands, who, cards[at++]);
      for (let need = drawn; need > 0; need -= 1) world.stock.push(cards[at++]);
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

  const spread = ({ sum, squares, runs }) => Math.max(0, squares / runs - (sum / runs) ** 2);

  function weigh(roots, deal, ctx, { sims, policy, worth, habit = 0, usual }) {
    const all = roots.map((root) => ({ ...root, sum: 0, squares: 0, runs: 0 }));
    let alive = all;
    let done = 0;
    for (let wave = 1; wave <= WAVES && alive.length > 1; wave += 1) {
      do {
        const world = deal();
        for (const root of alive) {
          const game = copy(world);
          root.play(game);
          while (!game.over && game.champion < 0) lay(game, policy(game));
          const value = worth(game);
          root.sum += value;
          root.squares += value * value;
          root.runs += 1;
          done += 1;
        }
      } while (done < (sims * wave) / WAVES && ctx.left() > SPARE_MS);
      for (const root of alive) root.value = root.sum / root.runs + (root.card === usual ? habit : 0);
      alive.sort((one, other) => other.value - one.value);
      const [top] = alive;
      ctx.propose(top.action);
      alive = alive.filter((root) => root.value >= top.value - DOUBT * Math.sqrt((spread(root) + spread(top)) / root.runs));
    }
    return all.map(({ card, action, value, runs }) => ({ card, action, value, runs }));
  }

  function choices(game, flat) {
    const { turn, gone } = game;
    const cards = legal(game).slice();
    const list = [];
    for (let suit = 0; suit < 4; suit += 1) {
      const known = gone[suit] | game.hands[turn * 4 + suit];
      for (let power = 0, twin = -1; power < 10; power += 1) {
        const bit = 1 << power;
        if (!(cards[suit] & bit)) {
          if (!(known & bit)) twin = -1;
          continue;
        }
        const same = twin >= 0 && (flat || WORTH[twin] === WORTH[power]);
        if (!same || (game.stock.length && suit === game.trump)) list.push(suit * 10 + power);
        twin = power;
      }
    }
    return list;
  }

  const plays = (game, flat) => choices(game, flat).map((card) => ({ card, action: { type: 'play', card: NAMES[card] }, play: (world) => lay(world, card) }));

  function blunders(game, card, usual) {
    const { placed, camp, best, turn, trump, suit, power, pot } = game;
    if (!placed || camp[best] === camp[turn]) return false;
    const wins = (one) => (suitFrom(one) === suit ? one > suit * 10 + power : suitFrom(one) === trump);
    if (wins(usual) && !wins(card)) return pot + WORTH[usual % 10] >= 10;
    return WORTH[card % 10] >= 10 && WORTH[usual % 10] < 10 && (!wins(card) || (suitFrom(card) === trump && pot < 10));
  }

  const FIELDS = { play: 'card', meld: 'meld', bid: 'tricks', trump: 'suit' };
  const clean = (option) => {
    const field = FIELDS[option.type];
    return field ? { type: option.type, [field]: option[field] } : { type: option.type };
  };

  function define(id, rival) {
    const options = (view) => rival.options?.(view) ?? view.legal.map(clean);

    const prepared = (view, seat, ctx) => {
      const level = rival.levels[ctx.level];
      const turn = { view, seat, ctx, level, spec: tableFor(view, seat, ctx.memory ?? fresh(view), level.recall) };
      return { ...turn, plan: rival.prepare(turn) };
    };

    function decide(view, seat, ctx) {
      const actions = options(view);
      if (actions.length === 1) return { action: actions[0], hard: 0 };
      const swap = actions.find((action) => action.type === 'swap');
      if (swap) return { action: swap, hard: 0 };
      const songs = view.legal.filter((action) => action.type === 'meld');
      if (songs.length) return { action: clean(songs.find((song) => MELDS.includes(song.meld)) ?? songs.reduce((top, song) => (song.value > top.value ? song : top))), hard: 0 };
      mark = 1 + ctx.random.int(2147483646);
      const turn = prepared(view, seat, ctx);
      const roots = (view.phase !== 'play' && rival.roots?.(turn, actions)) || plays(turn.spec.game, turn.plan.flat);
      if (roots.length === 1) return { action: roots[0].action, hard: 0 };
      const { level: { sims, habit, slip, loss, misbid }, spec, plan: { worth, flat, policy = sensible } } = turn;
      const cards = roots[0].card !== undefined;
      const wont = cards ? policy(spec.game, true) : -1;
      const usual = roots.reduce((near, { card }) => (card <= wont && suitFrom(card) === suitFrom(wont) ? card : near), -1);
      const found = weigh(roots, dealer(spec), ctx, { sims, habit, usual, worth, policy });
      const sane = habit && cards && !flat ? found.filter(({ card }) => !blunders(spec.game, card, usual)) : found;
      return { action: ctx.bots.choose(sane, ctx, { slip, loss: cards ? loss : misbid }), hard: 0, nodes: found.reduce((total, { runs }) => total + runs, 0), depth: 1 };
    }

    defineBot(id, { levels: rival.levels, options, remember, decide, imagine: (view, seat, ctx) => dealer(prepared(view, seat, ctx).spec)(), lay });
  }

  function race(mine, rest, goal) {
    if (mine >= goal || rest >= goal) return mine > rest ? 1 : mine < rest ? 0 : 0.5;
    const far = (goal - mine) ** 1.5;
    const near = (goal - rest) ** 1.5;
    return near / (near + far);
  }

  return { ALL, HUGE, PAIR, WORTH, TOP, LOW, COUNT, OVER, SUITS, roll, legal, anyCard, race, define };
})();
