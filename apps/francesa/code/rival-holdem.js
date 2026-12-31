(function () {
  const R = Ronda;
  const H = Holdem;
  const DIGITS = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const PREFLOP = [
    'J02310168chxI', 'eN5934459elxH', 'clRda877fgoAL', 'jnqSifdabjrAN', 'bhquUkmikmsCM', 'cdrqBWtnppvFP', 'ggjuzDXwutyGQ',
    'innryzEYzBDJS', 'oostxCFFYHLOU', 'rqvzvCGINZKRV', 'wBBEEEFKOPZTW', 'DFGIJMMPTUVZX', 'OQPSRTTVVXXYZ',
  ].map((row) => [...row].map((digit) => (DIGITS.indexOf(digit) + 0.5) / 62));
  const LEVELS = {
    easy: { sims: 60, reads: 0, learns: 0, noise: 0.22, shy: 0.12, chart: 1.5 },
    normal: { sims: 300, reads: 0.6, learns: 60, noise: 0.05, shy: 0.02, chart: 1.15 },
    hard: { sims: 1200, reads: 1, learns: 10, noise: 0.015, shy: 0, chart: 1 },
  };
  const STYLES = {
    careful: { loose: 0.88, bold: -0.02, sizes: [0.5, 0.66, 0.66] },
    steady: { loose: 1, bold: 0, sizes: [0.5, 0.66, 0.75] },
    lively: { loose: 1.12, bold: 0.02, sizes: [0.5, 0.75, 1] },
    fierce: { loose: 1.2, bold: 0.04, sizes: [0.66, 0.75, 1] },
  };
  const OPENS = [0.8, 0.46, 0.44, 0.31, 0.24, 0.2, 0.17, 0.15];
  const SHOVES = [0.62, 0.4, 0.33, 0.26, 0.21, 0.18, 0.15, 0.13];
  const USUAL = { raise: 0.2, call: 0.16, reraise: 0.4, bet: 0.38, stab: 0.13, fold: 0.42 };
  const SHORT = 11;
  const COUNTS = ['hands', 'pre', 'preRaise', 'preCall', 'met', 'metRaise', 'metCall', 'open', 'bets', 'faced', 'raises', 'folds'];

  const PAIRS = [];
  for (let low = 0; low < 52; low += 1) for (let high = low + 1; high < 52; high += 1) PAIRS.push([low, high]);

  function preflop(one, two) {
    const [a, b] = [one % 13, two % 13];
    const [high, low] = a > b ? [a, b] : [b, a];
    return ((one / 13) | 0) === ((two / 13) | 0) ? PREFLOP[high][low] : PREFLOP[low][high];
  }
  const DEALT = Float64Array.from(PAIRS, ([one, two]) => preflop(one, two));

  const above = (value, limit) => 1 / (1 + Math.exp((limit - value) * 14));

  function remember(memory, events, view, ctx) {
    const kept = memory && memory.stats ? memory : { style: ctx.random.pick(Object.keys(STYLES)), stats: view.players.map(() => COUNTS.map(() => 0)), raised: 0 };
    const count = (seat, name) => {
      kept.stats[seat][COUNTS.indexOf(name)] += 1;
    };
    for (const event of events) {
      if (event.type === 'round') {
        kept.raised = 0;
        for (const seat of event.order) count(seat, 'hands');
      }
      if (event.type !== 'move') continue;
      const { seat, move, call, street } = event;
      const raises = move === 'raise' || move === 'bet';
      if (street === 'preflop' && !kept.raised) {
        count(seat, 'pre');
        if (raises) count(seat, 'preRaise');
        if (move === 'call') count(seat, 'preCall');
      } else if (street === 'preflop') {
        count(seat, 'met');
        if (raises) count(seat, 'metRaise');
        if (move === 'call') count(seat, 'metCall');
      } else if (!call) {
        count(seat, 'open');
        if (raises) count(seat, 'bets');
      } else {
        count(seat, 'faced');
        if (raises) count(seat, 'raises');
        if (move === 'fold') count(seat, 'folds');
      }
      if (street === 'preflop' && raises) kept.raised += 1;
    }
    return kept;
  }

  function habitsOf(stats, learns) {
    const read = (hits, tries, usual) => {
      if (!learns || !stats) return usual;
      const at = (name) => stats[COUNTS.indexOf(name)];
      return (at(hits) + usual * learns) / (at(tries) + learns);
    };
    return {
      raise: read('preRaise', 'pre', USUAL.raise), call: read('preCall', 'pre', USUAL.call), metRaise: read('metRaise', 'met', 0.08), metCall: read('metCall', 'met', 0.2),
      bet: read('bets', 'open', USUAL.bet), stab: read('raises', 'faced', USUAL.stab), fold: read('folds', 'faced', USUAL.fold),
    };
  }

  function strengths(board, dead) {
    const values = new Float64Array(PAIRS.length).fill(-1);
    const draws = new Float64Array(PAIRS.length);
    const seven = board.concat(0, 0);
    const suits = [0, 0, 0, 0];
    let ranks = 0;
    for (const card of board) {
      suits[(card / 13) | 0] += 1;
      ranks |= 1 << card % 13;
    }
    const order = [];
    PAIRS.forEach(([one, two], index) => {
      if (dead[one] || dead[two]) return;
      seven[board.length] = one;
      seven[board.length + 1] = two;
      values[index] = H.rate(seven);
      order.push(index);
      if (board.length > 4) return;
      const [first, second] = [(one / 13) | 0, (two / 13) | 0];
      const flush = suits[first] + 1 + (first === second) === 4 || (first !== second && suits[second] + 1 === 4);
      const mask = ranks | (1 << one % 13) | (1 << two % 13);
      let outs = 0;
      if (H.straights[mask] < 0) for (let rank = 0; rank < 13; rank += 1) if (!(mask & (1 << rank)) && H.straights[mask | (1 << rank)] >= 0 && H.straights[ranks | (1 << rank)] < 0) outs += 1;
      draws[index] = (flush ? 0.28 : 0) + Math.min(outs, 2) * 0.12;
    });
    order.sort((a, b) => values[a] - values[b]);
    const places = new Float64Array(PAIRS.length);
    for (let from = 0; from < order.length;) {
      let to = from;
      while (to < order.length && values[order[to]] === values[order[from]]) to += 1;
      for (let at = from; at < to; at += 1) places[order[at]] = (from + to) / 2 / order.length;
      from = to;
    }
    return { places, draws };
  }

  function likelihood(move, habits, place, draw) {
    const { street, type, call, pot, total, raises, allIn } = move;
    if (street === 'preflop') {
      const first = raises === 0;
      const open = first ? habits.raise : habits.metRaise * (raises > 1 ? 0.7 : 1);
      const keep = first ? habits.call : habits.metCall;
      if (type === 'raise') return 0.03 + above(place, 1 - open * (allIn && !first ? 0.8 : 1));
      if (type === 'call') return 0.02 + above(place, 1 - open - keep) * (1 - 0.75 * above(place, 1 - open * 0.7));
      return 1 - 0.8 * above(place, 1 - open);
    }
    const best = Math.min(1, place + draw);
    if (type === 'bet' || type === 'raise') {
      const size = Math.min(2, (total - (move.before || 0)) / Math.max(1, pot - total));
      const often = (type === 'bet' ? habits.bet : habits.stab) * (1.2 - 0.3 * size);
      return 0.12 * often + above(best, 1 - often);
    }
    if (type === 'call') {
      const price = call / Math.max(1, pot);
      const fold = Math.min(0.9, habits.fold * (0.55 + 1.6 * price));
      return 0.04 + above(best, fold) * (1 - 0.6 * above(place, 1 - habits.stab * 0.7));
    }
    return 1 - 0.65 * above(place, 1 - habits.bet * 0.8);
  }

  function rangesOf(view, seat, foes, tune, memory, boards, dead) {
    const moves = [];
    let raises = 0;
    for (const move of view.history) {
      moves.push({ ...move, raises: move.street === 'preflop' ? raises : 0 });
      if (move.street === 'preflop' && move.type === 'raise') raises += 1;
    }
    return foes.map((foe) => {
      const habits = habitsOf(memory && memory.stats[foe], tune.learns);
      const mine = tune.reads ? moves.filter((move) => move.seat === foe && move.type !== 'fold') : [];
      const weights = new Float64Array(PAIRS.length);
      let total = 0;
      for (let index = 0; index < PAIRS.length; index += 1) {
        const [one, two] = PAIRS[index];
        if (dead[one] || dead[two]) continue;
        let weight = 1;
        for (const move of mine) {
          const table = boards[move.street];
          weight *= likelihood(move, habits, table ? table.places[index] : DEALT[index], table ? table.draws[index] : 0);
        }
        weight = tune.reads === 1 ? weight : weight ** tune.reads;
        weights[index] = weight;
        total += weight;
      }
      let sum = 0;
      for (let index = 0; index < weights.length; index += 1) {
        sum += weights[index] / total;
        weights[index] = sum;
      }
      return { seat: foe, habits, weights };
    });
  }

  function draw(weights, random) {
    const target = random.int(1048576) / 1048576;
    let [low, high] = [0, weights.length - 1];
    while (low < high) {
      const middle = (low + high) >> 1;
      if (weights[middle] > target) high = middle;
      else low = middle + 1;
    }
    return low;
  }

  function imagine(view, seat, ranges, hole, board, now, ctx, sims) {
    const used = new Uint8Array(52);
    for (const card of hole.concat(board)) used[card] = 1;
    const deals = [];
    for (let sim = 0; sim < sims; sim += 1) {
      const taken = [];
      const hands = ranges.map(({ weights }) => {
        let index = draw(weights, ctx.random);
        for (let tries = 0; tries < 12 && (used[PAIRS[index][0]] || used[PAIRS[index][1]]); tries += 1) index = draw(weights, ctx.random);
        while (used[PAIRS[index][0]] || used[PAIRS[index][1]]) index = ctx.random.int(PAIRS.length);
        for (const card of PAIRS[index]) {
          used[card] = 1;
          taken.push(card);
        }
        return index;
      });
      const full = board.slice();
      while (full.length < 5) {
        const card = ctx.random.int(52);
        if (used[card]) continue;
        used[card] = 1;
        taken.push(card);
        full.push(card);
      }
      for (const card of taken) used[card] = 0;
      deals.push({
        mine: H.rate(full.concat(hole)),
        theirs: hands.map((index) => H.rate(full.concat(PAIRS[index]))),
        places: hands.map((index) => (now ? Math.min(1, now.places[index] + now.draws[index]) : DEALT[index])),
      });
    }
    return deals;
  }

  function folding(view, foe, habits, call, pot, raises) {
    if (call <= 0) return 0;
    const price = call / (pot + call);
    if (view.street !== 'preflop') return Math.min(0.93, habits.fold * (0.35 + 2 * price));
    const stay = raises > 1 ? (habits.metRaise + habits.metCall) * 1.1 : habits.metRaise + habits.metCall + 0.06;
    const invested = view.players[foe].bet / Math.max(1, view.high);
    return Math.min(0.96, Math.max(0, 1 - stay * (1.55 - 1.3 * price) * (1 + 0.5 * invested)));
  }

  function worth(view, seat, ranges, deals, total, raises) {
    const me = view.players[seat];
    const added = total - me.bet;
    const paid = me.put + added;
    const raising = total > view.high;
    const pot = view.put + added;
    const foes = ranges.map(({ seat: foe, habits }) => {
      const player = view.players[foe];
      const call = Math.min(player.chips, Math.max(0, Math.max(total, view.high) - player.bet));
      const settled = !raising && view.history.some((move) => move.seat === foe && move.street === view.street && ['bet', 'raise', 'call'].includes(move.type)) && !call;
      return { put: player.put, all: player.put + call, fold: settled ? 0 : folding(view, foe, habits, call, pot, raises) };
    });
    const dead = view.players.filter((player) => player.folded || player.out).map((player) => player.put);
    let sum = 0;
    let called = 0;
    for (const deal of deals) {
      const stays = foes.map((foe, index) => foe.fold === 0 || deal.places[index] >= foe.fold);
      const most = Math.max(0, ...foes.map((foe, index) => (stays[index] ? foe.all : foe.put)));
      const risked = Math.min(paid, most);
      let beaten = 0;
      let ties = 1;
      foes.forEach((foe, index) => {
        if (!stays[index]) return;
        if (deal.theirs[index] > deal.mine) beaten = Math.max(beaten, foe.all);
        else if (deal.theirs[index] === deal.mine) ties += 1;
      });
      if (stays.includes(true)) called += 1;
      let won = Math.max(0, risked - beaten);
      foes.forEach((foe, index) => {
        won += Math.max(0, Math.min(stays[index] ? foe.all : foe.put, paid) - beaten);
      });
      for (const put of dead) won += Math.max(0, Math.min(put, paid) - beaten);
      sum += won / ties - (risked - me.put);
    }
    return { value: sum / deals.length, called: called / deals.length };
  }

  const behindOf = (view, seat) => {
    const order = view.order.filter((other) => !view.players[other].folded);
    const last = view.street === 'preflop' ? view.big : view.dealer;
    let count = 0;
    for (let other = seat; other !== last && count < order.length; count += 1) other = R.after(order, other);
    return count;
  };

  function firstIn(view, seat, tune, style, place, ctx) {
    const { big } = view.blinds;
    const me = view.players[seat];
    const stack = Math.min(me.chips + me.bet, Math.max(...view.players.filter((player) => player.seat !== seat && !player.folded && !player.out).map((player) => player.chips + player.bet)));
    const behind = Math.min(7, Math.max(0, behindOf(view, seat) - 1));
    const raise = view.legal.find((option) => option.type === 'raise');
    const give = view.legal.find((option) => option.type === 'check') || { type: 'fold' };
    const wobble = (ctx.random.int(100) - 50) / 1400;
    if (stack <= SHORT * big) {
      const limit = SHOVES[behind] * style.loose * (stack < 6 * big ? 1.35 : 1);
      return place + wobble > 1 - limit && raise ? { type: 'raise', amount: raise.amount.max } : give;
    }
    if (place + wobble <= 1 - OPENS[behind] * style.loose * tune.chart || !raise) return give;
    const size = Math.round((big * (22 + ctx.random.int(9))) / 10 / 5) * 5;
    return { type: 'raise', amount: Math.max(raise.amount.min, Math.min(raise.amount.max, size)) };
  }

  function betSize(view, seat, raise, style, ctx) {
    const { min, max } = raise.amount;
    const me = view.players[seat];
    const share = ctx.random.pick(style.sizes);
    const pot = view.put + view.high - me.bet;
    const preflop = view.street === 'preflop';
    const wanted = preflop ? view.high * (2.7 + share) + (view.put - view.high) * 0.5 : view.high + pot * share;
    const total = Math.max(min, Math.min(max, Math.round(wanted / 5) * 5));
    return total - me.bet > me.chips * 0.55 ? max : total;
  }

  function streetFee(view, seat, ranges, share) {
    const left = { preflop: 2, flop: 2, turn: 1, river: 0 }[view.street];
    const deep = ranges.some(({ seat: foe }) => view.players[foe].chips > 0) && view.players[seat].chips > 0;
    if (!left || !deep) return 0;
    return left * (behindOf(view, seat) ? 0.045 : 0.02) * share;
  }

  function decide(view, seat, ctx) {
    if (view.phase === 'between') return { action: { type: 'continue' }, hard: 0 };
    const tune = LEVELS[ctx.level] || LEVELS.hard;
    const memory = ctx.memory;
    const style = STYLES[(memory && memory.style) || 'steady'];
    const passive = view.legal.find((option) => option.type === 'check') || view.legal.find((option) => option.type === 'fold');
    ctx.propose({ type: passive.type });
    const hole = view.hand.map(H.number);
    const place = preflop(...hole);
    const raise = view.legal.find((option) => option.type === 'raise');
    const raises = view.history.filter((move) => move.street === view.street && ['bet', 'raise'].includes(move.type)).length;
    const limps = view.history.some((move) => move.street === 'preflop' && move.type === 'call');
    if (view.street === 'preflop' && !raises && !limps && seat !== view.big) return { action: firstIn(view, seat, tune, style, place, ctx), hard: 0, nodes: 1 };

    const board = view.board.map(H.number);
    const dead = new Uint8Array(52);
    for (const card of hole.concat(board)) dead[card] = 1;
    const boards = {};
    if (tune.reads) for (const [street, count] of [['flop', 3], ['turn', 4], ['river', 5]]) if (board.length >= count) boards[street] = strengths(board.slice(0, count), dead);
    if (!tune.reads && board.length) boards[view.street] = strengths(board, dead);
    const foes = view.players.filter((player) => player.seat !== seat && !player.folded && !player.out && !player.left).map((player) => player.seat);
    const ranges = rangesOf(view, seat, foes, tune, memory, boards, dead);
    const deals = imagine(view, seat, ranges, hole, board, boards[view.street], ctx, tune.sims);

    const me = view.players[seat];
    const calling = Math.min(view.high, me.bet + me.chips);
    const pot = view.put;
    const options = [];
    if (passive.type === 'fold') options.push({ action: { type: 'fold' }, value: 0 });
    const stay = worth(view, seat, ranges, deals, calling, raises);
    const fee = streetFee(view, seat, ranges, pot + 2 * (calling - me.bet));
    options.push({ action: { type: passive.type === 'fold' ? 'call' : 'check' }, value: stay.value - (passive.type === 'fold' ? fee : 0) });
    if (raise) {
      const total = betSize(view, seat, raise, style, ctx);
      const push = worth(view, seat, ranges, deals, total, raises + 1);
      const risk = streetFee(view, seat, ranges, pot + total) * push.called;
      options.push({ action: { type: 'raise', amount: total }, value: push.value - risk + (style.bold - tune.shy) * pot, bold: true });
    }
    const noise = tune.noise * (pot + view.blinds.big);
    const scored = options.map((option) => ({ ...option, value: option.value + ((ctx.random.int(1001) + ctx.random.int(1001) - 1000) / 1000) * noise }));
    const best = scored.reduce((top, option) => (option.value > top.value ? option : top));
    const trap = best.bold && passive.type === 'check' && view.street !== 'river' && ctx.random.int(100) < 14;
    return { action: trap ? { type: 'check' } : best.action, hard: 0, nodes: tune.sims };
  }

  defineBot('holdem', { remember, decide });
})();
