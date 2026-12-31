# Dibujar y adivinar (`dibujar`)

De 3 a 8 personas, sin máquinas. Módulos: `reglas-grupo`, `palabras-dibujar.{locale}` y `reglas-dibujar`. La pantalla usa `trazos` para leer y escribir los trazos.

## Opciones

| Opción | Valores | Por defecto |
| --- | --- | --- |
| `rounds` | 1, 2, 3 vueltas: en cada una dibuja una vez cada persona | 2 |
| `seconds` | 60, 80, 120 para dibujar | 80 |
| `level` | `easy` (tres fáciles), `mixed` (fácil, normal y difícil), `hard` (normal y dos difíciles) | `mixed` |
| `hints` | `true`, `false` | `true` |

No hay tiempo por turno que elegir en la sala: cada fase pone su plazo con `timer`.

## Fases

| Fase | Quién puede actuar | Plazo | Si vence |
| --- | --- | --- | --- |
| `choose` | quien dibuja | 15 s | se elige una palabra al azar |
| `draw` | quien dibuja y quienes no han acertado | `seconds` | se enseña la palabra |
| `reveal` | todos | 9 s | siguiente dibujo |

El plazo se fija al empezar la fase, en `state.until`. Ninguna jugada lo alarga.

## Acciones

- `{ type: 'choose', index }`: 0, 1 o 2.
- `{ type: 'draw', n, ms, ops }`: una tanda de trazos. `n` es correlativo desde 1: una tanda repetida se ignora, así que reintentar es seguro, y si falta una se rechaza con `out_of_order`. `ms` es lo que se tardó en dibujarla. Hasta 60 operaciones por tanda.
- `{ type: 'guess', text }`: hasta 40 caracteres.
- `{ type: 'hint' }`: pide la pista que ya toca por tiempo. Antes de tiempo no hace nada. Hace falta porque el servidor solo ejecuta las reglas cuando alguien actúa.
- `{ type: 'continue' }`: pasar el resultado del dibujo. Sigue cuando lo pulsan todos.

Errores propios: `wrong_phase`, `out_of_order`, `paper_full`, `empty`, `too_long`.

### Trazos

El papel mide 1024 × 1024. Los números van en base 91, un carácter por cifra, sin comillas ni barra invertida para que el JSON no crezca.

| Operación | Qué es |
| --- | --- |
| `s` color grosor puntos | trazo nuevo. El primer punto va entero (4 caracteres) y los demás, como salto desde el anterior (2 caracteres, o 5 si es largo) |
| `c` puntos | más puntos del último trazo |
| `f` color punto | relleno desde ese punto |
| `u` | deshacer lo último |
| `x` | borrar todo. Se puede deshacer hasta el siguiente trazo |

La goma es un trazo del color del papel. El dibujo entero no pasa de 40 000 caracteres, para caber en la vista de 64 KiB, ni de 40 rellenos, que son lo que más tarda en repetirse: después, `paper_full`. `x` no gasta, así que siempre se puede borrar todo. La pantalla avisa y no deja empezar otro trazo un poco antes de llegar.

Quien entra o vuelve repite el dibujo en otro lienzo, a ratos de 12 ms por cuadro, y lo ve cuando está entero. Lo que llega mientras tanto espera su turno.

La pantalla junta los puntos en tandas de 1,1 segundos como mínimo, los simplifica (nunca se aparta más de 1,6 unidades de 1024) y las manda de una en una: con la red lenta las tandas crecen y su número baja. En una prueba con dibujo continuo y 180 ms de retraso el gasto se queda por debajo de 60 jugadas por minuto, la mitad del límite de Trebello.

## Aciertos

- Dan igual mayúsculas, tildes, guiones, artículos y plurales. Algunas palabras tienen sinónimos, separados por `/` en la lista.
- «Casi»: una letra de diferencia (dos en palabras de más de siete) o una de las palabras de un nombre compuesto. En palabras de tres letras o menos no se dice nunca por una letra: «sal» no es casi «sol».
- Se ocultan a los demás, además de los «casi», los intentos que llevan pegada la palabra, un sinónimo o una de sus partes («elcamion», «soldado» con «sol») y los que están a una letra de una palabra de tres o menos. Salen como `miss`, también para su autor.
- Puntos por orden: 10, 8, 7, 6, 5, 4 y 3. Quien dibuja gana 5 con el primer acierto y 1 con cada uno de los demás.
- Pistas: una letra por cada tres que tenga la palabra, tres como mucho, repartidas por el tiempo.

## Vista

Además de los campos comunes: `artist`, `round`, `rounds`, `seconds`, `choices` (solo quien dibuja), `word` (quien dibuja, quien ha acertado y todos en `reveal`), `mask` (`_` por letra oculta), `nextHint`, `strokes`, `batches`, `drawnMs`, `solved`, `gains`, `feed` (`{ seat, kind: 'miss' | 'near' | 'solved', text }`), `players` (`{ score, active }`) y `until`. `history` guarda `{ seat, word, solved }`.

Los intentos `near` y los ocultos solo salen en la vista y en los eventos de su autor, de quien dibuja y de quien ya acertó. Quien mira sin jugar no ve la palabra. La vista lleva el dibujo entero, así que quien vuelve o llega tarde lo ve completo.

## Eventos

`turn { seat }`, `start { seat }`, `hint { count }`, `solved { seat, points, place }`, `guess { seat, kind, text }`, `reveal { seat, word, gains }`, `leave { seat }` y `end`.

## Si alguien se va

Si es quien dibuja, se enseña la palabra (o pasa el turno si aún elegía). La partida sigue con dos personas y acaba con una, por `abandon`.
