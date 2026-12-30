# Reglas de Baraja

Contrato entre los módulos `reglas-*.js` y la interfaz. Cada juego es un módulo que necesita `reglas-baraja` en `include`.

| Juego | Módulo | Jugadores | Parejas |
| --- | --- | --- | --- |
| `brisca` | `reglas-brisca` | 2, 3, 4 | con 4 |
| `tute` | `reglas-tute` | 2, 4 | con 4 |
| `subastado` | `reglas-subastado` | 3, 4 | con 4, opcional |
| `mus` | `reglas-mus` | 2, 4 | con 4 |
| `escoba` | `reglas-escoba` | 2, 3, 4 | con 4, opcional |
| `chinchon` | `reglas-chinchon` | 2 a 6 | no |
| `cinquillo` | `reglas-cinquillo` | 2 a 6 | no |
| `sieteymedia` | `reglas-sieteymedia` | 2 a 8 | no |
| `pocha` | `reglas-pocha` | 3 a 6 | no |

## Común a todos

**Cartas.** Texto `palo+número`: `o` oros, `c` copas, `e` espadas, `b` bastos; 10 sota, 11 caballo, 12 rey (8 y 9 solo con 48 cartas). `j1` y `j2` son comodines. Una carta tapada es `null`.

**Bandos.** `side` es el índice que usan todos los marcadores por bando (`points`, `score`, `stones`, `wins`, `totals`). Por parejas hay dos bandos: 0 (asientos 0 y 2) y 1 (asientos 1 y 3). Sin parejas, `side` es el asiento.

**Parejas.** Todos los juegos lo dicen igual en la vista:

- `teams`: `true` si esta partida va por parejas.
- `sides`: asientos de cada bando, con `side` como índice. `[[0, 2], [1, 3]]` por parejas y `[[0], [1], [2]]` cada uno por su cuenta.
- `players[].side`: bando del asiento. `players[].partner`: asiento de su pareja, o `null`.

**Orden.** Se juega de cada asiento al siguiente (`asiento + 1`). `dealer` es quien reparte y sale el siguiente, salvo que el juego diga otra cosa.

**Opciones.** Lo que falte o no valga se sustituye por el valor por defecto, sin error. `view.options` trae las que valen.

### Vista

```
{
  game, phase, round,          // phase: 'play' | 'between' | 'over' o las propias del juego
  dealer, order,               // order: asientos que juegan esta mano
  me, turn,                    // me: asiento de quien mira o null; turn: quién puede actuar
  teams, sides, options,
  players: [{ seat, side, partner, cards, left, out, ...propio }],   // cards: número de cartas en la mano
  hand,                        // mis cartas, por palo y número ([] para quien solo mira)
  legal,                       // acciones que puedo mandar ahora ([] si no me toca)
  ...propio del juego,
  ready,                       // asientos que ya han seguido entre manos; [] en el resto
  last,                        // resumen público de la última mano acabada, o null
  result                       // null | { winners, draw, scores, reason }
}
```

- `left`: abandonó la sala. `out`: eliminado de la partida.
- `last` lleva siempre `round` y sigue visible durante la mano siguiente.
- `result.scores` va por asiento. `winners` son asientos (los dos de la pareja).

### Acciones

Cada elemento de `legal` se puede mandar tal cual. Los campos de más (`value`, `takes`, `points`, `kind`, `sweep`) son informativos y se ignoran. Dos formas piden completar un dato:

- `amount: { min, max, step? }`: manda `amount` como entero dentro del rango. Con `step`, solo valen `min`, `min + step`, `min + 2 * step`...
- `choose: { min, max }`: manda `cards` con ese número de cartas de tu mano.

**Entre manos** (`phase: 'between'`) la única acción es `{ type: 'continue' }`.

- La mano siguiente empieza cuando han seguido todos los presentes (ni `left` ni `out`).
- Quien ya ha seguido sale de `turn` y se queda sin `legal`. Si repite, `not_your_turn`.
- `ready` trae los asientos que ya han seguido, también para quien mira. Fuera de la pausa es `[]`.
- Hay 20 segundos para toda la pausa. Seguir no reinicia el plazo. Al agotarse, `timeout` da por listo a cada asiento que falte y la mano empieza con el último.
- Si se va el único que faltaba, la mano empieza. Si se va otro, se espera al resto.

