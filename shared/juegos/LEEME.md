# Juegos: armazón compartido

Lo que comparten las apps de juegos multijugador: salón, sala de espera, partida, final, clasificación, efectos, sonidos, baraja y portadas. Cada juego solo escribe su tablero o su mesa, como un **complemento**. Las reglas corren en el servidor, sobre la base de `reglas-comun.js` en los juegos que la usan.

| Módulo | Da | Para |
| --- | --- | --- |
| `nucleo.js` | `Nucleo` | nodos sin HTML a mano, textos, hojas, avisos, arrastrar, tocar, teclado |
| `efectos.js` | `Sonido`, `Efectos` | sonidos sintetizados, vibración, movimiento, partículas, dado, cola |
| `naipes.js` | `Naipes` | lo común a las dos barajas: carta, dorso, mano, mazo y su CSS |
| `baraja.js` | `Baraja` | la baraja española: 48 cartas y dos comodines en SVG |
| `francesa.js` | `Baraja` | la baraja francesa: 52 cartas y dos comodines en SVG |
| `portadas-baraja.js`, `portadas-tablero.js` | `PortadasBaraja`, `PortadasTablero` | portada y color de cada juego |
| `mesa-estilos.js`, `mesa.js` | `Mesa` | todas las pantallas y el contrato del complemento |
| `maquinas.js` | `Maquinas` | jugar contra la máquina: robots, niveles, ajustes, hojas e historial propio |
| `guia.js` | `Guia` | la guía ilustrada «Cómo se juega»: pasos con escena, reglas y opciones de la mesa |
| `duelo.js` | `Duelo` | la mesa de los juegos de dos: tiras, rendirse, ofrecer tablas y mover en dos toques (`tablero` y `masmesa`) |
| `reglas-comun.js` | `Mesa`, en el servidor | la base de las reglas de un juego: validar jugadas, turnos, tablas, descansos y `outOfTurn` si el juego deja jugar fuera de turno (`tablero` y `masmesa`) |
| `rival-comun.js` | `Rival` | la búsqueda que comparten las máquinas de los juegos sin azar (`tablero` y `masmesa`) |
| `i18n/` | textos `m.*`, `b.*` y `g.*` | los tres idiomas |
| `i18n-francesa/` | palos y figuras de la francesa (`b.*`) | los tres idiomas |
| `i18n-duelo/` | textos de `duelo.js` (`duelo.*`) | los tres idiomas |
| `novedades/` | `changes`, la nota de versión común | las apps que la piden con `"changes": "shared:juegos/novedades"` en `app.json` |

## Montar una app

Los módulos se incluyen en este orden, y todos comparten el mismo ámbito: no repitas nombres de primer nivel entre complementos (envuelve el tuyo en `{ }` o en una función).

```json
{ "id": "nucleo", "name": "nucleo", "file": "shared:juegos/nucleo.js", "strings": ["shared:juegos/i18n"] }
```

`nucleo` va siempre el primero: con `strings` recibe los textos compartidos y encima los de `ui` de la app, en la constante `T`. La vista incluye `nucleo`, `efectos`, `naipes` y `baraja` o `francesa` (solo cartas; las dos definen `Baraja`, así que va una por app), la portada que toque, `mesa-estilos`, `guia`, `maquinas` (si algún juego tiene rivales), `mesa`, un módulo por juego y, al final, `guias` con las guías de la app.

`guia` lleva `"strings": "guia."`: los textos de `ui` que empiezan por ese prefijo viajan en su módulo y no en `nucleo`, y se añaden a la misma `T`. Así ninguno se acerca a los 128 KiB por módulo. Su módulo principal hace:

```js
await Mesa.iniciar({ tema: 'baraja', titulo: T['app.titulo'], lema: T['app.lema'] });
```

`tema` es `baraja` (tapete) o `tablero` (madera). También admite `antihorario` (por defecto, solo en `baraja`), `color`, `adorno` (función que devuelve un nodo para la cabecera) y `resultados` (nombre de la colección, `resultados`). Esa colección lleva `juego`, `persona`, `nombre`, `ganada`, `empate`, `puntos`, `jugadores`, `fecha` y `sala`. `demo/` es una app completa y pequeña de la que copiar.

## El complemento

```js
Mesa.registrar('brisca', {
  color: '#1e7a5a',
  portada: () => '<g>…</g>',
  reglas: T['brisca.reglas'],
  opciones: [
    { id: 'puntos', tipo: 'eleccion', etiqueta: T['…'], valores: [{ valor: 3, etiqueta: '3' }], inicial: 3 },
    { id: 'parejas', tipo: 'interruptor', etiqueta: T['…'], ayuda: T['…'], inicial: false, si: (opciones, asientos) => asientos === 4 },
  ],
  equipos: (asiento, asientos, opciones) => (asientos === 4 ? asiento % 2 : null),
  motivos: { capote: T['…'] },
  errores: { palo: T['…'] },
  estado: (foto, api) => '',
  montar(raiz, api) {
    return { pintar(foto, eventos, { salto, entrada }) {}, redimensionar() {}, destruir() {} };
  },
});
```

