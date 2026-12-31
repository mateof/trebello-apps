{
  const R = Rival52;
  const { TOP, LOW, COUNT, OVER, ALL, roll, legal, anyCard } = R;
  const QUEEN = 10;
  const QUEEN_BIT = 1 << QUEEN;
  const JACK = 35;
  const HIGH_SPADES = OVER[QUEEN];

  const worth = (card) => (card === QUEEN ? 13 : card > 12 && card < 26 ? 1 : 0);

  function lead(game, cards) {
    const { gone, turn, hands } = game;
    const queenOut = !((gone[0] | hands[turn * 4]) & QUEEN_BIT);
    let least = 1e9;
    let card = -1;
    for (let suit = 0; suit < 4; suit += 1) {
      const mask = cards[suit];
      if (!mask) continue;
      const others = ALL & ~(gone[suit] | hands[turn * 4 + suit]);
      const power = suit === 0 && mask & ~QUEEN_BIT ? LOW[mask & ~QUEEN_BIT] : LOW[mask];
      const under = COUNT[others & ~OVER[power]];
      const total = COUNT[others];
      let cost = total ? (under / total) * 10 + (total < 4 ? 3 : 0) : 14;
      if (suit === 1) cost += 1.5;
      if (suit === 0) cost += power === QUEEN ? 20 : power > QUEEN ? 8 : queenOut ? -2 : 0;
      cost += roll(100) / 60;
      if (cost < least) {
        least = cost;
        card = suit * 13 + power;
      }
    }
    return card;
  }

  function discard(game, cards) {
    if (cards[0] & QUEEN_BIT) return QUEEN;
    const queenOut = !(game.gone[0] & QUEEN_BIT);
    let most = -1;
    let card = -1;
    for (let suit = 0; suit < 4; suit += 1) {
      const mask = cards[suit];
      if (!mask) continue;
      const power = TOP[mask];
      if (game.prized && suit === 2 && power === 9 && mask === 512) continue;
      const others = ALL & ~(game.gone[suit] | game.hands[game.turn * 4 + suit]);
      const risk = power + (suit === 1 ? 4 : 0) + (suit === 0 && queenOut && power > QUEEN ? 14 : 0) - (others ? 0 : 6) - COUNT[mask];
      if (risk > most) {
        most = risk;
        card = suit * 13 + power;
      }
    }
    return card < 0 ? anyCard(cards) : card;
  }

  function sensible(game) {
    const cards = legal(game);
    if (!roll(20)) return anyCard(cards);
    if (!game.placed) return lead(game, cards);
    const { led, power, placed, pot, prized } = game;
    const mask = cards[led];
    if (!mask) return discard(game, cards);
    if (led === 0 && mask & QUEEN_BIT && power > QUEEN) return QUEEN;
    const under = mask & ~OVER[power];
    const safe = led === 0 ? mask & ~QUEEN_BIT || mask : mask;
    if (prized && led === 2 && placed === 3 && mask & 512 && power < 9 && !pot) return JACK;
    if (placed === 3 && (!pot || !under)) return led * 13 + TOP[safe];
    if (under) return led * 13 + TOP[under];
    return led * 13 + LOW[safe];
  }

  function danger(hand, card) {
    const suit = R.suitFrom(card);
    const power = card % 13;
    const many = COUNT[hand[suit]];
    const spades = COUNT[hand[0]];
    if (suit === 0) return power === QUEEN ? (spades > 4 ? 4 : 30) : power > QUEEN ? (spades > 4 ? 3 : 24) : -10;
    return power + (suit === 1 ? 2 : 0) - many * 1.2 - (COUNT[hand[suit] & 15] > 2 ? 3 : 0);
  }

  function passing(hands, seat, noise = 0) {
    const hand = hands.slice(seat * 4, seat * 4 + 4);
    const cards = [];
    for (let suit = 0; suit < 4; suit += 1) for (let left = hand[suit]; left; left &= left - 1) cards.push(suit * 13 + LOW[left]);
    return cards.map((card) => [danger(hand, card) + (noise ? roll(noise) : 0), card]).sort((a, b) => b[0] - a[0]).map(([, card]) => card);
  }

  function trios(cards) {
    const found = [];
    for (let a = 0; a < cards.length; a += 1) for (let b = a + 1; b < cards.length; b += 1) for (let c = b + 1; c < cards.length; c += 1) found.push([cards[a], cards[b], cards[c]]);
    return found;
  }

  const handOf = (view) => {
    const hands = new Array(16).fill(0);
    for (const card of view.hand) R.put(hands, 0, R.cardOf(card));
    return hands;
  };

  const passOf = (cards) => ({ type: 'pass', cards: cards.map((card) => R.NAMES[card]) });

  function judgeOf(view, seat) {
    const { totals, options: { target, jack } } = view;
    return ({ points, jack: owner }) => {
      const moon = points.indexOf(26);
      const after = points.map((value, who) => totals[who] + (moon < 0 ? value : who === moon ? 0 : 26) - (jack && who === owner ? 10 : 0));
      const top = Math.max(...after);
      const mine = after[seat];
      if (top >= target) {
        const low = Math.min(...after);
        return mine === low ? 1 : 0.35 * Math.exp((low - mine) / 14);
      }
      const width = 7 + (target - top) * 0.22;
      let value = 0;
      for (let who = 0; who < 4; who += 1) if (who !== seat) value += 1 / (1 + Math.exp((mine - after[who]) / width));
      return value / 3;
    };
  }

  function passRoots({ view, seat, spec: { game } }) {
    const { shift } = view;
    const mine = passing(game.hands, seat);
    return trios(mine.slice(0, 6)).map((cards) => ({
      action: passOf(cards),
      play(world) {
        const gifts = [0, 1, 2, 3].map((who) => (who === seat ? cards : passing(world.hands, who, 4).slice(0, 3)));
        gifts.forEach((gift, who) => gift.forEach((card) => R.take(world.hands, who, card)));
        gifts.forEach((gift, who) => gift.forEach((card) => R.put(world.hands, (who + shift) & 3, card)));
        world.turn = [0, 1, 2, 3].find((who) => world.hands[who * 4 + 3] & 1);
        R.lay(world, 39);
      },
    }));
  }

  R.define('corazones', {
    levels: {
      easy: { sims: 40, recall: 0, slip: 0.75, loss: 0.22 },
      normal: { sims: 400, recall: 7936, slip: 0.35, loss: 0.08 },
      hard: { sims: 4000, recall: ALL, slip: 0, loss: 0 },
    },
    apart: [9, 10, 11, JACK],
    base: (view) => ({ locked: 1, clean: true, worth, prized: view.options.jack, jack: view.players.findIndex(({ taken }) => taken.includes('d11')) }),
    options(view) {
      if (view.phase === 'between') return [{ type: 'continue' }];
      if (view.phase === 'pass') return trios(passing(handOf(view), 0).slice(0, 6)).map(passOf);
      return view.legal;
    },
    prepare: (turn) => ({ judge: judgeOf(turn.view, turn.seat), policy: sensible, roots: turn.view.phase === 'pass' ? passRoots(turn) : null }),
  });
}
