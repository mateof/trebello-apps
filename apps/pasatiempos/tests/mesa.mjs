import { BancoDePasatiempos } from '../../../tools/pasatiempos-banco.mjs';
import { loadApp } from '../../../tools/source.mjs';

export const textos = (idioma = 'es') => loadApp('pasatiempos').i18n[idioma].ui;

export async function abrirJuego(page, juego, nivel, { tam = [360, 640], banco = new BancoDePasatiempos({ vacio: true }), idioma = 'es', diario = false, tema } = {}) {
  const puerto = await banco.escuchar();
  await page.setViewportSize({ width: tam[0], height: tam[1] });
  await page.goto(`http://127.0.0.1:${puerto}/?${new URLSearchParams({ idioma, ...(tema ? { tema } : {}) })}`);
  if (diario) {
    await page.locator('[data-pestana=hoy]').click();
    await page.locator(`[data-reto=${juego}]`).click();
  } else {
    await page.locator(`[data-juego=${juego}]`).click();
    await page.locator('.pt-segmento', { has: page.locator(`input[name="nivel-${juego}"][value="${nivel}"]`) }).click();
    await page.getByRole('button', { name: textos(idioma)['p.ficha.empezar'] }).click();
  }
  await page.locator('.pt-partida').waitFor();
  return banco;
}

export async function seguir(page) {
  await page.reload();
  await page.locator('.pt-salon').waitFor();
  await page.getByRole('button', { name: textos()['p.sigue.a'].split('{')[0].trim() }).first().click();
  await page.locator('.pt-partida').waitFor();
}