Todo es opcional menos `montar`. El `id` es el del juego en `definition.json`: solo salen en el salón los juegos registrados.

- `color` y `portada` salen de `portadas-*.js` si no los das. La portada es el interior de un SVG de 300 × 400.
- `reglas` es texto con `## `, `- ` y `**negrita**`, o una función que devuelve un nodo. Solo se ve si el juego no tiene guía.
- `equipos` da el número de equipo (0, 1…) o `null`. Con él, la espera enseña las parejas y la partida marca a los tuyos con círculo y a los rivales con cuadrado y letra. Tiene que coincidir con los equipos de las reglas. Con más de dos personas por bando, la mesa habla de equipos y no de parejas.
- `motivos` traduce `result.reason`. Cada valor es un texto o una función `(foto) => texto`, para cuando depende de las opciones (a un juego, al mejor de 3). `errores` traduce el motivo de una jugada ilegal.
- `estado` cambia la frase de la barra; si devuelve vacío, sale «Te toca» o «Turno de…».
- `reloj(opciones)` dice si el juego lleva su propio reloj, como el ajedrez. Con reloj o con tiempo por turno, el menú no ofrece «Dejarla para luego».
- `menu(api)` devuelve entradas `{ icono, etiqueta, alPulsar }` para el menú de la mesa mientras se juega. `menuEspera()` hace lo mismo en la espera, sin `api` porque la partida no está montada: abre su hoja con `Nucleo.hoja`.
- `callaTurnos(foto)` devuelve verdadero si el lector de pantalla no debe oír «Turno de…» con esa foto. Sirve para un juego que resume él mismo los turnos, como Una desde 7 personas. «Te toca» se dice siempre.
- Una opción de tipo `eleccion` puede llevar `contraMaquina`, otros `valores` con el mismo significado para jugar a solas de dos. Así «Puesto 1» y «Puesto 2» pasan a ser «Tú» y «La máquina».
- `azar: true` es para un juego de pura suerte con un solo nivel, como la oca: donde irían los niveles, dice que todo es suerte.
- `menosEsMejor`, `antihorario` y `sinRotulo` ajustan el marcador, el sentido y el nombre grabado en la mesa.

### Pintar

`foto` es la foto de la sala (`snapshot`) y `foto.view`, lo que ves tú. `pintar` puede ser asíncrona: la siguiente foto espera a que acabe, así que las animaciones no se pisan.

1. **Pinta siempre desde la foto.** Los eventos solo sirven para animar. Al volver de un corte, al entrar a mirar o cuando se acumulan fotos (`salto`), `eventos` llega vacío y el resultado tiene que ser el mismo.
2. **`entrada`** es verdadero en la primera pintura de una partida recién empezada. Quien llena una mesa rápida la recibe ya empezada y sin eventos: anima el reparto con `entrada` y no dependas del evento.
3. Si llegan muchas fotos, la cola acelera las animaciones y luego salta a la última. Una pintura que pasa de 5 segundos se da por terminada.
4. No guardes en el DOM nada que la persona no deba saber. Las cartas ocultas llegan como `null` y se dibujan con `Baraja.dorso()`.
5. Los nombres y el chat son de otras personas: usa `api.el`, que mete texto. Nada de `innerHTML` con datos.

### `api`

| | |
| --- | --- |
| `yo`, `asientos`, `foto`, `meToca` | tu asiento (`null` si miras), cuántos hay, la foto actual, si te toca |
| `nombre(i)`, `color(i)`, `relativo(i)`, `lugar(i)` | nombre, color, puesto desde ti y lado (`abajo`, `izquierda`, `arriba`, `derecha`) |
| `bando(i)`, `esPareja(i)` | equipo de un asiento y si va contigo |
| `avatar(i)` | nodo de su cara: origen o destino de vuelos |
| `cara(i, { tam, plain, sitio })` | dibujo nuevo de quien ocupa el asiento, para tus chapas y fichas: su personaje, un robot o un texto con sus iniciales |
| `marcas(i, { cartas, puntos, texto, nodo })` | fichas pequeñas bajo el nombre |
| `globo(i, mensaje, ms)`, `cinta(mensaje, { ms })` | bocadillo («¡Envido!») y cartel en el centro |
| `actuar(accion)` | manda la jugada; enseña el error y devuelve `false` si no vale |
| `acciones([{ id, etiqueta, icono, primaria, peligro, inactiva, alPulsar }])` | botones de abajo; con `[]` se quitan |
| `elegir({ titulo, opciones: [{ valor, etiqueta, detalle, dibujo, inactiva }], obligatorio })` | hoja para elegir (promoción, palo); devuelve el valor |
| `confirmar({ titulo, detalle, aceptar, peligro })`, `hoja({ titulo, contenido, acciones })` | diálogos |
| `estado(mensaje)`, `anunciar(mensaje, urgente)` | frase de la barra y aviso para lectores de pantalla |
| `restante()`, `ahora()` | milisegundos que quedan y hora del servidor |
| `jugadas`, `arrastrar`, `flechas`, `lupa` | entrada (abajo) |
| `fx`, `sonar(nombre)`, `vibrar(pulso)` | efectos |
| `el`, `svg`, `icono`, `dibujo`, `texto`, `cuantos` | nodos y textos; `dibujo` solo con SVG tuyo |

