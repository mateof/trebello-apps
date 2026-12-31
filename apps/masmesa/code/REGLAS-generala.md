# Generala

Módulo `reglas-generala`, con `reglas-comun`. De 2 a 6 personas. Empieza un asiento al azar.

## Opciones

| Opción | Valores | Por defecto |
| --- | --- | --- |
| `table` | `classic`, `extended` | `classic` |
| `served` | `bonus`: 5 puntos más por la jugada servida. `win`: además, anotar una generala servida gana la partida. `none`: sin premio | `bonus` |

## Casillas

| Casilla | Cartón | Puntos |
| --- | --- | --- |
| `n1` a `n6` | los dos | suma de los dados de ese número |
| `straight` | `classic` | 20, con 1-2-3-4-5 o 2-3-4-5-6 |
| `full` | los dos | 30 |
| `poker` | los dos | 40 |
| `generala` | los dos | 50 |
| `double` | los dos | 100, solo si `generala` ya tiene puntos |
| `trio` | `extended` | suma de los cinco dados |
| `short`, `long` | `extended` | 20 con cuatro seguidos, 40 con cinco |
| `chance` | `extended` | suma de los cinco dados |

Cinco dados iguales valen también como full y como póker. En `extended`, los números dan 35 puntos más al llegar a 63. La jugada servida premia `straight`, `long`, `full`, `poker` y `generala`.

## Acciones

| Acción | Cuándo |
| --- | --- |
| `{ type: 'roll', keep: [índices] }` | hasta tres tiradas; en la primera se ignora `keep` |
| `{ type: 'score', box }` | tras la primera tirada, en una casilla libre |

Rechazos: `no_rolls`, `box_taken`, `wrong_phase`, `bad_action`.

## Vista

- `dice`, `kept`: dados de la mesa e índices guardados en la última tirada.
- `rolls`: tiradas hechas. `served`: si los dados son de la primera.
- `boxes`: casillas de este cartón, en orden.
- `players[]`: `{ active, boxes, upper, bonus, total }`. Una casilla libre es `null`.
- `legal`: `{ roll, score }`. `score` es `null` antes de tirar y después da los puntos de cada casilla libre.
- `last`: `{ seat, box, points, dice, served }`.

## Eventos

`start { seat }`, `roll { seat, dice, kept, n }`, `score { seat, box, points, dice, served, total }`, `bonus { seat, points }`, `turn { seat }`, `leave { seat }`, `end`.

## Final

`points`, `served`, `tie` (todos con los mismos puntos) o `abandon`. Si varias personas comparten la suma más alta, ganan todas. Al acabarse el tiempo se anota la mejor casilla; si no se había tirado, se tira una vez.
