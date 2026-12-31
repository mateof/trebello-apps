# Gomoku

Módulo `reglas-gomoku`, con `reglas-comun`. 2 personas.

## Opciones

| Opción | Valores | Por defecto |
| --- | --- | --- |
| `starts` | `random`, `seat0`, `seat1`: quién abre | `random` |
| `size` | `13`, `15`, `19` | `15` |
| `opening` | `free`, `swap`, `swap2` | `swap` |
| `exact` | si las líneas de seis o más no ganan | `false` |

## Aperturas

- `free`: quien abre juega con negras.
- `swap`: quien abre pone una piedra negra y su rival elige color.
- `swap2`: quien abre pone negra, blanca y negra. Su rival elige color o pide `more`: pone blanca y negra, y elige quien abrió.

Tras una apertura siempre toca al color que no puso la última piedra. Durante la apertura no se gana.

## Acciones

| Acción | Fase |
| --- | --- |
| `{ type: 'place', at }` | `open` y `play` |
| `{ type: 'choose', take }`, con `black`, `white` o `more` | `choose` |
| `{ type: 'resign' }` | en tu turno |

Rechazos: `occupied`, `wrong_phase`.

## Vista

- `board`: texto de `size × size` con `.`, `b` y `w`.
- `phase`: `open`, `choose` o `play`. `left`: piedras que faltan de la apertura.
- `black`: asiento de las negras, o `null` si aún no se sabe. `next`: color de la próxima piedra.
- `lines`: líneas ganadoras.
- `legal`: `{ place, choose }`. `choose` es la lista de elecciones o `null`.

## Eventos

`start { seat }`, `place { seat, at, mark, n }`, `choose { seat }` (le toca elegir), `chosen { seat, take }`, `win-line { seat, lines }`, `end`.

## Final

`line`, `full_board` (empate), `resign`, `timeout` o `abandon`.
