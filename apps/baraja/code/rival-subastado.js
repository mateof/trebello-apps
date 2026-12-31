{
  const { ALL, LOW, PAIR, SUITS, WORTH, race } = Bazas;

  const ACE = 1 << 9;
  const VALUE = [0];
  for (let mask = 1; mask <= ALL; mask += 1) VALUE.push(VALUE[mask & (mask - 1)] + 8 + WORTH[LOW[mask]]);

  function reach(hands, seat, trump) {
    let total = 0;
    for (let suit = 0; suit < 4; suit += 1) {
      const mask = hands[seat * 4 + suit];
      const paired = (mask & PAIR) === PAIR;
      if (suit === trump) total += VALUE[mask] + (paired ? 30 : 0);
      else total += (mask & ACE ? 14 : 0) + (paired ? 16 : 0);
    }
    return total;
  }

  function bestTrump(hands, seat) {
    let best = 0;
    for (let suit = 1; suit < 4; suit += 1) if (reach(hands, seat, suit) > reach(hands, seat, best)) best = suit;
    return best;
  }

  Bazas.define('subastado', {
    levels: {
      easy: { sims: 300, habit: 0.015, recall: 0, slip: 0.7, loss: 0.03, misbid: 0.015 },
      normal: { sims: 700, habit: 0.005, recall: Bazas.HUGE, slip: 0.25, loss: 0.01, misbid: 0.005 },
      hard: { sims: 3000, recall: Bazas.ALL, slip: 0, loss: 0, misbid: 0 },
    },

    options(view) {
      const { next } = view.auction;
      if (view.phase !== 'auction') return null;
      const bids = Array.from({ length: Math.floor((next.max - next.min) / next.step) + 1 }, (_, index) => ({ type: 'bid', amount: next.min + index * next.step }));
      return view.auction.forced ? bids : [{ type: 'pass' }, ...bids];
    },

    prepare({ view, seat, spec: { game } }) {
      const { phase, teams, contract, score, target, order, players } = view;
      const mine = players[seat].side;
      const sides = [...new Set(order.map((who) => players[who].side))];
      const forward = view.options.lead === 'bidder';
      game.last = 10;

      const take = (world, who, bid, trump) => {
        const { side } = players[who];
        world.trump = trump;
        world.turn = forward ? who : view.first;
        world.contract = { seat: who, side, bid };
        world.melder = players.map((player) => teams || player.seat === who);
        world.camp = players.map((player) => (teams ? player.side : player.seat === who ? 0 : 1));
      };
      const worth = ({ points, contract: { side, bid } }) => {
        const made = points[side] >= bid;
        const after = (other) => score[other] + (other === side ? (made ? points[side] : -bid) : teams ? points[other] : made ? 0 : bid);
        const own = after(mine);
        let total = 0;
        for (const other of sides) if (other !== mine) total += race(own, after(other), target);
        return total / (sides.length - 1);
      };
      if (phase === 'play') {
        take(game, contract.seat, contract.bid, game.trump);
        game.turn = seat;
      }
      return { worth, take };
    },

    roots({ view, seat, plan: { take } }) {
      const { phase, contract } = view;
      const suits = [...SUITS];
      if (phase === 'trump') return suits.map((suit, index) => ({ action: { type: 'trump', suit }, play: (world) => take(world, seat, contract.bid, index) }));
      const { min } = view.auction.next;
      const bids = suits.map((_, index) => ({ action: { type: 'bid', amount: min }, play: (world) => take(world, seat, min, index) }));
      if (view.auction.forced) return bids.slice(0, 1);
      const pass = contract
        ? (world) => take(world, contract.seat, contract.bid, bestTrump(world.hands, contract.seat))
        : (world) => {
          world.contract = { side: -1, bid: 0 };
          world.over = true;
        };
      return [{ action: { type: 'pass' }, play: pass }, ...bids];
    },
  });
}
