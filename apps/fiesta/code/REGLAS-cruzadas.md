# Palabras cruzadas

De 2 a 4 personas, con máquinas de tres niveles. Módulos: `lexico-comun.{locale}.js`, `lexico-resto.{locale}.js`, `cruzadas-comun.js` (tablero, bolsa, puntos y diccionario, lo usan las reglas, la pantalla y el rival), `reglas-cruzadas.js`, `juego-cruzadas.js`, `rival-cruzadas.js` y `guia-cruzadas.js`.

## Opciones

| Opción | Valores | Por defecto |
| --- | --- | --- |
| `length` | `full` (98 fichas), `short` (unas 70) | `full` |
| `vote` | `true`, `false`: votar palabras que no están en el diccionario | `true` |

## Tablero, bolsa y diccionario

- 15 × 15 casillas con un reparto de premios propio, que se repite al girar el tablero un cuarto de vuelta. El centro dobla la palabra. No hay premios en las esquinas.
- El reparto y el valor de las letras salen de contar cada letra en el diccionario de cada idioma (`tools/juegos-datos/lexico.mjs`). Dos comodines.
- Una letra que casi no se usa no tiene ficha: K y W en castellano; J, K, W e Y en gallego. Se escriben con el comodín.
- Dígrafos: ninguno es una ficha. CH, LL, RR y NH son dos letras. Las tildes y la diéresis se quitan. La Ñ es una letra propia en castellano y en gallego.
- El diccionario va en dos listas: `LexicoComun`, palabras corrientes, y `LexicoResto`. Cada bloque empieza por una línea `=` con sus finales y sigue con las raíces que los admiten. Detrás de la línea `==` va el resto, una familia por línea: `raíz=finales`. Una cifra dice cuántas letras se repiten de la palabra anterior y `-` es el final vacío. Entre palabras solo hay un espacio cuando la siguiente empieza por letra. Un número delante de un trozo dice cuántas letras comparte con el anterior y `-` es un trozo vacío.
- Las palabras cambian con el idioma de la app instalada, así que toda la mesa usa el mismo diccionario.

## Acciones

| Acción | Qué hace |
| --- | --- |
| `{ type: 'play', tiles: [{ at, letter, blank }], propose }` | Pone fichas. `at` va de 0 a 224 y `letter` en minúscula. Con `propose: true`, si falta una palabra en el diccionario, la somete a votación |
| `{ type: 'vote', choice }` | `yes`, `no` o `pass`, solo mientras se vota y para quien no la propuso |
| `{ type: 'exchange', tiles: ['a', '*'] }` | Cambia esas fichas. Hacen falta 7 o más en la bolsa |
| `{ type: 'pass' }` | Pasa |

Motivos de rechazo: `bad_action`, `unknown_action`, `not_your_turn`, `wrong_phase`, `game_over`, `not_your_tile`, `occupied`, `not_in_line`, `gap`, `center`, `too_short`, `alone`, `unknown_word`, `no_votes`, `already_proposed` y `small_bag`.

## Votación

Dura 30 segundos como mucho. Se admite con más votos a favor que en contra; quien no contesta se abstiene. Solo cabe una propuesta por turno. Si no se admite, las fichas vuelven y el turno sigue. Las máquinas se abstienen siempre, por eso a solas con ellas nunca se admite y la pantalla no deja proponer. Una palabra admitida vale el resto de la partida.

## Puntos y final

- Primero se multiplican las letras y luego la palabra. Los premios solo cuentan al taparlos. Usar las 7 fichas da 40 puntos.
- Acaba cuando alguien usa su última ficha con la bolsa vacía (`out`) y suma lo que les queda a los demás, o tras tres rondas sin palabras (`blocked`). Cada cual resta lo que le queda. Si solo queda una persona, gana (`abandon`).
- Si varias empatan en cabeza, ganan todas. Si empatan todas, es empate.
- Al acabarse el tiempo del turno se pasa. Quien se va devuelve sus fichas a la bolsa.

## Vista

`me`, `turn`, `phase` (`play`, `vote`, `over`), `legal` (`{ play, pass, exchange, propose }`, `{ vote }` o `null`), `board` (225 letras: mayúscula, ficha; minúscula, comodín; `.`, vacía), `rack` (el tuyo; `null` si miras), `players` (`score`, `count`, `active`), `bag` (cuántas quedan), `extra` (palabras admitidas), `vote` (`seat`, `tiles`, `words`, `points`, `voted` y `until`, sin decir qué votó cada cual), `verdict`, `idle`, `rest` (solo al final), `last`, `history` y `over`.

## Eventos

`start`, `play`, `draw` (cuántas), `drawn` (cuáles, solo para quien roba), `exchange`, `pass`, `propose`, `voted` (quién, sin su voto), `verdict`, `leave` y `end`.

## Rival

Recorre las 30 líneas, descarta las raíces que no se pueden escribir con el atril y las letras de la línea, y comprueba los cruces. Mira solo su vista.

- **Fácil:** palabras corrientes de hasta 5 letras, 14 líneas al azar, sin cruces, y elige entre las jugadas de puntos medios.
- **Normal:** palabras corrientes de hasta 7 letras, en todas las líneas, entre las mejores.
- **Difícil:** todo el diccionario hasta 9 letras. Elige la que más puntos da contando también lo que se queda en el atril: comodines, eses y equilibrio de vocales.
