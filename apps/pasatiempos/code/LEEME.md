# Pasatiempos: armazón y contrato

La app son diez pasatiempos para jugar a solas. El armazón pone todo lo que comparten: portada, niveles, reto del día, guardado, reloj, pistas, final, marcas y clasificación. Cada juego escribe solo su tablero.

| Módulo | Da | Para |
| --- | --- | --- |
| `nucleo.js`, `efectos.js` | `Nucleo`, `Sonido`, `Efectos` | los del armazón de juegos (`shared/juegos/LEEME.md`): nodos, arrastrar, teclado, sonidos, animaciones |
| `azar.js` | `Azar` | azar con semilla, días locales, rachas y trabajo a ratos |
| `reloj.js` | `Reloj` | cronómetro con motivos de pausa |
| `guardado.js` | `Guardado` | partidas a medias en `prefs`, con freno de escrituras |
| `marcas.js` | `Marcas` | la colección `marcas` y sus consultas |
| `estilos.js`, `pasatiempos.js` | `Pasatiempos` | pantallas y contrato |

Cada juego tiene dos ficheros. `motor-<id>.js` es lógica pura, sin DOM, que se prueba en Node con cientos de semillas. `juego-<id>.js` es la pantalla y llama a `Pasatiempos.registrar`. Todos los módulos comparten ámbito: envuelve cada fichero en `{ }` y expón, como mucho, un nombre. Un juego sin registrar no sale en ningún sitio.

## Registrar un juego

```js
{
  const { texto } = Nucleo;

  Pasatiempos.registrar('sopa', {
    color: '#2f8f83',
    portada: () => '<rect width="320" height="240" fill="#2f8f83"/>…',
    niveles: [
      { id: 'facil', etiqueta: texto('sopa.n.facil'), detalle: '8 × 8' },
      { id: 'normal', etiqueta: texto('sopa.n.normal'), detalle: '10 × 10' },
    ],
    nivelInicial: 'facil',
    diario: (dia, semana) => (semana > 4 ? 'normal' : 'facil'),
    ayuda: [{ titulo: texto('sopa.ayuda.1.titulo'), texto: texto('sopa.ayuda.1'), figura: () => Nucleo.dibujo('<svg viewBox="0 0 112 112">…</svg>') }],
    async montar(raiz, api) {
      const tablero = await api.trabajar(MotorSopa.crear(api.semilla, api.nivel));
      if (!tablero) return {};
      let halladas = api.estado ?? [];
      const pintar = () => {
        raiz.replaceChildren(dibujarRejilla(tablero, halladas, encontrar));
        api.herramientas([{ id: 'pista', icono: 'idea', etiqueta: texto('p.pista'), cuenta: api.pistas || null, alPulsar: darPista }]);
      };
      const encontrar = (palabra) => {
        halladas = [...halladas, palabra];
        api.guardar(halladas, { progreso: halladas.length / tablero.palabras.length });
        pintar();
        if (halladas.length === tablero.palabras.length) void api.terminar({ ganada: true });
      };
      if (!api.estado) api.guardar(halladas);
      pintar();
      return { redimensionar: pintar, destruir() {}, alAjustar(id, valor) {} };
    },
  });
}
```

`tools/pasatiempos-banco/prueba.js` es un juego entero y mínimo del que copiar.