### Lo que ya hace la mesa

Ningún complemento tiene que ocuparse de esto:

- **Cambiar sillas.** En la espera, el anfitrión toca a una persona y después otra silla, ocupada o libre, y las dos se cambian (`room.swap`). Así se eligen las parejas con la mesa llena. Tu asiento puede ser otro al empezar: usa `api.yo`, que se calcula al montar la partida, y no guardes asientos de antes.
- **Mis mesas.** El botón de la cabecera del salón sale en todas las pestañas si tienes alguna mesa sin acabar, con cuántas son. Su hoja dice el juego, con quién y si te toca, y deja volver o cerrar. El aviso de cierre dice qué mesa es y, si la situación cambia mientras está abierto, vuelve a preguntar. Sustituye al bloque «Tus partidas», que enseñaba lo mismo solo en la pestaña de juegos y sin poder cerrar.
- **Quien mira.** El anfitrión ve la lista y puede echar a alguien, también con la partida en marcha. No uses `foto.watchers` en un complemento: solo lo recibe el anfitrión.
- **El código cambia** cada vez que se echa a alguien. La mesa pinta y comparte siempre el de la última foto. Si enseñas el código, léelo de `api.foto.code` cada vez.
- **Invitar.** La hoja enseña el código y pide a Trebello su diálogo con `trebello.rooms.invite(code)`. El enlace y el QR los pone Trebello: la app nunca los ve.
- **Solo mirar.** Quien no puede jugar pero sí mirar entra a mirar con cualquier código o enlace.
- **Personajes.** Con `trebello.sdk.has('rooms.avatars')` (Trebello 0.44.0), cada persona sale con su personaje en sillas, partida, listas, quien mira, chat, final y clasificación, y hay un botón «Tu personaje» en el salón y en la espera. En un Trebello anterior salen las iniciales y no hay botón, así que no hace falta pedir otro SDK. No leas `seats[i].avatar` ni `initials`: usa `api.cara`. El fondo y el aro salen de `--a`, el color que pongas en el hueco, y cambian con él. Con `sitio`, un nombre tuyo, la mesa guarda el dibujo y te da el mismo nodo mientras la persona no cambie; cada asiento puede salir una sola vez por `sitio`. Sin `sitio` da un nodo nuevo cada vez.
- **Nombre del invitado.** Se guarda en `prefs`. Si no se puede guardar, se juega igual, y al recargar vuelve a su silla sin preguntar porque se busca entre sus mesas (`rooms.list({ scope: 'mine' })`).
- **Clasificación.** Suma por persona en dos consultas, porque Trebello agrupa por 2 campos y da 200 grupos como mucho. Si la respuesta viene cortada, sigue desde la última persona. Si falla, lo dice y deja reintentar.
- **Invitados.** Si hay alguno sentado, la espera avisa de que esa partida no cuenta para la clasificación. Un resultado puede tardar hasta un minuto, y mientras tanto la clasificación lo dice.
- **Cómo se juega.** Si el juego tiene guía, se abre desde su ficha en el salón, la espera y el menú de la partida. En la primera espera de cada juego sale una invitación que se puede cerrar y no vuelve. La partida sigue debajo: si te toca con la guía abierta, lo dice dentro.
- **Pantalla completa.** Al empezar en un móvil se ofrece en la barra, una vez por visita y tres como mucho. La oferta se va al primer toque o tecla, o a los 9 segundos.
- **Servidor ocupado.** `api.actuar` repite una vez la jugada si el servidor contesta `rules_busy`, y luego enseña el error.

## Contra la máquina

Un complemento no escribe nada para esto. Hace falta:

1. Declarar `bots` en el juego, en `definition.json`, con su módulo de rival. Los niveles que salen son los de `bots.levels`.
2. Incluir `maquinas` en la vista, antes de `mesa`: `{ "id": "maquinas", "name": "maquinas", "file": "shared:juegos/maquinas.js" }`.
3. Pedir el SDK 1.13 y Trebello 0.40.0 en `app.json`.

Sin el módulo, sin `bots` o sin `trebello.sdk.has('rooms.bots')`, la ficha y la espera quedan como siempre. Lo que hace la mesa:

