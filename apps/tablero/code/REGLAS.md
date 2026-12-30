# Reglas de Tablero

Módulos de reglas para `trebello.rooms`. Cada juego se carga con `"module": "reglas-<id>"` e `"include": ["reglas-comun"]`.

| Id | Jugadores | Duración de una partida al azar |
| --- | --- | --- |
| `ajedrez` | 2 | unas 350 jugadas |
| `damas` | 2 | unas 50 |
| `flota` | 2 | unos 190 disparos |
| `cuatro` | 2 | unas 20 |
| `reversi` | 2 | 60 |
| `parchis` | 2, 3 o 4 | unas 650 acciones |
| `oca` | 2 a 6 | unas 40 tiradas |
| `domino` | 2, 3 o 4 | unas 230 acciones a 100 puntos |
| `backgammon` | 2 | unas 300 acciones |
| `molino` | 2 | unas 160 |

## Común a todos los juegos

### Vista

Toda vista lleva estos campos además de los propios del juego:

```
me        asiento de quien mira, o null si es espectador
turn      asientos que pueden actuar ahora ([] al acabar)
phase     fase de la partida
legal     lo que puede hacer quien mira, o null si no le toca o es espectador
last      última jugada, o null
history   lista compacta de jugadas, de la más antigua a la más nueva
over      null o { winners: [asientos], draw, scores, reason }
```

- Los tableros en texto tienen un carácter por casilla, de izquierda a derecha y de arriba abajo. El índice 0 es la esquina superior izquierda. `fila = floor(i / ancho)`, `columna = i % ancho`.
- Quién se ve abajo lo decide la interfaz: para girar el tablero basta con pintar `total - 1 - i`.
- `history` guarda como mucho las últimas jugadas de cada juego (1200 en ajedrez, 300 en damas, cuatro, reversi y molino, 200 en flota, 150 en backgammon, 80 en parchís y oca, 60 en dominó).

### Eventos

- Cada evento es `{ type, ... }` en el orden en que ocurrieron las cosas.
- **El destino de una ficha es siempre `dest`, nunca `to`.** En un evento, `to` es la lista de asientos que lo reciben. En la vista y en las acciones sí se usa `to` como casilla de destino.
- `seat` es quien provoca el evento. `owner` es el dueño de la ficha cuando puede ser otro.
- `end { winners, draw, reason }` cierra siempre la partida.
- `start { seat }` indica quién abre (en ajedrez es `start { white }`). En la flota sale cuando empiezan los disparos. El dominó y el backgammon no lo emiten: usan `deal`.
- `turn { seat }` aparece en parchís, oca y backgammon cuando el turno cambia de manos.
- `leave { seat }` aparece en parchís, oca y dominó cuando alguien se va.

### Acciones comunes

| Acción | Juegos | Qué hace |
| --- | --- | --- |
| `{ type: 'resign' }` | `ajedrez`, `damas`, `flota`, `cuatro`, `reversi`, `backgammon`, `molino` | Rendirse. Gana el rival con `reason: 'resign'` |
| `{ type: 'offer_draw' }` | `ajedrez`, `damas`, `molino` | Ofrece tablas en tu turno. Después tienes que mover igualmente |
| `{ type: 'accept_draw' }`, `{ type: 'decline_draw' }` | `ajedrez`, `damas`, `molino` | Responde en tu turno. Mover también rechaza la oferta |

Solo actúa quien está en `turn`. Para abandonar fuera de turno se usa `room.leave()`, que da la derrota con `reason: 'abandon'`.

`view.draw = { by, canOffer, canAnswer }`: quién ha ofrecido tablas (o `null`), si quien mira puede ofrecerlas y si puede responder. Eventos: `draw-offer { seat }` y `draw-declined { seat }`.

### Quién empieza

`ajedrez`, `damas`, `flota`, `cuatro`, `reversi` y `molino` tienen la opción `starts`: `'random'` (por defecto), `'seat0'` o `'seat1'`. En ajedrez, quien empieza lleva blancas. En damas lleva el color que abre en esa variante. En los demás juegos se sortea.

### Códigos de error comunes

`game_over`, `not_your_turn`, `bad_action` (forma o tipos incorrectos), `unknown_action`, `wrong_phase` (no toca eso ahora), `not_your_piece`, `illegal_move`, `occupied`, `already_offered` y `no_offer` (tablas).

