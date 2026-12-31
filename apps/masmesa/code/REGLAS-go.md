# Go

Para dos. Una partida de 9 × 9 dura entre 50 y 90 jugadas. Usa `reglas-comun` y `go-comun`, que también va en la vista y en el rival: un solo motor quita piedras, cuenta y juega las partidas simuladas.

**Cruces**: un número, `fila * size + columna`, desde arriba a la izquierda.

**Opciones**

- `size`: `9` (por defecto) o `13`.
- `komi`: puntos para las blancas, `7` (por defecto), `0`, `5` o `6`. Son enteros porque la clasificación guarda enteros, así que puede haber empate.
- `handicap`: `0` (por defecto), `2`, `3`, `4` o `5` piedras negras ya puestas. Con ventaja salen las blancas y el komi es 0.
- `starts`: quién lleva las negras, `'random'`, `'seat0'` o `'seat1'`.

**Vista** (`phase`: `'play'` o `'mark'`):

```
size, komi      tablero y komi que se aplica
board           size * size letras: 'b', 'w' o '.'
black           asiento de las negras
captures        [presas del asiento 0, del 1]
passes, moves   pases seguidos y piedras puestas
banned          cruces libres prohibidos porque repetirían una posición
dead            piedras que se dan por muertas
agreed          [asiento 0, asiento 1] están de acuerdo
resumes         veces que aún se puede seguir jugando
owners          de quién es cada cruce, al contar, o null
scores          puntos de cada asiento con el komi, al contar, o null
last            { seat, at }, at es null si pasó
history         [[asiento, cruce o null], ...]
legal           { points, pass } o { mark, agree, resume }
```

**Acciones**

- `{ type: 'place', at }` y `{ type: 'pass' }` mientras se juega.
- `{ type: 'mark', at }` cambia un grupo entre vivo y muerto y borra los acuerdos.
- `{ type: 'agree' }` y `{ type: 'resume' }` al contar.
- `{ type: 'resign' }` en cualquier momento de tu turno.

**Eventos**: `start { seat }`, `place { seat, at }`, `capture { seat, points }`, `pass { seat }`, `mark { dead }`, `toggle { seat, points, dead }`, `agree { seat }`, `resume { seat }`.

**Errores**: `occupied`, `suicide`, `repeated`, `no_stone`, `wrong_phase`.

**Decisiones**

- **Superko posicional**: no puede volver ninguna posición anterior del tablero, sin mirar a quién le toca. Se guardan todas, comprimidas a una letra por cada cinco cruces.
- El suicidio está prohibido, también el de varias piedras.
- Puntuación por área: piedras vivas más cruces vacíos que solo tocan un color.
- Con dos pases seguidos, las reglas proponen las piedras muertas con partidas simuladas (hasta 60 en 9 × 9 y 30 en 13 × 13, y como mucho unas 2000 jugadas en total): un grupo está muerto si conserva su sitio menos del 42 % de las veces. En una vida compartida (seki) la propuesta puede fallar y se corrige a mano.
- Si no hay acuerdo, cualquiera pide seguir y sale su rival. Se puede dos veces; el tercer recuento es definitivo con la propuesta.
- A las tres piedras puestas por cruce se cuenta sin esperar a los pases.
- El tiempo agotado pierde la partida. Al contar, vale como estar de acuerdo con la propuesta automática: las marcas a mano que esa persona no ha aceptado se deshacen, aunque el rival ya hubiera dicho que sí. Si no, bastaba con marcar vivas las piedras del otro y esperar.

**Final**: `score`, `even`, `resign`, `timeout`, `abandon`.

## La máquina

Juega partidas simuladas hasta el final y repite las jugadas que mejor salen (búsqueda de Montecarlo en árbol). Al principio se fía de lo que vale cada cruce en cualquier momento de la partida simulada y de unas pocas formas: capturar, salvar un grupo en atari, responder cerca y no pegarse al borde. No rellena sus ojos. Pasa si el rival ha pasado y va ganando, y al contar pide seguir si se dan por muertas piedras suyas que viven.

- **Fácil** simula unas pocas partidas y se equivoca a menudo.
- **Normal** simula más y a veces se equivoca.
- **Difícil** simula casi todo lo que cabe en su tiempo y juega siempre lo mejor que encuentra.

Se probó un experto con el doble de simulaciones, lo que cabe en su tope. Solo ganaba el 57 % al difícil, así que no se ofrece.

No sabe aperturas ni lee escaleras largas. Es un rival para la familia: a quien juegue en un club se le quedará corto. En 13 × 13 cada partida simulada cuesta el triple, así que hace menos y es más floja.

Los presupuestos están ajustados al servidor, que ejecuta las reglas y el rival en un intérprete: allí caben unas 900 partidas simuladas por segundo en 9 × 9 y 450 en 13 × 13, unas veinte veces menos que en las pruebas. Por eso el recuento de las reglas simula tan pocas: con 300 pasaba del límite de 250 ms por llamada. El tope de jugadas iguala el coste con el tablero vacío, donde cada partida es más larga. Frente a una referencia de 3000 partidas, la propuesta coincide entera en el 96 % de los finales de 9 × 9 y el 97 % de los de 13 × 13; con dos pases a media partida falla más y toca corregir a mano. Antes de subirlas, mide con `npm run juegos:medir`.