| Campo | |
| --- | --- |
| `color` | color propio, con contraste suficiente para texto blanco. Llega a todo como `--j` |
| `portada()` | interior de un SVG de 320 × 240. Va suelto en una imagen: sin fuentes propias ni `id` ajenos |
| `niveles` | `{ id, etiqueta, detalle? }`. Los `id` son `peques`, `facil`, `normal`, `dificil` y `experto`: los usa el campo `nivel` de `marcas`. La etiqueta puede ser otra («2 palos») |
| `nivelInicial` | el que sale elegido la primera vez |
| `diario` | nivel del reto, o función `(dia, semana)` con `semana` de 0 (lunes) a 6 |
| `medida` | con qué se ordenan las marcas. Por defecto `{ por: 'tiempo' }`. Admite `{ por: 'puntos', mayorEsMejor, formato: (n) => '' }` |
| `ajustes` | interruptores del menú: `{ id, etiqueta, ayuda?, inicial }` |
| `porIdioma` | el juego depende de las palabras de cada idioma: la partida y la marca apuntan su idioma y la clasificación solo compara a quienes jugaron en el mismo |
| `sinReinicio` | el reto no se puede empezar de nuevo, porque lo ya visto daría ventaja |
| `version` | súbela cuando una partida guardada con el código anterior ya no se pueda seguir. Por defecto, 1 |
| `relojAlJugar` | el reloj no arranca hasta `api.reloj.arrancar()`. Sin esto arranca al acabar `montar` |
| `ayuda` | de 3 a 5 pasos `{ titulo, texto, figura? }`, con figuras de 112 × 112 |
| `montar(raiz, api)` | puede ser asíncrona. Si el estado guardado ya está resuelto, llama a `api.terminar`: la persona se fue durante la animación final. Devuelve `{ redimensionar?, destruir?, alAjustar? }` |

Textos: en `ui` de los tres idiomas, con el prefijo del juego. El armazón lee `<id>.titulo`, `<id>.corto` (bajo la portada) y `<id>.lema` (en la ficha).

## `api`

| | |
| --- | --- |
| `id`, `nivel`, `diario`, `dia` | qué se juega |
| `idioma` | el de la partida, que puede no ser el de la app si se dejó a medias en otro |
| `semilla`, `azar` | texto de la semilla y un azar ya creado con ella: `siguiente()`, `entero(n)`, `entre(a, b)`, `elegir(lista)`, `barajar(lista)`, `probable(p)`. La semilla del reto sale de juego, fecha local y nivel, así que es la misma para toda la familia |
| `estado` | lo último guardado, o `null` si la partida es nueva |
| `fijar(valor)`, `fijo` | lo que no cambia en toda la partida (el tablero generado), guardado una sola vez. Llama a `fijar` antes del primer `guardar` |
| `guardar(estado, { progreso })` | guarda sin apuntar en el historial. `progreso` va de 0 a 1 |
| `apuntar(estado, { progreso })` | igual, y deja el estado anterior para deshacer |
| `puedeDeshacer()`, `deshacer()` | `deshacer` devuelve el estado anterior, ya guardado, o `null` |
| `reloj` | `ms()`, `arrancar()`, `parar()`, `seguir()`. Ya se para solo al ocultar la página, en pausa, con una hoja abierta y mientras se prepara el tablero |
| `pista({ coste })`, `pistas` | cuenta una pista y suma 20 segundos al reloj, o los milisegundos de `coste` |
| `decidir({ ganada, puntos, tiempo })` | la partida ya tiene resultado y falta la animación. Para el reloj, fija la marca y guarda sin esperar. Llámala con el estado final ya guardado |
| `terminar({ ganada, puntos, tiempo, titular, mensaje, detalles, lamina })` | acaba, apunta la marca y enseña el final. `tiempo` (segundos) sale del reloj si no lo das. `detalles` son pares `[rótulo, valor]`. `lamina` es un nodo que sale en el final en lugar de la portada. Espera antes a tu animación de cierre. Si ya llamaste a `decidir`, vale aquel resultado |
| `herramientas(lista)` | barra de botones: `{ id, icono, etiqueta, alPulsar, inactiva?, activa?, cuenta?, primaria? }`. Llámala en cada pintura, que solo cambia lo que toca. De 2 a 5 botones |
| `trabajar(generador, { mensaje })` | ejecuta una función generadora (`function*`) a ratos de 10 ms, con un aviso si tarda. Devuelve su valor, o `null` si la persona se ha ido |
| `ajuste(id)`, `ponerAjuste(id, valor)` | los `ajustes`, que se recuerdan por juego |
| `mensaje(texto, { ms, tono, evita })` | cinta sobre el tablero, leída en voz alta. `tono: 'mal'` en rojo. Con `evita: nodo` se pone donde no lo tape |
| `anunciar(texto)` | solo para lectores de pantalla |
| `hoja`, `confirmar`, `elegir`, `ayuda` | diálogos, que paran el reloj |
| `sonar(nombre)`, `vibrar(pulso)`, `fx` | los de `efectos.js` |
| `el`, `svg`, `dibujo`, `icono`, `texto`, `cuantos` | nodos y textos. `icono` añade a los de `nucleo.js`: `deshacer`, `lapiz`, `goma`, `aspa`, `bloque`, `pala`, `lupa`, `varita`, `estrella`, `fuego`, `calendario`, `rejilla` |

