# Gin rummy (`gin`)

Necesita `reglas-ronda`. Para 2 personas, con 52 cartas y sin comodines. El as vale 1 y va solo delante del 2; las figuras valen 10.

## Opciones

| Opción | Valores | Por defecto | Qué cambia |
| --- | --- | --- | --- |
| `target` | 50, 100, 200 | 100 | Puntos para acabar la partida |
| `oklahoma` | `none`, `card`, `spades` | `none` | `card`: el tope para cerrar es el valor de la primera carta descubierta. `spades`: además, si es de picas la mano vale doble |
| `bonus` | `modern`, `classic` | `modern` | Premios de la tabla |

| Premio | `modern` | `classic` |
| --- | --- | --- |
| Gin | 25 | 20 |
| Cierre fallido del rival | 25 | 10 |
| Cada mano ganada, al final | 25 | 20 |
| Ganar la partida | 100 | 100 |

## Reglas decididas

- Se reparten 10 cartas. La primera descubierta se ofrece a quien no reparte y luego a quien reparte. Si nadie la quiere, se roba del mazo.
- La carta que se acaba de coger del descarte no se puede tirar en ese turno.
- Se cierra tirando una carta y con los puntos sueltos por debajo del tope. Con 0 es gin, y el rival no puede colocar.
- Quien no cierra liga y coloca solo, siempre de la forma que menos puntos le deja.
- Si queda igual o por debajo de quien cierra, gana la mano con premio.
- La mano se anula si quedan 2 cartas en el mazo sin que nadie cierre. Vuelve a repartir la misma persona.
- Reparte quien ganó la mano anterior.
- Los premios por mano ganada se suman al acabar. Gana quien llega primero al objetivo, aunque el rival acabe con más puntos en la suma.
- Como tope, 40 manos: gana quien lleve más.

## Acciones

| Paso (`step`) | Acciones |
| --- | --- |
| `offer` | `{ type: 'pass' }`, `{ type: 'draw', from: 'discard' }` |
| `draw` | `{ type: 'draw', from: 'stock' \| 'discard' }` |
| `discard` | `{ type: 'discard', card }`, `{ type: 'knock', card }` |

En `legal`, `knock` trae también `kind` (`knock` o `gin`) y `points`, los puntos que quedarían. Entre manos, `{ type: 'continue' }`.

Sin tiempo: pasa, roba del mazo y tira la carta que menos puntos deja; si puede cerrar, cierra.

Errores: `not_now`, `already_drawn`, `bad_source`, `offer_first`, `refused`, `draw_first`, `not_your_card`, `just_taken`, `cannot_knock`.

## Vista

`step`, `stock` y `discards` (cuántas cartas), `top`, `refused`, `knock` (tope), `doubled`, `target`, `totals`, `boxes` (manos ganadas), `drawn` (`{ card, from }`, solo para quien la robó) y `plan` (`{ points, melds, loose }`, la mejor forma de ligar mi mano). Cada `players[]` añade `total` y `boxes`.

`last`: `closer`, `winner`, `kind` (`knock`, `gin`, `undercut`, `void`), `card`, `rows: [{ seat, melds, loose, laid, points, closer }]`, `table`, `added`, `extra`, `doubled`, `totals`, `boxes` y `final` (premios del final, o `null`).

## Eventos

`round`, `deal`, `hand` (solo a su dueño), `flip { card, knock, doubled }`, `pass`, `draw { seat, from, count, card? }` (la carta solo si sale del descarte), `discard { seat, card }`, `knock { seat, kind, card, points }`, `reveal { seat, melds, loose, laid }`, `exhausted`, `score`, `left` y `gameover`.

## La máquina

Tira la carta que deja menos puntos sueltos y más posibilidades de ligar. Fácil se equivoca a menudo. Difícil recuerda el descarte y lo que ha cogido el rival, evita darle lo que busca y, al principio de la mano, espera un poco antes de cerrar si eso compensa.
