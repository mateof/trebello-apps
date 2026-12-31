{
  const { RANKS, rankOf } = Mesa52;
  const LEVELS = {
    easy: { counts: false, recalls: false, noise: 5, plans: false },
    normal: { counts: true, recalls: false, noise: 2.5, plans: false },
    hard: { counts: true, recalls: true, noise: 0.6, plans: true },
  };
  const LIES = [0, 0.6, 0.3, 0.08, 0.02];
  const LEAD = 2;

  const emptyRanks = () => new Array(14).fill(0);

  function tally(cards) {
    const many = emptyRanks();
    for (const card of cards) many[rankOf(card)] += 1;
    return many;
  }

  function atLeast(wanted, drawn, good, total) {
    if (wanted > good || wanted > drawn) return 0;
    let ways = 1;
    for (let i = 0; i < drawn; i += 1) ways *= Math.max(0, total - good - i) / Math.max(1, total - i);
    let below = 0;
    let term = ways;
    for (let k = 0; k < wanted; k += 1) {
      below += term;
      const rest = total - good - drawn + k + 1;
      if (rest <= 0) return 1;
      term *= ((good - k) * (drawn - k)) / ((k + 1) * rest);
    }
    return Math.max(0, Math.min(1, 1 - below));
  }

  function remember(memory, events, view) {
    const kept = memory ?? { held: view.players.map(emptyRanks), caught: view.players.map(() => [1, 1]) };
    let mine = memory?.mine ?? [];
    for (const event of events) {
      if (event.type === 'claim') {
        const held = kept.held[event.seat];
        held[event.rank] = Math.max(0, held[event.rank] - event.count);
      } else if (event.type === 'reveal') {
        const { seat, loser, cards, lie } = event;
        kept.caught[seat][lie ? 0 : 1] += 1;
        const shown = loser === view.me ? [] : cards.concat(seat === view.me ? mine.filter((card) => !cards.includes(card)) : mine);
        for (const card of shown) kept.held[loser][rankOf(card)] += 1;
        mine = [];
      } else if (event.type === 'fours') for (const held of kept.held) held[event.rank] = 0;
      else if (event.type === 'leave') kept.held[event.seat] = emptyRanks();
    }
    for (const card of view.myPile) if (!mine.includes(card)) mine.push(card);
    return { ...kept, mine: view.pile ? mine : [] };
  }

  function lieChance(view, me, memory, level) {
    const { seat, count, rank } = view.plays[view.plays.length - 1];
    const own = tally(view.hand)[rank];
    const mine = tally(view.myPile)[rank];
    const held = level.recalls && memory ? memory.held : null;
    const elsewhere = held ? held.reduce((total, ranks, who) => total + (who === seat || who === me ? 0 : ranks[rank]), 0) : 0;
    const left = Math.max(0, 4 - own - (level.counts ? mine : 0) - elsewhere);
    if (count > left) return 1;
    if (held && held[seat][rank] >= count) return 0.02;
    const others = view.players.reduce((total, player, who) => total + (who === me ? 0 : player.cards), 0) + view.pile - view.myPile.length;
    const claimed = view.plays.slice(0, -1).reduce((total, play) => total + (play.seat !== me && play.rank === rank ? play.count : 0), 0);
    const free = Math.max(0, left - claimed * 0.45);
    const whole = Math.floor(free);
    const from = view.players[seat].cards + count;
    const has = atLeast(count, from, whole, others) * (1 - free + whole) + atLeast(count, from, whole + 1, others) * (free - whole);
    const [lies, truths] = held ? memory.caught[seat] : [1, 1];
    const style = Math.max(0.6, Math.min(1.7, (2 * lies) / (lies + truths)));
    const lying = (1 - has) * LIES[count] * style;
    const honest = has * (view.plays.length === 1 && view.options.claim === 'same' ? 1.5 : 0.8);
    return lying / Math.max(1e-9, lying + honest);
  }

  function suspicion(view, me, count, rank, own) {
    const claimed = view.plays.reduce((total, play) => total + (play.rank === rank ? play.count : 0), 0) + count;
    const over = Math.max(0, claimed - 2) * 0.17 + Math.max(0, count - 1) * 0.08;
    const last = view.hand.length === count ? 1 : 0;
    return Math.min(0.97, 0.16 + over + (claimed > 4 ? 0.45 : 0) - own * 0.02 + last);
  }

  function soon(view, rank) {
    if (view.options.claim !== 'next') return 0;
    const people = view.players.filter(({ left }) => !left).length;
    const away = (rank - view.rank + 13) % 13;
    return away % people === 0 ? 3 - away / 13 : 0.4;
  }

  function plansFor(view, me, level, random) {
    const option = view.legal.find(({ type }) => type === 'play');
    const many = tally(view.hand);
    const plans = [];
    for (const rank of option.ranks) {
      const honest = view.hand.filter((card) => rankOf(card) === rank);
      const junk = view.hand.filter((card) => rankOf(card) !== rank).map((card) => [many[rankOf(card)] + (level.plans ? soon(view, rankOf(card)) : 0) + random.int(100) / 120, card]).sort((a, b) => a[0] - b[0]).map(([, card]) => card);
      const lead = option.ranks.length > 1;
      if (lead && !honest.length && random.int(12)) continue;
      const upTo = Math.min(option.choose.max, honest.length + 2);
      for (let count = 1; count <= upTo; count += 1) {
        const good = honest.slice(0, count);
        const bad = junk.slice(0, count - good.length);
        if (good.length + bad.length < count) continue;
        plans.push({ rank, cards: good.concat(bad), lie: bad.length > 0, kept: honest.length - good.length });
      }
    }
    return plans.map((plan) => {
      const { cards, rank, lie, kept } = plan;
      const doubted = suspicion(view, me, cards.length, rank, many[rank]);
      const pile = view.pile + cards.length;
      const caught = lie ? -(pile + LEAD) : 2 + pile * 0.25;
      const saved = kept && level.plans ? -0.3 * kept : 0;
      return { action: { type: 'play', cards, rank }, value: cards.length * (1 - (lie ? doubted : 0)) + doubted * caught + saved };
    });
  }

  function decide(view, me, ctx) {
    const level = LEVELS[ctx.level];
    const { random } = ctx;
    const can = (type) => view.legal.some((option) => option.type === type);
    const wobble = () => (random.int(2001) / 1000 - 1) * level.noise;
    const plans = can('play') ? plansFor(view, me, level, random) : [];
    const play = plans.reduce((top, plan) => {
      const value = plan.value + wobble();
      return !top || value > top.value ? { ...plan, value } : top;
    }, null);
    if (!can('doubt')) return { action: play.action, hard: 0 };
    const accused = view.plays[view.plays.length - 1];
    const left = view.players[accused.seat].cards;
    if (!left && (ctx.level !== 'easy' || random.int(4))) return { action: { type: 'doubt' }, hard: 0 };
    const lie = lieChance(view, me, ctx.memory, level);
    const rivals = view.players.filter((player) => !player.left).length - 1;
    const hurt = 0.35 + 1 / rivals + 2 / (left + 1);
    const doubt = lie * (view.pile * hurt * 0.6 + LEAD) - (1 - lie) * (view.pile + LEAD) + wobble();
    if (can('trust')) return { action: { type: doubt > (level.plans ? 0.8 : 0) ? 'doubt' : 'trust' }, hard: 0 };
    return { action: doubt > play.value ? { type: 'doubt' } : play.action, hard: 0 };
  }

  defineBot('mentiroso', {
    options(view) {
      const random = { int: () => 1 };
      return view.legal.flatMap((option) => (option.type === 'play' ? option.ranks.map((rank) => ({ type: 'play', rank, cards: [view.hand.find((card) => rankOf(card) === rank) ?? view.hand[random.int(1) % view.hand.length]] })) : [{ type: option.type }]));
    },
    remember,
    decide,
  });
}