Las opciones no válidas no dan error: se cambian por las de por defecto.

### Tiempo

| Juego | Al agotarse el tiempo |
| --- | --- |
| `ajedrez`, `damas`, `cuatro`, `reversi`, `molino` | Derrota, `reason: 'timeout'` |
| `flota` | Coloca al azar o dispara al azar |
| `parchis`, `oca`, `domino`, `backgammon` | Juega solo, con jugadas prudentes, hasta que pasa el turno. Si le ofrecen doblar en backgammon, no acepta |

`timer` devuelve los milisegundos que quedan contados desde `ctx.now`. Lo usan el ajedrez con reloj y el descanso entre manos del dominó y el backgammon (20 segundos). En los demás casos devuelve `undefined` o no existe, y manda `turnSeconds`.

### Descanso entre manos (`domino`, `backgammon`)

Al acabar una mano que no cierra la partida, `phase` pasa a `'summary'` y `turn` contiene a quienes aún no han confirmado. Cada uno envía `{ type: 'continue' }`; cuando no falta nadie empieza la mano siguiente. A los 20 segundos se confirma por quien falte (`view.restUntil` da el instante límite). `view.summary` tiene el recuento. Eventos: `round`, `score`, `continue { seat }` y `deal`.

## Ajedrez

**Opciones**: `clock`: `'none'` (por defecto), `'3+2'`, `'5+0'`, `'10+5'`, `'15+10'`, `'1d'` (un día por jugada); `starts`.

**Vista** (`phase: 'play'`):

```
board      64 caracteres. 'PNBRQK' blancas, 'pnbrqk' negras, '.' vacía. 0 = a8, 63 = h1
white      asiento que lleva blancas
check      casilla del rey en jaque, o null
plies      medias jugadas hechas
halfmoves  medias jugadas sin captura ni peón (tablas a las 100)
taken      [piezas capturadas por el asiento 0, por el asiento 1], por ejemplo [['p','n'], ['P']]
material   [valor en tablero del asiento 0, del asiento 1] con 1, 3, 3, 5 y 9
draw       ver común
clock      null o { left: [ms, ms], running: asiento o null, at: ms, increment, perMove }
last       { seat, from, to, piece, captured: letra o null, san }
history    ['e4', 'e5', 'Nf3', ...] en notación SAN con letras inglesas
legal      { moves: [{ from, to, capture?: true, promotion?: true, castle?: true }] }
```

`clock.left` está calculado en el instante `clock.at`. Para animarlo, resta a `left[running]` el tiempo pasado desde entonces.

**Acciones**: `{ type: 'move', from, to, promotion? }`. `promotion` (`'q'`, `'r'`, `'b'`, `'n'`) es obligatoria en las jugadas marcadas con `promotion`. Para enrocar se mueve el rey dos casillas.

**Eventos**: `move { seat, piece, from, dest, san }`, `capture { seat, piece, at }` (al paso, `at` no es la casilla de destino), `castle { seat, from, dest }` (movimiento de la torre), `promote { seat, at, piece }`, `check { seat, at }` (`seat` es quien recibe el jaque).

**Errores**: `promotion_required`, `in_check` (jugada no válida estando en jaque).

**Final**: `checkmate`, `stalemate`, `threefold`, `fifty_moves`, `insufficient_material`, `agreement`, `resign`, `timeout`, `timeout_draw` (se agota el tiempo contra un rey solo), `abandon`.

**Para jugadores**: gana quien da jaque mate. Hay enroque, captura al paso y promoción a la pieza que elijas. Son tablas si no hay jugada legal sin estar en jaque, si la posición se repite tres veces, tras 50 jugadas sin capturas ni peones, si no queda material para dar mate o si os ponéis de acuerdo.

## Damas

**Opciones**: `variant`: `'espanola'` (por defecto), `'inglesa'`, `'internacional'`; `starts`.

**Vista** (`phase: 'play'`):

