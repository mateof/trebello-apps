{
  const { OVER, TOP, LOW, COUNT, ALL, legal, roll, anyCard } = Bazas;

  function expected(game, seat, cards) {
    const { hands, trump, count } = game;
    const others = (count - 1) * cards;
    const unseen = 40 - cards;
    const trumps = 10 - COUNT[hands[seat * 4 + trump]];
    const alone = (1 - trumps / (unseen + 1)) ** (others * 0.45);
    let total = 0;
    for (let suit = 0; suit < 4; suit += 1) {
      const mask = hands[seat * 4 + suit];
      for (let left = mask; left; left &= left - 1) {
        const above = COUNT[OVER[LOW[left]] & ~mask];
        const holds = Math.max(0, 1 - above / unseen) ** (others * 0.8);
        total += suit === trump ? Math.max(holds, 0.25) : holds * alone;
      }
    }
    return total;
  }

  function aim(game, calm) {
    const cards = legal(game);
    if (!calm && !roll(14)) return anyCard(cards);
    const { turn, trump, bids, tricks, gone, suit: winning, power } = game;
    const wants = bids[turn] > tricks[turn];
    const last = game.placed === game.count - 1;
    let card = -1;
    let best = -1e9;
    for (let suit = 0; suit < 4; suit += 1) {
      const mask = cards[suit];
      if (!mask) continue;
      const lift = suit === trump ? 12 : 0;
      const over = !game.placed ? mask : suit === winning ? mask & OVER[power] : suit === trump ? mask : 0;
      const under = game.placed ? mask & ~over : 0;
      if (over) {
        const low = LOW[over];
        const high = TOP[over];
        const open = COUNT[ALL & ~(gone[suit] | game.hands[turn * 4 + suit]) & OVER[high]];
        const pick = wants && !last && (suit !== trump || !open) ? high : wants || !last ? low : high;
        const value = wants ? 60 - 6 * open - (last ? pick + lift : lift / 3) : (last ? pick + lift : -3 * pick - 2 * lift) - 40;
        if (value > best) {
          best = value;
          card = suit * 10 + pick;
        }
      }
      if (under) {
        const pick = wants ? LOW[under] : TOP[under];
        const value = wants ? -pick - lift : pick + lift;
        if (value > best) {
          best = value;
          card = suit * 10 + pick;
        }
      }
    }
    return card;
  }

  Bazas.define('pocha', {
    levels: {
      easy: { sims: 300, habit: 0.06, recall: 0, slip: 0.7, loss: 0.1, misbid: 0.1 },
      normal: { sims: 400, habit: 0.02, recall: Bazas.HUGE, slip: 0.45, loss: 0.06, misbid: 0.07 },
      hard: { sims: 2500, guesses: 4, recall: Bazas.ALL, slip: 0, loss: 0, misbid: 0 },
    },

    prepare({ view, seat, spec, level }) {
      const { game } = spec;
      const { order, totals } = view;
      const rounds = view.sequence.length - view.round;
      const spread = 6 + 9 * Math.sqrt(rounds);
      const others = order.filter((who) => who !== seat);
      game.bids = view.bids.slice();
      const worth = ({ bids, tricks }) => {
        const after = (who) => totals[who] + (bids[who] === tricks[who] ? 10 + 5 * tricks[who] : -5 * Math.abs(bids[who] - tricks[who]));
        const mine = after(seat);
        let total = 0;
        for (const who of others) total += 1 / (1 + Math.exp((after(who) - mine) / spread));
        return total / others.length;
      };
      const spoken = others.filter((who) => view.bids[who] !== null);
      spec.guesses = level.guesses;
      spec.likely = (world) => {
        let odd = 0;
        for (const who of spoken) odd += Math.abs(expected(world, who, view.players[who].cards) - Math.max(0, view.bids[who] - view.players[who].tricks));
        return -odd;
      };
      return { worth, policy: aim, flat: true };
    },

    roots({ view, seat, spec: { game } }, actions) {
      const { order, cardsEach: cards } = view;
      const lead = order[(order.indexOf(view.dealer) + 1) % order.length];
      const pending = [];
      for (let who = game.next[seat]; view.bids[who] === null && who !== seat; who = game.next[who]) pending.push(who);
      const guess = expected(game, seat, cards);
      const near = actions.filter(({ tricks }) => Math.abs(tricks - guess) < 2.6);
      return (near.length ? near : actions).map((action) => ({
        action,
        play(world) {
          world.bids = game.bids.slice();
          world.bids[seat] = action.tricks;
          world.turn = lead;
          for (const who of pending) world.bids[who] = Math.round(expected(world, who, cards));
          if (!view.options.hook || !pending.length) return;
          const last = pending[pending.length - 1];
          let sum = 0;
          for (const who of order) sum += world.bids[who];
          if (sum === cards) world.bids[last] += world.bids[last] < cards ? 1 : -1;
        },
      }));
    },
  });
}
