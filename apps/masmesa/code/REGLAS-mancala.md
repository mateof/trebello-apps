# Mancala

Kalah de seis huecos. Módulo `reglas-mancala`, con `reglas-comun`. 2 personas.

## Opciones

| Opción | Valores | Por defecto |
| --- | --- | --- |
| `starts` | `random`, `seat0`, `seat1` | `random` |
| `seeds` | `3`, `4`, `5`, `6` semillas por hueco | `4` |
| `capture` | si acabar en un hueco propio vacío captura | `true` |
| `rest` | quién se lleva las semillas que quedan: `owner`, su dueño; `finisher`, quien se quedó sin ellas | `owner` |

## Tablero

`board` tiene 14 números, en el orden de la siembra: 0 a 5 son los huecos del asiento 0, 6 su granero, 7 a 12 los del asiento 1 y 13 su granero. El hueco de enfrente de `i` es `12 - i`.

## Acciones

`{ type: 'sow', pit }`, con el índice del hueco en `board`, y `{ type: 'resign' }`. Rechazos: `not_your_pit`, `empty_pit`.

La siembra se salta el granero rival. Si la última cae en el granero propio, se repite. La captura necesita semillas enfrente y se lleva también la que acaba de caer.

## Vista

`board`, `stores` (las semillas de cada granero), `first` y `legal: { pits }`. `last` es `{ seat, pit, end, taken, again }`.

## Eventos

- `start { seat }`
- `sow { seat, from, path }`: `path` son los sitios donde cae cada semilla, en orden.
- `capture { seat, at, facing, seeds }`
- `again { seat }`
- `sweep { seat, owner, seeds }`: las semillas de la fila de `owner` van al granero de `seat`.
- `end`

## Final

Acaba cuando una fila se queda vacía. `most_seeds`, `tie`, `resign`, `timeout` o `abandon`.
