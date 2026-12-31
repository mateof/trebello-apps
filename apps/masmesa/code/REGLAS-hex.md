# Hex

Módulo `reglas-hex`, con `reglas-comun`. 2 personas.

## Opciones

| Opción | Valores | Por defecto |
| --- | --- | --- |
| `starts` | `random`, `seat0`, `seat1` | `random` |
| `size` | `7`, `9`, `11` | `11` |
| `swap` | si se puede cambiar de color tras la primera ficha | `true` |

## Tablero

`board` es un texto de `size × size` con `.`, `r` y `b`. Los vecinos de una casilla son la izquierda, la derecha, arriba, arriba a la derecha, abajo a la izquierda y abajo. `r` une la primera fila con la última; `b`, la primera columna con la última. Empieza `r`.

## Acciones

`{ type: 'place', at }`, `{ type: 'swap' }` y `{ type: 'resign' }`. Rechazos: `occupied`, `no_swap`.

El cambio solo vale en la segunda jugada: los asientos intercambian los colores, la ficha se queda donde está y vuelve a tocar a quien empezó, ahora con `b`.

## Vista

`board`, `red` (asiento de `r`), `swapped`, `first`, `path` (el camino ganador, o vacío) y `legal: { place, swap }`. En `history`, el cambio es `-1`.

## Eventos

`start { seat }`, `place { seat, at, mark }`, `swap { seat, at }`, `joined { seat, path }`, `end`.

## Final

`joined`, `resign`, `timeout` o `abandon`. No hay empate.
