# Continental (`continental`)

Necesita `reglas-ronda` y `contrato`. De 2 a 6 personas. Gana quien suma **menos** puntos.

Con 2, 3 o 4 personas se usan dos barajas (104 cartas y 4 comodines). Con 5 o 6, tres (156 y 6). Las cartas de la segunda baraja llevan `b` al final y las de la tercera, `c`: `h7`, `h7b`, `h7c`. Los comodines son `j1` y `j2`, con el mismo sufijo.

## Opciones

| Opción | Valores | Por defecto | Qué cambia |
| --- | --- | --- | --- |
| `hands` | 3, 5, 7 | 7 | Manos de la partida, siempre desde la primera |
| `buy` | `penalty`, `free`, `none` | `penalty` | Comprar el descarte fuera de turno: con una carta de castigo, sin ella o prohibido |
| `rescue` | `true`, `false` | `true` | Cambiar un comodín de una escalera por la carta que representa |

## Contratos

| Mano | Contrato | Cartas repartidas |
| --- | --- | --- |
| 1 | 2 tríos | 7 |
| 2 | 1 trío y 1 escalera | 8 |
| 3 | 2 escaleras | 9 |
| 4 | 3 tríos | 10 |
| 5 | 2 tríos y 1 escalera | 11 |
| 6 | 1 trío y 2 escaleras | 12 |
| 7 | 3 escaleras | 13 |

## Reglas decididas

El continental cambia mucho de una casa a otra. Aquí se juega así:

| Regla | Aquí | Otras variantes |
| --- | --- | --- |
| Reparto | Las cartas del contrato más una | Siempre las mismas, o una más en cada mano |
| Trío | 3 o más del mismo número; los palos pueden repetirse | Palos distintos |
| Escalera | De 4 a 13 cartas del mismo palo | De 3, o sin máximo |
| As | Antes del 2 o después del rey, nunca en medio | Solo bajo, o da la vuelta |
| Comodines | Los que se quiera, pero nunca dos seguidos en una escalera. Un trío lleva al menos una carta normal y una escalera, dos | Uno por juego |
| Bajarse | El contrato exacto, de una vez y guardando una carta | Con juegos de más |
| Colocar | Desde el turno en que te bajas, en juegos de cualquiera | Desde el turno siguiente |
| Cerrar | Tirando la última carta | Sin tirar |
| Cerrar en el turno en que te bajas | Resta 10 | No resta, o dobla lo de los demás |
| Comprar | No puede quien ya se ha bajado ni quien tiró la carta. Hay 8 segundos y prefiere el siguiente en el turno | Un número fijo de compras |
| Mazo agotado | Se rehace con el descarte dos veces. Después la mano acaba y todos suman | Mano anulada |

Puntos de lo que queda en la mano: del 2 al 10, su número; figuras, 10; as, 20; comodín, 50.

Quien coge el descarte no puede tirarlo en ese turno, salvo que sea su última carta. Si alguien abandona, sus cartas van al fondo del mazo y sus juegos se quedan en la mesa.

## Acciones

| Paso (`step`) | Acciones |
| --- | --- |
| `draw` | `{ type: 'draw', from: 'stock' \| 'discard' }` |
| `offer` | `{ type: 'buy' }`, `{ type: 'pass', rest? }`. Con `rest: true` no se le vuelve a preguntar en esa mano |
| `play` | `{ type: 'lay', melds }`, `{ type: 'add', card, meld, end? }`, `{ type: 'swap', card, meld }`, `{ type: 'discard', card }` |

`meld` es la posición en `view.melds` y `end`, `low` o `high`. `lay` de `legal` es una propuesta: vale cualquier otra que cumpla el contrato. Entre manos, `{ type: 'continue' }`.

Al robar del mazo, si alguien puede comprar se abre `offer`, y `turn` trae a quienes faltan por responder. `active` sigue siendo quien está jugando su turno.

Sin tiempo: no compra, roba del mazo y tira la carta suelta más cara. Nunca se baja sola.

Errores: `not_now`, `already_drawn`, `empty_pile`, `bad_source`, `draw_first`, `lay_first`, `bad_meld`, `already_down`, `bad_melds`, `not_the_contract`, `keep_one`, `does_not_fit`, `not_allowed`, `just_taken`, `not_your_card`.

## Vista

`step`, `active`, `contract` (`{ sets, runs }`), `contracts`, `stock` y `discards` (cuántas cartas), `recycled`, `top`, `thrower`, `melds: [{ kind, cards, seat, rank? , suit?, low? }]`, `totals`, `asked`, `quiet`, `drawn` (solo para quien la robó) y `plan` (`{ missing, ready, groups, loose, melds }`: cuántas cartas me faltan, cómo agrupar las que tengo y cuáles sobran). Cada `players[]` añade `total`, `down`, `bought` y `wins`.

`last`: `closer`, `kind` (`normal`, `straight`, `exhausted`), `rows: [{ seat, loose, added }]` y `totals`.

## Eventos

`round`, `deal`, `hand` (solo a su dueño), `flip`, `ask { seat, card, seats }`, `buy { seat, card, penalty }`, `draw { seat, from, count, card? }`, `shuffle`, `lay { seat, first, melds }`, `add { seat, card, meld, end }`, `swap { seat, card, joker, meld }`, `discard`, `close { seat, kind }`, `reveal`, `exhausted`, `fold` (quien abandona), `score`, `left` y `gameover`.

## La máquina

Mide cuántas cartas le faltan para el contrato y tira la que menos la aleja. Entre las que dan igual, mira qué cartas quedan por salir y se queda con la mano que más admite. Difícil recuerda el descarte y lo que han cogido los demás, no le da al siguiente lo que busca y suelta antes las cartas caras cuando alguien está a punto de cerrar. Fácil compra poco y tira a menudo una carta que no toca.