- **Ficha.** «Jugar contra la máquina» es el botón principal porque siempre empieza al momento. Crea la mesa privada, con las máquinas y ya empezada, en una sola llamada. Si falla, la ficha sigue abierta con el nivel elegido. Recuerda el último nivel y el último ritmo.
- **Crear mesa.** El formulario pregunta cuántas máquinas ocupan las sillas libres, de ninguna a todas menos la tuya, y su nivel. Por defecto, ninguna: quien crea una mesa suele esperar a personas. Van en `bots` al crear, en las últimas sillas, y la mesa se abre sin empezar.
- **Niveles.** Con un solo nivel no hay selector, barras ni nombre de nivel en ningún sitio. Si el juego no tiene el último nivel elegido, propone el más alto que no lo supere.
- **Parejas.** Si juegas a solas con `equipos`, la ficha avisa de que tu pareja también es una máquina. `bots.seats` decide cuántos se sientan si no tocas nada.
- **Espera.** Una silla libre dice «Máquina», con un más, a quien puede sentar una. El anfitrión toca una silla libre para sentarse o sentar a una máquina, y toca una máquina para cambiarle el nivel, moverla o quitarla. «Completar con máquinas» no empieza la partida. Quien llega con la mesa llena ocupa la silla de la última máquina.
- **Partida.** Si no hay más personas ni nadie mirando, no salen el chat ni las reacciones. El turno de una máquina no se anuncia cada vez, solo si tarda más de 4 segundos. Entre manos, los juegos no esperan por su nombre a las máquinas, solo a personas: `foto.seats[i].bot` las distingue. Si solo faltan máquinas, el aviso es uno y no cambia.
- **Dejarla para luego.** Solo sale sin tiempo por turno y sin reloj. Trebello para el tiempo del turno cuando no queda nadie conectado a la app, pero en el salón sigue corriendo.
- **Final.** La revancha empieza al momento y antes se puede cambiar el nivel.
- **Clasificación.** Una partida con máquinas no cuenta y la clasificación no la espera (`foto.counts`).
- **Historial.** Se guarda en `prefs`, por juego y nivel, solo de las partidas de una persona sola. Cada partida se cuenta una vez, al ver su final. Sin permiso para guardar, no sale; si un guardado falla por otra causa, se pierde solo ese cambio. `prefs.get` devuelve lo que la página leyó al abrirse o en su último guardado, y `prefs.set` trae lo guardado desde otros sitios. Por eso, antes de cambiar nada se guarda la clave `maquinas.pulso`, se relee y se aplica solo el cambio. Dos guardados en el mismo instante todavía pueden pisarse.
- **Invitados.** Trebello cierra sus partidas contra la máquina cuando pasa un minuto sin nadie conectado. Al volver, la mesa lo explica y ofrece otra igual, también si se recargó la página. Lo que se repite se apunta al sentar máquinas y cada vez que cambian su nivel o las opciones.
- **Siempre se dice quién es una máquina:** robot, barras de nivel y la palabra «máquina» en listas, hojas, final y etiquetas. Los nombres los pone Trebello y son sonidos, nunca nombres de persona.

Trebello no tiene una orden para salir de una mesa por su `id`. «Mis mesas» la abre con `rooms.open(id)` y usa `leave()`. `rooms.open` devuelve siempre la misma sala mientras siga abierta, así que nunca se cierra la que está en pantalla.

### El rival

Cada juego con máquina tiene un `rival-<juego>.js` que llama a `Rival.define` con `imagine`, `board`, `roots`, `played`, `fresh`, `levels`, `level`, `even`, `hopeless`, `note` y, si tiene aperturas, `book`. La máquina solo recibe la vista de su asiento. La fuerza se fija por nodos, no por tiempo, para que los torneos se puedan repetir.

`decide` devuelve siempre `hard`, aunque sea 0. Sin él, Trebello acorta la pausa de las jugadas obligadas y la pantalla se salta tiradas.

Los juegos de tablero con azar o piezas ocultas escriben su propio `decide`, sin `rival-comun`:

- **Flota.** Cuenta en cuántos sitios cabe cada barco que queda y lo pasa a probabilidad de acertar. En una salva elige cada disparo como si el anterior hubiera fallado, para no amontonarlos. Esconde la suya al azar: buscar los bordes no ganaba más. Con la flota española, si hay salvas o los barcos se tocan, casi todo es suerte y el difícil y el normal quedan casi igualados. Imaginar flotas enteras no ahorra disparos frente a esa cuenta, así que no se hace.
- **Dominó.** Reparte las fichas que no ve, juega cada mano imaginada hasta el final y elige la ficha que mejor sale. El difícil recuerda en `memory` qué números le faltan a cada uno, por sus pases y sus robos. Al robar solo se juega la última ficha, así que las demás de esa mano tampoco casaban.
- **Backgammon.** Valora el turno entero con una suma de rasgos (carrera, fichas sueltas, puntos hechos, barreras). Los pesos salen de 180.000 partidas contra sí mismo ajustadas por diferencias temporales, y dan la probabilidad de ganar que usa el cubo. No distingue ganar doble o triple.
- **Parchís.** El fácil valora cómo queda cada jugada: avance, riesgo de que la coman y premios. El difícil imagina además unos turnos con `bots.sample` y valora así dónde acaban.
- **Oca.** Solo tira: un nivel.