`raiz` es un contenedor de tamaño: mide con `cqw` y `cqh`. En vertical a 360 × 640 mide unos 344 × 506 y en apaisado a 640 × 360, unos 418 × 344. En apaisado, el botón de cerrar de Trebello tapa la esquina de arriba a la derecha: no pongas ahí nada que se toque.

Variables de color, claras y oscuras: `--papel`, `--hoja`, `--hoja-2`, `--tinta`, `--tinta-2`, `--filo`, `--bien`, `--mal`, `--marca` y las del juego, `--j`, `--j-honda`, `--j-clara` (fondo suave) y `--j-tinta` (texto). `--display` es la letra de los títulos. Mete tu estilo con `Nucleo.estilo('sp-estilo', css)` y prefija tus clases. El SDK trae `button:hover`, que gana a una clase sola: usa dos.

## Guardar

- Las partidas a medias van en `prefs`: 4 KiB por valor y 32 KiB por persona entre todos los juegos, con una libre y un reto por juego. Por eso cada partida tiene **1.400 bytes** para su estado. El historial para deshacer usa lo que sobre: se guardan las últimas jugadas que quepan, y con la página abierta están todas (hasta 300).
- Guarda el estado compacto: una cadena mejor que una lista de objetos. El tablero va en `fijar`, para no repetirlo en cada paso del historial. Lo que sale de la semilla no hace falta guardarlo si se genera al momento.
- La primera escritura sale al momento y las siguientes, como mucho una cada 0,9 segundos. Al ocultar o cerrar la página se escribe lo que falte. Pensar sin mover no escribe nada.
- Si `montar` lanza un error, la persona ve un aviso y puede empezar otra. Comprueba lo guardado al leerlo y lanza si no cuadra: es mejor que una mesa rota.
- Cada partida lleva `v`, con el formato del armazón (`FORMATO`) y la `version` del juego. Una partida de otra versión no se abre ni se borra: sale un aviso, y solo se pierde si la persona empieza otra.
- El reto de hace dos días o más se borra al abrir la app. El de ayer y los de fecha posterior se quedan, porque pueden ser de un dispositivo con otra hora.
- «Empezar otra» en un reto conserva el reloj y las pistas.

### Varias pestañas y dispositivos

`Guardado` no escribe valores, apunta cambios. Al ir a escribir lee lo que hay, aplica encima sus cambios y no hace nada si el resultado es igual.

- **Partidas.** `fecha` es la de la última jugada. Si alguien siguió la partida antes de que aquí se empezara a mover, manda la suya y la mesa se pone al día. Si se jugó a la vez en dos sitios, manda la última jugada. El reloj solo se actualiza sobre la misma jugada. Si la partida ya se había guardado y ahora no está, se acabó en otro sitio: la mesa se cierra con un aviso.
- **Ajustes, retos, racha y marcas en espera** se unen: `vistos` suma, los que empiezan por `mejor` se quedan con el mayor y de los demás manda el último cambio.
- **Se relee** al abrir la app, la ficha o una partida y al volver a la página. Si al volver hay una partida abierta, se pregunta siempre al servidor.
- **Sin conexión** no se envía nada. Las escrituras van de una en una, porque Trebello guarda todas las preferencias de una persona juntas y contesta 409 si llegan varias a la vez. Solo al cerrar la página salen todas de golpe. Lo que falla, también con un 409, se conserva y se reintenta solo, y todo sale al volver la conexión.