```
variant, size   8 u 10
shade           casillas de juego: las que cumplen (fila + columna) % 2 === shade
board           size * size caracteres: 'w' y 'b' peones, 'W' y 'B' damas, '.' vacía
white           asiento que lleva blancas (empiezan abajo, en los índices altos)
pieces          [{ men, kings }, { men, kings }] por asiento
quiet           medias jugadas seguidas solo de damas y sin capturas
quietLimit      tablas al llegar aquí (50, u 80 en la inglesa)
draw            ver común
last            { seat, path: [origen, pasos..., destino], captures: [casillas], promotes }
history         ['12-16', '23x14x7'] con las casillas de juego numeradas desde arriba
legal           { moves: [{ path, captures, promotes }], mustCapture }
```

`captures[n]` es la ficha que cae al llegar a `path[n + 1]`. Si varias rutas acaban en la misma casilla con las mismas capturas, solo aparece una.

**Acciones**: `{ type: 'move', path: [origen, ..., destino] }`. Vale `[origen, destino]` si solo hay una jugada legal con esos extremos.

**Eventos**: `move { seat, piece, from, dest, path }`, `capture { seat, at, piece, step }` (uno por ficha; `step` es el índice de `path` en el que cae), `promote { seat, at }`.

**Errores**: `must_capture`, `ambiguous_path` (hay varias rutas entre esos extremos: envía la completa).

**Final**: `no_pieces`, `blocked`, `threefold`, `no_progress`, `agreement`, `resign`, `timeout`, `abandon`.

**Para jugadores**: capturar es obligatorio.
- Españolas: hay que capturar el mayor número de fichas y, a igualdad, el mayor número de damas. El peón solo avanza y captura hacia delante. La dama recorre toda la diagonal. Empiezan las blancas.
- Inglesas: puedes elegir cualquier captura, pero hay que terminar la cadena. La dama se mueve de una en una. Empiezan las negras.
- Internacionales: tablero de 10x10 y 20 fichas. El peón también captura hacia atrás y hay que capturar el mayor número. Si pasa por la última fila en mitad de una cadena, no corona. Empiezan las blancas.
- El peón que corona termina ahí su turno. Las fichas capturadas se retiran al acabar la cadena y no se puede saltar dos veces la misma.
- Son tablas si la posición se repite tres veces, tras 25 jugadas de cada bando moviendo solo damas y sin capturar (40 en las inglesas) o si os ponéis de acuerdo.

## Hundir la flota

**Opciones**: `fleet`: `'clasica'` (5, 4, 3, 3, 2; por defecto) o `'espanola'` (4, 3, 3, 2, 2, 2, 1, 1, 1, 1); `again` (repetir al acertar, `true` por defecto; siempre `false` con salva); `salvo` (`false`): tantos disparos por turno como barcos te quedan a flote; `touch` (`false`): permite barcos pegados; `starts`.

**Vista** (`phase: 'place'` o `'fire'`):

```
size, fleet, touch, again, salvo
boards     dos tableros, por asiento:
  { seat, ready,
    shots:  100 caracteres: '.' sin disparar, 'o' agua, 'x' tocado, '#' hundido,
    sunk:   [{ size, cells }] barcos hundidos,
    afloat: [tamaños a flote] o null durante la colocación,
    ships:  [{ size, cell, dir, cells }] o null }
last       { seat, target, shots: [{ at, result: 'miss' | 'hit' | 'sunk' }] }
history    [[asiento, casilla, 'm' | 'h' | 's']]
legal      colocación: { place: true, ready: bool }   disparo: { cells: [casillas libres], shots: n }
```

`ships` solo trae los barcos propios. Los ajenos son `null` hasta el final de la partida, también para los espectadores.

**Acciones**:
- `{ type: 'place', ships: [{ cell, dir: 'h' | 'v' }] }`: un elemento por barco, en el orden de `fleet`. `cell` es el extremo superior o izquierdo. Confirma la colocación.
- `{ type: 'auto' }`: propone una colocación al azar que solo ve ese jugador en `boards[me].ships`. Se puede repetir.
- `{ type: 'ready' }`: confirma la propuesta.
- `{ type: 'fire', cells: [...] }`: exactamente `legal.shots` casillas distintas.

Los dos colocan a la vez: `turn` contiene a quien falta.

**Eventos**: `draft { seat }` (privado), `ready { seat }`, `start { seat }`, `miss` y `hit { seat, target, at }`, `sunk { seat, target, cells, size }`.

