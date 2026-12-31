import { expect, test } from '@playwright/test';
import { Match, PHONE } from './juego52.mjs';

test.use(PHONE);
test.setTimeout(300000);

const playing = (changes) => ({ phase: 'play', bids: [3, 4, 0, 5], broken: true, tricks: [3, 4, 0, 4], score: [120, 64], bags: [8, 2], ...changes });
const LONG = ['p1', 'p9', 'p4', 'h13', 'h7', 'h2', 'd12', 'd10', 'd3', 't1', 't11', 't6', 't5'];

const bid = async (match, tricks) => {
  const chip = match.frame.locator('.pi-ficha').nth(tricks);
  await chip.tap();
  const button = match.frame.locator('.f5-panel .mz-boton');
  if (await button.count()) await button.tap();
};

test('spades: a match is played with the finger from the bid to the winning pair', async ({ page }) => {
  const match = await Match.open(page, 'picas', { ritmo: 60 });
  await match.set({ score: [225, 228] });
  await match.until((view) => (view.phase === 'bid' ? bid(match, 3) : match.play(view.legal[0].card)));
  expect([[0, 2], [1, 3]]).toContainEqual(match.room.result.winners);
  await expect(match.frame.locator('.mz-marcador li')).toHaveCount(4, { timeout: 20000 });
  await match.close();
});

test('spades: the bid and the trick fit a phone upright and sideways', async ({ page }) => {
  const match = await Match.open(page, 'picas');
  await match.set({ turn: 0, phase: 'bid', bids: [null, 4, 0, null] });
  await expect(match.frame.locator('.pi-ficha')).toHaveCount(14);
  await match.expectFits(['.pi-ficha', '.naipes-mano .naipe']);
  await match.set(playing({ turn: 0, hands: [LONG, ['p2'], ['p5'], ['p7']], lastTrick: { winner: 1, cards: ['t1', 't2', 't3', 't5'].map((card, seat) => ({ seat, card })) } }));
  await match.expectFits(['.f5-tabla', '.f5-ultima', '.naipes-mano .naipe']);
  await match.close();
});

test('spades: closed spades cannot be led and the table says so', async ({ page }) => {
  const match = await Match.open(page, 'picas');
  await match.set(playing({ turn: 0, broken: false, hands: [['p1', 'd4'], ['p2'], ['p5'], ['p7']] }));
  await expect(match.card('p1')).toHaveClass(/naipe-vetado/);
  await match.tap(match.card('p1'));
  await expect(match.frame.locator('.f5-aviso')).toBeVisible();
  await match.play('d4');
  await match.close();
});

test('spades: the hand is added up pair by pair, with the bags and the nil', async ({ page }) => {
  const match = await Match.open(page, 'picas');
  await match.set(playing({ turn: 3, trick: [{ seat: 0, card: 't13' }, { seat: 1, card: 't2' }, { seat: 2, card: 't3' }], hands: [[], [], [], ['t9']] }));
  match.banco.salas.actuar(match.room, 'p4', { type: 'play', card: 't9' });
  const sheet = match.frame.locator('.f5-papel');
  await expect(sheet).toBeVisible({ timeout: 20000 });
  await page.waitForTimeout(1500);
  await expect(sheet).toContainText('251');
  await expect(sheet).toContainText('9/10');
  await match.expectFits(['.f5-papel']);
  await match.close();
});

test('spades: reloading paints the same table and a spectator sees no hand', async ({ page, context }) => {
  const match = await Match.open(page, 'picas');
  await match.set(playing({ turn: 0, trick: [{ seat: 3, card: 't9' }], hands: [['t3', 'h4'], ['p2', 'p3'], ['p5', 'p6'], ['p7']] }));
  await match.expectSameAfterReload();
  const other = await match.watch(context);
  await expect(other.locator('.f5-corro .naipe')).toHaveCount(1);
  await expect(other.locator('.naipes-mano .naipe')).toHaveCount(0);
  await match.close();
});
