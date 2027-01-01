# Una

De 2 a 12 personas. Se echa una carta del mismo color, número o dibujo que la de arriba y gana quien se queda antes sin cartas. Usa `reglas-comun` y `una-comun`, que también sirve para la máquina y la pantalla.

**Cartas**: texto. Con color, `color + cara + copia`: colores `r` rojo, `y` amarillo, `g` verde y `b` azul; caras `0` a `9`, `s` salta, `v` cambio de sentido y `d` +2; copias `a` y `b`, y `c` y `d` en la segunda baraja (`r7a`, `bsb`). Sin color, `cara + número`: `w1` comodín, `f1` +4.

**Baraja**: 108 cartas. Por color, un 0 y dos de cada 1-9 y de cada especial; 4 comodines y 4 cartas +4. Desde 8 personas, dos barajas.

## Opciones

`mode` elige el juego de reglas. `classic` y `house` imponen sus valores aunque lleguen otros, menos en `call`, donde también se puede elegir `'catch'`. La pantalla lo envía como `presetCall`, que en esos modos manda sobre `call`; la respuesta solo trae `call`. `custom` parte de las clásicas y admite cualquiera. Si falta `mode` y llega alguna regla válida, es `custom`; si no llega nada, `classic`. La respuesta trae siempre todas las opciones.

| Opción | Qué hace | Valores | `classic` | `house` |
| --- | --- | --- | --- | --- |
| `stack` | los +2 y +4 se acumulan | `true`, `false` | `false` | `true` |
| `draw` | robar una carta o hasta que sirva | `'one'`, `'until'` | `'one'` | `'until'` |
| `wild` | el +4 se puede desafiar | `true`, `false` | `true` | `false` |
| `call` | qué pasa si no avisas de la última carta: robas 2 en el acto, robas 2 solo si te pillan o nada, porque no hace falta avisar | `'auto'`, `'catch'`, `'off'` | `'auto'` | `'auto'` |
| `jump` | echar una carta idéntica sin tener el turno | `true`, `false` | `false` | `false` |
| `hands` | el 7 cambia dos manos y el 0 las pasa todas | `true`, `false` | `false` | `true` |
| `same` | se pueden echar varias iguales | `true`, `false` | `false` | `false` |
| `end` | se puede terminar con una carta especial | `true`, `false` | `true` | `true` |
| `cards` | cartas iniciales | `5`, `7`, `10` | `7` | `7` |
| `final` | una mano, 200 o 500 puntos, o hasta que quede una persona | `'one'`, `200`, `500`, `'last'` | `'one'` | `'one'` |

## Una respuesta por caso

| Caso | Respuesta |
| --- | --- |
| Carta inicial | Siempre un número, sin efecto. Empieza quien va detrás de quien reparte |
| Robar pudiendo jugar | Se permite y roba una sola, también con `'until'` |
| Carta robada que sirve | Se puede echar esa, sola, o pasar. Si no sirve, el turno acaba |
| +2 sin acumular | La siguiente persona roba 2 y pierde el turno, sin hacer nada |
| +4 sin desafío ni acumular | Lo mismo, con 4 |
| Acumular | Sobre un +2 vale un +2 o un +4. Sobre un +4, solo otro +4. Quien no contesta roba todo y pierde el turno |
| Robar hasta que sirva, con deuda | Se roba exactamente la deuda |
| +4 con desafío | Se puede echar de farol. Es farol si quien lo echa conserva alguna carta del color que había |
| Desafío acertado | Quien echó el +4 roba la deuda. Quien desafía juega su turno con el color elegido |
| Desafío fallado | Quien desafía roba la deuda y dos más, y pierde el turno |
| Acumular y desafío | Ante un +4 se puede aceptar, desafiar o echar otro +4, que acaba con el desafío. Un +4 echado sobre una deuda no se puede desafiar |
| +4 como última carta | No se puede desafiar |
| 7 | Obliga a elegir a otra persona que siga jugando |
| 0 | Cada mano pasa a la siguiente persona en el sentido de juego |
| 7 o 0 como última carta | Gana y no se mueve ninguna mano |
| Cambio de manos y aviso | Se avisa por lo que queda al echar, antes del cambio. La multa va a la mano nueva. Quien recibe una sola carta no tiene que avisar |
| Aviso | Va en la propia jugada, `call: true`. Con `'auto'`, quien se queda con una carta sin avisar roba 2 en el acto. Con `'off'` no hay que avisar. Con más cartas, avisar no hace nada |
| Varias iguales | Mismo número o dibujo, de cualquier color. La primera tiene que servir y la última fija el color |
| Varias especiales | Se suman los saltos, los cambios de sentido, los +2 y los +4, con un solo color y un solo desafío. Los saltos cuentan a quien los echa si dan la vuelta. Varios 7 o varios 0 mueven las manos una vez |
| No terminar con especial | Se rechaza la jugada especial que vacía la mano, también en grupo. El 7 y el 0 son números |
| Terminar con +2 o +4 | La siguiente persona roba antes de contar puntos. Con `'last'` hereda la deuda, y con `stack` puede contestar |
| Dos personas, o quedan dos | El cambio de sentido salta turno. El 7 y el 0 intercambian las dos manos |
| Puntos | Cada número vale lo que dice; las especiales, 20; los comodines, 50. Quien gana la mano suma lo que queda en las demás |
| Última persona | Gana quien sale primero. `scores` dice cuántas personas quedaron detrás de cada una |

