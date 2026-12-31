# Póker Texas Hold'em (`holdem`)

Necesita `reglas-ronda`. De 2 a 8 personas, sin límite de apuesta, en formato de torneo. Las fichas son un número: no representan dinero ni se cambian por nada, y ningún texto lleva símbolo de moneda.

Cartas: `p` picas, `h` corazones, `d` diamantes, `t` tréboles, y el número del 1 (as) al 13 (rey).

## Opciones

| Opción | Valores | Por defecto | Qué cambia |
| --- | --- | --- | --- |
| `stack` | 1000, 2000, 4000 | 2000 | Fichas al empezar |
| `pace` | `fast`, `normal`, `slow` | `normal` | Las ciegas suben cada 4, 7 o 12 manos |
| `hands` | 0, 10, 20, 40 | 0 | Acaba al llegar a esas manos. Con 0, cuando quede una persona |

Las ciegas empiezan en 10/20 y siguen 15/30, 25/50, 50/100...

## Reglas decididas

- **Botón.** La ciega grande avanza siempre una persona viva. La pequeña es la anterior y el botón, la anterior a esta. Nadie paga dos veces seguidas la grande ni se la salta. Con dos personas el botón pone la pequeña, habla primero antes de las comunes y último después.
- **Subida mínima.** Tanto como la última subida completa de la ronda, y al menos la ciega grande.
- **Todo sin llegar a la subida mínima.** Se puede, pero no reabre la ronda: quien ya había hablado iguala o se retira.
- **Botes.** Uno por cada nivel de apuesta distinto entre quienes siguen. Lo que nadie iguala vuelve a su dueño antes de enseñar.
- **Ficha suelta.** Va al primer ganador después del botón.
- **Enseñar.** Primero quien apostó o subió el último en la quinta carta; si nadie lo hizo, el primero tras el botón. Una mano que ya ha perdido todos sus botes no se enseña. Si alguien lo ha puesto todo, se enseñan todas.
- **Clasificación.** Por orden de caída. Si caen varias personas a la vez, va delante la que empezó la mano con más fichas, y si empatan comparten puesto. Con número de manos, al final cuentan las fichas. Quien abandona ocupa el último puesto libre.

## Acciones

`{ type: 'fold' }`, `{ type: 'check' }`, `{ type: 'call' }` y `{ type: 'raise', amount }`. `amount` es el **total** puesto en la ronda, no lo que se añade. En `legal` viene como `{ min, max }`, y `call` trae lo que falta por poner.

Entre manos: `{ type: 'continue' }` y `{ type: 'show' }`, para enseñar las cartas a quien quiera verlas. La pausa dura 15 segundos.

Sin tiempo: pasa si puede y, si no, se retira.

Errores: `can_check`, `must_call`, `nothing_to_call`, `cannot_raise`, `bad_amount`, `already_shown`, `not_now`.

## Vista

| Campo | Contenido |
| --- | --- |
| `street` | `preflop`, `flop`, `turn`, `river` |
| `board` | Cartas comunes |
| `blinds` | `{ level, small, big, left }`; `left` son las manos que faltan para que suban, o `null` |
| `small`, `big` | Asientos de las ciegas |
| `high`, `raise` | Apuesta que hay que igualar y tamaño de la subida mínima |
| `put`, `pots` | Total puesto en la mano y botes `[{ amount, seats }]` |
| `made` | Mi mejor mano `{ kind, cards }`, o `null` |
| `began` | Fichas de cada asiento al empezar la mano |
| `history` | Jugadas de la mano `[{ street, seat, type, total, call, pot, allIn }]` |
| `players[]` | `chips`, `bet`, `put`, `folded`, `allIn`, `place`, `shown` |

`last`: `kind` (`showdown` o `fold`), `board`, `pots` con `wins: [{ seat, amount }]`, `hands: [{ seat, cards, kind, best }]`, `back`, `busted` y `chips`. `result.scores` es el puesto final: el 1 gana.

Manos (`kind`), de menos a más: `high`, `pair`, `two_pair`, `trips`, `straight`, `flush`, `full`, `quads`, `straight_flush`.

## Eventos

`round`, `deal`, `hand` (solo a su dueño), `blinds { smallSeat, bigSeat, paid }`, `move { seat, move, total, call, street, allIn }`, `return { seat, amount }`, `street { street, cards, board }`, `show { seat, cards, kind, best }`, `muck { seat }`, `win { pot, amount, wins }`, `score`, `out { seat, place }`, `fold { seat }` (quien abandona), `left` y `gameover`.

## La máquina

Reparte a cada rival un abanico de manos según lo que ha hecho, simula el resto de la mano y compara lo que espera ganar al retirarse, igualar o subir. No usa cartas ocultas: solo la vista y los eventos.

- El tamaño de la apuesta se elige antes de mirar la fuerza de la mano, así que no la delata.
- Cada máquina tiene un estilo (prudente, regular, animada o agresiva) que dura toda la partida.
- Normal y difícil aprenden cuánto sube, iguala y se retira cada persona. Difícil se fía antes de lo que ve.
- Los niveles se distinguen por el número de simulaciones, lo que leen de las apuestas y el ruido de la decisión.
