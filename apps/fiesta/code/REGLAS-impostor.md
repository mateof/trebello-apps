# El impostor (`impostor`)

De 3 a 10 personas, sin máquinas. Módulos: `reglas-grupo`, `palabras-impostor.{locale}` y `reglas-impostor`.

## Opciones

| Opción | Valores | Por defecto |
| --- | --- | --- |
| `mode` | `blank` (el impostor no tiene palabra), `similar` (recibe una parecida y no lo sabe) | `blank` |
| `impostors` | 1, 2. El 2, solo desde 6 asientos | 1 |
| `clues` | `written`, `spoken` (de viva voz: solo se pulsa un botón) | `written` |
| `laps` | 1, 2, 3 vueltas de pistas | 2 |
| `talk` | 60, 120, 180 segundos de debate | 120 |
| `rounds` | 1, 3, 5 | 3 |
| `category` | `true`, `false`: el impostor ve el tema. No cambia nada con `similar` | `true` |

## Fases

| Fase | Quién puede actuar | Plazo | Si vence |
| --- | --- | --- | --- |
| `look` | todos | 40 s | empiezan las pistas |
| `clue` | quien da la pista | el de la sala | se queda sin pista en esa vuelta |
| `talk` | todos | `talk` | se vota |
| `vote` | todos, a la vez | 60 s | cuentan los votos que haya |
| `guess` | el impostor pillado | 45 s | no ha adivinado |
| `reveal` | todos | 30 s | siguiente ronda |

## Acciones

- `{ type: 'ready' }` en `look` y `talk`. La fase acaba cuando lo mandan todos.
- `{ type: 'clue', text }`: una palabra de hasta 24 caracteres. Sin `text` si es de viva voz. No vale la palabra propia, ni una parte de ella, ni una que la contenga (`own_word`); si la más corta de las dos tiene tres letras o menos, solo cuenta cuando la otra empieza por ella: con PAN no vale «panadero» y sí «empanada». Tampoco vale repetir (`repeated`). Al impostor de `blank` nunca se le dice que ha escrito la palabra: sería una pista.
- `{ type: 'vote', seat }`: ni a uno mismo ni a quien se ha ido (`bad_vote`).
- `{ type: 'guess', text }`: con la misma tolerancia que en «Dibujar y adivinar».
- `{ type: 'continue' }` en `reveal`.

## Resultado de la ronda

| `outcome` | Cuándo | Puntos |
| --- | --- | --- |
| `hidden` | empate, nadie vota o el más votado es inocente | 3 a cada impostor |
| `caught` | el más votado es impostor y no adivina | 2 a cada inocente |
| `stolen` | el más votado es impostor y adivina | 2 al impostor acusado |
| `gone` | el impostor se ha ido | ninguno |

Además, salvo con `gone`, 1 punto a cada inocente que votó a un impostor. Con dos impostores basta con pillar a uno.

## Vista

Además de los campos comunes: `round`, `rounds`, `many`, `mine` (`{ word, category, impostor, mates }`, o `null` para quien mira), `speaker`, `lap`, `order`, `clues` (`{ seat, lap, text }`), `voted`, `myVote`, `votes`, `accused`, `guess`, `secret`, `impostors`, `outcome`, `gains`, `players` y `until`.

- Con `similar`, `mine.impostor` es `null` para todo el mundo: ni la vista ni los eventos distinguen al impostor hasta el final.
- Con `blank` y dos impostores, cada uno ve al otro en `mates`.
- `voted` dice quién ha votado, no a quién. `votes` solo sale cuando han acabado de votar.
- `secret` e `impostors` solo salen en `reveal` y al acabar.

## Eventos

`round { round }`, `turn { seat }`, `clue { seat, text }`, `talk`, `vote-open`, `voted { seat }`, `tally { votes, accused }`, `guess { seat, text, right }`, `reveal { outcome, word, impostors, gains }`, `leave { seat }` y `end`.

## Si alguien se va

Con menos de 3 personas acaba la partida (`abandon`). Si se va el último impostor, o el acusado mientras adivina, la ronda termina con `gone`. Los votos de quien se va, y los que tenía, se quitan: quien lo votó puede votar otra vez.