`npm run juegos:torneo -- --app tablero --juego ajedrez --partidas 100` enfrenta cada nivel con el anterior y le pide al menos el 65 % de los puntos. `--corto` juega la serie de `tests/torneos.json`, la misma de la CI. `npm run juegos:medir` mide la CPU en el proceso real de Trebello.

Con suerte o cartas ocultas, `--asientos 4` llena la mesa con los dos niveles alternados: con 4, uno juega en los asientos 0 y 2 y el otro en 1 y 3, así que también sirve para parejas. El mismo reparto se juega con los niveles cambiados de asiento (2 partidas con asientos pares, 6 con 3 y 10 con 5) y esa tanda cuenta como un solo dato para el margen. Se puntúa la parte de la victoria que se lleva el nivel alto: 50 % es igualdad. En `torneos.json`, cada entrada admite `juego`, `opciones`, `asientos`, `niveles`, `partidas` y `minimo` (0,65 si no lo pones). Para que salgan en las tablas, `decide` devuelve también `nodes`, los nodos o partidas imaginadas, y `depth`.

`tools/bots/v1.js` es una copia de la biblioteca de Trebello (MIT). No se edita: se actualiza con `TREBELLO_DIR=<carpeta> npm run bots:sync`.

### Rivales de bazas

Brisca, tute, pocha y subastado usan `rival-bazas.js` (`Bazas.define`), una mesa ligera con cada mano en cuatro máscaras de bits. Las reglas completas son unas 19 veces más lentas. Una prueba juega las dos a la vez y exige las mismas manos, el mismo turno y las mismas bazas.

- **Memoria.** `remember` guarda las cartas jugadas, las que se sabe quién tiene (cambio, cantes, triunfo robado) y la carta más alta que cada asiento puede tener de cada palo, según lo que no asistió o no superó. Si la memoria se pierde, sigue con lo que enseña la vista.
- **Decisión.** Reparte lo oculto de una forma compatible, juega cada opción en ese mismo reparto y descarta pronto las peores. `bots.sample` con la misma mesa ligera tardaba el doble y ganaba menos (43 % en brisca de 2), porque aquí comparar todas las opciones en el mismo reparto quita mucha suerte.
- **Cada juego** pone `levels`, `prepare` (devuelve `worth`, de 0 a 1, y si hace falta `policy` y `flat`) y, si puja o apuesta, `roots`. En la pocha los puntos de las cartas no cuentan (`flat`) y `likely` prefiere repartos que encajan con las apuestas.
- **Niveles.** `recall` son las cartas que recuerda; `habit`, cuánto tira de la jugada de costumbre; `slip` y `loss`, cuándo y cuánto se equivoca al jugar; `misbid`, al pujar. Salvo en la pocha, los niveles con `habit` no echan un as o un tres a una baza que gana el rival ni dejan pasar una baza de 10 puntos que la jugada de costumbre ganaría.
- **Cambiar el triunfo y cantar** se hace siempre que se puede: primero el cambio, luego el tute, las cuarenta y las veinte.
- `hard` es siempre 0: el tiempo no puede decir nada de la mano.

### Rivales de mus, escoba, chinchón, cinquillo y siete y media

Cada uno escribe su propio `decide` y devuelve siempre `hard: 0`: si tardara más o menos según su mano, quien juega lo notaría. Para que no se rompan al tocarlos:

- **Mus.** Reparte las cartas que no ve de forma que encajen con lo que ya se sabe (quién quiso mus, cuántas tiró, quién tiene pares y juego y quién envidó) y compara cada respuesta por la probabilidad de ganar el juego, no por piedras. `BETS`, `CALLS` y `USUAL` describen cómo envida y quiere un rival corriente. Se midieron con partidas y van juntas: si cambia una, hay que volver a medir. En el nivel difícil se corrigen con lo que hace cada rival en la partida. Quien ya ha puesto mucho en un lance se retira menos (`CALLS` compara lo envidado con lo que se pide). Ante un órdago con la pareja aún por hablar, solo acepta si gana al menos `ALONE` de las veces; si no, decide ella. Tampoco sube de farol si retirarse después ya le haría perder el juego (`HOPE`).
- **Chinchón.** No usa `view.plan`: cuenta con máscaras de bits lo que sobra en la mano. Si el mazo se acaba y ya no se baraja más, o si se cogen muchos descartes seguidos, roba del mazo. Sin eso, varias máquinas podían cogerse los descartes sin fin.
- **Escoba y cinquillo.** Reparten lo que no se ve y juegan hasta el siguiente reparto o hasta el final de la mano. La escoba recuerda las cartas capturadas y el cinquillo, qué cartas le faltaban a quien pasó.
- **Siete y media.** Calcula la probabilidad exacta con las cartas que ve. Supone que la banca se planta entre 5 y 6.

## Pensado para el móvil

El diseño principal es 360 × 640 en vertical y con una mano. La partida cabe entera sin desplazar. `raiz` (`.mz-escena`) es un contenedor de tamaño: mide con `cqw` y `cqh`, nunca con `vw`, y todo se adapta solo al girar.

