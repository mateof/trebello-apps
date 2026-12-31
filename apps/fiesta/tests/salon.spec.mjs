import { expect, test } from './mesa.mjs';

test('every game of the lounge shows its own cover', async ({ abrir }) => {
  const { marco } = await abrir('claves', { fase: 'salon' });
  await marco.getByText('Palabras clave').first().waitFor();
  await expect.poll(() => marco.locator('img').evaluateAll((laminas) => laminas.map((lamina) => lamina.complete && lamina.naturalWidth > 0))).not.toContain(false);
  expect(await marco.locator('img').count()).toBeGreaterThanOrEqual(3);
});
