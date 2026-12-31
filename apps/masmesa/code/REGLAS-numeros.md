# Fichas de números

De 2 a 4 personas. Una mano dura entre 40 y 110 turnos. Usa `reglas-comun` y `numeros-comun`, que también va en la vista: la pantalla y el servidor juzgan los grupos con el mismo código.

**Fichas**: un número de 0 a 105. `copia * 52 + color * 13 + número - 1`, con los colores 0 rojo, 1 azul, 2 verde y 3 negro. 104 y 105 son los comodines.

**Opciones**: `opening`: puntos de la primera bajada, `30` (por defecto), `0` (sin mínimo) o `50`; `rounds`: manos, `1` (por defecto), `3` o `5`.

**Vista** (`phase`: `'play'` o `'summary'`):

```
round, rounds   mano actual y manos de la partida
opening         puntos de la primera bajada
starter         quien abre la mano
table           [[fichas], ...] grupos de la mesa, ya ordenados
fresh           fichas que se bajaron en la última jugada
stock           cuántas quedan en el montón
hand            tus fichas, o null si miras
players         [{ count, score, opened, active }]
last            { seat, type: 'play' | 'draw' | 'pass', count }
history         [[asiento, fichas bajadas], ...], 0 si robó o pasó
summary         { round, reason, winners, gains, left, hands, score }, o null
restUntil       instante en que acaba el descanso, o null
legal           { play, draw, pass } o { continue: true }
```

**Acciones**

- `{ type: 'play', groups: [[fichas], ...] }`: la mesa entera como queda. El borrador del turno vive en la pantalla. Ocupa unos 500 bytes con las 106 fichas. El orden dentro de cada grupo no importa: las reglas lo ordenan.
- `{ type: 'draw' }` si quedan fichas y `{ type: 'pass' }` si no.
- `{ type: 'continue' }` entre manos. A los 20 segundos se confirma solo.

**Eventos**: `deal { round, seat }`, `play { seat, tiles, moved, opening }` (`moved`, grupos de la mesa que cambian; `opening`, puntos si es la primera bajada), `draw { seat }`, `drawn { seat, tile }` (solo a quien roba), `pass { seat }`, `round { round, reason, winners, gains }`, `continue { seat }`, `leave { seat }`.

**Errores**: `tile_missing`, `not_your_tile`, `nothing_played`, `bad_group`, `opening_own`, `opening_low`, `empty_stock`, `must_draw`, `wrong_phase`.

**Decisiones**

- En la primera bajada solo cuentan grupos hechos con fichas propias, y ese turno no se toca lo demás.
- El comodín cuenta como la ficha a la que sustituye. Si un grupo admite dos lecturas, vale la que más suma. Se libera reordenando y nunca vuelve al atril.
- Se puede robar aunque se pueda jugar.
- Al cerrar una mano, los demás restan sus fichas (30 el comodín) y quien gana suma todo eso. Con el montón vacío y todos pasando, gana el atril más bajo y se paga la diferencia. Un empate se reparte hacia abajo.
- El tiempo agotado roba una ficha, o pasa. Quien se va devuelve sus fichas al montón.

**Final**: `empty`, `block`, `points` (varias manos), `abandon`.

## La máquina

Coloca el mayor número de fichas con un recorrido del 1 al 13 que guarda, por color, cuánto miden las dos escaleras abiertas y cuántos comodines van gastados. Siempre incluye todo lo que ya había en la mesa.

- **Fácil** baja lo que tiene hecho y añade a los extremos. No reorganiza y a veces no ve lo que puede añadir.
- **Normal** abre un grupo de la mesa cada vez.
- **Difícil** reorganiza la mesa entera y después devuelve a su sitio los grupos que no hacían falta. Guarda el comodín mientras nadie tenga 4 fichas o menos, salvo que le sirva para acabar.
