var Contrato = (function () {
  const R = Ronda;
  const SET = 3;
  const RUN = 4;
  const LONGEST = 13;
  const STARTS = 11;
  const CONTRACTS = [[2, 0], [1, 1], [0, 2], [3, 0], [2, 1], [1, 2], [0, 3]].map(([sets, runs]) => ({ sets, runs }));
  const FAR = 1e6;

  const bits = (mask) => R.each(RUN, (at) => (mask >> at) & 1);
  const GAPS = R.each(16, (mask) => {
    const gaps = bits(mask).map((held) => !held);
    let usable = 0;
    let before = false;
    for (const gap of gaps) {
      before = gap && !before;
      if (before) usable += 1;
    }
    return { missing: gaps.filter(Boolean).length, usable };
  });

  const pointsOf = (rank) => (rank === 1 ? 20 : Math.min(rank, 10));
  const value = (card) => (R.isJoker(card) ? 50 : pointsOf(R.rankOf(card)));
  const place = (rank) => (rank === 14 ? 1 : rank);
  const cardsIn = ({ sets, runs }) => sets * SET + runs * RUN;

  function gridOf(cards) {
    const grid = { suits: R.each(4, () => new Uint8Array(14)), jokers: 0 };
    for (const card of cards) {
      if (R.isJoker(card)) grid.jokers += 1;
      else grid.suits[R.SUITS.indexOf(card[0])][R.rankOf(card)] += 1;
    }
    return grid;
  }

  function search(grid, contract, onBest) {
    const { suits, jokers } = grid;
    const windows = [];
    if (contract.runs) for (let suit = 0; suit < 4; suit += 1) for (let low = 1; low <= STARTS; low += 1) windows.push({ suit, low });
    const chosen = [];
    let best = FAR;
    const heldIn = ({ suit, low }) => {
      let mask = 0;
      for (let at = 0; at < RUN; at += 1) if (suits[suit][place(low + at)]) mask |= 1 << at;
      return mask;
    };
    const spent = (sets) => R.sum(sets.map(({ rank, count }) => count * pointsOf(rank))) + R.sum(chosen.flatMap(({ low, mask }) => bits(mask).map((held, at) => held * pointsOf(place(low + at)))));
    const finish = (missing, usable) => {
      const groups = [];
      if (contract.sets) for (let rank = 1; rank <= 13; rank += 1) {
        for (let count = suits[0][rank] + suits[1][rank] + suits[2][rank] + suits[3][rank]; count > 0; count -= SET) groups.push({ rank, count: Math.min(SET, count) });
      }
      groups.sort((a, b) => b.count - a.count || pointsOf(b.rank) - pointsOf(a.rank));
      const sets = groups.slice(0, contract.sets);
      let lack = missing + (contract.sets - sets.length) * SET;
      let room = usable + (contract.sets - sets.length) * (SET - 1);
      for (const { count } of sets) {
        lack += SET - count;
        room += SET - count;
      }
      const left = lack - Math.min(jokers, room);
      const cost = left * 100 + Math.min(lack, jokers) - (onBest ? spent(sets) / 1000 : 0);
      if (cost >= best) return;
      best = cost;
      if (onBest) onBest(chosen.slice(), sets, left);
    };
    const runs = (from, open, missing, usable) => {
      if (!open) {
        finish(missing, usable);
        return;
      }
      if ((missing - jokers) * 100 - (onBest ? 1 : 0) >= best) return;
      for (let index = from; index < windows.length; index += 1) {
        const window = windows[index];
        const mask = heldIn(window);
        const gap = GAPS[mask];
        if (gap.missing > RUN - 2) continue;
        for (let at = 0; at < RUN; at += 1) if (mask & (1 << at)) suits[window.suit][place(window.low + at)] -= 1;
        chosen.push({ ...window, mask });
        runs(index, open - 1, missing + gap.missing, usable + gap.usable);
        chosen.pop();
        for (let at = 0; at < RUN; at += 1) if (mask & (1 << at)) suits[window.suit][place(window.low + at)] += 1;
      }
      finish(missing + open * (RUN - 1), usable + open);
    };
    runs(0, contract.runs, 0, 0);
    return Math.ceil((best - jokers) / 100);
  }

  const missing = (grid, contract) => search(grid, contract);

  function arrangeSet(cards) {
    const natural = cards.filter((card) => !R.isJoker(card));
    if (cards.length < SET || !natural.length || natural.some((card) => R.rankOf(card) !== R.rankOf(natural[0]))) return null;
    return { kind: 'set', rank: R.rankOf(natural[0]), cards: natural.sort(R.bySuit).concat(cards.filter(R.isJoker)) };
  }

  function arrangeRun(cards, high) {
    const natural = cards.filter((card) => !R.isJoker(card));
    if (cards.length < RUN || cards.length > LONGEST || natural.length < 2 || natural.some((card) => card[0] !== natural[0][0])) return null;
    const rank = (card) => (high && R.rankOf(card) === 1 ? 14 : R.rankOf(card));
    const jokers = cards.filter(R.isJoker);
    const sorted = natural.slice().sort((a, b) => rank(a) - rank(b));
    let low = rank(sorted[0]);
    const out = [sorted[0]];
    for (let index = 1; index < sorted.length; index += 1) {
      const step = rank(sorted[index]) - rank(sorted[index - 1]);
      if (step < 1 || step > 2 || (step === 2 && !jokers.length)) return null;
      if (step === 2) out.push(jokers.pop());
      out.push(sorted[index]);
    }
    if (jokers.length && low + out.length <= 14) out.push(jokers.pop());
    if (jokers.length && low > 1) {
      out.unshift(jokers.pop());
      low -= 1;
    }
    return jokers.length ? null : { kind: 'run', suit: natural[0][0], low, cards: out };
  }

  const arrange = (cards) => arrangeSet(cards) || arrangeRun(cards, false) || arrangeRun(cards, true);

  function ends(meld, card) {
    const joker = R.isJoker(card);
    if (meld.kind === 'set') return joker || R.rankOf(card) === meld.rank ? ['high'] : [];
    if (meld.cards.length >= LONGEST) return [];
    const list = [];
    const next = meld.low + meld.cards.length;
    const suits = joker || card[0] === meld.suit;
    if (suits && next <= 14 && (joker ? !R.isJoker(meld.cards[meld.cards.length - 1]) : R.rankOf(card) === place(next))) list.push('high');
    if (suits && meld.low > 1 && (joker ? !R.isJoker(meld.cards[0]) : R.rankOf(card) === meld.low - 1)) list.push('low');
    return list;
  }

  function extend(meld, card, end) {
    if (end === 'low') return { ...meld, low: meld.low - 1, cards: [card].concat(meld.cards) };
    if (meld.kind === 'run' || R.isJoker(card)) return { ...meld, cards: meld.cards.concat(card) };
    const jokers = meld.cards.filter(R.isJoker);
    return { ...meld, cards: meld.cards.filter((other) => !R.isJoker(other)).concat(card, jokers) };
  }

  const covered = (meld, card) => (meld.kind !== 'run' || R.isJoker(card) || card[0] !== meld.suit ? -1 : meld.cards.findIndex((other, index) => R.isJoker(other) && R.rankOf(card) === place(meld.low + index)));

  function plan(cards, contract) {
    let runs = [];
    let sets = [];
    let lacking = 0;
    search(gridOf(cards), contract, (windows, groups, left) => {
      runs = windows;
      sets = groups;
      lacking = left;
    });
    let rest = cards.slice().sort(R.bySuit);
    const jokers = rest.filter(R.isJoker);
    const take = (match) => {
      const card = rest.find(match);
      if (card) rest = R.without(rest, [card]);
      return card;
    };
    const groups = [];
    for (const { suit, low, mask } of runs) {
      const slots = bits(mask).map((held, at) => (held ? take((card) => card[0] === R.SUITS[suit] && R.rankOf(card) === place(low + at)) : null));
      slots.forEach((slot, at) => {
        if (!slot && jokers.length && (at === 0 || !slots[at - 1] || !R.isJoker(slots[at - 1]))) slots[at] = take((card) => card === jokers[0]) && jokers.shift();
      });
      groups.push(slots.filter(Boolean));
    }
    for (const { rank, count } of sets) {
      const group = R.each(count, () => take((card) => !R.isJoker(card) && R.rankOf(card) === rank));
      while (group.length < SET && jokers.length) group.push(take((card) => card === jokers[0]) && jokers.shift());
      groups.push(group);
    }
    if (lacking) return { missing: lacking, ready: false, groups, loose: rest, melds: [] };
    const melds = groups.map(arrange);
    if (melds.some((meld) => !meld)) return { missing: 1, ready: false, groups, loose: rest, melds: [] };
    for (let grown = true; grown && rest.length > 1;) {
      grown = false;
      for (const card of rest) {
        const index = R.isJoker(card) ? -1 : melds.findIndex((meld) => ends(meld, card).length);
        if (index < 0) continue;
        melds[index] = extend(melds[index], card, ends(melds[index], card)[0]);
        rest = R.without(rest, [card]);
        grown = true;
        break;
      }
    }
    return { missing: 0, ready: rest.length > 0, groups: melds.map((meld) => meld.cards), loose: rest, melds: rest.length ? melds.map((meld) => meld.cards) : [] };
  }

  const meets = (melds, contract) => melds.filter((meld) => meld.kind === 'set').length === contract.sets && melds.length === contract.sets + contract.runs;

  return { CONTRACTS, value, cardsIn, gridOf, missing, arrange, ends, extend, covered, plan, meets };
})();
