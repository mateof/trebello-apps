var Una = (() => {
  const COLORS = ['r', 'y', 'g', 'b'];
  const NUMBERS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
  const SKIP = 's';
  const REVERSE = 'v';
  const DRAW_TWO = 'd';
  const WILD = 'w';
  const DRAW_FOUR = 'f';
  const FACES = [...NUMBERS, SKIP, REVERSE, DRAW_TWO, WILD, DRAW_FOUR];
  const SPECIAL_POINTS = 20;
  const WILD_POINTS = 50;
  const colorOf = (card) => (COLORS.includes(card[0]) ? card[0] : null);
  const faceOf = (card) => (colorOf(card) ? card[1] : card[0]);
  const isWild = (card) => colorOf(card) === null;
  const isNumber = (card) => NUMBERS.includes(faceOf(card));
  const without = (hand, cards) => hand.filter((card) => !cards.includes(card));
  const countColor = (hand, color) => hand.filter((card) => colorOf(card) === color).length;

  function pointsOf(card) {
    if (isNumber(card)) return Number(faceOf(card));
    return isWild(card) ? WILD_POINTS : SPECIAL_POINTS;
  }

  const handPoints = (hand) => hand.reduce((total, card) => total + pointsOf(card), 0);
  const placeOf = (card) => (isWild(card) ? COLORS.length : COLORS.indexOf(colorOf(card))) * FACES.length + FACES.indexOf(faceOf(card));
  const byColor = (one, other) => placeOf(one) - placeOf(other) || (one < other ? -1 : 1);

  function deck(decks) {
    const pairs = Array.from({ length: decks }, (_nothing, index) => ['ab', 'cd'][index]);
    const colored = COLORS.flatMap((color) => FACES.slice(0, -2).flatMap((face) => pairs.flatMap((pair) => (face === '0' ? [pair[0]] : [...pair]).map((copy) => color + face + copy))));
    const wilds = [WILD, DRAW_FOUR].flatMap((face) => Array.from({ length: 4 * decks }, (_nothing, index) => face + (index + 1)));
    return [...colored, ...wilds];
  }

  function order(players, first, direction) {
    const total = players.length;
    return players.map((_plays, step) => (((first + direction * step) % total) + total) % total).filter((seat) => players[seat]);
  }

  function follow(players, seat, direction, steps = 1) {
    const others = order(players, seat + direction, direction);
    return others.length ? others[(steps - 1) % others.length] : seat;
  }

  return { COLORS, SKIP, REVERSE, DRAW_TWO, WILD, DRAW_FOUR, colorOf, faceOf, isWild, isNumber, without, countColor, pointsOf, handPoints, byColor, deck, order, follow };
})();