## Sin esperar el turno

`outOfTurn` dice qué asientos pueden actuar sin el turno. Solo depende de lo que ve toda la mesa: nunca de las manos. Ahí solo valen `jump`, `catch` y `call`; cualquier otra acción da `not_your_turn`. Hace falta un Trebello con `rooms.outOfTurn`. En uno anterior la pantalla no ofrece `jump` ni `'catch'`.

**Colarse (`jump`)**: al caer un número, quien tenga otra carta del mismo color y número puede echarla. El turno sigue desde esa persona y la ocasión vuelve a abrirse con su carta. Se cierra cuando quien tiene el turno echa, roba o pasa, cuando se le acaba el tiempo o cuando alguien abandona.

**Pillar (`call: 'catch'`)**: cuando alguien se queda con una carta tras jugar, se le puede pillar durante 5 segundos, más 1 de margen para la red. Si no avisó, roba 2. Si pulsa antes «¡Una!», se salva. Acusar a quien avisó, o tarde, se rechaza y no cuesta nada. Pillar no cambia el turno ni cierra la ocasión de colarse.

| Combinación | Respuesta |
| --- | --- |
| Deuda | No se puede colar nadie. Sí se puede pillar |
| Desafío | Igual. Pillar no alarga los 20 segundos ni cambia si era farol. Si quien olvidó roba por el desafío, ya no se le puede pillar |
| 7 y 0 con `hands` | No abren ocasión de colarse. Solo se pilla a quien siga con una carta tras el cambio, y quien la recibe no tiene que avisar |
| Varias iguales | Cuenta la carta de arriba. Quien se cuela echa solo una |
| Penúltima al colarse | La pantalla envía siempre `call: true`, así que avisa sola |
| Última al colarse | Gana, o sale con `'last'` |
| Última antes de que le pillen | Gana |
| Dos personas, o quedan dos | No hay a quién colarse. Pillar funciona igual |
| Abandono de quien olvidó | Ya no se le puede pillar |
| `'last'` | Quien ya salió no se cuela ni pilla |
| Mazo vacío | Quien olvidó roba las cartas que haya y ya no se le puede pillar |

## Siempre acaba

- Sin mazo se barajan los descartes, menos la carta de arriba. Una deuda mayor que las cartas que quedan se cobra con las que hay.
- Si toda la mesa pasa seguida sin poder robar, gana quien tenga menos puntos (`blocked`). Con `final: 'last'`, si ya había salido alguien, gana quien salió primero.
- Al llegar a `max(600, 60 × personas en juego)` turnos, gana quien tenga menos puntos (`limit`), con la misma salvedad. La cuenta empieza en cada reparto, cada vez que alguien se queda sin cartas y cada vez que alguien se va.
- En los dos casos, con `'last'` se ordena así a quienes siguen jugando. Los empates se deshacen por número de cartas y después por cercanía a quien reparte.
- A puntos, tras 60 manos gana el total más alto.

## Vista

```
phase           'play', 'challenge' o 'summary'
round, decks    mano actual y barajas
dealer          quien reparte
top, color      carta de arriba y color que se sigue
direction       1 o -1
debt, debtKind  cartas que se deben y por qué carta: 'd', 'f' o null
claim           { seat, color, count } mientras se puede desafiar: quién echó el +4, el color que había
                y cuántas cartas le quedaban; si no, null
next            a quién le toca después, o null entre manos
stock           cartas en el mazo
turnsLeft       turnos hasta el límite
players         [{ count, total, place, active }]; place es el puesto de quien ya salió
hand            tus cartas, ordenadas por color, o null si miras
jump            tus cartas con las que puedes colarte, o null; solo las ves tú
alone           [{ seat, until, called }]: a quién se puede pillar, hasta cuándo y si avisó
drawn           la carta que acabas de robar y sirve; solo la ves tú
last            { seat, type: 'play', cards }, { seat, type: 'draw', count }, { seat, type: 'pass' }
                o { seat, type: 'challenge', against, won }
history         [{ winner, won }, ...], una por mano
summary         { round, reason, winner, won, points, counts, place, totals }, o null
restUntil       instante en que acaba el descanso, o null
legal           lista de acciones completas, o null si no te toca
```

