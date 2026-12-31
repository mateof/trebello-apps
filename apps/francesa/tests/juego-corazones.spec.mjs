import { expect, test } from '@playwright/test';
import { Match, PHONE } from './juego52.mjs';

test.use(PHONE);
test.setTimeout(300000);

const playing = (changes) => ({ phase: 'play', passes: [null, null, null, null], broken: true, tricks: [3, 3, 3, 3], taken: [[], [], [], []], ...changes });
const trick = (...cards) => cards.map((card, seat) => ({ seat, card }));

async function passThree(match, cards) {
  for (const card of cards) {
    await expect(async () => {
      if (!(await match.card(card).evaluate((node) => node.classList.contains('naipe-alzado')))) await match.tap(match.card(card));
      await expect(match.card(card)).toHaveClass(/naipe-alzado/, { timeout: 700 });
    }).toPass({ timeout: 10000 });
  }
  const button = match.frame.locator('.co-pase .mz-boton');
  await expect(button).toBeEnabled();
  await button.tap();
}

test('hearts: a match is played with the finger from the pass to the winner', async ({ page }) => {
  const match = await Match.open(page, 'corazones', { opciones: { target: 50 }, ritmo: 60 });
  await match.set({ totals: [30, 44, 40, 45] });
  await match.until((view) => (view.phase === 'pass' ? passThree(match, view.hand.slice(0, 3)) : match.play(view.legal[0].card)));
  const { scores } = match.room.result;
  expect(Math.max(...scores)).toBeGreaterThanOrEqual(50);
  await expect(match.frame.locator('.mz-marcador li')).toHaveCount(4, { timeout: 20000 });
  await match.close();
});

test('hearts: the pass and the trick fit a phone upright and sideways', async ({ page }) => {
  const match = await Match.open(page, 'corazones');
  await match.expectFits(['.co-pase', '.co-huecos', '.naipes-mano .naipe']);
  await match.set(playing({ turn: 0, hands: [['p3', 'p9', 'h2', 'h7', 'h11', 't4', 't8', 't13', 'd2', 'd5', 'd9', 'd12', 'd1'], ['p2'], ['p4'], ['p5']], lastTrick: { winner: 2, cards: trick('t1', 't2', 't3', 't5') } }));
  await match.expectFits(['.f5-tabla', '.co-sello', '.f5-ultima', '.naipes-mano .naipe']);
  await match.close();
});

test('hearts: a card that is not allowed stays in the hand and says why', async ({ page }) => {
  const match = await Match.open(page, 'corazones');
  await match.set(playing({ turn: 0, trick: [{ seat: 3, card: 't9' }], hands: [['t3', 'h4'], ['p2'], ['p4'], ['p5']] }));
  await expect(match.card('h4')).toHaveClass(/naipe-vetado/);
  await match.tap(match.card('h4'));
  await expect(match.frame.locator('.f5-aviso')).toContainText('tréboles');
  await expect(match.card('h4')).toHaveCount(1);
  await match.play('t3');
  await match.close();
});

test('hearts: the queen of spades gets its banner and the last trick can be reviewed', async ({ page }) => {
  const match = await Match.open(page, 'corazones');
  await match.set(playing({ turn: 0, trick: [], hands: [['p13', 't3'], ['p12', 't4'], ['p4', 't5'], ['p5', 't6']] }));
  await match.play('p13');
  for (const [person, card] of [['p2', 'p12'], ['p3', 'p4']]) await match.act(person, { type: 'play', card });
  match.banco.salas.actuar(match.room, 'p4', { type: 'play', card: 'p5' });
  await expect(match.frame.locator('.f5-cartel')).toBeVisible();
  await expect(match.frame.locator('.f5-cartel')).toHaveCount(0);
  await match.frame.locator('.f5-ultima').tap();
  await expect(match.frame.locator('.f5-repaso .naipe')).toHaveCount(4);
  await match.frame.locator('.f5-repaso').tap();
  await expect(match.frame.locator('.f5-repaso')).toBeHidden();
  await match.close();
});

test('hearts: reloading paints the same table and a spectator sees no hand', async ({ page, context }) => {
  const match = await Match.open(page, 'corazones');
  await match.set(playing({ turn: 0, trick: [{ seat: 3, card: 't9' }], hands: [['t3', 'h4'], ['p2'], ['p4'], ['p5']], taken: [['h1'], ['p12'], [], []], lastTrick: { winner: 3, cards: trick('t1', 't2', 't3', 't5') } }));
  await match.expectSameAfterReload();
  const other = await match.watch(context);
  await expect(other.locator('.f5-corro .naipe')).toHaveCount(1);
  await expect(other.locator('.naipes-mano .naipe')).toHaveCount(0);
  await match.close();
});
