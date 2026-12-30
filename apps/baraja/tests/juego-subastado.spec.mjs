import { expect, test } from '@playwright/test';
import { MOVIL, Partida } from './juego-mesa.mjs';

test.use(MOVIL);
test.setTimeout(240000);

const pasan = (vista) => (vista?.legal.some(({ type }) => type === 'pass') ? { type: 'pass' } : false);

test('subastado: two whole hands played with the finger close the match', async ({ page }) => {
  const mesa = await Partida.abrir(page, 'subastado', { asientos: 3, ritmo: 60, opciones: { target: 300 }, calma: true });
  await mesa.hasta(async (vista, tipos) => {
    if (tipos.has('continue')) mesa.estado.score = [290, 295, 285];
    if (tipos.has('bid')) await mesa.boton(/^Pujar/).tap();
    else if (tipos.has('pass')) await mesa.boton('Pasar').tap();
    else if (tipos.has('trump')) {
      await mesa.marco.locator('.su-palo').nth(1).tap();
      await mesa.boton(/^Jugar a/).tap();
    } else if (tipos.has('meld') || tipos.has('continue')) await mesa.seguir();
    else await mesa.jugarBaza(vista);
  });
  await expect(mesa.marco.locator('.mz-marcador li')).toHaveCount(3, { timeout: 15000 });
  await mesa.cerrar();
});

test('subastado: the bid is raised with the thumb and trump needs two taps', async ({ page }) => {
  const mesa = await Partida.abrir(page, 'subastado', { asientos: 4, ritmo: 900, guion: pasan });
  await expect.poll(() => mesa.vista().legal.some(({ type }) => type === 'bid'), { timeout: 15000 }).toBe(true);
  await expect(mesa.boton(/^Pujar 60/)).toBeVisible();
  await mesa.cabe();
  await mesa.boton('+20').tap();
  await mesa.boton(/^Pujar 80/).tap();
  await expect(mesa.marco.locator('.bz-cartel')).toContainText('¡Adjudicado!', { timeout: 15000 });
  await expect(mesa.marco.locator('.su-palo')).toHaveCount(4, { timeout: 15000 });
  const seguir = mesa.marco.locator('.bz-fila .mz-boton');
  await expect(seguir).toBeDisabled();
  await mesa.marco.locator('.su-palo').nth(2).tap();
  expect(mesa.vista().trump).toBeNull();
  await seguir.tap();
  await expect(mesa.marco.locator('.bz-triunfo')).toContainText('espadas');
  await expect(mesa.marco.locator('.su-atril')).toContainText('80');
  await mesa.cerrar();
});