Trebello guarda en memoria las preferencias de cada pestaña y no se entera de lo que cambian las demás. Lo único que las trae frescas es la respuesta a una escritura, así que para releer se borra la clave `repaso`, que no existe. Quedan estos huecos:

- Una jugada escrita menos de 10 segundos después de la última respuesta del servidor no vuelve a preguntar. Si en ese rato se movió la misma partida en otro sitio, manda la jugada escrita al final.
- Leer y escribir son dos pasos: dos dispositivos que escriben en el mismo instante pueden pisarse.
- Lo que se juega sin conexión vive en la página. Si se cierra antes de que vuelva, se pierde, y la app avisa.

## Generar

El mismo reto tiene que salir igual en todos los dispositivos: limita el trabajo por número de intentos, nunca por tiempo, y no uses `Math.random`, `Math.sin` ni nada que dependa del navegador. Una función generadora cede con `yield` cada pocos milisegundos de trabajo. En las pruebas, `Azar.deUnTiron(generador)` la ejecuta entera.

## Marcas

La colección `marcas` guarda una fila por partida terminada: `juego`, `nivel`, `persona`, `nombre`, `fecha`, `dia` (AAAA-MM-DD, local), `diario`, `ganada`, `tiempo` (segundos), `puntos`, `pistas`, `clave` e `idioma`, que solo llevan los juegos con `porIdioma`.

- La escribe la app de cada persona al terminar. No hay un servidor que arbitre y la ayuda lo dice.
- El rol `jugador` solo puede crear marcas a su nombre y nadie más que el dueño puede cambiarlas o borrarlas. `clave` es única: en los retos sale de día, juego, nivel y persona, así que solo cuenta el primer intento.
- Trebello contesta a una `clave` repetida con un 502 genérico. Por eso, ante un fallo del servidor, la app mira si esa `clave` ya está antes de dejar la marca en espera.
- `decidir` deja la marca firmada dentro de la partida guardada, en `decidida`. Se apunta al terminar, al volver a la portada, al empezar otra o, si la página se cerró en plena animación, al volver a abrir la app cualquier día, con su fecha. La partida sigue en «Continuar» hasta que se ve el final. Al reabrirla, el juego tiene que llamar a `terminar`. La `clave` ya está escrita, así que apuntarla dos veces no la repite.
- La marca entra en `pendientes`, en `prefs`, antes de enviarse, y sale cuando el servidor contesta. Si falla, se reintenta al volver la conexión, al volver a la app, cada minuto y al abrirla.
- La racha solo suma lo que cuenta en la clasificación. Si el reto ya estaba apuntado desde otro sitio, vale ese resultado.
- Cada paquete de la app va en un idioma, así que en `palabradia` y `sopa` la mezcla solo pasa al reinstalar o actualizar en otro. El primer intento del día sigue siendo uno por juego, sea cual sea el idioma. Una partida a medias guarda su tablero o su palabra y se acaba en su idioma; como la lista de palabras del otro ya no está, ahí vale cualquier combinación.
- Con un enlace o un rol sin permiso se juega igual y la app lo avisa.

## Los juegos

**Sudoku.** 6 × 6 en Peques y 9 × 9 en los demás. Solución única siempre. La dificultad es la técnica más avanzada que hace falta: el generador resuelve cada tablero como una persona y descarta los que no llegan o se pasan. Las pistas salen del mismo razonador, así que explican un paso de verdad. «Revisar» y «Pista» suman 20 segundos.

**Nonogramas.** Peques, Fácil y Difícil son dibujos de `dibujos-nonogramas.js` (también en espejo) y salen antes los que faltan en el álbum. Normal y Experto son mosaicos simétricos generados. Todos se resuelven línea a línea, sin suponer nada. Un dibujo nuevo es una lista de filas con una letra por color (`.` es vacío): las pruebas fallan si no se puede resolver o le falta el nombre en algún idioma.

