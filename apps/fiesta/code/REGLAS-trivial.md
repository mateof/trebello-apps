# Trivial rápido

De 2 a 8 personas, con máquinas de tres niveles. Módulos: `preguntas.{locale}.js`, `preguntas-otdb.{locale}.js`, `preguntas-clasico.{locale}.js`, `trivial-comun.js`, `reglas-trivial.js`, `juego-trivial.js`, `saber-trivial.js`, `rival-trivial.js` y `guia-trivial.js`.

## Opciones

| Opción | Valores | Por defecto |
| --- | --- | --- |
| `count` | 5, 10, 15 o 20 preguntas | 10 |
| `theme` | `all`, `world`, `science`, `culture`, `sport`, `home` | `all` |
| `level` | `kids`, `easy`, `mixed`, `hard` | `mixed` |
| `seconds` | 10, 20, 30 o 45 para responder | 20 |
| `family` | `true`, `false`: mezclar las preguntas de la familia | `false` |

La mesa no tiene tiempo por turno: el juego lleva su propio reloj.

## Preguntas

- Hay 1359, las mismas y en el mismo orden en los tres idiomas. Cada línea es `categoría+nivel|pregunta|correcta|falsa|falsa|falsa`, sin el signo de cierre de la pregunta. Detrás del nivel puede ir una letra, que solo usa el juego de tablero. Los comienzos que más se repiten están en `PreguntasComienzos`, y `b~Francia` es el comienzo `b` seguido de «Francia». Las respuestas que salen en varias preguntas están una sola vez en `PreguntasRespuestas`, y `~1a` es la que ocupa ese puesto, en base 36 y contando desde cero. Si falta la categoría, es la de la línea anterior. El nivel va de 0 (peques) a 3 (difícil). Se generan con `tools/juegos-datos/preguntas.mjs`.
- Al empezar, cada dispositivo envía las que ya ha visto (`trivial.vistas` en `trebello.prefs`, un bit por pregunta). Se juntan las de toda la mesa y se eligen otras mientras queden. Cuando un dispositivo ha visto el 85 %, empieza de cero.
- Se reparten las categorías y se evita repetir el mismo tipo de pregunta en una partida.

## Preguntas de la familia

Se guardan en la colección `preguntas`. Cada persona ve, cambia y borra solo las suyas; quien administra la app las ve todas. En una mesa con `family`, cada dispositivo envía al empezar hasta 12 de las que puede leer, al azar. Las reglas aceptan 40 por mesa y usan como mucho la mitad de las preguntas de la partida.

Las reglas no pueden comprobar que una pregunta enviada esté en la colección: quien está sentado podría enviar otro texto. Por eso la opción viene apagada. Quien escribió una pregunta también la responde y lleva ventaja en ella.

## Acciones

| Acción | Qué hace |
| --- | --- |
| `{ type: 'ready', seen, family }` | En `intro`. `seen` es el mapa de vistas en hexadecimal y `family`, una lista de `{ text, right, wrong: [3], category }`. Las dos son opcionales |
| `{ type: 'answer', pick, round, ms }` | En `question`. `pick` va de 0 a 3. `round` evita que una respuesta tardía cuente para la siguiente. `ms` solo puede retrasar la respuesta: lo usan las máquinas |
| `{ type: 'next' }` | En `reveal`. Se sigue cuando lo han enviado todos |

Motivos de rechazo: `bad_action`, `unknown_action`, `not_your_turn`, `wrong_phase`, `too_late` y `game_over`.

## Fases y tiempos

`intro` (9 s como mucho), `question` (2,2 s con la categoría y luego el tiempo elegido), `reveal` (9 s como mucho) y `over`. Al acabarse el tiempo de una fase, a quien falta se le da por hecho y la partida sigue. Si alguien se va, no se le espera. Si solo queda una persona, gana (`abandon`).

## Puntos

- Acertar da 100. La rapidez suma hasta 100 más: los primeros 1,5 s no descuentan y luego baja hasta 0. El tiempo lo mide el servidor.
- Cada acierto seguido a partir del segundo suma 10 más, hasta 50.
- La última pregunta vale el doble. Fallar no resta.
- Si varias personas empatan en cabeza, ganan todas. Si empatan todas, es empate.

## Vista

`me`, `turn`, `phase`, `legal` (lista de acciones o `null`), `bank` (cuántas preguntas hay), `round`, `rounds`, `double`, `question` (`category`, `text`, `options`, `family`), `from`, `until`, `answered` (quién ha respondido, sin decir qué), `mine`, `reveal` (`id`, `correct`, `picks`, `times`, `gains`), `players` (`score`, `streak`, `best`, `hits`, `active`), `last`, `history` y `over`. La respuesta correcta y lo que ha elegido cada cual solo van en `reveal`.

## Eventos

`start`, `question` (`number`, `category`), `answered` (`seat`), `reveal` (`correct`, `right`, `gains`), `leave` y `end`.

## Rival

Encuentra la respuesta en el banco y decide si se la sabe según su nivel, la dificultad y sus categorías favoritas, que cambian con la silla. Si no, elige otra. Las de la familia las contesta al azar. Tarda lo que tardaría una persona, y más en las difíciles. `hard` es siempre 0.