- Un tablero ocupa el ancho: `width:min(96cqw,96cqh);aspect-ratio:1`.
- Objetivos de 44 px. Con casillas más pequeñas usa las ayudas de precisión.
- Nada depende de pasar el ratón ni de un doble toque.
- El color nunca es la única señal: añade forma, letra o dibujo.
- El SDK trae `button:hover` y gana a una sola clase. En casillas que sean `button` usa dos: `.ax .ax-casilla`.
- Prefija tus clases con el juego (`.ax-`, `.br-`) y mete el estilo con `Nucleo.estilo('ax-estilo', css)`.

### Tableros

Cada casilla lleva `data-casilla`, cada ficha `data-pieza`, y para animarlas `data-fx` con un nombre estable.

```js
const jugadas = api.jugadas(tablero, {
  puede: (pieza) => api.meToca,
  legales: (pieza) => ['e4', 'e5'],
  alMover: (pieza, casilla) => api.actuar({ de, a: casilla }),
});
const pasos = api.flechas(tablero, '.ax-casilla');
```

`jugadas` da tocar y tocar, arrastrar, teclado y resaltado (`.fx-elegida`, `.fx-destino`, `.fx-encima`). Con casillas de menos de 44 px acepta el toque cercano a un destino, y al arrastrar con el dedo la ficha sube para que se vea. Llama a `pasos.repasar()` después de pintar y a `quitar()` de los dos en `destruir`.

`api.lupa(tablero, { puede, alElegir: (casilla, nodo) => {} })` abre una lente al mantener o mover el dedo por un tablero de casillas pequeñas y elige al soltar. El rótulo sale de `data-rotulo`. Sirve para Hundir la flota o las damas de 10 × 10. Devuelve la función que la quita.

### Cartas

Los identificadores son los de las reglas: `o7`, `c12`, `e1`, `b3`, y `j1`, `j2` los comodines.

```js
const mano = Baraja.mano(abajo, { destinos: () => mesa, alJugar: (carta) => api.actuar({ type: 'play', card: carta }) });
mano.pintar(foto.view.hand, { activa: api.meToca, legales: foto.view.legal });
```

Un toque levanta la carta y otro la juega; el segundo no cuenta si llega antes de 260 ms. Deslizar el dedo repasa la mano y subirlo la juega. Con `multiple: true` se eligen varias (`elegidas()`, `limpiar()`, `alCambiar`) y se confirma con `api.acciones`. Entran 12 cartas en una fila a 360 px; con más de 13 se pone en dos.

`Baraja.carta(id, { boton, clave, tapada })`, `dorso({ clave })`, `descubrir(nodo, id)`, `tapar(nodo)`, `mazo(nodo)`, `simbolo(palo, tam)`, `nombre(id)` y `tintar('rojo' | 'azul' | 'verde' | 'tinta')`. El tamaño es la variable `--naipe`, que se pone en un contenedor.

#### Baraja francesa

Mismos métodos con otros identificadores: `p1` a `p13` picas, `h` corazones, `d` diamantes, `t` tréboles y `j1`, `j2` los comodines. Con dos barajas mezcladas, la segunda copia lleva una letra detrás (`p7` y `p7b`): se dibujan igual y se distinguen en `data-carta` y `data-fx`. Los palos son `picas`, `corazones`, `diamantes` y `treboles`. Pide además `shared:juegos/i18n-francesa` en los `strings` de `nucleo`.

- `await Baraja.recordar()` antes de `Mesa.iniciar` pone los dos o cuatro colores que eligió la persona.
- `Baraja.menu()` da la entrada para cambiarlos: `menu: () => [Baraja.menu()]` en cada juego.
- `simbolo(palo, tam)` toma el color de su clase y cambia solo. `tintaDe(palo)` da el color actual.
- `pieza.palo(palo, x, y, escala, color)`, `pieza.figura(palo, 'J' | 'Q' | 'K')` y `pieza.estrella(x, y, radio, color)` dan marcado SVG para portadas.

## Efectos

- `fx.flip(raiz, cambiar, { entra, sale, arco, muelle, escalonado, alLlegar })`: cambias el DOM en `cambiar` y lo que lleve `data-fx` viaja de donde estaba a donde está. `entra` es de dónde sale lo nuevo (el mazo, un avatar) y `sale`, adónde va lo que desaparece.
- `volar(nodo, desde, hasta)`, `voltear(nodo, cambiar)`, `aparecer`, `latir`, `sacudir`, `posar`, `brillar`, `destello`, `onda`, `contar(nodo, desde, hasta)`.
- `particulas('polvo' | 'chispas' | 'agua' | 'fuego' | 'humo' | 'confeti', donde)` y `fiesta()`.
- `dado({ tam, valor })` da `{ nodo, tirar(valor) }`: el valor lo decide siempre el servidor.
- `mover(nodo, [{ x, y, giro, escala, offset }], opciones)` mueve un nodo que ya tiene su propio `rotate`, `scale` o `transform`, sin perderlo. Úsalo en vez de `animar` con `translate` cuando la pieza esté colocada con `translate`.
- Anima solo `transform`, `translate`, `rotate`, `scale` y `opacity`, y nunca en la raíz de un `<svg>`: envuélvelo en un elemento y gira ese. Lo demás se pinta en cada fotograma y gasta batería.
- `pausa(ms)` respeta el ritmo de la cola. No uses `setTimeout` para encadenar animaciones.