**Buscaminas.** 7 × 9, 8 × 11 y 10 × 14, que en apaisado se giran. El campo se crea con el primer toque, que deja libre su casilla y las de alrededor, y se descarta si en algún momento obliga a adivinar. En el reto el primer claro ya viene abierto, para que el campo sea el mismo para todos. Pisar una mina termina la partida: se guarda al momento y, si alguien se va durante la explosión, la derrota se apunta al volver a abrirla.

**Suma y dobla.** Cada nivel pide una ficha: 256 en 5 × 5, 512, 1024 y 2048 en 4 × 4, y 256 en 3 × 3. Llegar cuenta como superado y se puede seguir sumando puntos. La ficha que sale en cada turno depende solo de la semilla y del número de turno, así que deshacer no cambia la suerte. Se deshace entre 2 y 10 veces según el nivel.

**Parejas.** De 6 a 18 parejas con los dibujos de `dibujos-parejas.js`. Puntos: 100 por pareja, menos 10 por fallo, 30 por pista y 1 por segundo, con un mínimo de 10 por pareja. En Peques se enseñan las cartas al empezar, menos en el reto.

## Banco de pruebas

```
npm run pasatiempos
npm run pasatiempos -- --puerto 5001 --vacio
```

Abre la app sin Trebello, con marcas de mentira y los límites reales de `prefs` y de las consultas. En la dirección: `idioma`, `tema=oscuro`, `acceso=enlace` o `consulta`, `prefs=no`, `plena=no` y `prueba=1` para el juego de ejemplo. En las pruebas, `new BancoDePasatiempos({ vacio, prueba })` da también `marcas`, `prefs` y `cortes` (operaciones que fallan), y `cerrar()` falla si la app hizo una llamada que Trebello no admite.

## Solitarios de cartas

`cartas.js` tiene lo común de los tres motores y `mesa-solitario.js` la pantalla: reparto, arrastre, toque, teclado, pistas, deshacer y cascada final. `juego-klondike.js`, `juego-spider.js` y `juego-cartablanca.js` solo dicen qué motor usan, dónde va cada montón y qué puntúa.

- Una carta es un entero: `carta % 13 + 1` es el valor, `Math.floor(carta / 13) % 4` el palo y `Math.floor(carta / 52)` la copia de la baraja.
- Una jugada es un texto: de dónde sale, a dónde va y cuántas cartas en base 36. `c3c52` pasa dos cartas de la columna 3 a la 5.
- Todos los motores dan `empezar`, `vale`, `mover`, `jugadas`, `ganada`, `resuelta`, `automatica` y `alTocar`. Los estados no se modifican: `mover` devuelve otro.
- Se guarda `{ s, j }`: la semilla y las jugadas, a dos letras cada una. A partir de 400 se añade `b`, un estado intermedio, y se quedan las últimas 200.
- `repartos.js` lista las semillas que se pueden ganar, como saltos en base 36 desde la anterior. Las saca `node tools/juegos-datos/repartos.mjs [lista…]`, que resuelve cada reparto y repite la solución en el motor de la app. Si cambias cómo reparte un motor, hay que volver a sacarlas.

## Palabras

- `palabras-<idioma>.js` lleva `soluciones`, escritas a mano y con tildes, y `aceptadas`, agrupadas por sus primeras letras (`ca:mano` son «cama» y «cano»). Con `aceptadas: null` vale cualquier combinación.
- `node tools/juegos-datos/palabras.mjs es <carpeta>` o `en <carpeta>` rehace `aceptadas` desde el original y conserva las soluciones. Orígenes y licencias, en `LICENCIAS.md`.
- `temas-<idioma>.js` lleva los temas de la sopa, con los mismos `id` en los tres idiomas, y `vetadas`, que no pueden salir por casualidad en la rejilla.
