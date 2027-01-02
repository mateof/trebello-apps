# Contribuir

Las propuestas de apps nuevas y las mejoras son bienvenidas. Abre una PR con la app en `apps/<id>/`.

## Lo que se pide a una app

- **Tres idiomas**: castellano, gallego e inglés, con los mismos textos en los tres. Si una app solo está en algunos, indícalo con `locales` en `app.json` y explica en la PR por qué.
- **Versión** `X.Y.Z` en `app.json`, que se sube en cada cambio, salvo en `tests/` y `screenshots/`. La CI lo comprueba.
- **Capturas aparte**: van en su propia PR, sin nada más, y solo cuando el aspecto cambia de verdad. Esa PR no sube la versión. Van con el cambio, y no aparte, las de una app nueva y las de una vista que se renombra o se quita. Si cambian las vistas de `sample.json` o el pie de una captura, eso sí la sube y va en la PR del cambio.
- **Sin red desde las vistas**: el código de las vistas corre aislado y sin red. Si la app necesita datos de internet, usa una tarea de servidor con sus `hosts` declarados: Trebello lo enseña en la revisión y la persona tiene que aceptarlo al instalar. Explica en la PR a qué se conecta y por qué.
- **Sin datos personales** en la definición, los textos ni el código.
- **Avisos razonables**: las reglas solo pueden avisar al dueño, al autor, a roles de la app o a la persona de un campo.
- **Un asistente** en `agent`: instrucciones en inglés de 4 a 10 líneas con las colecciones y campos por su nombre, las acciones que debe preferir y qué confirmar antes de escribir; de 3 a 5 `skills` con id estable, icono de Lucide y textos `%{agent.*}` en cada idioma; `tools` en `read` si los datos los escribe una tarea. Lo comprueba `tests/agents.spec.mjs`.
- **Código legible**: sin minificar, sin `eval`, `Function` ni `import()`. Cada módulo hasta 128 KiB; si hace falta más, repártelo con `include`, hasta 60 módulos y 864 KiB por app. Si un módulo cambia con el idioma, pon `{locale}` en el nombre del fichero (`palabras-{locale}.js`): cada paquete lleva solo el suyo. En `masmesa` el paquete lleva un espacio de sangrado por nivel en vez de dos, y en `baraja`, `fiesta` y `tablero` ninguno, para caber (`tools/sangrado.mjs`); el resto del código no cambia.
- **Código compartido**: si tocas `shared/`, sube la versión de todas las apps que lo usan. La CI lo comprueba. La nota de versión de un cambio común se escribe una vez y cada app la pide en su `app.json` ([cómo](README.md#versiones)). Un juego multijugador nuevo se apoya en [`shared/juegos`](shared/juegos/LEEME.md).

## Antes de abrir la PR

```
npm run check
npm run build:test
TREBELLO_DIR=../Trebello npm run test:app -- <id>
```

Si tienes el código de Trebello a mano, `TREBELLO_DIR=../Trebello npm run check` valida también cada definición y cada regla igual que lo hará Trebello al instalarla. Pruébala en tu Trebello: añade tu `dist/` como catálogo local o importa el `.trebello` desde **Importar**.

## Pruebas

```
TREBELLO_DIR=../Trebello npm test
TREBELLO_DIR=../Trebello npm run test:app -- <id>
```

Toda app pasa sin escribir nada la prueba general (`tests/smoke.spec.mjs`), en castellano, gallego e inglés: se instala desde el catálogo, carga `sample.json` sin errores de validación, abre cada vista con datos y sin datos y comprueba que no hay errores en la consola, textos `%{clave}` sin traducir ni `null`, `undefined`, `NaN` o `[object Object]` en pantalla, que las vistas enseñan los registros de ejemplo, que cada acción deja los valores que dice sobre un registro de ejemplo que cumple su condición y que se instalan sus tareas y reglas.

Además, cada app lleva sus propias pruebas en `apps/<id>/tests/<id>.spec.mjs`, de dos a cinco comprobaciones de lo que hace de verdad (cálculos, acciones con fechas, la vista a medida), con al menos una pulsando en el panel:

```js
import { expect, test } from '../../../tests/harness/fixtures.mjs';

test.describe('<id>', () => {
  test('Done moves the next date by its months', async ({ trebello }) => {
    const slug = await trebello.install('<id>');
    await trebello.seed('<id>', slug);
    const { page, frame } = await trebello.open(slug, '<vista>');
    expect(trebello.errors).toEqual([]);
  });
});
```

- El nombre de cada prueba, en inglés, dice el comportamiento: es su documentación.
- `trebello` da `install`, `seed`, `create`, `update`, `records`, `action`, `api`, `open`, `tap`, `visibleText`, `expectNoJunkText`, `errors` y `texts(id).t(clave)` / `.ui(clave)` para leer los textos del idioma en vez de escribirlos a mano.
- `tests/harness/modules.mjs` carga el código de las vistas en Node para probar funciones sueltas y `tests/harness/task-runtime.mjs` ejecuta una tarea de servidor con conexiones falsas, sin red.
- Cambiar solo `tests/` o `screenshots/` no obliga a subir la versión de la app.
- Una app sin pruebas propias tiene que aparecer en `tests/smoke-only.json` con el motivo; si no, falla `tests/layout.spec.mjs`. Un fallo conocido de una vista se apunta en `tests/known-issues.json`, y la prueba avisa cuando deja de pasar para que se quite.

## Revisión

Cada PR se revisa a mano, sobre todo el código y las tareas. Al mezclarla, la CI la firma con la clave del catálogo y la publica.