Muelles: `suave`, `vivo`, `rebote`. Con `prefers-reduced-motion` o la pestaña oculta todo llega a su estado final al momento, sin que hagas nada.

Sonidos de `api.sonar`: `carta`, `voltear`, `coger`, `barajar`, `ficha`, `comer`, `dado`, `moneda`, `agua`, `explosion`, `error`, `listo`. El turno, la victoria, la derrota y el empate los pone la mesa. El botón de silencio calla también la vibración.

## Escribir una guía

El código de todas las guías de una app va en `code/guias.js` y los textos, en `ui` de cada idioma con el prefijo `guia.<juego>.`. Copia de `apps/tablero/code/guias.js` (ajedrez) o `apps/baraja/code/guias.js` (brisca). Cada afirmación sale de `REGLAS.md` y de `reglas-<juego>.js`, también los valores por defecto.

```js
Guia.registrar('brisca', {
  pasos: [{ id: 'gana', escena: async (e) => {} }, { id: 'cambio', escena: cambio, si: (opciones, sillas) => opciones.swap !== 'none' }],
  secciones: [{ id: 'objetivo' }, { id: 'puntuacion', piezas: { valores: () => Guia.cartas([{ carta: 'o1', valor: 11, pie: 'As' }]) } }],
  mesa: [{ id: 'swap', inicial: 'seven_two', valores: ['none', 'seven', 'seven_two'] }],
  asientos: [2, 3, 4],
});
```

- `pasos`: de 4 a 7, cada uno con una idea. `si` lo quita cuando la variante no se juega.
- `secciones`: usa los identificadores `objetivo`, `preparacion`, `turno`, `especiales`, `puntuacion`, `final` y `consejos`, que ya tienen icono y título. Para otras (`parejas`, `piezas`), pon `icono` y su título.
- `mesa`: todas las opciones de las reglas, con su valor por defecto y todos sus valores. `si: (opciones, sillas)` esconde las que no existen con esas sillas. Marca sola la variante activa.
- `asientos`: solo si el juego cambia según cuánta gente haya.
- `tiempo`: `false` si el juego no usa el tiempo por turno, o una función de las opciones.
- `fondo`: clase del fondo de las escenas. Sin ella, el color del juego.

### Textos

| Clave, tras `guia.<juego>.` | Qué es |
| --- | --- |
| `paso.<id>.titulo`, `paso.<id>` | encabezado de hasta unos 30 caracteres y una o dos frases, unos 170 caracteres |
| `paso.<id>.escena` | texto alternativo: qué pasa en la escena, sin repetir la frase |
| `<seccion>` y, si hace falta, `<seccion>.titulo` | texto con `- ` y `**negrita**`; una línea `[valores]` coloca ahí `piezas.valores()` |
| `mesa.<opcion>`, `mesa.<opcion>.<valor>` | nombre de la opción y qué cambia con cada valor |
| `mesa.asientos.<n>`, `mesa.tiempo` | cómo se juega con esa gente y qué pasa si se acaba el tiempo |
| `r.<nombre>` | rótulos de las escenas, muy cortos; se leen con `e.texto` |

### Escenas

Una escena dibuja en un lienzo de 320 × 200 y las coordenadas son el **centro** de cada pieza. Lo que va antes del primer `await` es el cuadro inicial. Se repite sola mientras está a la vista. Con movimiento reducido la misma función da la imagen fija: todo llega a su sitio al momento y no hay esperas, así que lo que quites con `quita` no se ve. Usa `e.fija` cuando la imagen necesite algo distinto, por ejemplo flechas o dos ejemplos a la vez.

| Ayuda | Qué hace |
| --- | --- |
| `pon(nodo, x, y, { ancho, alto, giro, escala, alfa, z })` | coloca cualquier nodo, por ejemplo una pieza de tu juego |
| `carta(id, x, y, { ancho, giro, tapada })`, `descubre(nodo, id)` | carta de la baraja, y darle la vuelta |
| `dado(valor, x, y, { tam })`, `await nodo.tira(cara)` | dado |
| `rejilla(x, y, { columnas, filas, lado, colores })` | tablero; `centro(columna, fila)` da el sitio de una casilla |
| `mueve(nodo, x, y, { ms, arco, alzar, giro, escala, flecha })` | mueve; también `mueve(nodo, { x, y }, opciones)`. `flecha: true` deja su recorrido en la imagen fija |
| `arrastra(nodo, x, y)`, `toca(x, y)`, `sueltaDedo()` | la mano que señala |
| `rotulo(texto, x, y, { tono })`, `flecha([x, y], [x, y], { tono, curva })` | tonos `claro`, `oro`, `bien`, `mal`, `tinta`. El rótulo se corre solo si no cabe junto al borde |
| `luz`, `punto`, `aro` | casilla iluminada, destino posible, pieza rodeada |
| `surge`, `quita`, `voltea`, `late`, `tiembla`, `pasa`, `confeti`, `espera(ms)` | efectos y pausas |

