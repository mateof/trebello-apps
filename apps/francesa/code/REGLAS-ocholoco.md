# Reglas de Ocho loco

De 2 a 7 personas, 7 cartas cada una. Se echa una carta del mismo palo o número que la de arriba. Gana quien se queda sin cartas.

## Común

Necesita `reglas-mesa52` en `include`. Las cartas son texto `palo+número`: `p` picas, `h` corazones, `d` diamantes, `t` tréboles; 1 es el as (la más alta), 11 la jota, 12 la dama y 13 el rey. Hasta 4 personas, una baraja; desde 5, dos, y las cartas de la segunda acaban en `b` (`h7b`).

La vista de cada asiento lleva siempre `game`, `me` (asiento o `null` para quien mira), `turn` (asientos que pueden actuar), `phase`, `round`, `dealer`, `options`, `players[]` (`seat`, `cards`, `left` y lo propio del juego), `hand` (solo la propia), `legal` (`null` si no toca), `last`, `history`, `ready`, `summary` y `over`. `over` es `null` o `{ winners, draw, scores, reason }`.

Un dato de opción que falta o no vale se sustituye por el valor por defecto. Las cartas ajenas nunca salen en la vista ni en un evento público: los eventos privados llevan `to`.

## Opciones

| Opción | Valores | Por defecto |
| --- | --- | --- |
| `target` | `0` (una mano), `100`, `200` puntos | `0` |
| `two` | el 2 hace robar dos y se acumula | `true` |
| `jack` | la jota salta a la siguiente persona | `true` |
| `ace` | el as cambia el sentido | `true` |
| `draw` | `'one'`: se roba una; `'until'`: hasta que sirva | `'one'` |
| `call` | hay que avisar de la última carta | `true` |

## Desarrollo

- Se descubre una carta que no sea 8 ni especial. Empieza quien va detrás de quien reparte.
- **8.** Vale sobre cualquier carta, menos para contestar a un 2, y quien lo echa elige palo.
- **2.** La siguiente persona contesta con otro 2 (la deuda `pending` sube 2) o roba todas y pierde el turno.
- **Jota y as.** Con dos personas en juego, los dos hacen que se vuelva a jugar.
- **Robar.** Se puede aunque haya una carta válida; en ese caso, con `'until'` también se roba solo una. Si la robada sirve, el turno sigue y solo se puede echar esa (`drawn`) o pasar.
- **Aviso.** Quien se queda con una carta sin haber mandado `call: true` roba dos en el acto. No hay carrera: el aviso va con la propia jugada.
- Al acabarse el mazo se barajan los descartes, menos el de arriba.
- Si la última carta es un 2, la siguiente persona roba antes de contar.
- Si toda la mesa pasa seguida sin mazo ni descartes, gana la mano quien tenga menos puntos (`blocked`).

**Puntos** de lo que queda en las manos ajenas, para quien gana: el 8 vale 50; el 2, la jota y el as activos, 20; las figuras, 10; el resto, su número.

**Entre manos** (`phase: 'between'`) la única acción es `{ type: 'continue' }`. Hay 20 segundos en total. La mano siguiente empieza cuando siguen todos los presentes o se agota el tiempo. `summary` guarda el resumen de la mano.

## Acciones

| Acción | Cuándo |
| --- | --- |
| `{ type: 'play', card, suit?, call? }` | `suit` es obligatorio con un 8 (`legal` trae `suits`) |
| `{ type: 'draw' }` | sin haber robado; `legal` trae `count` |
| `{ type: 'pass' }` | tras robar una carta que sirve |
| `{ type: 'continue' }` | entre manos |

Errores: `bad_action`, `unknown_action`, `game_over`, `not_your_turn`, `wrong_phase`, `not_your_card`, `bad_cards`, `only_drawn`, `must_answer_two`, `no_match`, `choose_suit`, `already_drew`, `draw_first`.

## Vista propia

`top`, `suit` (palo que se sigue), `direction` (`1` o `-1`), `pending`, `stock`, `discarded`, `decks`, `drawn` (solo para quien ha robado) y `totals`. En `players`: `total`.

`summary`: `{ round, winner, won, points, hands, blocked, totals }`. Las manos se enseñan al acabar.

## Eventos

`round`, `deal`, `hand` (privado), `open` (`card`), `play` (`seat`, `card`, `suit`, `wild`, `left`, `called`), `draw` (`seat`, `count`, `why`: `'turn'`, `'two'` o `'forgot'`), `reshuffle` (`count`), `reverse` (`direction`), `skip` (`seat`), `pass` (`seat`), `score`, `leave`, `end`.

## Tiempo agotado y abandonos

- Se roba y se pasa. Si había deuda por un 2, se roba entera.
- Las cartas de quien abandona van al fondo de los descartes. Si solo queda una persona, gana con `reason: 'abandon'`. En el resto, `reason` es `'empty'`, `'target'` o `'blocked'`.
