# Reglas de Picas

Cuatro personas en dos parejas (asientos 0 y 2 contra 1 y 3), 13 cartas. Las picas son triunfo. Gana la pareja que llega antes al tope.

## Común

Necesita `reglas-mesa52` y `reglas-bazas52` en `include`. Las cartas son texto `palo+número`: `p` picas, `h` corazones, `d` diamantes, `t` tréboles; 1 es el as (la más alta), 11 la jota, 12 la dama y 13 el rey. Una baraja de 52.

La vista de cada asiento lleva siempre `game`, `me` (asiento o `null` para quien mira), `turn` (asientos que pueden actuar), `phase`, `round`, `dealer`, `options`, `players[]` (`seat`, `cards`, `left` y lo propio del juego), `hand` (solo la propia), `legal` (`null` si no toca), `last`, `history`, `ready`, `summary` y `over`. `over` es `null` o `{ winners, draw, scores, reason }`.

Un dato de opción que falta o no vale se sustituye por el valor por defecto. Las cartas ajenas nunca salen en la vista ni en un evento público: los eventos privados llevan `to`.

Los marcadores por pareja (`score`, `bags`, `contract`, `won`) usan el bando como índice: 0 para los asientos 0 y 2, 1 para 1 y 3.

## Opciones

| Opción | Valores | Por defecto |
| --- | --- | --- |
| `target` | `250`, `500` | `250` |

## Desarrollo

1. **Pedir bazas** (`phase: 'bid'`). Empieza quien va detrás de quien reparte. Cada persona pide de 0 a 13, una vez y a la vista de todos. Pedir 0 es ir a nil. No hay nil a ciegas.
2. **Juego** (`phase: 'play'`). Sale quien va detrás de quien reparte y después quien gana la baza. Hay que seguir el palo; sin él vale cualquier carta. No se sale de picas hasta que se haya echado alguna (`broken`), salvo que solo queden picas.
3. **Cuentas por pareja.**

| Resultado | Puntos |
| --- | --- |
| Contrato cumplido | 10 por baza pedida y 1 por cada baza de más |
| Contrato fallado | −10 por baza pedida |
| Nil cumplido o roto | +100 o −100, además del contrato de la pareja |
| Cada 10 bolsas acumuladas | −100, y se quitan 10 bolsas |

Cada baza de más es una bolsa y las bolsas pasan de una mano a otra. Las bazas de un nil roto cuentan para el contrato de su pareja.

La partida acaba al terminar una mano si alguna pareja llega a `target` (`reason: 'target'`) o baja a −200 (`reason: 'floor'`). Gana la que tiene más. Con empate se juega otra mano.

**Entre manos** (`phase: 'between'`) la única acción es `{ type: 'continue' }`. Hay 20 segundos en total. La mano siguiente empieza cuando siguen todos los presentes o se agota el tiempo. `summary` guarda el resumen de la mano.

## Acciones

| Acción | Cuándo |
| --- | --- |
| `{ type: 'bid', tricks }` | al pedir, entero de 0 a 13 |
| `{ type: 'play', card }` | en el juego; `legal` trae cada carta válida |
| `{ type: 'continue' }` | entre manos |

Errores: `bad_action`, `unknown_action`, `game_over`, `not_your_turn`, `wrong_phase`, `not_your_card`, `bad_cards`, `bad_bid`, `must_follow`, `not_broken`.

## Vista propia

`trick`, `lastTrick`, `broken`, `trump` (`'p'`), `bids` (`null` hasta que se pide), `score`, `bags`, `contract` (bazas pedidas por pareja) y `won` (bazas ganadas por pareja). En `players`: `side`, `partner`, `bid` y `tricks`.

`summary`: `{ round, rows, score, bags }`, con una fila por pareja: `{ side, bid, tricks, made, extra, contract, nil, nils, fine, bags, added }`.

## Eventos

`round`, `deal`, `hand` (privado), `phase`, `bid` (`seat`, `tricks`), `play` (`seat`, `card`), `broken` (`seat`), `trick` (`winner`, `cards`), `score`, `leave`, `end`.

## Tiempo agotado y abandonos

- Al pedir: una baza por cada as y cada rey y, en picas, también por la dama y la jota, con un mínimo de 1. En la baza: la carta válida más baja, guardando las picas.
- Si alguien abandona, gana la otra pareja con `reason: 'abandon'`.
