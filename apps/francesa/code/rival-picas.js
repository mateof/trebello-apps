{
  const R = Rival52;
  const { TOP, LOW, COUNT, OVER, ALL, roll, legal, anyCard } = R;

  function expected(hands, seat) {
    const at = seat * 4;
    const trumps = hands[at];
    const many = COUNT[trumps];
    let total = 0;
    for (let left = trumps; left; left &= left - 1) {
      const above = COUNT[OVER[LOW[left]] & ~trumps];
      total += above === 0 ? 1 : above === 1 ? 0.75 : above === 2 ? 0.45 : 0.12;
    }
    total += Math.max(0, many - 4) * 0.65;
    for (let suit = 1; suit < 4; suit += 1) {
      const mask = hands[at + suit];
      const size = COUNT[mask];
      if (mask & 4096) total += size > 6 ? 0.6 : 0.95;
      if (mask & 2048) total += size < 2 ? 0.25 : size > 5 ? 0.45 : mask & 4096 ? 0.85 : 0.65;
      if (mask & 1024 && size > 2 && size < 6) total += mask & 6144 ? 0.45 : 0.2;
      if (many > 1 && size < 3) total += (3 - size) * 0.28 * Math.min(2, many - 1);
    }
    return total;
  }

  function lowest(cards) {
    let least = 99;
    let card = -1;
    for (let suit = 0; suit < 4; suit += 1) {
      if (!cards[suit]) continue;
      const cost = LOW[cards[suit]] + (suit ? 0 : 20) + roll(3);
      if (cost < least) {
        least = cost;
        card = suit * 13 + LOW[cards[suit]];
      }
    }
    return card;
  }

  function shed(cards) {
    let most = -1;
    let card = -1;
    for (let suit = 0; suit < 4; suit += 1) {
      if (!cards[suit]) continue;
      const power = TOP[cards[suit]];
      if (power + (suit ? 0 : 3) > most) {
        most = power + (suit ? 0 : 3);
        card = suit * 13 + power;
      }
    }
    return card;
  }

  function opening(game, cards, wants) {
    const { gone, hands, turn } = game;
    if (!wants) return lowest(cards);
    let most = 0;
    let card = -1;
    for (let suit = 0; suit < 4; suit += 1) {
      if (!cards[suit]) continue;
      const power = TOP[cards[suit]];
      const others = ALL & ~(gone[suit] | hands[turn * 4 + suit]);
      if (others & OVER[power]) continue;
      const good = suit ? 2 + COUNT[others] : 3;
      if (good > most) {
        most = good;
        card = suit * 13 + power;
      }
    }
    return card < 0 ? lowest(cards) : card;
  }

  function sensible(game) {
    const cards = legal(game);
    if (!roll(20)) return anyCard(cards);
    const { turn, bids, tricks, placed, best, suit: top, power, led } = game;
    const mate = (turn + 2) & 3;
    const side = turn & 1;
    const mineNil = bids[turn] === 0 && !tricks[turn];
    const need = bids[side] + bids[side + 2] - tricks[side] - tricks[side + 2];
    const foes = 1 - side;
    const theirNeed = bids[foes] + bids[foes + 2] - tricks[foes] - tricks[foes + 2];
    const hurts = theirNeed > 0 && theirNeed + Math.max(0, need) >= game.left;
    const wants = !mineNil && (need > 0 || hurts);
    if (!placed) return mineNil ? lowest(cards) : opening(game, cards, wants);
    const mask = cards[led];
    if (mineNil) {
      if (!mask) {
        const plain = cards[1] | cards[2] | cards[3];
        const trumps = top === 0 ? cards[0] & ~OVER[power] : 0;
        if (trumps) return TOP[trumps];
        if (!plain) return LOW[cards[0]];
        return shed([0, cards[1], cards[2], cards[3]]);
      }
      const under = top === led ? mask & ~OVER[power] : mask;
      return led * 13 + (under ? TOP[under] : LOW[mask]);
    }
    const saves = best === mate && bids[mate] === 0 && !tricks[mate];
    if (best === mate && !saves && (placed === 3 || !(ALL & ~(game.gone[top] | game.hands[turn * 4 + top]) & OVER[power]))) return mask ? led * 13 + LOW[mask] : lowest(cards);
    if (mask) {
      const over = top === led ? mask & OVER[power] : 0;
      if (over && (wants || saves)) return led * 13 + (placed === 3 ? LOW[over] : TOP[over]);
      if (wants || saves) return led * 13 + LOW[mask];
      const under = top === led ? mask & ~OVER[power] : mask;
      return led * 13 + (under ? TOP[under] : placed === 3 ? TOP[mask] : LOW[mask]);
    }
    const trumps = top === 0 ? cards[0] & OVER[power] : cards[0];
    if (trumps && (wants || saves) && (best !== mate || saves)) return LOW[trumps];
    if (wants) return lowest(cards);
    const plain = [0, cards[1], cards[2], cards[3]];
    return plain[1] | plain[2] | plain[3] ? shed(plain) : shed(cards);
  }

  function judgeOf(view, seat) {
    const { score, bags, options: { target } } = view;
    const mine = seat & 1;
    return ({ bids, tricks }) => {
      const after = [0, 1].map((side) => {
        const bid = bids[side] + bids[side + 2];
        const extra = tricks[side] + tricks[side + 2] - bid;
        let total = score[side] + (extra >= 0 ? bid * 10 : bid * -10);
        for (const who of [side, side + 2]) if (!bids[who]) total += tricks[who] ? -100 : 100;
        const held = bags[side] + Math.max(0, extra);
        return total - Math.floor(held / 10) * 100 - (held % 10) * 7;
      });
      const [us, them] = [after[mine], after[1 - mine]];
      const top = Math.max(us, them);
      if ((top >= target || Math.min(us, them) <= -200) && us !== them) return us > them ? 1 : 0;
      return 1 / (1 + Math.exp((them - us) / (35 + (target - top) * 0.3)));
    };
  }

  function bidRoots({ view, seat, spec: { game }, level }, actions) {
    const guess = expected(game.hands, seat) + (level.shy ?? 0);
    const near = actions.filter(({ tricks }) => (tricks ? Math.abs(tricks - guess) <= 1.8 : guess < 3.2 && !(game.hands[seat * 4] & 6144)));
    const first = (view.dealer + 1) & 3;
    return near.map((action) => ({
      action,
      play(world) {
        world.bids = view.bids.map((bid, who) => (who === seat ? action.tricks : bid ?? Math.max(1, Math.round(expected(world.hands, who) - 0.2))));
        world.turn = first;
      },
    }));
  }

  R.define('picas', {
    levels: {
      easy: { sims: 40, recall: 0, slip: 0.75, loss: 0.2, shy: 0.4 },
      normal: { sims: 400, recall: 7168, slip: 0.35, loss: 0.07 },
      hard: { sims: 3000, recall: ALL, slip: 0, loss: 0, guesses: 3 },
    },
    base: (view) => ({ locked: 0, trump: 0, bids: view.bids.slice() }),
    options: (view) => view.legal,
    prepare(turn) {
      const { view, seat, spec } = turn;
      const spoken = [0, 1, 2, 3].filter((who) => who !== seat && view.bids[who] !== null);
      spec.likely = (world) => {
        let odd = 0;
        for (const who of spoken) odd += Math.abs(expected(world.hands, who) - Math.max(0, view.bids[who] - view.players[who].tricks));
        return -odd;
      };
      return { judge: judgeOf(view, seat), policy: sensible, roots: view.phase === 'bid' ? bidRoots(turn, turn.actions) : null };
    },
  });
}