### Eventos comunes

| Evento | Datos | Qué pasó |
| --- | --- | --- |
| `round` | `round, dealer, order` | empieza una mano |
| `deal` | `dealer, counts` | reparto; `counts` por asiento |
| `hand` | `seat, cards` (solo para ese asiento) | cartas que entran en tu mano, al repartir o robar |
| `trump` | `card, suit, seat` | triunfo; `seat` si la carta es de alguien |
| `phase` | `phase` | cambia la fase |
| `play` | `seat, card` | carta jugada |
| `trick` | `winner, cards: [{ seat, card }], points` | baza recogida |
| `draw` | `seat, from, count, card?` | roba; `card` solo si es pública |
| `discard` | `seat, count, card?` | descarta |
| `shuffle` | `count` | los descartes vuelven al mazo |
| `reveal` | `seat, cards` (o `melds, loose, laid`) | enseña sus cartas |
| `score` | lo mismo que `last` sin `round` | tanteo de la mano |
| `out` | `seat` | eliminado |
| `left` | `seat` | abandona |
| `gameover` | `winners, draw, scores, reason` | fin de la partida |

### Errores comunes

`bad_action`, `unknown_action`, `not_your_turn`, `not_now` (no toca en esta fase), `not_your_card`, `game_over`.

### Tiempo agotado y abandonos

- `timeout` hace una jugada legal prudente: la carta más barata, apostar una ficha, no pujar, no querer, plantarse. La banca de la siete y media pide hasta tener cinco, y en el descarte del mus se cambia una carta. Entre manos, sigue.
- Por parejas o con dos jugadores, quien se va pierde y su pareja también (`reason: 'abandoned'`).
- Con más jugadores la partida sigue. Las cartas de quien se fue se juegan solas hasta el final de la mano y en la siguiente ya no recibe. En el chinchón sus cartas van al fondo del mazo en el acto. Quien se fue no puede ganar. Si queda uno, gana. El subastado necesita tres: si quedan dos, se acaba la mano y gana quien vaya por delante.

`reason` puede ser `finished`, `abandoned`, `tute`, `chinchon` o `hand_limit`.

## Brisca

**Opciones**

| Clave | Valores | Por defecto | Qué es |
| --- | --- | --- | --- |
| `wins` | 1, 2, 3 | 1 | manos que hay que ganar: una, al mejor de 3, al mejor de 5 |
| `swap` | `none`, `seven`, `seven_two` | `seven_two` | cambio del siete de triunfo, y del dos |

**Vista.** `trump: { card, suit, seat }` (la carta de muestra; `seat` se rellena cuando alguien la roba), `trick: [{ seat, card }]`, `lastTrick: { winner, cards, points } | null`, `tricks` (bazas por asiento), `stock` (cartas por robar, muestra incluida), `removed` (`['o2']` con tres), `points`, `wins`. En `players`: `points`, `tricks`, `wins`.

`last`: `{ points, winner: bando | null, tie, wins }`.

**Acciones.** `{ type: 'play', card }`, `{ type: 'swap' }` (en `legal` con `card`, la que das, y `takes`, la que recibes).

**Eventos.** Además de los comunes, `swap { seat, gave, took }`.

**Errores.** `cannot_swap`.

**Para jugadores.** Tres cartas a cada uno y una boca arriba que marca el triunfo. Se juega una carta por turno, sin obligación de seguir el palo. Gana la baza el triunfo más alto o, si no hay, la carta más alta del palo de salida: as, tres, rey, caballo, sota, 7, 6, 5, 4, 2. Quien gana roba primero y sale. El as vale 11, el tres 10, el rey 4, el caballo 3 y la sota 2. Gana quien pase de la mitad de los 120 puntos; con tres, quien tenga más. Si has ganado la baza anterior y te toca salir, puedes cambiar el siete de triunfo por la muestra si es mayor, y el dos si la muestra es un 7 o menos.

## Tute

**Opciones**

