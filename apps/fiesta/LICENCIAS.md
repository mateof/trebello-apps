# Licencias de los datos

El código de esta app es MIT, como el resto del repositorio. Estos ficheros contienen datos de otras personas y conservan su licencia. Todas permiten usarlos, cambiarlos y compartirlos, también con fines comerciales. Las mismas notas se ven dentro de la app, en la sección Créditos de las reglas de cada juego.

| Ficheros de `code/` | Fuente | Licencia |
| --- | --- | --- |
| `lexico-comun.es.js`, `lexico-resto.es.js` | Diccionario es_ES de [RLA-ES](https://github.com/sbosio/rla-es), copyright Santiago Bosio y colaboradores | GPL 3 o posterior, LGPL 3 o posterior o MPL 1.1 o posterior, a elegir; aquí, [MPL 2.0](licencias/MPL-2.0.txt) |
| Los mismos | Frases de [Tatoeba](https://tatoeba.org), solo para contar qué palabras son corrientes | [CC BY 2.0 FR](https://creativecommons.org/licenses/by/2.0/fr/) |
| `lexico-comun.gl.js`, `lexico-resto.gl.js` | Lemas y conjugaciones gallegas del [Wikcionario en inglés](https://en.wiktionary.org), extraídos por [kaikki.org](https://kaikki.org) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| Los mismos | [FrequencyWords](https://github.com/hermitdave/FrequencyWords), de Hermit Dave, solo para separar las palabras corrientes | CC BY-SA 4.0 |
| `lexico-comun.en.js`, `lexico-resto.en.js` | [SCOWL 2020.12.07](http://wordlist.aspell.net), copyright Kevin Atkinson y otros | Permisiva, con aviso: [texto completo](licencias/SCOWL.txt) |
| `preguntas-otdb.{es,gl,en}.js` | [Open Trivia DB](https://opentdb.com), de PIXELTAIL GAMES LLC y sus colaboradores | CC BY-SA 4.0 |
| `preguntas.{es,gl,en}.js`, en parte | [Wikidata](https://www.wikidata.org): capitales, países, obras y autores | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |

## Cambios

Todos son de diciembre de 2026.

- **Diccionarios:** palabras sin tildes, sin nombres propios, siglas ni insultos, con un largo máximo, y agrupadas por finales. En castellano se generan los plurales, femeninos y formas verbales con las reglas del propio diccionario.
- **Open Trivia DB:** 196 preguntas elegidas entre las del servicio, traducidas al castellano y al gallego, con correcciones y respuestas falsas nuevas. Esos tres ficheros se comparten con la misma licencia, CC BY-SA 4.0. Los comienzos y las respuestas que usan varias preguntas, también las de este bloque, están una sola vez en `preguntas.{es,gl,en}.js`.
- **Wikidata:** los datos se han revisado a mano y se han convertido en preguntas.

El resto de las preguntas de los dos triviales, incluidas las 285 de `preguntas-clasico.{es,gl,en}.js`, son propias y tienen la licencia del repositorio.

## Cómo se generan

Los guiones están en `tools/juegos-datos/` y se explican en `tools/juegos-datos/LEEME-fiesta.md`.
