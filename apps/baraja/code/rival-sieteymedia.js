(function () {
  const GOAL = 15;
  const FULL = [0, 12, 4, 0, 4, 0, 4, 0, 4, 0, 4, 0, 4, 0, 4];
  const STOPS = [10, 11, 12];
  const LEVELS = {
    easy: { counts: false, stop: 10, wobble: 1 },
    normal: { counts: true, good: 0.1, late: 0.25 },
  };

  const halves = (card) => (Baraja.rankOf(card) > 7 ? 1 : 2 * Baraja.rankOf(card));
  const sum = (cards) => cards.reduce((total, card) => total + (card ? halves(card) : 0), 0);
  const rise = (value) => 1 / (1 + Math.exp(-value));

  function unseen(cards) {
    const left = FULL.slice();
    for (const card of cards) left[halves(card)] -= 1;
    return left;
  }

  function eachCard(left, visit) {
    const all = left.reduce((total, count) => total + count, 0);
    for (let card = 1; card < GOAL; card += 1) {
      if (!left[card]) continue;
      left[card] -= 1;
      visit(card, (left[card] + 1) / all);
      left[card] += 1;
    }
  }

  function bankEnds(left) {
    const ends = Array(GOAL + 1).fill(0);
    let over = 0;
    const deal = (total, share, stop) => {
      if (total > GOAL) over += share;
      else if (total >= stop) ends[total] += share;
      else eachCard(left, (card, chance) => deal(total + card, share * chance, stop));
    };
    for (const stop of STOPS) deal(0, 1 / STOPS.length, stop);
    return { ends, over };
  }

  function planner(left, stand, seven, bust) {
    const known = {};
    const best = (total) => {
      if (total > GOAL) return bust;
      if (total === GOAL) return seven;
      const key = left.join();
      if (known[key] === undefined) known[key] = Math.max(stand(total), hit(total));
      return known[key];
    };
    const hit = (total) => {
      let value = 0;
      eachCard(left, (card, chance) => {
        value += chance * best(total + card);
      });
      return value;
    };
    return { best, hit, stand };
  }

  function against(left) {
    const { ends, over } = bankEnds(left);
    const beaten = ends.map((_, total) => 2 * (over + Baraja.sum(ends.slice(0, total))) - 1);
    return planner(left, (total) => beaten[total], 1.5 * beaten[GOAL] + 0.5, -1);
  }

  function asBank(view, seat, left) {
    const rivals = view.players.filter((player) => player.seat !== seat && (player.status === 'stood' || player.status === 'seven')).map(({ bet, status, shown }) => {
      const open = sum(shown);
      if (status === 'seven') return { bet, seven: true };
      const totals = Array(GOAL).fill(0);
      for (let card = 1; card < GOAL; card += 1) if (open + card < GOAL) totals[open + card] = left[card] * rise(open + card - 9);
      const all = Baraja.sum(totals);
      return { bet, totals: totals.map((share) => share / all) };
    });
    const total = (measure) => rivals.reduce((sofar, rival) => sofar + rival.bet * measure(rival), 0);
    const stands = Array.from({ length: GOAL }, (_, mine) => total((rival) => (rival.seven ? -2 : 2 * Baraja.sum(rival.totals.slice(0, mine + 1)) - 1)));
    return planner(left, (mine) => stands[mine], total(() => 1), total((rival) => (rival.seven ? -2 : -1)));
  }

  function wager(view, seat, ctx, tune, left) {
    const { max } = view.legal[0].amount;
    const mine = view.mine.total * 2;
    if (!tune.counts) return 1 + ctx.random.int(Math.max(1, Math.ceil(max * (mine === 1 || mine > 11 ? 0.8 : 0.5))));
    const edge = against(left).best(mine);
    const rest = view.hands - view.round;
    const most = Math.max(...view.chips.filter((_, other) => other !== seat));
    const pressed = most > view.chips[seat] && rest < view.players.length;
    if (edge > (pressed ? -tune.late : tune.good)) return max;
    if (edge > 0) return Math.max(1, Math.ceil(max / 2) + ctx.random.int(Math.ceil(max / 2)));
    return Math.min(max, 1 + ctx.random.int(2));
  }

  function careless(view, seat, ctx, tune) {
    const mine = view.mine.total * 2;
    const beaten = view.phase === 'bank' && view.players.every((player) => player.seat === seat || !['stood', 'seven'].includes(player.status) || sum(player.shown) >= mine);
    return beaten || mine < tune.stop + ctx.random.int(2 * tune.wobble + 1) - tune.wobble;
  }

  defineBot('sieteymedia', {
    decide(view, seat, ctx) {
      const tune = LEVELS[ctx.level];
      if (view.phase === 'between') return { action: { type: 'continue' }, hard: 0 };
      ctx.propose(view.phase === 'bets' ? { type: 'bet', amount: 1 } : { type: 'stand' });
      const cards = view.players.flatMap((player) => (player.seat === seat ? view.hand : player.shown.filter(Boolean)));
      const left = unseen(cards);
      if (view.phase === 'bets') return { action: { type: 'bet', amount: wager(view, seat, ctx, tune, left) }, hard: 0 };
      if (!tune.counts) return { action: { type: careless(view, seat, ctx, tune) ? 'hit' : 'stand' }, hard: 0 };
      const plan = view.phase === 'bank' ? asBank(view, seat, left) : against(left);
      const mine = view.mine.total * 2;
      return { action: { type: plan.hit(mine) > plan.stand(mine) ? 'hit' : 'stand' }, hard: 0 };
    },
  });
})();