**Errores**: `ship_out`, `ship_overlap`, `ship_touch`, `no_fleet`, `wrong_shots`, `already_shot`.

**Final**: `fleet_sunk` (`scores` son los barcos hundidos por cada uno), `resign`, `abandon`.

**Para jugadores**: coloca tus barcos sin que se toquen y hunde los del rival. Si aciertas, repites turno, salvo que la mesa lo desactive o juguéis con salvas. Cuando hundes un barco se ve entero.

## Cuatro en raya

**Opciones**: `starts`.

**Vista** (`phase: 'play'`): `board` de 42 caracteres (7 columnas, 6 filas; `'0'`, `'1'` o `'.'`), `first` (asiento que abrió), `lines` (líneas ganadoras, cada una con 4 o más casillas), `last: { seat, col, cell }`, `history: [columna, ...]`, `legal: { cols: [0..6] }`.

**Acciones**: `{ type: 'drop', col }`.

**Eventos**: `place { seat, at, col }`, `win-line { seat, lines }`.

**Errores**: `column_full`.

**Final**: `line`, `full_board`, `resign`, `timeout`, `abandon`.

**Para jugadores**: deja caer fichas por turnos. Gana quien junta cuatro o más en horizontal, vertical o diagonal. Si el tablero se llena sin línea, es empate.

## Reversi

**Opciones**: `starts`.

**Vista** (`phase: 'play'`): `board` de 64 caracteres (`'0'`, `'1'` o `'.'`, según el asiento), `black` (asiento de las negras, que abren), `discs: [n, n]`, `last: { seat, at, flips }`, `history: [[asiento, casilla]]` con `-1` si pasó, `legal: { moves: [{ at, flips: [casillas] }] }`.

**Acciones**: `{ type: 'place', at }`. Pasar es automático.

**Eventos**: `place { seat, at }`, `flip { seat, at: [casillas], from }` (cada dirección va de cerca a lejos de `from`), `pass { seat, reason: 'no_move' }`.

**Errores**: `no_flips`, `occupied`.

**Final**: `most_discs`, `tie`, `resign`, `timeout`, `abandon`. `scores` son las fichas de cada uno.

**Para jugadores**: coloca una ficha de forma que encierres fichas rivales en línea: todas pasan a tu color. Si no puedes, pasas. Gana quien tiene más fichas al final. Con las mismas, es empate.

## Parchís

**Opciones**: `dice`: `1` (por defecto) o `2`; `teams` (`false`; solo con 4): 0 y 2 contra 1 y 3.

**Códigos de casilla** (en `pieces`, `path`, `from`, `to`, `at` y `dest`):

| Código | Lugar |
| --- | --- |
| `0` | Casa del color |
| `1` a `68` | Casillas numeradas del tablero español |
| `69` a `75` | Pasillo del color, de fuera adentro |
| `76` | Meta |

Salidas: amarillo 5, azul 22, rojo 39 y verde 56. Entradas al pasillo: 68, 17, 34 y 51. Con 2 jugadores juegan amarillo y rojo; con 3, amarillo, azul y rojo.

**Vista** (`phase: 'roll'` o `'move'`):

```
roll       { seat, dice } última tirada, o null
dice       valores que quedan por jugar (un 6 con todas fuera de casa aparece como 7)
bonus      cuentas pendientes de 20 o 10; se juegan antes que los dados
streak     seises (o dobles) seguidos
players    [{ color: 'yellow' | 'blue' | 'red' | 'green', team: 0 | 1 | null, active, pieces: [4 códigos], progress: [0..72], home, captures }]
barriers   casillas con barrera
safe       casillas seguras
last       { seat, owner, piece, from, to, value, kind }
history    [[asiento, dado, dado?]]
legal      { roll: true } o { moves: [{ owner, piece, value, kind, from, to, path, hit, exit }] }
```

`progress` es el avance de cada ficha (0 en casa, 72 en meta). `kind`: `'die'`, `'sum'` (dos dados que suman 5) o `'bonus'`. `hit`: `[asiento, ficha]` que se come, o `null`. `owner` es el compañero cuando ya has terminado y juegas por él.

