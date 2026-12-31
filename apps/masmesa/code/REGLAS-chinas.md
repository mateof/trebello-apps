# Damas chinas

De 2, 3, 4 o 6 personas. Una partida dura entre 35 y 90 movimientos por persona. Usa `reglas-comun` y `chinas-comun`, que también va en la vista y en el rival: los tres calculan los saltos con el mismo código.

**Casillas**: un número de 0 a 120, el índice en `Estrella.CELLS`. Cada casilla es `[q, r]` en coordenadas axiales, ordenadas por `r` y después por `q`. Las puntas van de 0 a 5 en el sentido de las agujas: 0 abajo, 1 abajo a la izquierda, 2 arriba a la izquierda, 3 arriba, 4 arriba a la derecha y 5 abajo a la derecha. La pantalla gira el tablero para que la tuya quede abajo.

**Puntas ocupadas**: 0 y 3 entre dos; 0, 2 y 4 entre tres; 0, 1, 3 y 4 entre cuatro; todas entre seis. La meta es siempre la de enfrente.

**Opciones**

- `pieces`: `10` (por defecto) o `15`, solo entre dos.
- `race`: `'all'` (por defecto) reparte todos los puestos; `'first'` acaba con la primera llegada. Entre dos siempre es `'first'`.
- `starts`: `'random'`, `'seat0'` o `'seat1'`, solo entre dos.

**Vista** (`phase` siempre es `'play'`):

```
board      121 letras: el asiento o '.'
pieces     fichas por persona
race       cómo acaba
order      asientos que ya han llegado, en orden
players    [{ tip, goal, home, active, moved }], home son las fichas en la meta
last       { seat, path }, las casillas del recorrido
history    [[asiento, desde, hasta], ...]
legal      { moves: [{ from, to, path, swap? }] }
```

**Acciones**: `{ type: 'move', from, to }` y, entre dos, `{ type: 'resign' }`.

**Eventos**: `start { seat }`, `move { seat, from, dest, path, swapped }` (`swapped`, el asiento de la ficha con la que se cambia, o `null`), `home { seat, count }`, `arrive { seat, place }`, `pass { seat }`, `leave { seat }`.

**Errores**: `not_your_piece`, `stay_home`, `foreign_tip`, `illegal_move`.

**Decisiones**

- Se mueve un paso o una cadena de saltos, nunca las dos cosas. Se salta sobre una sola ficha vecina.
- No se puede parar en una punta que no sea la propia ni la meta. Sí se puede pasar saltando.
- Una ficha que entra en la meta no sale de ella.
- **Contra los bloqueos.** Cuando alguien ha movido 30 veces, sus fichas que sigan en su punta dejan de cerrar esa meta: quien va hacia ella puede entrar en su casilla y las dos fichas se cambian. Se probó a obligar a salir a quien se queda, pero una ficha encerrada en el fondo no siempre puede y la partida se atascaba. Si el cambio deja en casa la última ficha de quien bloqueaba, esa persona también llega. Si llegan los dos en la misma jugada, va primero quien ha movido.
- A los 150 movimientos de alguien la partida se cierra. Cuentan las fichas en la meta y, si hay empate, la distancia que falta.
- El tiempo agotado hace el movimiento que más avanza. Quien se va retira sus fichas y queda en último lugar, salvo que ya hubiera llegado.
- `scores` es el puesto: 1 es el mejor.

**Final**: `arrived`, `limit`, `abandon`, `resign`.

## La máquina

Entre dos busca con alfa-beta y se queda con las jugadas que más avanzan en cada nivel. Cuando las fichas ya no se cruzan, y en las mesas de más gente, planea sus próximos turnos a solas y resta lo que su jugada facilita a los demás. El intercambio contra un bloqueo se valora sin contar lo que gana la otra ficha: si no, no salía nunca.

- **Fácil** mira un turno y se equivoca a menudo.
- **Normal** mira dos turnos.
- **Difícil** busca hasta seis entre dos y planea cuatro en las demás mesas. Cada turno futuro vale un 40 % menos: en una mesa de 6 los planes largos se rompen antes de cumplirse, y sin ese descuento Normal le ganaba.

Se probó un experto con ocho veces más búsqueda. En mesas de 4 solo ganaba el 56 % al difícil, así que no se ofrece. También se probó a suponer la respuesta de los demás antes de planear, y no mejoraba.
