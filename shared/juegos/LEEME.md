# Juegos: armazón compartido

Lo que comparten las apps de juegos multijugador: salón, sala de espera, partida, final, clasificación, efectos, sonidos, baraja y portadas. Cada juego solo escribe su tablero o su mesa, como un **complemento**. Las reglas viven en el servidor y no se tocan desde aquí.

| Módulo | Da | Para |
| --- | --- | --- |
| `nucleo.js` | `Nucleo` | nodos sin HTML a mano, textos, hojas, avisos, arrastrar, tocar, teclado |
| `efectos.js` | `Sonido`, `Efectos` | sonidos sintetizados, vibración, movimiento, partículas, dado, cola |
| `baraja.js` | `Baraja` | las 48 cartas y los dos comodines en SVG, la mano y el mazo |
| `portadas-baraja.js`, `portadas-tablero.js` | `PortadasBaraja`, `PortadasTablero` | portada y color de cada juego |
| `mesa-estilos.js`, `mesa.js` | `Mesa` | todas las pantallas y el contrato del complemento |
| `i18n/` | textos `m.*` y `b.*` | los tres idiomas |

## Montar una app

Los módulos se incluyen en este orden, y todos comparten el mismo ámbito: no repitas nombres de primer nivel entre complementos (envuelve el tuyo en `{ }` o en una función).

```json
{ "id": "nucleo", "name": "nucleo", "file": "shared:juegos/nucleo.js", "strings": ["shared:juegos/i18n"] }
```

`nucleo` va siempre el primero y es el único con `strings`: recibe los textos compartidos y encima los de `ui` de la app, en la constante `T`. La vista incluye `nucleo`, `efectos`, `baraja` (solo cartas), la portada que toque, `mesa-estilos`, `mesa` y un módulo por juego. Su módulo principal hace:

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
- `reglas` es texto con `## `, `- ` y `**negrita**`, o una función que devuelve un nodo.
- `equipos` da el número de equipo (0, 1…) o `null`. Con él, la espera enseña las parejas y la partida marca a los tuyos con círculo y a los rivales con cuadrado y letra. Tiene que coincidir con los equipos de las reglas.
- `motivos` traduce `result.reason` y `errores` el motivo de una jugada ilegal.
- `estado` cambia la frase de la barra; si devuelve vacío, sale «Te toca» o «Turno de…».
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
- **Quien mira.** El anfitrión ve la lista y puede echar a alguien, también con la partida en marcha. No uses `foto.watchers` en un complemento: solo lo recibe el anfitrión.
- **El código cambia** cada vez que se echa a alguien. La mesa pinta y comparte siempre el de la última foto. Si enseñas el código, léelo de `api.foto.code` cada vez.
- **Invitados.** Si hay alguno sentado, la espera avisa de que esa partida no cuenta para la clasificación. Un resultado puede tardar hasta un minuto, y mientras tanto la clasificación lo dice.
- **Servidor ocupado.** `api.actuar` repite una vez la jugada si el servidor contesta `rules_busy`, y luego enseña el error.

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

## Efectos

- `fx.flip(raiz, cambiar, { entra, sale, arco, muelle, escalonado, alLlegar })`: cambias el DOM en `cambiar` y lo que lleve `data-fx` viaja de donde estaba a donde está. `entra` es de dónde sale lo nuevo (el mazo, un avatar) y `sale`, adónde va lo que desaparece.
- `volar(nodo, desde, hasta)`, `voltear(nodo, cambiar)`, `aparecer`, `latir`, `sacudir`, `posar`, `brillar`, `destello`, `onda`, `contar(nodo, desde, hasta)`.
- `particulas('polvo' | 'chispas' | 'agua' | 'fuego' | 'humo' | 'confeti', donde)` y `fiesta()`.
- `dado({ tam, valor })` da `{ nodo, tirar(valor) }`: el valor lo decide siempre el servidor.
- `pausa(ms)` respeta el ritmo de la cola. No uses `setTimeout` para encadenar animaciones.

Muelles: `suave`, `vivo`, `rebote`. Con `prefers-reduced-motion` o la pestaña oculta todo llega a su estado final al momento, sin que hagas nada.

Sonidos de `api.sonar`: `carta`, `voltear`, `coger`, `barajar`, `ficha`, `comer`, `dado`, `moneda`, `agua`, `explosion`, `error`, `listo`. El turno, la victoria, la derrota y el empate los pone la mesa. El botón de silencio calla también la vibración.

## Banco de pruebas

```
npm run juegos                    # la demo
npm run juegos -- --app baraja    # una app del catálogo
npm run juegos -- --puerto 5000
```

Abre varias personas en la misma página, contra unas salas simuladas que ejecutan las reglas de verdad y se portan como el servidor: salas privadas por defecto, códigos de error, manos ocultas, mesa rápida que empieza sola, revancha que vuelve a la espera si falta alguien, cambio de sillas, código nuevo al echar a alguien y resultados que no cuentan si hay invitados. Los asientos sin panel los llevan jugadores automáticos, que solo existen aquí.

Se controla con la dirección: `app`, `vista`, `juego`, `asientos` (2 a 8), `paneles`, `fase` (`salon`, `espera`, `partida`), `tema` (`claro`, `oscuro`), `idioma`, `tam` (`360x640`), `ritmo` (milisegundos por jugada automática), `semilla`, `opciones` (JSON), `tiempo`, `invitado=1`, `mirar=1`, `llena=1`, `vacio=1`, `plena=no`, `mirones` (0 a 4 personas mirando), `retraso` (milisegundos hasta que sale el resultado, 3000 si no lo dices), `fallo` (código con el que falla la primera orden, por ejemplo `rules_busy`) y `solo=1` (sin controles, para capturas).

`Banco`, en `tools/juegos-banco.mjs`, se usa también desde las pruebas: `tests/juegos.spec.mjs` tiene ejemplos con dedo, teclado y varios tamaños.