| Clave | Valores | Por defecto | Qué es |
| --- | --- | --- | --- |
| `mode` | `points`, `hands` | `points` | cada juego es a 101 puntos, o cada mano es un juego |
| `wins` | 1, 2, 3 | 1 | juegos que hay que ganar |
| `tute` | `match`, `game`, `off` | `match` | cuatro reyes o caballos ganan la partida, solo el juego, o no se cantan |
| `swap` | `none`, `seven`, `seven_two` | `seven_two` | cambio de la muestra (solo con 2) |

**Vista.** `trump`, `trick`, `lastTrick`, `tricks`, `stock` como en la brisca; `strict` (hay que asistir, montar y fallar), `goal` (101 o `null`), `points` (de esta mano), `totals` (con lo que se arrastra), `melds: [{ seat, meld, value }]`, `wins`. En `players`: `points` (total del bando), `tricks`, `wins`.

`last`: `{ points, totals, melds, lastTrick: asiento de las diez de últimas | null, winner: bando | null, reason, wins }`, con `reason` en `goal`, `more` (nadie llega a 101 y hay otra mano), `hand`, `tute_match`, `tute_game`.

**Acciones.** `{ type: 'play', card }`, `{ type: 'swap' }`, `{ type: 'meld', meld }` con `meld` en `o`, `c`, `e`, `b`, `kings`, `knights`.

**Eventos.** `declare { seat, meld, value }` para los cantes; `meld: 'last'` son las diez de últimas. `swap` como en la brisca.

**Errores.** `must_follow`, `cannot_meld`, `cannot_swap`.

**Para jugadores.** Con dos se reparten ocho cartas y se roba tras cada baza; con cuatro, diez a cada uno y no se roba; el triunfo es entonces el palo de una carta de quien reparte. Orden y valor de las cartas, como en la brisca. Mientras quedan cartas por robar puedes echar lo que quieras. Sin mazo hay que seguir el palo y superar la carta más alta si puedes. Si no tienes el palo, hay que echar triunfo y superar el que haya; si no puedes superarlo, echa cualquiera. Tras ganar una baza tu bando puede cantar rey y caballo del mismo palo: 40 en triunfos y 20 en los demás, un cante por baza. La última baza vale 10 más. Gana el primero que llega a 101, en el acto; si nadie llega, los puntos se guardan y hay otra mano. Con `hands`, gana la mano quien suma más y, si hay empate, quien se llevó la última baza. Cuatro reyes o cuatro caballos son tute.

## Subastado

**Opciones**

| Clave | Valores | Por defecto | Qué es |
| --- | --- | --- | --- |
| `pairs` | `true`, `false` | `true` | con 4, por parejas; si no, juegan tres y quien reparte descansa |
| `target` | 300, 500, 1000 | 500 | puntos para ganar la partida |
| `minimum` | 50, 60, 70, 80 | 60 | puja mínima |
| `step` | 5, 10 | 10 | incremento de las pujas |
| `allPass` | `redeal`, `last` | `redeal` | si todos pasan se reparte otra vez, o el último está obligado a la mínima |
| `lead` | `mano`, `bidder` | `mano` | quién sale: la mano o quien ganó la subasta |

El tope de la puja es 230: 120 de las cartas, 10 de últimas y 100 de cantes.

**Fases.** `auction`, `trump`, `play`, `between`, `over`.

**Vista**
- `auction: { history: [{ seat, amount | null }], passed, next, forced, redeals }`. `amount: null` es pasar; `passed` va por asiento; `next` es `{ min, max, step }` durante la subasta y `null` después; `forced` indica que quien habla no puede pasar.
- `contract: { seat, side, bid, needs } | null`. Durante la subasta es la puja más alta; después, la que se juega. `needs` son los puntos que le faltan.
- `trump: { suit, seat, card: null } | null`: `null` hasta que se elige. `seat` es quien lo eligió; no hay carta de muestra.
- `trick`, `lastTrick`, `tricks` como en la brisca; `points` de la mano por bando, con cantes; `melds: [{ seat, meld, value }]`; `score`, `target`.
- `first` (la mano), `resting` (quien descansa o `null`), `removed` (los doses cuando juegan tres).
- En `players`: `points`, `tricks`, `score`, `passed`, `resting`, `bidder` (va con la puja actual: los dos de la pareja).

