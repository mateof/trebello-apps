# Trivial

El juego clásico de tablero y quesitos, con id `quesitos`. De 2 a 6 personas, con máquinas de tres niveles. Módulos: `preguntas.{locale}.js`, `preguntas-otdb.{locale}.js`, `preguntas-clasico.{locale}.js`, `trivial-comun.js`, `tablero-quesitos.js`, `reglas-quesitos.js`, `saber-trivial.js`, `rival-quesitos.js`, `juego-quesitos.js` y `guia-quesitos.js`. La pantalla usa también `juego-trivial.js`, de donde salen la tarjeta de la pregunta, el reloj y la memoria de las vistas.

## Opciones

| Opción | Valores | Por defecto |
| --- | --- | --- |
| `length` | `full`: solo las casillas de quesito dan quesito. `short`: también las de color | `full` |
| `level` | `kids`, `easy`, `mixed`, `hard` | `mixed` |
| `seconds` | 10, 20, 30 o 45 para responder | 30 |
| `family` | `true`, `false`: mezclar las preguntas de la familia | `false` |

La mesa no tiene tiempo por turno: el juego lleva su propio reloj. Una partida completa dura alrededor de una hora con cuatro; una corta, unos 20 minutos.

## Categorías

| Letra | Categoría | Del banco |
| --- | --- | --- |
| `g` | Geografía | `geo`, `cas` |
| `h` | Historia | `his` |
| `c` | Ciencia y naturaleza | `cie`, `nat` |
| `a` | Arte y literatura | `art` |
| `e` | Entretenimiento | `cin`, `dia` |
| `d` | Deportes | `dep` |

Una pregunta puede llevar su letra detrás del nivel (`art2e`), y entonces manda la letra. Las de `cas` y `dia` del banco la llevan siempre; las que escribe la familia van a la categoría de la tabla.

## Tablero

`QuesitosTablero` tiene 61 casillas, con las seis categorías en el orden `g,d,h,e,c,a`. `s` va de 0 a 5 y las sumas son módulo 6.

| Casilla | Número | Categoría |
| --- | --- | --- |
| Centro | 0 | ninguna |
| Radio `s`, puesto `j` de 0 a 3 desde el centro | `1 + 4s + j` | `s + 3`, `s + 1`, `s + 5`, `s + 2` |
| Quesito `s` | `25 + 6s` | `s` |
| Anillo tras el quesito, `j` de 1 a 5 | `25 + 6s + j` | `s + 2`, `s + 3`, volver a tirar, `s + 4`, `s + 5` |

El centro toca la primera casilla de cada radio, la última de cada radio toca su quesito y el anillo se cierra. Hay ocho casillas de cada categoría, además de su quesito, y dos de la misma nunca se tocan.

`destinos(desde, n)` da las casillas a esa distancia exacta sin volver atrás y `camino(desde, hasta, n)`, el único recorrido hasta una de ellas, sin la de salida. Se puede pasar por el centro y salir por cualquier otro radio. En la tirada siguiente sí se puede ir hacia atrás.

## Partida

- Todos salen del centro. Empieza alguien al azar.
- Las reglas tiran el dado. Se elige una de las casillas posibles.
- **Color:** pregunta de esa categoría. Acertar da otra tirada. Fallar pasa el turno.
- **Quesito:** igual, y acertar da el quesito si falta.
- **Volver a tirar:** otra tirada sin pregunta.
- **Centro sin los seis:** quien juega elige la categoría. No da quesito.
- **Centro con los seis:** votan los rivales y gana la categoría con más votos. Si hay empate, se sortea entre las empatadas; si no vota nadie, entre las seis. Acertar gana la partida. Fallar pasa el turno, y como toda tirada obliga a salir, hay que volver a entrar.

## Acciones