**Acciones**: `{ type: 'roll' }`, `{ type: 'move', piece, value? }`. `value` hace falta si la ficha puede moverse con dos valores distintos. Si no hay jugada posible, el turno pasa solo.

**Eventos**: `roll { seat, dice, streak }`, `enter` y `move { seat, owner, piece, from, dest, path, value, kind }`, `capture { seat, owner, piece, at, bonus: 20 }`, `home { seat, owner, piece, bonus: 10 }`, `bonus-lost { seat, value }`, `penalty { seat, owner, piece, from, dest }` (tercer seis; `owner`, `piece`, `from` y `dest` son `null` si no hay ficha que castigar), `pass { seat, reason: 'no_move', dice }`, `roll-again { seat }`, `turn { seat }`.

**Errores**: `value_required`.

**Final**: `all_home`, `abandon`. `scores` son las fichas en meta.

**Para jugadores**:
- Con un 5 sales de casa, y es obligatorio. Si en tu salida hay dos fichas y alguna es rival, te comes la última rival que llegó.
- Comer cuenta 20 y llegar a meta cuenta 10, con la ficha que quieras. A meta se entra con el número exacto.
- Con un 6 repites. Si no te queda ninguna ficha en casa, el 6 vale 7. Al tercer 6 seguido, la última ficha movida vuelve a casa, salvo que ya esté en el pasillo o en la meta.
- Dos fichas del mismo color (o de la misma pareja) en una casilla forman barrera y nadie pasa. Con un 6 tienes que abrir la tuya si puedes.
- En las casillas seguras no se come. No caben más de dos fichas por casilla.
- Con dos dados juegas cada dado por separado, sales también si suman 5 y repites con dobles. Aquí el 6 no tiene nada de especial: las reglas del 6 se aplican a los dobles.
- En parejas gana la que mete todas sus fichas. Si terminas antes, juegas con las de tu pareja.

## Oca

**Opciones**: `dice`: `1` (por defecto) o `2`; `well`: `'turns'` (por defecto, pierde 2 turnos) o `'rescue'` (espera a que pase otro); `jail`: `2` (por defecto) o `3` turnos.

**Vista** (`phase: 'roll'`): `players: [{ at: 0..63, skip, trapped, active }]` (0 es fuera del tablero; `skip`, turnos que le quedan sin jugar; `trapped`, en el pozo esperando), `goal: 63`, `last: { seat, dice, from, landed, to }` (`landed` antes de saltar, `to` después), `history: [[asiento, dados, from, landed, to]]`, `legal: { roll: true }`.

**Acciones**: `{ type: 'roll' }`. No hay más: la ficha se mueve sola.

**Eventos**: `roll { seat, dice }`, `move { seat, from, dest, path, bounce }`, `jump { seat, kind, from, dest }` con `kind` `'goose'`, `'bridge'`, `'dice'`, `'maze'` o `'death'`, `skip { seat, turns, reason: 'inn' | 'well' | 'jail' }` (`turns: null` si espera rescate), `rescue { seat, by }`, `pass { seat, reason: 'skip' | 'well', left }`, `roll-again { seat }`, `home { seat }`, `turn { seat }`.

**Final**: `goal`, `abandon`. `scores` son las casillas alcanzadas.

**Casillas**: ocas 5, 9, 14, 18, 23, 27, 32, 36, 41, 45, 50, 54, 59 y 63; puentes 6 y 12; posada 19; dados 26 y 53; pozo 31; laberinto 42; cárcel 56; muerte 58.

**Para jugadores**:
- De oca a oca y tiro porque me toca: saltas a la siguiente y repites. Con los puentes (6 y 12) y los dados (26 y 53) saltas de uno a otro y también repites.
- En la posada pierdes un turno, en el pozo dos (o esperas hasta que otro llegue o lo pase, según la opción) y en la cárcel dos o tres.
- Del laberinto vuelves a la 30 y de la muerte a la 1.
- Gana quien llega a la 63 con el número exacto. Si te pasas, rebotas, y la casilla donde acabas actúa igual que si hubieras caído en ella.

## Dominó

**Opciones**: `points`: `100` (por defecto), `150`, `200` o `0` (una sola mano); `draw` (`true`; solo con 2 y 3): robar del montón; `teams` (`true`; solo con 4): 0 y 2 contra 1 y 3.