`last`: `{ contract: { seat, side, bid, made, points }, trump: palo, rows: [{ side, cards, melds, last, points, added }], melds, lastTrick, totals }`. En `rows`, `cards + melds + last = points` y `added` es lo que se apunta, que puede ser negativo.

**Acciones.** `{ type: 'bid', amount }`, `{ type: 'pass' }`, `{ type: 'trump', suit }`, `{ type: 'play', card }`, `{ type: 'meld', meld }` con `meld` en `o`, `c`, `e`, `b`.

**Eventos.** `bet { seat, amount }`, `pass { seat }`, `redeal { redeals }` (todos pasan; le sigue un `round`), `contract { seat, side, bid }`, `trump { suit, seat, card: null }`, `declare { seat, meld, value }` (`meld: 'last'` son las diez de últimas).

**Errores.** `bad_amount`, `must_bid`, `bad_suit`, `must_follow`, `cannot_meld`.

**Para jugadores.** Con cuatro se juega por parejas, con diez cartas cada uno. Por turnos, cada uno sube la puja o pasa, y quien pasa ya no vuelve. La puja son los puntos que tu pareja se compromete a hacer. Quien gana la subasta elige triunfo y sale la mano. Las cartas valen y se juegan como en el tute: hay que seguir el palo, superar si puedes y echar triunfo si no tienes. Cuentan las bazas, los cantes (40 en triunfos y 20 en los demás, uno por baza ganada) y 10 por la última baza. Si la pareja llega a su puja, se apunta todo lo que hizo; si no, se le resta la puja. La otra pareja siempre se apunta lo suyo. Gana la primera que llega a la meta; si llegan las dos, la que tenga más. Si hay empate en cabeza al llegar a la meta, se juega otra mano.

Con tres se quitan los doses, se reparten doce cartas y quien gana la subasta juega solo contra los otros dos. Solo canta él. Si llega, se apunta lo que hizo; si no, se le resta la puja y se la apunta cada rival. Si todos pasan se reparte de nuevo, y a la tercera vez seguida el último en hablar está obligado a pujar. A las 40 manos gana quien vaya por delante.

## Mus

**Opciones**

| Clave | Valores | Por defecto | Qué es |
| --- | --- | --- | --- |
| `kings` | 8, 4 | 8 | con 8, los treses son reyes y los doses ases |
| `stones` | 30, 40 | 40 | piedras para ganar un juego |
| `wins` | 1, 2, 3 | 1 | juegos que hay que ganar |

**Fases.** `mus`, `discard`, `grande`, `chica`, `pares`, `juego`, `punto`, `between`, `over`.

**Vista**
- `mano`, `talks` (vueltas de mus), `stock`, `discards`, `stones`, `wins`, `goal`.
- `bet`: `null` o `{ talk, queue, seat, side, pending, committed, ordago }`. `talk` son quienes hablan en el lance, `queue[0]` a quien le toca, `seat` y `side` quién envidó (`null` si nadie), `pending` lo que se juega si se quiere y `committed` lo que se paga si no.
- `lances`: por nombre, `{ status, talk, amount?, side? }`. `status`: `passed` (en paso), `accepted`, `declined` (`side` cobró `amount` de deje), `none` (no se habla porque solo un bando, o ninguno, tiene), `ordago`.
- `mine`: `{ ranks, pares: { kind, ranks, value } | null, total, juego, juegoValue, picked }`. `kind`: `pares`, `medias`, `duples`. `picked`: mis descartes ya elegidos.
- En `players`: `said` (`mus`, `cut`, `null`), `ready` (ya eligió descarte), `thrown` (cuántas tiró en la última vuelta), `pares` y `juego` (`true`, `false` o `null` si aún no se ha declarado).

`last`: `{ reason: 'tally' | 'ordago' | 'declined', rows, hands, stones, winner, wins, lances }`. `rows: [{ lance, status, side, seat, bet, bonus, paid, stones }]` en orden de tanteo: `bet` envite querido, `bonus` valor propio (pares, juego, punto o paso), `stones` lo que suma al final y `paid` el deje ya cobrado. `hands: [{ seat, cards, ranks, pares, total, juego, juegoValue }]`, o `null` si un deje acabó el juego y no se enseñan cartas.

