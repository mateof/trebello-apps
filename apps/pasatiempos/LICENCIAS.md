# Licencias de los datos

El código de la app sigue la licencia del repositorio. Las listas de palabras llevan estas otras.

| Datos | Fichero | Origen | Licencia |
| --- | --- | --- | --- |
| Palabras que se aceptan en español | `code/palabras-es.js`, `aceptadas` | [RLA-ES](https://github.com/sbosio/rla-es), de Santiago Bosio y colaboradores | [MPL 2.0](licencias/MPL-2.0.txt) |
| Palabras que se aceptan en inglés | `code/palabras-en.js`, `aceptadas` | [SCOWL](http://wordlist.aspell.net) 2020.12.07, de Kevin Atkinson | [Permiso de SCOWL](licencias/scowl.txt), se copia entero |
| Soluciones de «Palabra escondida» en los tres idiomas | `code/palabras-*.js`, `soluciones` | escritas para esta app | la del repositorio |
| Temas de la sopa de letras | `code/temas-*.js` | escritos para esta app | la del repositorio |
| Repartos que se pueden ganar | `code/repartos.js` | `tools/juegos-datos/repartos.mjs` | la del repositorio |

## Español: RLA-ES

El diccionario se publica bajo GPL 3 o posterior, LGPL 3 o posterior o MPL 1.1 o posterior, a elegir. Aquí se usa bajo **MPL 2.0**, una versión posterior de la misma licencia, que alcanza a todo `code/palabras-es.js` y a ningún otro fichero. El fichero lleva el aviso dentro, en `aviso`, y la app lo enseña en la ayuda del juego. El texto completo está en [`licencias/MPL-2.0.txt`](licencias/MPL-2.0.txt).

Cambios sobre el original, hechos en diciembre de 2026 con `tools/juegos-datos/palabras.mjs`:

- se aplican los sufijos y prefijos del diccionario para sacar todas las formas
- quedan solo las de 4, 5 y 6 letras en minúscula
- se quitan las tildes y la diéresis, y se conserva la ñ
- se agrupan por sus primeras letras para que ocupen menos

El original, con su texto de licencia, está en el repositorio enlazado. La versión modificada es el propio `code/palabras-es.js`, que es texto legible.

## Inglés: SCOWL

Se usan los niveles 10 a 60, sin nombres propios ni abreviaturas, con 4, 5 y 6 letras. Quedan fuera los niveles 70 a 95 y con ellos el diccionario UKACD. El aviso de derechos y el permiso completos, incluidos los de VarCon, Ispell y WordNet, están en [`licencias/scowl.txt`](licencias/scowl.txt), copia literal del que trae SCOWL.

## Gallego

No hay lista de palabras aceptadas: vale cualquier combinación de letras. El diccionario libre que existe tiene licencia GPL y no se ha usado.
