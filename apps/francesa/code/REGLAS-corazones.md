# Reglas de Corazones

Cuatro personas, cada una por su cuenta, 13 cartas. Gana quien tiene menos puntos cuando alguien llega al tope.

## Común

Necesita `reglas-mesa52` y `reglas-bazas52` en `include`. Las cartas son texto `palo+número`: `p` picas, `h` corazones, `d` diamantes, `t` tréboles; 1 es el as (la más alta), 11 la jota, 12 la dama y 13 el rey. Una baraja de 52.

La vista de cada asiento lleva siempre `game`, `me` (asiento o `null` para quien mira), `turn` (asientos que pueden actuar), `phase`, `round`, `dealer`, `options`, `players[]` (`seat`, `cards`, `left` y lo propio del juego), `hand` (solo la propia), `legal` (`null` si no toca), `last`, `history`, `ready`, `summary` y `over`. `over` es `null` o `{ winners, draw, scores, reason }`.

Un dato de opción que falta o no vale se sustituye por el valor por defecto. Las cartas ajenas nunca salen en la vista ni en un evento público: los eventos privados llevan `to`.

## Opciones

| Opción | Valores | Por defecto |
| --- | --- | --- |
| `target` | `50`, `100` | `50` |
| `jack` | `true`: quien se lleva la jota de diamantes resta 10; `false` | `false` |

## Desarrollo

1. **Pase** (`phase: 'pass'`). Se pasan tres cartas: a la izquierda, a la derecha, enfrente y una mano sin pase, y se repite. `shift` dice cuántos asientos avanza el pase (1, 3, 2 o 0). Se elige a la vez y las cartas se cambian cuando han elegido todos.
2. **Juego** (`phase: 'play'`). Sale el 2 de tréboles. Hay que seguir el palo. En la primera baza no se echan corazones ni la dama de picas si se tiene otra cosa. No se sale de corazones hasta que alguien haya echado uno (`broken`), salvo que solo queden corazones. De la dama de picas sí se puede salir y no abre los corazones.
3. **Cuentas.** Cada corazón vale 1 y la dama de picas 13. Quien se lleva los 26 puntos suma 0 y los demás 26. La jota no cuenta para ese pleno y resta 10 también a quien lo hace.

La partida acaba al terminar la mano en la que alguien llega a `target`. Si empatan con menos puntos, ganan quienes empatan y `draw` es `true`.

**Entre manos** (`phase: 'between'`) la única acción es `{ type: 'continue' }`. Hay 20 segundos en total. La mano siguiente empieza cuando siguen todos los presentes o se agota el tiempo. `summary` guarda el resumen de la mano.

## Acciones

| Acción | Cuándo |
| --- | --- |
| `{ type: 'pass', cards: [c, c, c] }` | en el pase; `legal` trae `choose: { min: 3, max: 3 }` |
| `{ type: 'play', card }` | en el juego; `legal` trae cada carta válida |
| `{ type: 'continue' }` | entre manos |

Errores: `bad_action`, `unknown_action`, `game_over`, `not_your_turn`, `wrong_phase`, `not_your_card`, `bad_cards`, `must_open`, `must_follow`, `no_points_yet`, `not_broken`.

## Vista propia

`trick` (`[{ seat, card }]`), `lastTrick` (`{ winner, cards }`), `broken`, `shift`, `totals`, `myPass` (lo que he elegido) y `swapped` (`{ gave, got }`, solo lo mío). En `players`: `tricks`, `points`, `taken` (cartas con puntos ganadas, a la vista de todos), `total` y `passed`.

`summary`: `{ round, points, added, moon, jack, totals }`. `moon` y `jack` son asientos o `null`.

## Eventos

`round`, `deal`, `hand` (privado), `phase`, `passed` (`seat`), `swap` (`shift`), `swapped` (privado: `gave`, `got`), `play` (`seat`, `card`), `broken` (`seat`), `trick` (`winner`, `cards`, `points`, `jack`), `score`, `leave`, `end`.

## Tiempo agotado y abandonos

- Pase: se pasan la dama, el as y el rey de picas y luego las más altas. Baza: la más baja del palo o, sin palo, la más peligrosa.
- Quien abandona no puede ganar y sus cartas se juegan solas con la misma regla. Si solo queda una persona, gana con `reason: 'abandon'`. En el resto, `reason` es `'target'`.