**Acciones.** `mus`, `cut` (no hay mus), `discard { cards }`, `pass`, `bet { amount }`, `raise { amount }` (lo que se añade), `ordago`, `accept`, `decline`. En el descarte actúan todos a la vez.

**Eventos.** `say { seat, say: 'mus' | 'cut' }`, `ready { seat }`, `discard { seat, count }`, `declare { what: 'pares' | 'juego', seats }` (quiénes tienen), `pass { seat }`, `bet { seat, amount, total }` o `bet { seat, ordago: true }`, `accept { seat }`, `decline { seat }`, `lance { lance, status, amount, side? }`.

**Errores.** `bad_discard`, `bad_amount`.

**Para jugadores.** Cuatro cartas. Si todos quieren mus, cada uno cambia de una a cuatro; en cuanto alguien corta, se juegan cuatro lances: grande (cartas más altas), chica (más bajas), pares y juego (31 o más). Si nadie tiene juego se juega al punto. En cada lance puedes pasar, envidar dos o más, o echar un órdago, que decide el juego entero. Si no se quiere, quien envidó cobra una piedra o lo último aceptado. Los pares valen 1, las medias 2 y los duples 3; el juego 2, y 3 si es de 31. El orden del juego es 31, 32, 40, 37, 36, 35, 34 y 33. En los empates gana quien esté más cerca de la mano. Al final se cuenta por orden y se para en cuanto un bando llega a la meta. La aplicación declara sola los pares y el juego.

## Escoba

**Opciones**

| Clave | Valores | Por defecto | Qué es |
| --- | --- | --- | --- |
| `target` | 15, 21 | 15 | puntos para ganar |
| `pairs` | `true`, `false` | `true` | parejas con 4 jugadores |
| `seventy` | `sevens`, `primiera` | `sevens` | el punto de setenta: más sietes, o la mejor carta de cada palo |
| `handSweep` | `true`, `false` | `true` | escoba de mano para quien reparte |
| `forced` | `true`, `false` | `false` | obligación de capturar si la carta puede |

**Vista.** `table`, `stock`, `lastPlay: { seat, card, capture } | null`, `lastTaker`, `score`, `target`. En `players`: `score`, `sweeps` (escobas de la mano), `taken: { cards, oros, sevens, guindis }`.

`last`: `{ rows: [{ item, side: bando | null, points }], counts: [{ cards, oros, sevens, guindis, primiera, sweeps }], added, totals }`. `item`: `cards`, `oros`, `seventy`, `guindis`, `sweeps`. `side: null` es empate.

**Acciones.** `{ type: 'play', card, capture: [cartas de la mesa] }`; `capture` vacío deja la carta. `legal` trae `sweep: true` en las que hacen escoba y hasta 30 capturas por carta; se acepta cualquier otra que sume 15.

**Eventos.** `table { cards }` (cartas iniciales de la mesa), `capture { seat, card, cards, leftovers? }` (`card: null` en la escoba de mano y en el recuento de sobras), `sweep { seat, sweeps }`.

**Errores.** `bad_capture`, `not_on_table`, `not_fifteen`, `must_capture`.

**Para jugadores.** Tres cartas a cada uno y cuatro en la mesa. Juega una carta y llévate las de la mesa que sumen 15 con ella; la sota vale 8, el caballo 9 y el rey 10. Si no capturas, tu carta se queda en la mesa. Dejar la mesa vacía es escoba y vale un punto. Si las cuatro cartas iniciales suman 15, escoba para quien reparte; si forman dos grupos de 15, dos. Al final, las sobras son para el último que capturó, o para quien reparte si nadie capturó, y no cuentan como escoba. Un punto por más cartas, por más oros, por más sietes y por el siete de oros. Los empates no puntúan. Con `primiera`, quien no tiene cartas de los cuatro palos no suma setenta. Si hay empate en la meta, se juega otra mano.

## Chinchón

**Opciones**

| Clave | Valores | Por defecto | Qué es |
| --- | --- | --- | --- |
| `deck` | 40, 48 | 40 | cartas; con 5 o 6 jugadores siempre 48 |
| `jokers` | 0, 1, 2 | 0 | comodines |
| `closeAt` | 0, 3, 5 | 5 | máximo de puntos sueltos para cerrar |
| `limit` | 50, 100 | 100 | puntos que eliminan |
| `reentry` | `true`, `false` | `true` | un reenganche por jugador |
| `layOff` | `true`, `false` | `true` | colocar cartas en los juegos de quien cierra |
| `chinchon` | `win`, `minus25`, `minus50` | `win` | premio del chinchón |