**Vista** (`phase: 'play'` o `'summary'`):

```
round, points
line       [{ tile: [izquierda, derecha], seat }] de izquierda a derecha, ya orientadas
origin     índice en line de la primera ficha jugada, para dibujar desde el centro
ends       [izquierda, derecha] o null con la mesa vacía
stock      número de fichas en el montón
starter    quien abrió la mano (en el descanso, quien abrirá la siguiente)
hand       [[a, b], ...] fichas de quien mira, o null si es espectador
players    [{ count, score, team, active, passed }]
summary    null o { round, reason, winners, gained, hands, pips, score }
restUntil  ms o null
last       { seat, tile, side }
history    [[asiento, a, b, 'L' | 'R'] o [asiento, null] si pasó] de esta mano
legal      { plays: [{ tile, sides: ['left', 'right'] }], draw: bool } o { continue: true }
```

`legal.plays[].tile` está como en la mano. `passed` indica que ha pasado desde la última ficha puesta. `summary.hands` enseña las manos al terminar cada una.

**Acciones**: `{ type: 'play', tile: [a, b], side? }` (`side` hace falta si encaja en los dos extremos), `{ type: 'draw' }` (una ficha; solo sin jugada), `{ type: 'continue' }`. Pasar es automático cuando no hay jugada ni montón.

**Eventos**: `deal { round, seat, counts, stock }`, `place { seat, tile, side, double }`, `draw { seat, count, stock }` y `drawn { seat, tile }` (privado, con la ficha), `pass { seat, reason: 'no_move' }`, `block { seat }` (cierre; `seat` puso la última ficha), `round { round, reason: 'domino' | 'block', winners, gained, hands, pips }`, `score { score }`, `continue { seat }`.

**Errores**: `not_your_tile`, `no_match`, `side_required`, `opening_tile` (la primera mano se abre con la ficha obligada), `must_play` (no se roba si se puede jugar), `empty_stock`.

**Final**: `points`, `domino` o `block` (con `points: 0`), `tie` (una sola mano cerrada con empate), `abandon`. `scores` son los puntos; en parejas, los de la pareja en ambos asientos.

**Para jugadores**:
- Se reparten 7 fichas. En la primera mano sale el doble más alto (sin dobles, la ficha más alta). Después sale el siguiente jugador.
- Pon una ficha que encaje en un extremo. Si no puedes, robas hasta que encaje alguna; si no quedan o jugáis sin robar, pasas. Con cuatro personas se reparten todas y no se roba.
- Quien se queda sin fichas se apunta los puntos de las manos rivales. Si se cierra la partida, gana quien menos puntos tiene en la mano (en parejas se suman) y se apunta los de los rivales. Si empatan, nadie puntúa.
- Gana quien llega antes a los puntos acordados.

## Backgammon

**Opciones**: `points`: `1` (por defecto), `3`, `5` o `7`; `cube` (`false`): cubo de doblar.

**Vista** (`phase: 'roll'`, `'move'`, `'double'` o `'summary'`):

```
round, points, score: [n, n]
board      24 números. board[p - 1] es el punto p: positivo, fichas del asiento 0; negativo, del asiento 1
bar, off   [n, n] fichas en la barra y sacadas
pips       [n, n] puntos que faltan
roll       { seat, dice: [a, b] } última tirada
dice       dados por jugar (cuatro iguales con dobles)
cube       null o { value, owner: asiento o null, crawford }
summary    null o { round, reason, winners, gained, cube, score }
restUntil  ms o null
last       { seat, from, to, die, hit }
history    [{ seat, dice, moves: '13/8 6/5*' }] de esta partida, en la numeración de quien juega
legal      { roll: true, double: bool } | { moves: [{ from, to, die, hit }] } | { take, drop } | { continue }
```

Los puntos van de 1 a 24 en la numeración del asiento 0, que baja de 24 a 1 y tiene su casa en 1 a 6. El asiento 1 sube de 1 a 24 y tiene su casa en 19 a 24. `from` puede ser `'bar'` y `to` puede ser `'off'`.

