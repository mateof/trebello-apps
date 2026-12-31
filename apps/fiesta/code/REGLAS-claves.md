# Palabras clave (`claves`)

De 4 a 10 personas en dos equipos, sin máquinas. Módulos: `reglas-grupo`, `palabras-claves.{locale}` y `reglas-claves`.

Nombres del juego: el **faro** es quien ve el mapa y da la **señal** (una palabra y un número). Las cartas esconden **islas** de cada equipo, **niebla** o la **tormenta**.

## Opciones

| Opción | Valores | Por defecto |
| --- | --- | --- |
| `clock` | 0 (sin límite), 60, 120, 180 segundos por fase | 120 |
| `guides` | `random` (el faro de cada equipo se sortea), `first` (la primera silla de cada equipo) | `random` |

## Mesa

- El equipo es `asiento % 2`. En la espera se cambia de equipo cambiando de silla.
- Con un número impar de personas un equipo tiene una más. No se compensa: el equipo grande no descubre más cartas, solo tiene más voces.
- 25 cartas: 9 islas del equipo que empieza, 8 del otro, 7 de niebla y 1 tormenta. El equipo que empieza se sortea.

## Turno

1. `signal`: el faro manda `{ type: 'signal', word, count }`, con `count` de 1 a 9. No vale una palabra que siga sin descubrir en la mesa, ni una parte de ella, ni otra que la contenga (`on_board`). Si la más corta de las dos tiene tres letras o menos, solo cuenta cuando la otra empieza por ella: con PAN no vale «panadero» y sí «empanada», porque tan cortas aparecen por casualidad dentro de muchas.
2. `search`: juega el resto del equipo.
   - `{ type: 'point', card }` señala una carta, y con `null` se retira. Lo ve toda la mesa.
   - `{ type: 'touch', card }` la descubre. Solo puede quien la está señalando (`point_first`), para que un toque sin querer no cueste la partida.
   - `{ type: 'end' }` termina el turno, después de descubrir al menos una (`touch_first`).

El turno sigue mientras salgan islas propias, hasta `count + 1` cartas. Con niebla o con una isla rival pasa al otro equipo. La isla rival cuenta para su dueño.

La partida acaba cuando un equipo tiene todas sus islas descubiertas (`found`), aunque la última la descubra el rival, o cuando alguien descubre la tormenta: pierde su equipo (`storm`).

Al vencer el plazo, en cualquiera de las dos fases, pasa el turno.

## Vista

Además de los campos comunes: `team` (equipo que juega), `first`, `guides` (asiento del faro de cada equipo), `guide` (si quien mira es faro), `cards` (25 de `{ word, open, kind }`), `left` (islas que faltan), `marks` (carta que señala cada asiento, o `null`), `signal` (la actual, en `search`) y `log` (`{ team, seat, word, count, cards: [{ card, kind }] }`).

`kind` es `'0'` o `'1'` (isla de ese equipo), `'n'` (niebla) o `'t'` (tormenta). Vale `null` en las cartas tapadas para todos menos los dos faros. Quien mira sin jugar tampoco lo ve hasta el final.

## Eventos

`start { team, guides }`, `turn { seat, team }`, `signal { seat, team, word, count }`, `point { seat, card }`, `touch { seat, card, kind, team }`, `stop { seat, team }`, `late { team, phase }`, `guide { seat, team }`, `leave { seat }` y `end`.

El resultado da a cada persona, como puntuación, las islas halladas de su equipo.

## Si alguien se va

- Si es el faro, lo sustituye la siguiente persona de su equipo por orden de silla, que pasa a ver el mapa.
- Si un equipo se queda con menos de dos personas, gana el otro (`abandon`).