| Acción | Qué hace |
| --- | --- |
| `{ type: 'ready', seen, family }` | En `intro`, como en el trivial rápido |
| `{ type: 'roll' }` | En `roll`. Tira el dado |
| `{ type: 'move', to }` | En `move`. `to` tiene que estar en `targets` |
| `{ type: 'pick', category }` | En `pick`. La letra de la categoría |
| `{ type: 'vote', category }` | En `vote`. Un voto por rival, sin cambiarlo |
| `{ type: 'answer', pick, n, ms }` | En `question`. `n` evita que una respuesta tardía cuente para otra pregunta. `ms` solo puede retrasarla: lo usan las máquinas |
| `{ type: 'next' }` | En `reveal`. Cierra el resultado y, si acertó, tira el dado |

Motivos de rechazo: `game_over`, `bad_action`, `unknown_action`, `not_your_turn`, `wrong_phase`, `bad_move` y `too_late`.

## Fases y tiempos

| Fase | Límite | Al agotarse |
| --- | --- | --- |
| `intro` | 9 s | se empieza sin esperar más |
| `roll`, `move` | 30 s cada una | pasa el turno |
| `pick` | 20 s | pasa el turno |
| `vote` | 20 s | quien falta se abstiene |
| `question` | 2,5 s y luego el tiempo elegido | cuenta como fallo |
| `reveal` | 5 s | sigue; si acertó, le toca tirar |
| `over` | ninguno | |

El resultado se ve al menos 2,5 s: un `next` anterior se guarda y se cumple entonces. Mientras se espera a eso, o a una respuesta con `ms`, `turn` está vacío y el plazo es el de la espera.

Si se va quien juega, pasa el turno. Si se va un rival durante la votación, su voto se quita. Si solo queda una persona, gana (`abandon`).

## Preguntas

- El nivel se elige al azar entre los de `level`. Entre las de ese nivel que no han salido van primero las que no ha visto nadie de la mesa y después las vistas: el nivel manda sobre las vistas. Si no queda ninguna, se pasa al nivel más cercano de los de `level`. Cuando se agotan todos, vuelve la que salió hace más tiempo.
- Se evita repetir el mismo tipo de pregunta.
- Las vistas son las mismas del trivial rápido. Un mapa más corto que el banco vale: lo que falta cuenta como no visto.
- Con `family`, si queda alguna de la familia en esa categoría, sale el 30 % de las veces. Cada una sale una vez. Las reglas no pueden comprobar que esté en la colección, igual que en el trivial rápido.

## Vista

`me`, `phase`, `turn` (a quién se espera), `current` (de quién es el turno), `legal` (lista de acciones o `null`), `n` (número de pregunta), `die` (última tirada), `targets`, `last` (`seat`, `from`, `path`, `to`), `players` (`at`, `wedges`, `active` y `misses`, los fallos por categoría en el orden del tablero), `question` (`category`, `text`, `options`, `family`, `stake`), `votes`, `from`, `until`, `reveal` (`id`, `correct`, `pick`, `won`), `bank` y `over`.

`stake` es `none`, `wedge` o `final`. La respuesta correcta, el número de la pregunta en el banco y lo elegido solo van en `reveal`.

## Eventos

`start`, `turn` (`seat`), `roll` (`seat`, `die`), `move` (`seat`, `from`, `path`), `again` (`seat`), `pick` y `vote` (`seat`, `category`), `question` (`seat`, `n`, `category`, `stake`), `reveal` (`seat`, `correct`, `pick`, `won`), `wedge` (`seat`, `category`), `leave` (`seat`) y `end`.

## Rival

- **Camino:** calcula desde cada casilla los turnos que espera perder hasta un quesito que le falte o, con los seis, hasta el centro, y va por donde menos pierde. El fácil mueve al azar la mitad de las veces y el normal, el 15 %.
- **Respuestas:** las del trivial rápido, con el mismo saber por nivel. Contesta entre 2,5 y 4,5 s después de que arranque el reloj, sea cual sea el tiempo de la mesa: con los 2,5 s de antes da para leerla.
- **Centro:** elige su categoría favorita, que cambia con la silla.
- **Votación:** la categoría que más ha fallado quien juega. El fácil vota al azar.
- `hard` es siempre 0.