`legal` trae una entrada por carta y, si hace falta, por color o persona. Con `same` trae además, por cada carta que sirve, el grupo entero con sus iguales; también vale cualquier parte de ese grupo que empiece por una carta que sirve. No incluye `call`.

Nunca salen las manos ajenas, tampoco al acabar la mano: el resumen da número de cartas y puntos. Si un +4 es un farol solo se sabe al desafiarlo, y solo si acertó.

## Acciones

- `{ type: 'play', cards: [...], color?, with?, call? }`: `color` con un comodín o un +4; `with`, el asiento con quien se cambia la mano con un 7.
- `{ type: 'draw' }`: roba, paga la deuda o acepta el +4.
- `{ type: 'pass' }`: tras robar una carta que sirve.
- `{ type: 'challenge' }`: desafía el +4.
- `{ type: 'jump', card, call? }`: se cuela con una carta idéntica a la de arriba.
- `{ type: 'catch', seat }`: acusa a quien no avisó.
- `{ type: 'call' }`: avisa tarde, antes de que le pillen.
- `{ type: 'continue' }`: entre manos. A los 12 segundos se confirma solo.

## Eventos

`deal { round, seat }`, `hand { seat, cards }` (solo a su dueño), `open { card }`, `play { seat, cards, color, left, called, jumped? }`, `catch { seat, by }`, `call { seat }` (el aviso tardío), `draw { seat, count, why }` (`why`: `'turn'`, `'debt'`, `'challenge'`, `'forgot'` o `'caught'`), `swap { seat, with }`, `rotate { direction }`, `reverse { direction }`, `skip { seats }`, `challenge { seat, against, won }`, `pass { seat }`, `reshuffle { count }`, `out { seat, place }`, `score` (el resumen), `continue { seat }`, `leave { seat }`.

Cada robo es un solo `draw`, aunque sean muchas cartas.

## Errores

`bad_cards`, `not_your_card`, `only_drawn`, `not_same`, `no_match`, `must_answer`, `no_special_end`, `choose_color`, `choose_player`, `already_drew`, `draw_first`, `no_challenge`, `wrong_phase`, `too_late`, `did_call`, `already_called`, `not_your_turn`.

## Tiempo agotado y abandonos

- El turno usa el tiempo de la mesa. Al acabarse se roba una carta y se pasa; con deuda, se paga.
- El desafío dura 20 segundos, también en mesas sin tiempo. Al acabarse se acepta el +4.
- Las cartas de quien se va quedan bajo los descartes y su deuda desaparece. Si se va quien echó el +4, se acaba el desafío y la deuda sigue.
- Quien ya había salido conserva su puesto aunque se vaya.
- Si solo queda una persona jugando, gana, salvo que alguien hubiera salido antes.

**Final**: `empty`, `target` (a puntos), `last`, `blocked`, `limit`, `abandon`.

## La máquina

Decide solo con su vista y sin imaginar partidas: con 300 partidas imaginadas no ganaba más. Ordena las jugadas legales por una suma de razones: soltar varias cartas, seguir con el color que más tiene, guardar los comodines, frenar a quien va detrás si le quedan menos de 3 cartas y, con `hands`, lo que gana o pierde al cambiar de mano. Sin especial final, evita quedarse solo con especiales.

- Elige el color que más tiene y cambia el 7 con quien tenga menos cartas.
- Desafía si a quien echó el +4 le quedaban 6 cartas o más. Si puede contestar con otro +4, lo echa.
- **Fácil** juega al azar entre lo que sirve y olvida avisar 1 de cada 5 veces. **Normal** juega al azar la mitad de las veces y olvida 1 de cada 12. **Difícil** sigue siempre su criterio y nunca olvida.
- Sin el turno (`react`) se cuela, avisa tarde o pilla. Deja pasar el 60 % de las ocasiones en fácil, el 30 % en normal y el 10 % en difícil. Nunca acusa a quien avisó.
- `hard` es siempre 0: el tiempo no puede decir nada de la mano.