**Vista.** `step` (`draw` o `discard`), `stock`, `discards` (número), `top` (carta visible del descarte), `recycled` (veces que se ha rehecho el mazo), `totals`, `limit`, `drawn: { card, from } | null` (solo la mía), `plan: { points, melds, loose } | null` (mejor forma de ordenar mi mano). En `players`: `total`, `reentered`.

`last`: `{ closer: asiento | null, kind, card, rows, table, totals, eliminated, reentered }`. `kind`: `normal`, `minus10`, `chinchon`, `chinchon_joker`, `exhausted`. `rows: [{ seat, melds, loose, laid: [{ meld, cards }], added, closer }]`, donde `meld` es el índice en `table`, los juegos de quien cerró ya ampliados.

**Acciones.** `{ type: 'draw', from: 'stock' | 'discard' }`, `{ type: 'discard', card }`, `{ type: 'close', card }` (cierra con esa carta; en `legal` trae `kind` y `points`). Los juegos y las colocaciones se calculan solos de la mejor forma.

**Eventos.** `flip { card }` (primera del descarte), `close { seat, kind, card }`, `reveal { seat, melds, loose, laid }`, `reenter { seat, total }`, `fold { seat, count }` (cartas al mazo por abandono), `exhausted { seat }`.

**Errores.** `already_drawn`, `draw_first`, `bad_source`, `just_taken`, `cannot_close`.

**Para jugadores.** Siete cartas. En tu turno roba del mazo o del descarte y tira una. Junta tríos o cuartetos del mismo número y escaleras de tres o más del mismo palo; después del 7 va la sota si se juega con 40. Puedes cerrar cuando lo que no liga suma 5 o menos, y te apuntas esos puntos. Si lo ligas todo, restas 10. Los demás colocan lo que puedan en tus juegos y suman el resto: las figuras valen 10 y el comodín 25. Siete cartas seguidas del mismo palo son chinchón y ganan la partida; con comodín solo restan 25. Con `minus25` y `minus50`, el chinchón resta esos puntos, con comodín o sin él. La carta recién cogida del descarte no se puede tirar, pero sí cerrar con ella. Un juego necesita al menos dos cartas que no sean comodín. Quien llega a 100 queda fuera, con un reenganche a la puntuación más alta de los que siguen si quedan al menos dos. Si el mazo se agota por cuarta vez, la mano acaba y cada uno suma lo suyo. Si caen todos en la misma mano, gana quien menos puntos tenga. A las 40 manos, también.

## Cinquillo

**Opciones**

| Clave | Valores | Por defecto | Qué es |
| --- | --- | --- | --- |
| `hands` | 1, 3, 5 | 3 | manos de la partida |
| `scoring` | `cards`, `points` | `cards` | un punto por carta, o el valor de cada carta (figuras 10) |

**Vista.** `rows: { o, c, e, b }`, cada una `null` o `{ low, high }` con números de carta (del 7 se pasa al 10); `opened`, `lastPlay: { seat, card } | null` (`card: null` si pasó), `totals`, `hands`. En `players`: `total`, `won`.

`last`: `{ winner: asiento, rows: [{ seat, cards, added }], totals }`.

**Acciones.** `{ type: 'play', card }`, `{ type: 'pass' }`.

**Eventos.** `start { seat }` (tiene el cinco de oros), `pass { seat }`.

**Errores.** `must_open`, `does_not_fit`, `must_play`.

**Para jugadores.** Se reparten todas las cartas. Empieza quien tiene el cinco de oros. En tu turno pon un cinco o la carta siguiente, hacia arriba o hacia abajo, de un palo ya abierto. Solo puedes pasar si no tienes ninguna que encaje. Quien se queda sin cartas gana la mano y los demás suman lo que les queda. Al final gana quien menos puntos tenga; si empatan, ganan todos los empatados.

## Siete y media

**Opciones**

