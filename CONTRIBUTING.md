# Contribuir

Las propuestas de apps nuevas y las mejoras son bienvenidas. Abre una PR con la app en `apps/<id>/`.

## Lo que se pide a una app

- **Tres idiomas**: castellano, gallego e inglés, con los mismos textos en los tres. Si una app solo está en algunos, indícalo con `locales` en `app.json` y explica en la PR por qué.
- **Versión** `X.Y.Z` en `app.json`, que se sube en cada cambio. La CI lo comprueba.
- **Sin red desde las vistas**: el código de las vistas corre aislado y sin red. Si la app necesita datos de internet, usa una tarea de servidor con sus `hosts` declarados: Trebello lo enseña en la revisión y la persona tiene que aceptarlo al instalar. Explica en la PR a qué se conecta y por qué.
- **Sin datos personales** en la definición, los textos ni el código.
- **Avisos razonables**: las reglas solo pueden avisar al dueño, al autor, a roles de la app o a la persona de un campo.
- **Código legible**: sin minificar, sin `eval`, `Function` ni `import()`. Cada módulo hasta 64 KiB; si hace falta más, repártelo con `include`.

## Antes de abrir la PR

```
npm run check
npm run build:test
```

Si tienes el código de Trebello a mano, `TREBELLO_DIR=../Trebello npm run check` valida también cada definición y cada regla igual que lo hará Trebello al instalarla. Pruébala en tu Trebello: añade tu `dist/` como catálogo local o importa el `.trebello` desde **Importar**.

## Revisión

Cada PR se revisa a mano, sobre todo el código y las tareas. Al mezclarla, la CI la firma con la clave del catálogo y la publica.
