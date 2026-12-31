import { expect, test } from '@playwright/test';
import { Match, PHONE } from './juego52.mjs';

test.use(PHONE);
test.setTimeout(300000);

const HAND = ['h2', 'p5', 'd8', 't4', 't9', 't13', 'h11'];
const table = (match, changes) => ({ discard: ['d9', 'h5'], suit: 'h', turn: 0, direction: 1, pending: 0, drawn: null, hands: [HAND, ...match.state.hands.slice(1)], ...changes });

async function move(match, view) {
  const card = view.legal.find(({ type }) => type === 'play');
  if (!card) {
    await match.next();
    return;
  }
  const call = match.frame.locator('.oc-voz');
  if (view.options.call && view.hand.length === 2) {
    await expect(call).toBeVisible();
    await match.tap(call);
  }
  if (!card.suits || view.hand.length === 1) {
    await match.play(card.card);
    return;
  }
  const colours = match.frame.locator('.oc-color');
  await match.play(card.card, () => expect(colours).toHaveCount(4, { timeout: 700 }));
  await colours.first().tap();
}

test('crazy eights: a match is played with the finger until somebody runs out of cards', async ({ page }) => {
  const match = await Match.open(page, 'ocholoco', { asientos: 3, ritmo: 60 });
  await match.until((view) => move(match, view));
  expect(match.room.result.winners).toHaveLength(1);
  await expect(match.frame.locator('.mz-marcador li')).toHaveCount(3, { timeout: 20000 });
  await match.close();
});

test('crazy eights: the table fits a phone upright and sideways with four and with seven people', async ({ page }) => {
  const match = await Match.open(page, 'ocholoco', { asientos: 7, opciones: { target: 100 } });
  await match.set(table(match, { totals: [10, 55, 0, 32, 90, 7, 41] }));
  await match.expectFits(['.oc-mazo', '.oc-pila .naipe', '.f5-tabla', '.naipes-mano .naipe']);
  await match.set({ hands: [['h2', 'h7'], ...match.state.hands.slice(1)] });
  await match.expectFits(['.oc-voz', '.oc-mazo', '.f5-tabla']);
  await match.close();
});

test('crazy eights: an eight asks for a suit, can be taken back and then changes the suit', async ({ page }) => {
  const match = await Match.open(page, 'ocholoco');
  await match.set(table(match));
  const colours = match.frame.locator('.oc-color');
  const ask = () => match.play('d8', () => expect(colours).toHaveCount(4, { timeout: 700 }));
  await ask();
  await match.expectFits(['.oc-color', '.oc-volver']);
  await match.frame.locator('.oc-volver').tap();
  await expect(colours).toHaveCount(0);
  await expect(match.card('d8')).toHaveCount(1);
  await ask();
  await colours.filter({ hasText: 'Tréboles' }).tap();
  await expect(match.card('d8')).toHaveCount(0);
  expect(match.state.suit).toBe('t');
  await match.close();
});

test('crazy eights: calling the last card avoids the two cards of forgetting it', async ({ page }) => {
  const match = await Match.open(page, 'ocholoco');
  await match.set(table(match, { hands: [['h4', 'h7'], ...match.state.hands.slice(1)] }));
  await match.play('h4', () => expect.poll(() => match.state.turn, { timeout: 700 }).toBe(1));
  await expect(match.frame.locator('.naipes-mano .naipe')).toHaveCount(3, { timeout: 15000 });
  await match.set(table(match, { hands: [['h9', 'h10'], ...match.state.hands.slice(1)] }));
  await match.tap(match.frame.locator('.oc-voz'));
  await expect(match.frame.locator('.oc-voz')).toHaveAttribute('aria-pressed', 'true');
  await match.play('h9');
  expect(match.state.hands[0]).toEqual(['h10']);
  await match.close();
});

test('crazy eights: the deck deals the cards of an unanswered two', async ({ page }) => {
  const match = await Match.open(page, 'ocholoco');
  await match.set(table(match, { discard: ['h5', 'd2'], suit: 'd', pending: 4, hands: [['h4', 'h7', 'd9'], ...match.state.hands.slice(1)] }));
  await match.frame.locator('.oc-mazo').tap();
  await expect(match.frame.locator('.naipes-mano .naipe')).toHaveCount(7, { timeout: 15000 });
  expect(match.state.pending).toBe(0);
  await match.close();
});

test('crazy eights: reloading paints the same table and a spectator sees no hand', async ({ page, context }) => {
  const match = await Match.open(page, 'ocholoco');
  await match.set(table(match, { discard: ['h5'] }));
  await match.expectSameAfterReload();
  const other = await match.watch(context);
  await expect(other.locator('.oc-pila .naipe')).toHaveCount(1);
  await expect(other.locator('.naipes-mano .naipe')).toHaveCount(0);
  await match.close();
});
