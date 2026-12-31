# Reglas de Mentiroso

De 3 a 8 personas. Se reparte toda la baraja y se echan cartas tapadas diciendo un número. Gana quien se queda sin cartas y supera la última duda.

## Común

Necesita `reglas-mesa52` en `include`. Las cartas son texto `palo+número`: `p` picas, `h` corazones, `d` diamantes, `t` tréboles; 1 es el as (la más alta), 11 la jota, 12 la dama y 13 el rey. Una baraja de 52, repartida entera.

La vista de cada asiento lleva siempre `game`, `me` (asiento o `null` para quien mira), `turn` (asientos que pueden actuar), `phase`, `round`, `dealer`, `options`, `players[]` (`seat`, `cards`, `left` y lo propio del juego), `hand` (solo la propia), `legal` (`null` si no toca), `last`, `history`, `ready`, `summary` y `over`. `over` es `null` o `{ winners, draw, scores, reason }`.

Un dato de opción que falta o no vale se sustituye por el valor por defecto. Las cartas ajenas nunca salen en la vista ni en un evento público: los eventos privados llevan `to`.

## Opciones

| Opción | Valores | Por defecto |
| --- | --- | --- |
| `claim` | `'same'`: el mismo número hasta que se levanta; `'next'`: el siguiente en cada jugada | `'same'` |
| `doubt` | `'next'`: duda quien va detrás; `'all'`: toda la mesa, con 8 segundos | `'next'` |
| `fours` | los cuatro iguales se descartan | `true` |

## Desarrollo

- En el turno se echan de 1 a 4 cartas tapadas y se anuncia un número. Con `'same'`, quien sale lo elige (`rank` es `null` hasta entonces). Con `'next'` se empieza por los ases y tras los reyes vuelven los ases.
- **Levantar** enseña solo las últimas cartas. Es mentira si alguna no es del número. Quien miente, o quien duda sin razón, se lleva el montón, y sale la otra persona.
- Con `doubt: 'all'` responde toda la mesa. Si dudan varios, levanta quien esté más cerca en el turno, no quien pulse antes. La jugada se resuelve en cuanto no hace falta esperar a nadie más.
- Al echar la última carta siempre hay fase de duda (`phase: 'doubt'`), también con `'next'`.
- Con `fours`, quien junta los cuatro de un número los descarta a la vista y ese número (`gone`) ya no se anuncia. Se mira al repartir y al llevarse el montón.
- Tras 400 jugadas (`longest`) gana quien tenga menos cartas, con `reason: 'limit'`. Es un tope para que ninguna partida sea eterna.

## Acciones

| Acción | Cuándo |
| --- | --- |
| `{ type: 'play', cards, rank }` | en el turno; `legal` trae `choose` y `ranks` |
| `{ type: 'doubt' }` | sobre la última jugada |
| `{ type: 'trust' }` | en la fase de duda |

Errores: `bad_action`, `unknown_action`, `game_over`, `not_your_turn`, `wrong_phase`, `not_your_card`, `bad_cards`, `bad_rank`, `nothing_to_doubt`.

## Vista propia

`rank`, `pile` (cartas del montón), `plays` (`[{ seat, count, rank }]`, sin las cartas), `myPile` (las mías que hay en el montón), `gone`, `answered` (quién ha respondido, sin decir qué), `until`, `moves` y `longest`. `last` es la última jugada o lo que se levantó. `history` guarda las 24 últimas dudas.

## Eventos

`round`, `deal`, `hand` (privado; también al llevarse el montón), `claim` (`seat`, `count`, `rank`, `left`), `answer` (`seat`), `reveal` (`seat`, `by`, `cards`, `rank`, `lie`, `loser`, `count`), `fours` (`seat`, `rank`, `cards`), `leave`, `end`.

## Tiempo agotado y abandonos

- En el turno se echan todas las cartas del número que toca o, si no hay, una cualquiera. En la duda, se da por bueno.
- Las cartas de quien abandona salen del juego, y en `scores` cuenta con las que tenía al irse. Si su jugada era la última, el montón se retira. Si solo queda una persona, gana con `reason: 'abandon'`. En el resto, `reason` es `'empty'` o `'limit'`.