**Acciones**: `{ type: 'roll' }`, `{ type: 'move', from, die }` (una ficha y un dado cada vez), `{ type: 'double' }` (antes de tirar), `{ type: 'take' }`, `{ type: 'drop' }`, `{ type: 'continue' }`. `resign` pierde el encuentro entero. El turno acaba solo al gastar los dados o si no queda jugada. La primera tirada de cada partida es automática y quien abre empieza ya en `'move'`.

**Eventos**: `deal { round }`, `roll { seat, dice, opening }` (en la de apertura, `dice[0]` es del asiento 0 y `dice[1]` del 1), `move` y `enter { seat, from, dest, die }` (`enter` desde la barra), `capture { seat, owner, at, dest: 'bar' }`, `home { seat, count }` (ficha sacada), `pass { seat, reason: 'no_move', dice }`, `cube-offered { seat, value }`, `cube-taken { seat, value }`, `cube-dropped { seat }`, `round { round, reason, winners, gained }`, `score { score }`, `continue { seat }`, `turn { seat }`.

**Errores**: `die_not_available`, `must_enter` (hay fichas en la barra), `must_use_dice` (esa jugada impediría usar todos los dados posibles, o el mayor), `cannot_double`.

**Final**: con `points: 1`, `single`, `gammon`, `backgammon` o `drop`; con más, `points`. También `resign` y `abandon`. `summary.reason` usa los cuatro primeros.

**Para jugadores**:
- Lleva tus 15 fichas a casa y sácalas antes que el rival. No puedes caer donde haya dos o más rivales. Si hay una sola, la mandas a la barra y tendrá que volver a entrar.
- Los dobles se juegan cuatro veces. Hay que usar los dos dados si se puede, y si solo cabe uno, el mayor.
- Ganar vale 1 punto; 2 si el rival no ha sacado ninguna ficha, y 3 si además le queda alguna en la barra o en tu casa.
- Con el cubo puedes proponer doblar el valor antes de tirar. El rival acepta y se queda el cubo, o pierde la partida por el valor actual. Cuando alguien queda a un punto de ganar, la partida siguiente se juega sin cubo.

## Molino

**Opciones**: `fly` (`true`): volar con tres fichas; `starts`.

**Puntos**: `anillo * 8 + posición`. Anillo 0 el exterior, 1 el medio y 2 el interior. Posición 0 arriba a la izquierda y sigue en el sentido de las agujas del reloj: 1 arriba, 2 arriba a la derecha, 3 derecha, 4 abajo a la derecha, 5 abajo, 6 abajo a la izquierda, 7 izquierda. Las posiciones impares unen los anillos.

**Vista** (`phase: 'place'`, `'move'` o `'remove'`):

```
board      24 caracteres: '0', '1' o '.'
first      asiento que abrió
hand       [n, n] fichas por colocar
onBoard    [n, n] fichas en el tablero
removed    [n, n] fichas que ha quitado cada uno
flying     [bool, bool]
mills      [[a, b, c]] molinos formados
quiet      movimientos seguidos sin quitar ficha (tablas a los 100)
draw       ver común
last       { seat, kind: 'place' | 'move', from: punto o null, to, removed?: punto }
history    [[asiento, origen o null, destino, quitada?]]
legal      { place: [puntos] } | { moves: [{ from, to }] } | { remove: [puntos] }
```

**Acciones**: `{ type: 'place', at }`, `{ type: 'move', from, to }`, `{ type: 'remove', at }`.

**Eventos**: `place { seat, at }`, `move { seat, from, dest, fly }`, `mill { seat, lines }`, `capture { seat, at }`.

**Errores**: `not_adjacent`, `occupied`, `not_rival_piece`, `in_mill`.

**Final**: `few_pieces`, `blocked`, `threefold`, `no_progress`, `agreement`, `resign`, `timeout`, `abandon`.

**Para jugadores**: primero colocáis nueve fichas cada uno y luego las movéis a un punto vecino. Tres en línea forman un molino y te dejan quitar una ficha rival que no esté en un molino (si todas lo están, cualquiera). Aunque formes dos molinos a la vez, quitas una sola. Con tres fichas puedes saltar a cualquier punto, salvo que la mesa lo desactive. Pierde quien se queda con dos fichas o sin poder mover. Son tablas si la posición se repite tres veces, tras 50 movimientos de cada persona sin quitar ninguna ficha o si os ponéis de acuerdo.
