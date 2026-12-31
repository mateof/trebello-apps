import { expect, test } from '@playwright/test';
import { Match, PHONE } from './juego52.mjs';

test.use(PHONE);
test.setTimeout(300000);

const HAND = ['d5', 't5', 'h1', 'd1', 't1', 'h9', 'd13', 't13', 'p12', 'h4'];
const MANY = ['p1', 'h1', 'd1', 'p2', 'p3', 'h3', 'd3', 't4', 'p5', 'h5', 'p6', 'p7', 'h8', 'd8', 'p9', 'h10', 'p11', 'h11', 'p12', 'p13', 'h13'];
const RIVALS = [['d6', 'd7', 'd8'], ['t6', 't2'], ['t7', 't8', 't9', 't10']];
const PLAYS = [{ seat: 1, cards: ['p1', 'p2'], rank: 5 }, { seat: 2, cards: ['p3'], rank: 5 }, { seat: 3, cards: ['h5', 'h6', 'h7'], rank: 5 }];
const table = (changes) => ({ turn: 0, phase: 'play', rank: 5, moves: 6, gone: [], plays: PLAYS, hands: [HAND, ...RIVALS], ...changes });
const column = (match, rank) => match.frame.locator(`.me-columna[data-numero="${rank}"]`);

test('cheat: a match is played with the finger until somebody wins', async ({ page }) => {
  const match = await Match.open(page, 'mentiroso', { asientos: 3, ritmo: 60 });
  await match.set({ hands: match.state.hands.map((hand) => hand.slice(0, 5)) });
  let turns = 0;
  await match.until(async (view) => {
    turns += 1;
    const doubts = view.legal.some(({ type }) => type === 'doubt') && (view.phase === 'doubt' || turns % 3 === 0);
    if (doubts) {
      await match.frame.locator('.me-duda').tap();
      return;
    }
    const honest = view.hand.find((card) => parseInt(card.slice(1), 10) === view.rank) ?? view.hand[0];
    await column(match, parseInt(honest.slice(1), 10)).tap();
    await match.frame.locator('.me-echa').tap();
  });
  await expect(match.frame.locator('.mz-marcador li')).toHaveCount(3, { timeout: 20000 });
  await match.close();
});

test('cheat: leading, following and doubting fit a phone upright and sideways', async ({ page }) => {
  const match = await Match.open(page, 'mentiroso');
  await match.set(table({ plays: [] }));
  await match.expectFits(['.me-numero', '.me-echa', '.me-columna']);
  await match.set(table());
  await match.expectFits(['.me-duda', '.me-echa', '.me-dicho', '.me-columna']);
  await match.set(table({ hands: [MANY, ...RIVALS], moves: 9 }));
  await match.expectFits(['.me-duda', '.me-echa', '.me-columna']);
  await match.close();
});

test('cheat: the button tells a truth from a lie and the claim goes out with the chosen cards', async ({ page }) => {
  const match = await Match.open(page, 'mentiroso');
  await match.set(table());
  const send = match.frame.locator('.me-echa');
  await expect(send).toBeDisabled();
  await column(match, 5).tap();
  await column(match, 5).tap();
  await expect(send).toContainText('2 cincos');
  const honest = await send.innerText();
  await column(match, 9).tap();
  await expect(send).toContainText('3 cincos');
  expect((await send.innerText()).split('\n').at(-1)).not.toBe(honest.split('\n').at(-1));
  await send.tap();
  await expect.poll(() => match.state.plays.at(-1)).toEqual({ seat: 0, cards: expect.arrayContaining(['d5', 't5', 'h9']), rank: 5 });
  await expect(match.frame.locator('.me-columna')).toHaveCount(4);
  await match.close();
});

test('cheat: a doubt turns the cards over and the pile goes to whoever loses it', async ({ page }) => {
  const match = await Match.open(page, 'mentiroso');
  await match.set(table());
  await match.frame.locator('.me-duda').tap();
  await expect(match.frame.locator('.me-juicio .me-mal')).toHaveCount(2);
  await expect(match.frame.locator('.me-juicio .me-bien')).toHaveCount(1);
  await expect(match.frame.locator('.me-sello')).toHaveText('¡Mentira!');
  await expect(match.frame.locator('.me-juicio')).toHaveCount(0);
  expect(match.state.hands[3]).toHaveLength(10);
  await expect(match.frame.locator('.me-numero')).toHaveCount(13);
  await match.close();
});

test('cheat: with the whole table doubting there are two answers and a clock', async ({ page }) => {
  const match = await Match.open(page, 'mentiroso', { opciones: { doubt: 'all', claim: 'next' } });
  await match.set(table({ phase: 'doubt', answers: {}, until: Date.now() + 60000 }));
  await match.expectFits(['.me-duda', '.me-creo', '.me-reloj']);
  await match.frame.locator('.me-creo').tap();
  await expect.poll(() => match.state.answers).toEqual({ 0: false });
  await expect(match.frame.locator('.me-creo')).toBeHidden();
  await match.close();
});

test('cheat: reloading paints the same table and a spectator sees no card', async ({ page, context }) => {
  const match = await Match.open(page, 'mentiroso');
  await match.set(table());
  await match.expectSameAfterReload();
  const other = await match.watch(context);
  await expect(other.locator('.me-dicho')).toBeVisible();
  await expect(other.locator('.f5 [data-carta]')).toHaveCount(0);
  await match.close();
});
