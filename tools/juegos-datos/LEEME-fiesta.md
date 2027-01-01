# Datos de palabras cruzadas y trivial

Los guiones se ejecutan desde la raíz del repositorio. `descargas/` es una carpeta cualquiera fuera de él.

## Diccionarios

`node tools/juegos-datos/lexico.mjs descargas [es] [gl] [en]` escribe `apps/fiesta/code/lexico-{comun,resto}.*.js`. Necesita:

| Ruta en `descargas/` | De dónde sale |
| --- | --- |
| `es/es_ES.aff`, `es/es_ES.dic` | Diccionario es_ES de RLA-ES |
| `tatoeba/spa.tsv` | Frases en español de Tatoeba |
| `gl/kaikki-gl.jsonl` | Extracto del gallego de kaikki.org |
| `frec/gl.txt` | `gl_full.txt` o `gl_50k.txt` de FrequencyWords |
| `scowl/scowl-2020.12.07/` | SCOWL 2020.12.07 descomprimido |

`lexico-formato.mjs` empaqueta las familias de palabras; el formato está en `REGLAS-cruzadas.md` y lo lee `cruzadas-comun.js`. Antes, `lexico-reparto.mjs` parte las familias con finales poco comunes en otras que comparten los suyos con muchas palabras: el vocabulario es el mismo y ocupa menos. `lexico-filtros.mjs` tiene las palabras de dos letras admitidas, las abreviaturas y los insultos que se quitan. Las letras, cuántas hay y lo que valen se calculan con las palabras de hasta ocho letras. Con las mismas descargas el resultado es siempre el mismo.

El largo de las palabras raras (`LARGO.rara`) está ajustado para que cada idioma quepa en el límite de código de una app.

## Preguntas

`node tools/juegos-datos/preguntas.mjs` escribe `apps/fiesta/code/preguntas.*.js`, `preguntas-otdb.*.js` y `preguntas-clasico.*.js` a partir de cuatro ficheros revisados a mano. No necesita red ni descargas, y falla si una pregunta está repetida, incompleta tiene respuestas iguales o lleva una cabecera que no vale.

- `fichas-wikidata.tsv`: datos de Wikidata, con su tema y su nivel.
- `preguntas-opentdb.txt`: preguntas de Open Trivia DB traducidas, de PIXELTAIL GAMES LLC y sus colaboradores, con licencia CC BY-SA 4.0. El fichero lo dice en su cabecera; las líneas que empiezan por `#` no son preguntas.
- `preguntas-propias.txt`: preguntas propias. En gallego y en inglés, si faltan las respuestas, son las del castellano.
- `preguntas-clasico.txt`: 285 preguntas propias de historia, entretenimiento, deportes y, para peques, arte y literatura, con el mismo formato. Van en su propio módulo, detrás de los otros dos.

Cada pregunta empieza por una cabecera con la categoría, el nivel (de 0, peques, a 3, difícil) y, si hace falta, la categoría del trivial clásico: `cas 1 g`. En los módulos va junta: `cas1g`.

| Letra | Categoría clásica | Sin letra, es la de |
| --- | --- | --- |
| `g` | Geografía | `geo` |
| `h` | Historia | `his` |
| `c` | Ciencia y naturaleza | `cie`, `nat` |
| `a` | Arte y literatura | `art` |
| `e` | Entretenimiento | `cin` |
| `d` | Deportes | `dep` |

`cas` y `dia` llevan siempre la letra, y `art` lleva `e` si trata de música popular o de un espectáculo. Las demás no la llevan. En las fichas de Wikidata, la letra va en el tema, en `preguntas.mjs`.

El número de una pregunta es su posición contando los tres módulos seguidos, y cada dispositivo guarda con él las que ya ha visto. Por eso las nuevas van siempre al final de `preguntas-clasico.txt`, y las que ya están no se mueven ni se quitan.

Para buscar datos nuevos, `wikidata.mjs descargas` consulta los temas de `temas.mjs` y `opentdb.mjs descargas` baja las preguntas de Open Trivia DB. Los dos dejan candidatas en la carpeta; hay que revisarlas y añadirlas a mano. Las consultas van con pausas para no cargar los servicios.
