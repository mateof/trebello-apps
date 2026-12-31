# Diez mil

Módulo `reglas-diezmil`, con `reglas-comun`. De 2 a 8 personas. Empieza un asiento al azar.

## Opciones

| Opción | Valores | Por defecto |
| --- | --- | --- |
| `goal` | `10000`, `5000` | `10000` |
| `entry` | `0`, `500`, `1000`: puntos que hay que reunir en un turno para anotar por primera vez | `500` |

## Puntos

| Dados de una misma tirada | Puntos |
| --- | --- |
| un uno, un cinco | 100, 50 |
| tres iguales | número × 100; tres unos, 1000 |
| cada dado igual de más | dobla |
| del 1 al 6 | 1500 |
| tres parejas, también cuatro iguales y una pareja | 1000 |

Si los mismos dados se pueden contar de dos formas, vale la mejor.

## Acciones

| Acción | Qué hace |
| --- | --- |
| `{ type: 'roll' }` | primera tirada del turno |
| `{ type: 'roll', keep: [índices] }` | aparta esos dados y tira el resto |
| `{ type: 'bank', keep: [índices] }` | aparta esos dados y suma los puntos del turno |

`keep` tiene que ser una de las selecciones de `legal.picks`. Con los seis dados apartados se tiran otra vez los seis y se conservan los puntos. Rechazos: `no_points`, `below_entry`, `wrong_phase`.

## Vista

- `dice`, `aside`: dados por decidir y apartados. `points`: puntos del turno sin contar los que se elijan ahora.
- `closer`: quien llegó a la meta, o `null`.
- `players[]`: `{ active, score, turns, last }`. `last` dice si ya jugó su último turno.
- `legal`: `{ picks: [{ dice: [índices], points }], need }`. `need` son los puntos que faltan para poder anotar.
- `last`: `{ seat, points, lost, dice, aside }`.

## Eventos

`start { seat }`, `aside { seat, points, total, hot }`, `roll { seat, dice, aside, hot }`, `bust { seat, dice, lost }`, `bank { seat, points, score }`, `last-round { seat }`, `pass { seat, lost }`, `turn { seat }`, `leave { seat }`, `end`.

## Final

Cuando alguien llega a la meta, los demás juegan un turno más. `goal`, `tie` (todos con los mismos puntos) o `abandon`. Si varias personas comparten la puntuación más alta, ganan todas. Al acabarse el tiempo se anota la mejor selección; si no llega al mínimo, se pierde el turno (`pass`).