| Clave | Valores | Por defecto | Qué es |
| --- | --- | --- | --- |
| `chips` | 50, 100, 200 | 100 | fichas iniciales |
| `maxBet` | 5, 10, 20 | 10 | apuesta máxima |
| `laps` | 1, 2, 3 | 2 | manos = vueltas por número de asientos |
| `bank` | `rotate`, `seven` | `rotate` | la banca rota, o pasa a quien hace siete y media |

**Fases.** `bets` (todos menos la banca, a la vez), `players` (por turno), `bank`, `between`, `over`.

**Vista.** `bank` (asiento), `stock`, `chips`, `hands` (total), `mine: { hidden, total } | null`. En `players`: `chips`, `bet`, `status` (`betting`, `playing`, `stood`, `bust`, `seven`, `bank` o `null`), `gain`, `bank`, `shown` (cartas, con `null` en la tapada), `total` (solo si ya la enseñó).

La primera carta de cada uno está tapada para los demás y las siguientes van a la vista. La tapada se enseña al pasarse, al hacer siete y media, cuando la banca empieza su turno (la suya) y al liquidar. Si todos se pasan, la banca no la enseña.

`last`: `{ bank, rows: [{ seat, bank, bet, status, gain, cards, total }], chips }`.

**Acciones.** `{ type: 'bet', amount }`, `{ type: 'hit' }`, `{ type: 'stand' }`.

**Eventos.** `bet { seat, amount }`, `draw` con `card`, `stand { seat }`, `bust { seat, total }`, `seven { seat, total }`, `reveal { seat, cards, total }`.

**Errores.** `bet_first`, `bad_amount`.

**Para jugadores.** Las cartas del 1 al 7 valen su número y las figuras medio punto. Mira tu carta tapada, apuesta y pide hasta acercarte a siete y media. Si te pasas pierdes la apuesta en el acto. Después juega la banca. Gana quien tenga más; si hay empate, gana la banca. Siete y media se cobra doble, salvo que la banca también la tenga. Si la banca se pasa, paga a todos los que siguen. Si no tiene fichas para todos, paga por orden hasta donde llegue. Quien se queda sin fichas queda fuera. Gana quien tenga más al final; si empatan, ganan todos los empatados. Con `seven`, la banca pasa a quien cobra con siete y media, al primero por orden si son varios.

## Pocha

**Opciones**

| Clave | Valores | Por defecto | Qué es |
| --- | --- | --- | --- |
| `top` | 5, 8, `max` | 5 | cartas de la ronda más larga; nunca más de las que caben |
| `down` | `true`, `false` | `true` | volver a bajar hasta una |
| `hook` | `true`, `false` | `true` | el último no puede cuadrar la suma |
| `strict` | `true`, `false` | `true` | obligación de montar y fallar, además de asistir |

**Fases.** `bids`, `play`, `between`, `over`.

**Vista.** `trump`, `trick`, `lastTrick`, `tricks` como en la brisca (los `points` de una baza no cuentan aquí); `cardsEach`, `sequence` (cartas de cada ronda), `bids` (`null` si falta), `forbidden` (la apuesta prohibida para quien apuesta ahora, o `null`), `totals`, `history` (por ronda y asiento, `{ bid, tricks, added } | null`), `stock`. En `players`: `bid`, `tricks`, `total`.

`last`: `{ cards, rows: [{ seat, bid, tricks, added }], totals }`.

**Acciones.** `{ type: 'bid', tricks }`, `{ type: 'play', card }`.

**Eventos.** `bet { seat, tricks }`.

**Errores.** `bad_bid`, `forbidden_bid`, `bid_first`, `must_follow`.

**Para jugadores.** Cada ronda se reparte una carta más, y luego se baja. Antes de jugar, di cuántas bazas vas a ganar; el último no puede hacer que la suma coincida con las que hay. Orden de las cartas, como en el tute. Hay que seguir el palo y superar la carta más alta si puedes; si no tienes, echa triunfo. Con `strict: false` solo hay que seguir el palo. El triunfo es el palo de la carta que queda encima del mazo o, si no sobra ninguna, de una de quien reparte. Si aciertas, 10 puntos más 5 por baza. Si fallas, pierdes 5 por cada baza de diferencia. Gana quien más puntos tenga; si empatan, ganan todos los empatados.