Usa siempre `e.espera`, nunca `setTimeout`: así la escena se puede parar. Deja 1,3 s o más al final para leer el resultado, y que toda la escena dure entre 3 y 7 s. No guardes estado entre vueltas.

Para las reglas completas: `Guia.lamina(escena, alt, { ancho, alto, pie })`, `Guia.laminas([{ escena, alt, pie }])` en cuadrícula, `Guia.cartas([{ carta, valor, pie }])` (o `dibujo` con un nodo propio) y `Guia.tabla({ titulo, columnas, filas })`. Las láminas son imágenes fijas.

### Comprobarla

Una guía no debería pasar de 15 KiB entre su código y los textos de un idioma: una app admite 864 KiB de código. Antes de dibujar algo propio, mira las ayudas que ya hay en `guias.js`.

Quita el juego de `PENDING` en `tests/juegos-guias.spec.mjs`. Esas pruebas miran que no falte ningún texto en los tres idiomas, que las opciones y sus valores por defecto sean los de las reglas y que cada paso quepa a 360x640 y a 640x360 sin desplazarse.

## Banco de pruebas

```
npm run juegos                    # la demo
npm run juegos -- --app baraja    # una app del catálogo
npm run juegos -- --puerto 5000
```

Abre varias personas en la misma página, contra unas salas simuladas que ejecutan las reglas de verdad y se portan como el servidor: salas privadas por defecto, códigos de error, manos ocultas, mesa rápida que empieza sola, revancha que vuelve a la espera si falta alguien, cambio de sillas, código nuevo al echar a alguien y resultados que no cuentan si hay invitados. Cada llamada a `records` y a `rooms` se revisa con los límites de Trebello, que están en `tools/juegos-contrato.mjs`. Con `TREBELLO_DIR` se revisan también con sus esquemas reales las llamadas y las respuestas, y una prueba compara las dos cosas. Si alguna no vale, `banco.cerrar()` falla y la prueba con él, aunque la app se calle el error.

Los asientos sin panel los llevan jugadores automáticos, que solo existen aquí y hacen siempre jugadas legales. Si una jugada de `legal` lleva `write` (el nombre de un campo), el jugador automático escribe en él una palabra cualquiera. Se portan como personas: no son las máquinas de Trebello.

Las máquinas de Trebello también se simulan: `bots`, `pace` y `start` al crear, `bot` y `fill`, los límites de partidas, el nombre repetido y la revancha que solo espera a personas. Si el juego tiene módulo de rival y está la copia de la biblioteca (`tools/bots.mjs`), juega ese rival. Si no, la máquina hace una jugada legal al azar. Con `maquinas=1` todos los juegos ofrecen los cuatro niveles aunque no declaren rival; con `maquinas=easy,hard`, solo esos; con `maquinas=no`, la plataforma no conoce las máquinas.

También se simulan los personajes: cada persona tiene uno, las máquinas no, y «Tu personaje» pasa al siguiente sin abrir un diálogo. En una prueba, `window.personajeElegido` dice cuál sale, o `null` si se cancela. Con `avatares=no`, la plataforma no los conoce; con `soloyo=1`, la clasificación solo da el tuyo. Sin `TREBELLO_DIR` todas las caras son el mismo dibujo sencillo; con él salen las de Trebello.

Se controla con la dirección: `app`, `vista`, `juego`, `asientos` (2 a 12), `paneles`, `fase` (`salon`, `espera`, `partida`), `tema` (`claro`, `oscuro`), `idioma`, `tam` (`360x640`), `ritmo` (milisegundos por jugada automática), `semilla`, `opciones` (JSON), `tiempo`, `invitado` (`1`, todos menos la primera persona; `todos`, también ella), `maquinas`, `avatares`, `soloyo`, `mirar` (`1` o la persona que solo puede mirar, como `p8`), `prefs=no` (guardar preferencias falla), `llena=1`, `vacio=1`, `plena=no`, `panel=1` (cabecera, barra de abajo y márgenes como en Trebello), `aislado=1` (el marco en otro origen, como en Trebello), `mirones` (0 a 4 personas mirando), `retraso` (milisegundos hasta que sale el resultado, 3000 si no lo dices), `fallo` (código con el que falla la primera orden, por ejemplo `rules_busy`) y `solo=1` (sin controles, para capturas).

`Banco`, en `tools/juegos-banco.mjs`, se usa también desde las pruebas: `tests/juegos.spec.mjs` tiene ejemplos con dedo, teclado y varios tamaños, y `tests/juegos-maquinas.spec.mjs`, los de jugar contra la máquina.
