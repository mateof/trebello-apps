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

`lexico-formato.mjs` empaqueta las familias de palabras; el formato está en `REGLAS-cruzadas.md` y lo lee `cruzadas-comun.js`. `lexico-filtros.mjs` tiene las palabras de dos letras admitidas, las abreviaturas y los insultos que se quitan. Las letras, cuántas hay y lo que valen se calculan con las palabras de hasta ocho letras. Con las mismas descargas el resultado es siempre el mismo.

El largo de las palabras raras (`LARGO.rara`) está ajustado para que cada idioma quepa en el límite de código de una app.

## Preguntas

`node tools/juegos-datos/preguntas.mjs` escribe `apps/fiesta/code/preguntas.*.js` y `preguntas-otdb.*.js` a partir de tres ficheros revisados a mano. No necesita red ni descargas, y falla si una pregunta está repetida, incompleta o tiene respuestas iguales.

- `fichas-wikidata.tsv`: datos de Wikidata, con su tema y su nivel.
- `preguntas-opentdb.txt`: preguntas de Open Trivia DB traducidas, de PIXELTAIL GAMES LLC y sus colaboradores, con licencia CC BY-SA 4.0. El fichero lo dice en su cabecera; las líneas que empiezan por `#` no son preguntas.
- `preguntas-propias.txt`: preguntas propias. En gallego y en inglés, si faltan las respuestas, son las del castellano.

Para buscar datos nuevos, `wikidata.mjs descargas` consulta los temas de `temas.mjs` y `opentdb.mjs descargas` baja las preguntas de Open Trivia DB. Los dos dejan candidatas en la carpeta; hay que revisarlas y añadirlas a mano. Las consultas van con pausas para no cargar los servicios.
