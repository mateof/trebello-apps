var PreguntasAviso = "Las preguntas de capitales, países, obras y autores salen de Wikidata (https://www.wikidata.org), con licencia CC0. El resto de las preguntas de este bloque son propias de la aplicación.";
var PreguntasComienzos = {
  "a": "¿Quién ",
  "b": "¿Qué ",
  "c": "¿Cuál es la capital de ",
  "d": "¿En qué ",
  "e": "¿De qué país es el ",
  "f": "¿Cuál es el símbolo químico del ",
  "g": "¿A qué mar u océano llega el río ",
  "h": "¿De qué ",
  "i": "¿Cuál es ",
  "j": "¿Cómo se llama ",
  "k": "¿Cuántos ",
  "l": "¿Con qué ",
  "m": "¿Cuántas ",
  "n": "¿A qué ",
  "o": "¿Cómo se ",
  "p": "¿Cuál ",
  "q": "¿Cuánto ",
  "r": "¿A quién ",
  "s": "¿Dónde ",
  "t": "¿Entre qué dos ",
  "u": "¿Sobre qué ",
  "v": "¿De dónde ",
  "w": "¿De quién ",
  "x": "¿Quiénes ",
  "y": "¿Contra "
};
var PreguntasRespuestas = "A Coruña|Francia|Lugo|Ourense|Pontevedra|Italia|Atenas|Brasil|Alemania|Argentina|Ámsterdam|París|Uruguay|Noruega|Roma|Londres|Berlín|Agatha Christie|Pekín|Región de Murcia|Marte|África|Madrid|Verde|Europa|Lisboa|Steven Spielberg|Pedro Almodóvar|Stanley Kubrick|Giuseppe Verdi|El mar Báltico|100|Oceanía|Vincent van Gogh|Bruselas|James Cameron|J. R. R. Tolkien|Herman Melville|Alejandro Dumas|Manuel de Falla|Júpiter|Barcelona|Azul|Saturno|Neptuno|Salvador Dalí|Moscú|Asia|Julio Verne|Mary Shelley|Giacomo Puccini|Ígor Stravinski|El océano Atlántico|Navarra|Sevilla|Pablo Picasso|Grecia|Seúl|Hayao Miyazaki|Quentin Tarantino|Maurice Ravel|Joaquín Rodrigo|Richard Wagner|Castilla y León|México|Reino Unido|Rojo|La corona|Inglaterra|Estados Unidos|Leonardo da Vinci|Portugal|Tokio|Sídney|Río de Janeiro|Helsinki|Antártida|El esloti|Diego Velázquez|Eugène Delacroix|Charles Chaplin|Akira Kurosawa|Luis Buñuel|Umberto Eco|Isabel Allende|Ludwig van Beethoven|Camille Saint-Saëns|El mar Mediterráneo|El mar Negro|El mar Caspio|Asturias|Suecia|Irlanda|Canadá|Dubái|Amarillo|Miguel Ángel|Estambul|Milán|Teherán|Toronto|El real|El franco|Edvard Munch|Rembrandt|El Bosco|Jan van Eyck|Roberto Benigni|Robert Zemeckis|Rudyard Kipling|Victor Hugo|Charles Dickens|Ray Bradbury|Charlotte Brontë|Johann Strauss (hijo)|Wolfgang Amadeus Mozart|Gioachino Rossini|Robert E. Howard|Granada|El violín|El caballo|España|Claude Monet|Múnich|Estocolmo|Montevideo|Varsovia|Ankara|Zagreb|Praga|Maputo|La Valeta|Kabul|América del Sur|América del Norte|El sol|El séquel|Francisco de Goya|René Magritte|Henri Rousseau|Pierre-Auguste Renoir|Peter Jackson|Christopher Nolan|Guillermo del Toro|John G. Avildsen|Jean-Pierre Jeunet|Víctor Erice|Lewis Carroll|Bram Stoker|William Shakespeare|Daniel Defoe|George Orwell|Jane Austen|Suzanne Collins|Jonathan Swift|León Tolstói|Mark Twain|Michael Ende|Lope de Vega|Camilo José Cela|J. D. Salinger|Aldous Huxley|Serguéi Prokófiev|Modest Músorgski|George Gershwin|Montreal|Alemania Federal|El mar Arábigo|El mar del Norte|Suiza|Andalucía|Australia|Johnston McCulley|Andrea Camilleri|G. K. Chesterton|Cracovia|El Teide|Venus|Marie Curie|En tenis|En Japón|En China|Copenhague|Dakar|Santiago|Brasilia|Ottawa|Bangkok|Hanói|Bucarest|Rabat|Casablanca|Vilna|Tallin|Islamabad|El rublo|El dírham|El Greco|Sandro Botticelli|Georges Seurat|Édouard Manet|Artemisia Gentileschi|Ridley Scott|Alfred Hitchcock|Martin Scorsese|Federico Fellini|Bong Joon-ho|Billy Wilder|Michael Curtiz|Jonathan Demme|David Fincher|Sergio Leone|David Lean|Astrid Lindgren|Fiódor Dostoievski|Robert Louis Stevenson|Julio Cortázar|Antonio Vivaldi|Piotr Chaikovski|Gustav Holst|Melbourne|Países Bajos|Aragón|Comunidad de Madrid|Finlandia|J. M. Barrie|Carlo Collodi|Venecia|Abu Dabi|En Sevilla|La guitarra|El piano|Rosalía de Castro|En Grecia|En Italia|Mercurio|En natación|En judo|La flauta|El tambor|Quino|En Egipto|Viena|Canberra|Buenos Aires|La Habana|Dublín|Budapest|Argel|Nairobi|Caracas|Belgrado|Sofía|Liubliana|Skopie|Nicosia|Katmandú|Damasco|Luanda|Tiflis|Ereván|La rupia|La lira|El yuan|El forinto|La grivna|El guaraní|Azufre|Níquel|Cobalto|Johannes Vermeer|Grant Wood|Paul Cézanne|Caspar David Friedrich|Brueghel el Viejo|Tim Burton|Alejandro Amenábar|Clint Eastwood|Orson Welles|Roman Polanski|Miguel de Cervantes|Gabriel García Márquez|Juan Ramón Jiménez|Dante Alighieri|Oscar Wilde|Federico García Lorca|Albert Camus|Henrik Ibsen|F. Scott Fitzgerald|Gustave Flaubert|Georges Bizet|Edvard Grieg|Turquía|Egipto|Ucrania|Cataluña|Galicia|Castilla-La Mancha|País Vasco|Ian Fleming|Edgar Rice Burroughs|Jim Davis|Arturo Pérez-Reverte|Stieg Larsson|Georges Simenon|Dashiell Hammett|Nueva York|Kuala Lumpur|Seattle|El Ebro|El Tajo|En Madrid|La gaita|El 25 de julio|Ferrol|Isaac Peral|Naranja|De Japón|De Tailandia|De México|De Grecia|De Cuba|La jirafa|El zorro|El león|El murciélago|Hidrógeno|Albert Einstein|Isaac Newton|Louis Pasteur|En baloncesto|En fútbol|En ciclismo|La trompeta|Galileo Galilei|En Francia|San Petersburgo|Bogotá|Reikiavik|Bagdad|Bratislava|Adís Abeba|Astaná|Kingston|Asunción|Managua|El baht|El quetzal|El dong|Nitrógeno|Uranio|Potasio|Aluminio|Estaño|Manganeso|Titanio|Frida Kahlo|Rafael|John Constable|George Lucas|Vittorio De Sica|Mario Camus|Ingmar Bergman|Carlos Ruiz Zafón|Dan Brown|Patrick Süskind|Voltaire|Giovanni Boccaccio|Vladimir Nabokov|Ernest Hemingway|Benito Pérez Galdós|Juan Rulfo|Nikolái Rimski-Kórsakov|Georg Friedrich Händel|Atlanta|El golfo de Bengala|El mar Adriático|Bélgica|Extremadura|Corea del Sur|Arthur Conan Doyle|Charles M. Schulz|Hergé|Hugo Pratt|Morris|Maurice Leblanc|Patricia Highsmith|San Francisco|Florencia|Blanca|Platón|Aristóteles|En Turquía|Nueva Zelanda|Mónaco|Sócrates|En esgrima|El Ratoncito Pérez|Con lentejas|De Asturias|En Valencia|En Toledo|El Mulhacén|El Aneto|El Duero|El Miño|En Barcelona|En Málaga|En Cádiz|En Asturias|Felipe II|Alfonso X|Rocinante|El 12 de octubre|El 17 de mayo|Con Portugal|Con Francia|Con Andorra|Con Marruecos|Con chocolate|El saxofón|Una estrella de mar|En A Coruña|Eduardo Pondal|Emilia Pardo Bazán|Con almendras|Un reloj|María Moliner|Clara Campoamor|Isabel II|Severo Ochoa|Juan de la Cierva|En verano|En otoño|En primavera|Con harina|Con miel|El plátano|La fresa|Una regla|De Italia|De Francia|De Brasil|De Portugal|El hierro|La abeja|El camello|El elefante|El canguro|La cebra|El avestruz|El tiburón blanco|Con las manos|El corazón|El estómago|El pulmón|Oxígeno|Charles Darwin|Alan Turing|Un anillo|Spider-Man|Iron Man|En un barco|La Palma de Oro|El Oso de Oro|Sigourney Weaver|Jodie Foster|Stan Laurel|Buster Keaton|Harold Lloyd|La de oro|La de plata|La de bronce|Un casco|Una gorra|Una corona|Roland Garros|Wimbledon|El Abierto de Australia|El Abierto de EE. UU.|Óscar Pereiro|El Celta de Vigo|El Deportivo|Elton John|Rocío Jurado|La batería|En castillos|Los dinosaurios|En México|Los romanos|Los griegos|Los egipcios|Los vikingos|Los incas|Los mayas|Los olmecas|Hernán Cortés|Vasco da Gama|Francisco Pizarro|Neil Armstrong|Buzz Aldrin|Martín Lutero|En España|El Cairo|Wellington|Wolframio|Hans Holbein el Joven|Francis Ford Coppola|Giuseppe Tornatore|Fritz Lang|Antoine de Saint-Exupéry|Ken Follett|Franz Kafka|Emily Brontë|Samuel Beckett|Pedro Calderón de la Barca|Pierre Choderlos de Laclos|Jacques Offenbach|Los Ángeles|Ciudad de México|Islandia|Raymond Chandler|Alexander Fleming|Apolo 11|La rodilla|El hombro|El oxígeno|De calcio|De nitrógeno|De América|De África|Un perro|Un ratón|El hígado|La Tierra|El guepardo|En Australia|En Sudáfrica|De la India|El húngaro|El francés|El Kilimanjaro|En Alemania|En Rusia|Martin Luther King|El Mont Blanc|El Everest|El de Magallanes|De Queen|El clarinete|Muhammad Ali|George Foreman|Niki Lauda|Romário|El ciclismo|En Angola|San Marino|Luxemburgo|Liechtenstein|De Suecia|Catalina de Aragón|Julio César|El marco|De piedra|Los fenicios|Nelson Mandela|Abraham Lincoln|Thomas Jefferson|En Atenas|En Esparta|María Antonieta|Catalina de Médici|En Austria|En los Estados Unidos|En Trafalgar|En Lepanto|Vasco Núñez de Balboa|Francisco de Orellana|Córdoba|Un zorro|Audrey Hepburn|En rugby|En críquet|En tiro con arco|De China|Carl Lewis|Emil Zátopek";
var Preguntas = `
cas0h|b~se comen en España con cada campanada de Nochevieja|Uvas|Cerezas|Castañas|Aceitunas
|m~uvas se comen en Nochevieja|12|10|7|24
|a~trae regalos en España la noche del 5 de enero|Los Reyes Magos|~b1|El hada madrina|El conejo de Pascua
cas0a|a~deja una moneda cuando se te cae un diente en España|~b1|El gato con botas|El lobo feroz|El pato Donald
cas1c|l~se hace el gazpacho andaluz|Con tomate|Con calabaza|~b2|Con zanahoria
cas0c|l~dos ingredientes se hace siempre la tortilla española|Huevo y patata|Pan y queso|Arroz y pollo|Harina y miel
cas1g|h~comunidad es típica la paella|De la Comunitat Valenciana|De Galicia|~b3|De Extremadura
|d~ciudad se celebran las Fallas|~b4|~6d|En Bilbao|En Zaragoza
|d~ciudad se corren los encierros de San Fermín|En Pamplona|En Burgos|En Logroño|~b5
cas2g|b~se lanzan en la fiesta de Buñol|Tomates|Harina|Naranjas|Huevos
cas1g|i~la montaña más alta de España|~4w|~b6|~b7|El Naranjo de Bulnes
cas2g|i~la montaña más alta de la península ibérica|~b6|~4w|~b7|El Veleta
cas1g|i~el río más largo que discurre solo por España|~8l|~8m|~b8|~b9
cas2g|b~río pasa por Sevilla|El Guadalquivir|El Guadiana|~8l|~8m
|b~río pasa por Zaragoza|~8l|~b8|El Júcar|El Segura
|m~comunidades autónomas tiene España|17|15|19|50
|m~provincias tiene España|50|17|48|52
cas3h|d~año se aprobó la Constitución española actual|1978|1931|1975|1986
|d~año entró España en la Comunidad Económica Europea|1986|1975|1992|1999
cas2g|d~ciudad fue la Exposición Universal de 1992|~6d|~ba|~8n|~b4
cas1a|b~arquitecto diseñó la Sagrada Familia|Antoni Gaudí|Santiago Calatrava|Rafael Moneo|Le Corbusier
cas2g|d~ciudad está la Mezquita con arcos rojos y blancos|En Córdoba|En Granada|~bb|~b5
cas1g|d~ciudad está el acueducto romano más famoso de España|En Segovia|~bc|En Oviedo|En Murcia
cas2g|d~comunidad está la cueva de Altamira|En Cantabria|~bd|En Navarra|En Aragón
|d~ciudad están las Casas Colgadas|En Cuenca|En Ronda|En Ávila|En Soria
|b~ciudad española conserva entera su muralla medieval|Ávila|~m|Bilbao|Málaga
cas1g|n~archipiélago pertenece Tenerife|A las Canarias|A las Baleares|A las Cíes|A las Azores
|p~de estas islas está en las Baleares|Menorca|La Palma|Lanzarote|La Gomera
cas2g|i~la isla más grande de España|Mallorca|Tenerife|Fuerteventura|Ibiza
|b~es un «silbo gomero»|Un lenguaje silbado|Un queso|Un baile|Un viento
|v~es típica la fabada|~b3|De Murcia|De Andalucía|De Canarias
|h~isla es típica la ensaimada|De Mallorca|De Tenerife|De Lanzarote|De La Palma
cas1e|b~instrumento acompaña casi siempre al flamenco|~6e|~3b|~8o|~6f
cas3h|b~rey mandó construir el monasterio de El Escorial|~be|Carlos III|~bf|Fernando VII
|b~rey tenía el apodo de «el Sabio»|~bf|~be|Carlos I|Pedro I
cas1h|x~eran los Reyes Católicos|Isabel y Fernando|Carlos e Isabel|Felipe y María|Juana y Felipe
cas1a|o~llamaba el caballo de don Quijote|~bg|Babieca|Pegaso|Bucéfalo
|a~era el escudero de don Quijote|Sancho Panza|El Lazarillo|El Cid|Juan Tenorio
cas2a|o~llamaba el caballo del Cid|Babieca|~bg|Tornado|Platero
cas1a|l~confundió don Quijote los molinos de viento|Con gigantes|Con dragones|Con castillos|Con árboles
cas0g|h~colores es la bandera de España|Roja y amarilla|Azul y blanca|Verde y roja|Blanca y negra
|c~España|~m|~15|~1i|Valencia
cas2h|b~día es la fiesta nacional de España|~bh|El 6 de diciembre|El 2 de mayo|~8p
cas1g|c~Galicia|Santiago de Compostela|~0|Vigo|~2
cas0g|m~provincias tiene Galicia|4|3|5|8
cas1h|b~día se celebra el Día de Galicia|~8p|~bi|~bh|El 1 de noviembre
|b~día se celebran las Letras Gallegas|~bi|~8p|El 23 de abril|El 24 de junio
cas2h|r~se dedicó el primer Día de las Letras Gallegas, en 1963|A Rosalía de Castro|A Castelao|A Curros Enríquez|A Emilia Pardo Bazán
cas1g|j~la torre romana de A Coruña que es un faro|Torre de Hércules|Torre del Oro|Torre de Breogán|Torre de Belém
|b~ciudad gallega está rodeada por una muralla romana completa|~2|Vigo|~8q|~3
cas2g|b~ciudad gallega es famosa por sus aguas termales|~3|~0|~8q|~4
cas1h|b~fruto se asa en las fiestas del magosto|La castaña|La nuez|La bellota|La avellana
cas1g|i~el río más largo de Galicia|~b9|El Sil|El Ulla|El Tambre
cas2g|l~país hace frontera el Miño en su último tramo|~bj|~bk|~bl|~bm
cas1c|b~crustáceo se arranca de las rocas en la Costa da Morte|El percebe|El camarón|El bogavante|La cigala
cas0c|b~animal se come «á feira», con aceite y pimentón|El pulpo|El cerdo|La sardina|El pollo
cas1c|l~se hace la tarta de Santiago|Con almendra|~bn|Con manzana|Con limón
cas1g|b~pimientos «unos pican y otros no»|Los de Padrón|Los del Piquillo|Los de Gernika|Los de Espelette
cas1e|b~instrumento es típico de la música gallega|~8o|~bo|El arpa|El banjo
cas1g|¿A dónde lleva el Camino de Santiago|A la catedral de Santiago|A la Sagrada Familia|A la Alhambra|A la catedral de Burgos
cas1h|b~símbolo llevan los peregrinos del Camino de Santiago|Una concha de vieira|~bp|Una pluma de águila|Una hoja de roble
cas2h|j~el incensario gigante de la catedral de Santiago|Botafumeiro|Berenguela|Pórtico|Obradoiro
cas3a|a~esculpió el Pórtico de la Gloria|El maestro Mateo|Gregorio Fernández|El maestro Esteban|Alonso Berruguete
cas2g|¿Frente a qué ciudad están las islas Cíes|Frente a Vigo|Frente a Ferrol|Frente a A Coruña|Frente a Ribadeo
|d~provincia está la playa de As Catedrais|En Lugo|~bq|En Pontevedra|~bd
|b~cabo gallego creían los romanos que era el fin del mundo|Fisterra|Ortegal|Estaca de Bares|Vilán
cas2a|b~autor gallego escribió y dibujó «Cousas da vida»|Castelao|Celso Emilio Ferreiro|Manuel Rivas|~br
cas3a|a~escribió la letra del himno gallego|~br|~6g|Curros Enríquez|Ramón Cabanillas
|a~escribió «Los pazos de Ulloa»|~bs|~6g|Concepción Arenal|Carmen Laforet
cas1h|j~a las brujas en Galicia|Meigas|Mouras|Lavandeiras|Xanas
cas2h|b~es un hórreo|Un granero sobre pilares|Un molino de agua|Un horno de pan|Un puente de piedra
|b~personajes del carnaval de Verín llevan cencerros|Los cigarróns|Los peliqueiros|Las pantallas|Los boteiros
cas2g|j~el carnaval en gallego|Entroido|Magosto|Samaín|Romaría
cas1g|b~mar baña la costa de Asturias|El Cantábrico|El Mediterráneo|El Báltico|El de Alborán
|b~se bebe en Asturias escanciando desde lo alto|Sidra|Horchata|Vino tinto|Leche merengada
|l~se hace la horchata valenciana|Con chufas|~bt|Con arroz|Con avena
cas2g|b~ciudad celebra la Tamborrada el 20 de enero|San Sebastián|Santander|Gijón|Huelva
cas1h|b~se regala con un libro el día de Sant Jordi|Una rosa|Una vela|~bu|Una naranja
cas2a|b~famoso museo de arte de Madrid se abrió en 1819|El Prado|El Reina Sofía|El Thyssen|El Sorolla
cas2c|b~animal protegido vive en Doñana y tiene pinceles en las orejas|El lince ibérico|El oso pardo|El lobo ibérico|El gato montés
cas3c|b~científica gallega fue pionera en el estudio del plancton marino|Ángeles Alvariño|Margarita Salas|~bv|~bw
cas2h|a~defendió en 1931 el voto de las mujeres en España|~bw|~bv|~bs|~bx
cas3c|a~ganó el Nobel de Medicina en 1906 por estudiar las neuronas|Santiago Ramón y Cajal|~by|Gregorio Marañón|~8r
|a~inventó el autogiro, antecesor del helicóptero|~bz|~8r|Leonardo Torres Quevedo|Narcís Monturiol
cas2c|a~diseñó un submarino eléctrico botado en Cádiz en 1888|~8r|~bz|~by|Blas de Lezo
cas1g|k~kilómetros mide aproximadamente la península de este a oeste|Unos 1000|Unos 100|Unos 5000|Unos 20 000
dia0a|b~color sale al mezclar azul y amarillo|~n|~8s|Morado|Marrón
|b~color sale al mezclar rojo y amarillo|~8s|~n|Morado|Gris
|b~color sale al mezclar rojo y blanco|Rosa|~n|~8s|~16
dia0c|k~días tiene una semana|7|5|10|12
|k~meses tiene un año|12|10|7|24
|b~día va después del jueves|El viernes|El miércoles|El sábado|El lunes
|k~minutos tiene una hora|60|30|~v|24
|m~horas tiene un día|24|12|60|10
|b~mes va después de marzo|Abril|Febrero|Mayo|Enero
|En España, ¿en qué estación del año hace más calor|~c0|En invierno|~c1|~c2
|d~estación se les caen las hojas a muchos árboles|~c1|~c2|~c0|En ninguna
|h~color tiene que estar el semáforo para poder cruzar|~n|~1u|~2n|~16
|l~se hace el queso|Con leche|Con huevos|~c3|~c4
|l~se hace el pan|~c3|~c4|Con queso|~bn
|h~fruta salen las pasas|De la uva|Del plátano|De la sandía|Del limón
|b~fruta es amarilla y se pela con la mano|~c5|~c6|La sandía|La uva
|b~usamos para ver la hora|~bu|~c7|Un termómetro|Una brújula
|¿Para qué sirve un termómetro|Para medir la temperatura|Para medir el peso|Para ver las estrellas|Para cortar papel
|m~ruedas tiene un triciclo|3|2|4|6
dia0d|m~ruedas tiene una bicicleta|2|1|3|4
dia0c|k~colores se dice que tiene el arcoíris|7|5|10|12
|a~apaga los incendios|Los bomberos|Los carteros|Los panaderos|Los pintores
|a~cura a los animales|El veterinario|El dentista|El arquitecto|El piloto
|s~se guardan los helados para que no se derritan|En el congelador|En el horno|En el armario|En la lavadora
|q~es 5 + 3|8|7|9|6
|q~es 10 − 4|6|5|7|4
|q~es 3 × 4|12|7|9|14
|i~el doble de 6|12|8|10|16
|k~lados tiene un triángulo|3|4|5|6
|m~cosas hay en una docena|12|6|10|20
|b~hay que ponerse en el coche antes de arrancar|El cinturón|El casco|El bañador|El paraguas
dia1c|k~días tiene un año bisiesto|366|365|364|360
|k~años son un siglo|~v|10|50|1000
|k~gramos son un kilo|1000|~v|10|500
|¿A cuántos grados Celsius hierve el agua al nivel del mar|A 100|A 50|A 80|A 150
dia1e|m~cartas tiene una baraja francesa sin comodines|52|40|48|54
|¿Cuáles son los palos de la baraja española|Oros, copas, espadas y bastos|Picas, corazones, rombos y tréboles|Soles, lunas, copas y picas|Oros, picas, copas y rombos
|m~casillas tiene un tablero de ajedrez|64|32|81|~v
|En ajedrez, ¿qué pieza se mueve en forma de L|~3c|El alfil|La torre|La dama
dia1c|q~suman las caras opuestas de un dado|7|6|8|9
dia1g|h~país es típico el sushi|~8t|~8u|~8v|~8w
|h~país es típica la pizza|~c8|~8w|~c9|De Turquía
|h~país son típicos los tacos|~8v|~ca|~cb|~8x
dia2c|l~se hace el hummus|Con garbanzos|~b2|Con berenjena|Con judías
|l~se hace el guacamole|Con aguacate|Con pepino|Con guisantes|Con kiwi
|h~planta se saca el chocolate|Del cacao|Del café|De la vainilla|De la caña
dia2g|d~país nació el queso feta|~6h|En Suiza|~6i|En Dinamarca
dia2c|b~metal líquido había en los termómetros antiguos|El mercurio|El plomo|~cc|La plata
dia2h|b~día se celebra el Día Internacional de la Mujer|El 8 de marzo|El 1 de mayo|El 14 de febrero|El 25 de abril
dia2c|k~ceros tiene un millón|6|5|7|9
nat0|b~animal hace la miel|~cd|La hormiga|La mariposa|La mosca
|m~patas tiene una araña|8|6|4|10
|b~animal tiene el cuello más largo|~8y|~ce|~3c|~cf
|d~se convierte una oruga|En mariposa|En araña|En lombriz|En libélula
|d~se convierte un renacuajo|En rana|En pez|En serpiente|En lagarto
|b~animal lleva a su cría en una bolsa|~cg|El conejo|~8z|El oso
|j~la cría de la vaca|Ternero|Potro|Cordero|Lechón
|j~la cría de la oveja|Cordero|Ternero|Cabrito|Potro
|b~come un panda|Bambú|Pescado|Hormigas|Miel
|s~viven los pingüinos emperador|En la Antártida|En el Polo Norte|En el desierto|En la selva
|b~animal es el rey de la selva en los cuentos|~90|El tigre|El lobo|El mono
|b~animal tiene trompa|~cf|El rinoceronte|El hipopótamo|El cocodrilo
|b~animal tiene rayas blancas y negras|~ch|~8y|El leopardo|El ciervo
|b~necesitan las plantas para vivir|Agua y luz|Leche y pan|Sal y arena|Humo y frío
|b~parte de la planta está bajo tierra|La raíz|La flor|La hoja|El fruto
|h~árbol salen las bellotas|Del roble|Del pino|Del manzano|De la palmera
|b~animal duerme colgado boca abajo|~91|El búho|El gato|La tortuga
nat1|b~ave no vuela y corre muy rápido|~ci|El cisne|El buitre|La gaviota
|b~es un delfín|Un mamífero|Un pez|Un reptil|Un anfibio
|b~animal cambia de color para camuflarse o comunicarse|El camaleón|~cg|~ch|El erizo
|b~animal guarda grasa en las jorobas|~ce|El búfalo|~3c|La llama
|m~jorobas tiene un dromedario|1|2|3|0
|b~comen los koalas|Hojas de eucalipto|Bambú|Peces|Insectos
|i~el mamífero que vuela de verdad|~91|La ardilla voladora|El colugo|El delfín
|b~dinosaurio tenía tres cuernos en la cabeza|El tricerátops|El tiranosaurio|El diplodocus|El velocirráptor
nat2|b~insecto produce la seda|El gusano de seda|~cd|La cigarra|El grillo
|i~el pez más grande del mundo|El tiburón ballena|~cj|El atún rojo|La manta raya
|i~el ave más pequeña del mundo|El colibrí zunzuncito|El gorrión|El petirrojo|El jilguero
|b~caballito de mar lleva los huevos en su bolsa|El macho|La hembra|Los dos|Ninguno
|b~árboles son los más altos del mundo|Las secuoyas|Los olivos|Las palmeras|Los cedros
|i~el único continente sin hormigas nativas|La Antártida|~w|~o|América
|b~mamífero pone huevos|El ornitorrinco|~91|La nutria|El castor
nat3|k~ojos simples y compuestos tiene en total una abeja|5|2|4|8
|h~se alimentan sobre todo las ballenas azules|De kril|De atunes|De focas|De algas
cie0|b~estrella nos da luz y calor|El Sol|La Luna|~4x|La estrella polar
|d~se convierte el agua cuando se congela|En hielo|En vapor|En sal|En nubes
|l~parte del cuerpo olemos|Con la nariz|Con los ojos|Con las orejas|~ck
|k~dedos tienes entre las dos manos|10|5|8|20
|d~planeta vivimos|En la Tierra|En Marte|En Júpiter|En Venus
|b~planeta tiene los anillos más llamativos|~17|~k|~4x|~6j
|b~órgano bombea la sangre|~cl|El cerebro|~cm|~cn
|b~atrae un imán|~cc|La madera|El papel|El plástico
|l~parte del cuerpo pensamos|Con el cerebro|Con el corazón|Con el estómago|Con los pulmones
cie1|b~planeta se conoce como el planeta rojo|~k|~4x|~17|~18
|i~la fórmula del agua|H₂O|CO₂|O₂|NaCl
|b~gas necesitamos respirar para vivir|~co|Helio|Metano|~92
|q~tarda la Tierra en dar una vuelta al Sol|Un año|Un día|Un mes|Una semana
cie2|a~ganó el Nobel en dos ciencias distintas, Física y Química|~4y|~93|Niels Bohr|~94
|b~científico propuso la teoría de la evolución por selección natural|~cp|~94|~95|Nikola Tesla
|b~instrumento mide los terremotos|El sismógrafo|El barómetro|El altímetro|El higrómetro
|b~grupo sanguíneo es el donante universal de glóbulos rojos|0 negativo|AB positivo|A positivo|B negativo
cie3|l~cifras empieza el número pi|3,1415|3,1614|3,1145|3,4115
|b~partícula del átomo tiene carga negativa|El electrón|El protón|El neutrón|El fotón
|r~se atribuye el primer programa para una máquina de calcular|Ada Lovelace|~cq|Grace Hopper|Blaise Pascal
cin0|j~el muñeco vaquero de «Toy Story»|Woody|Buzz|Rex|Slinky
|b~clase de pez es Nemo|Un pez payaso|Un tiburón|Un pez globo|Una sardina
|j~el muñeco de nieve de «Frozen»|Olaf|Sven|Kristoff|Hans
|b~le crece a Pinocho cuando miente|La nariz|Las orejas|Los pies|El pelo
|b~perdió Cenicienta en el baile|Un zapato|~cr|~1v|Un guante
|k~enanitos acompañan a Blancanieves|7|5|3|9
|h~color es Shrek|~n|~16|~1u|~2n
|a~se comió a la abuela de Caperucita|El lobo|El oso|~8z|El cazador
|l~material hizo su casa el cerdito más trabajador|Con ladrillos|Con paja|Con madera|Con papel
|j~el león que será rey en «El rey león»|Simba|Scar|Timón|Pumba
cin1|d~se transforma la carroza de Cenicienta a medianoche|En calabaza|En ratón|En manzana|En piedra
|n~colegio de magia va Harry Potter|A Hogwarts|A Beauxbatons|A Durmstrang|A Narnia
|a~es el padre de Luke Skywalker|Darth Vader|Obi-Wan Kenobi|Han Solo|Yoda
|h~color es la piel de los na'vi en «Avatar»|~16|~n|Roja|Morada
|b~superhéroe es en realidad Bruce Wayne|Batman|Superman|~cs|~ct
|b~superhéroe es en realidad Peter Parker|~cs|Batman|Thor|Hulk
|d~casa vive Bob Esponja|En una piña|En una concha|En una calabaza|~cu
|b~hay que tirar al fuego en «El señor de los anillos»|El anillo único|La espada rota|La corona del rey|El mapa del enano
|b~estatuilla dorada entrega la Academia de Hollywood|El Óscar|El Goya|~cv|~cw
cin2|o~llaman los premios del cine español|Goya|Óscar|César|BAFTA
|o~llaman los premios del audiovisual gallego|Mestre Mateo|Goya|Gaudí|Feroz
|d~ciudad se entrega la Palma de Oro|En Cannes|En Venecia|En Berlín|En San Sebastián
|b~premio da el festival de San Sebastián a la mejor película|La Concha de Oro|El León de Oro|~cw|~cv
|b~actriz fue Leia en «La guerra de las galaxias»|Carrie Fisher|~cx|Meryl Streep|~cy
|a~interpretó a Indiana Jones en «En busca del arca perdida»|Harrison Ford|Sean Connery|Mel Gibson|Tom Hanks
|b~actriz española ganó el Óscar por «Vicky Cristina Barcelona»|Penélope Cruz|Carmen Maura|Maribel Verdú|Victoria Abril
cin3|a~es el Gordo de «El Gordo y el Flaco»|Oliver Hardy|~cz|~d0|~d1
|b~hermanos hicieron una famosa proyección de cine en París en 1895|Los Lumière|Los Marx|Los Grimm|Los Wright
|b~palabra susurra Kane al morir en «Ciudadano Kane»|Rosebud|Xanadu|Susan|Charles
dep0|l~parte del cuerpo no se puede tocar el balón en fútbol|~ck|Con los pies|Con la cabeza|Con el pecho
|d~deporte se mete el balón en una canasta|~96|~97|~4z|~6k
|b~medalla gana quien queda primero|~d2|~d3|~d4|La de hierro
|d~deporte se usa una raqueta y una red en el medio|~4z|~97|~6l|~98
|b~lleva un ciclista en la cabeza para protegerse|~d5|~d6|~d7|Un gorro de lana
dep1|¿Cada cuántos años se celebran los Juegos Olímpicos de verano|Cada 4|Cada 2|Cada 5|Cada 10
|k~aros tiene el símbolo olímpico|5|4|6|7
|k~jugadores de cada equipo hay en pista en baloncesto|5|6|7|11
|k~puntos vale un triple en baloncesto|3|1|2|4
|h~color es el maillot del líder del Tour de Francia|~2n|~1u|Rosa|~n
dep2|h~color es el maillot del líder del Giro de Italia|Rosa|~2n|~1u|~16
|a~marcó el gol de España en la final del Mundial de 2010|Andrés Iniesta|David Villa|Fernando Torres|Xavi Hernández
|b~selección ganó el Mundial femenino de fútbol de 2023|~3d|~1w|~1x|~8
dep1|b~torneo ganó Rafa Nadal 14 veces|~d8|~d9|~da|~db
dep2|d~superficie se juega Wimbledon|En hierba|En tierra batida|En pista dura|En moqueta
|k~kilómetros tiene una maratón, más o menos|42|21|50|~v
|e~velocista Usain Bolt|De Jamaica|De Estados Unidos|De Kenia|~8x
|d~deporte destacó Michael Phelps|~6k|En atletismo|En remo|En gimnasia
|b~gallego fue cinco veces campeón del mundo de triatlón|Javier Gómez Noya|David Cal|~dc|Iván Raña
dep3|d~deporte ganó cinco medallas olímpicas el gallego David Cal|En piragüismo|En vela|En remo|~98
dep2|b~equipo juega en el estadio de Balaídos|~dd|~de|El Racing de Ferrol|El Lugo
|b~equipo juega en el estadio de Riazor|~de|~dd|El Compostela|El Pontevedra
dep3|d~año ganó la Liga el Deportivo de La Coruña|2000|1994|1996|2004
|k~jugadores saca al campo un equipo de rugby union|15|11|13|7
dep2|k~jugadores hay en pista en un equipo de voleibol|6|5|7|11
dep3|d~país nació el judo|~50|~51|En Corea del Sur|En Brasil
art0|m~cuerdas tiene una guitarra española|6|4|5|8
|b~instrumento tiene teclas blancas y negras|~6f|~6m|~6n|~6e
|b~nota va después de do, re, mi|Fa|Sol|La|Si
|b~instrumento se toca con baquetas|~6n|~99|~3b|~6m
art1|b~pintor se cortó parte de una oreja|~x|~1j|~19|~3e
|d~ciudad nació Pablo Picasso|~bb|~ba|~6d|~8n
art1e|h~ciudad inglesa eran The Beatles|De Liverpool|De Londres|De Mánchester|De Bristol
|a~fue el cantante de Queen|Freddie Mercury|David Bowie|~df|Mick Jagger
|n~cantante llamaban «el rey del pop»|Michael Jackson|Elvis Presley|Prince|Stevie Wonder
|h~país es la cantante Shakira|De Colombia|~8v|De Argentina|~8x
art2e|b~cantante compuso y grabó primero «Un ramito de violetas»|Cecilia|Mari Trini|~dg|Massiel
|b~grupo gallego cantaba «Miña terra galega»|Siniestro Total|Os Resentidos|Golpes Bajos|Luar na Lubre
|b~instrumento toca Carlos Núñez|~8o|~6f|~3b|~dh
|b~cantante ganó Eurovisión en 1968 con «La, la, la»|Massiel|Salomé|Karina|~dg
art2|b~compositor siguió creando música después de quedarse sordo|Beethoven|Mozart|Vivaldi|Chopin
|l~movimiento se relaciona a Claude Monet|El impresionismo|El cubismo|El surrealismo|El barroco
|a~esculpió el «David» de mármol que está en Florencia|~2o|~1y|Rodin|Botticelli
art3|a~esculpió «El pensador»|Auguste Rodin|~2o|Bernini|Donatello
art1|En el cuento, ¿qué usó Hansel para marcar el camino la segunda vez|Migas de pan|Piedras blancas|Hojas secas|Caramelos
|b~detective creó Arthur Conan Doyle|Sherlock Holmes|Hércules Poirot|Miss Marple|Maigret
|j~el perro de Tintín|Milú|Idéfix|Snoopy|Pluto
|b~galo se cayó en la marmita de poción cuando era pequeño|Obélix|Astérix|Panorámix|Abraracúrcix
|a~dibujó a Mortadelo y Filemón|Francisco Ibáñez|~6o|Jan|Escobar
his0|s~pintaban animales las personas de la prehistoria|En cuevas|~di|En barcos|En iglesias
|a~vivía en los castillos de la Edad Media|Los nobles y los reyes|~dj|Los astronautas|Los robots
|d~país construyeron los faraones las pirámides de Guiza|~6p|~dk|~6h|~51
his1|d~año llegó Cristóbal Colón a América|1492|1392|1592|1789
|o~llamaban las tres naves de Colón|La Pinta, la Niña y la Santa María|La Trinidad, la Victoria y la Concepción|La Niña, la Victoria y la Santa Ana|La Pinta, la Trinidad y la Santiago
|b~escritura usaban los antiguos egipcios en sus templos|Jeroglíficos|Runas|Letras latinas|Ideogramas chinos
|b~pueblo construyó el Coliseo|~dl|~dm|~dn|~do
|b~pueblo construyó Machu Picchu|~dp|~dq|Los aztecas|~dr
his2|d~año cayó el Muro de Berlín|1989|1961|1975|1999
|a~completó la primera vuelta al mundo tras morir Magallanes|Juan Sebastián Elcano|~ds|~dt|~du
|d~siglo empezó la Revolución francesa|En el XVIII|En el XVI|En el XVII|En el XIX
|a~fue la primera mujer en viajar al espacio|Valentina Tereshkova|Sally Ride|Amelia Earhart|~4y
|a~fue la primera persona en viajar al espacio|Yuri Gagarin|~dv|John Glenn|~dw
|a~introdujo la imprenta de tipos móviles en Europa|Johannes Gutenberg|~1y|~9a|~dx
his3|d~año cayó el Imperio romano de Occidente|476|325|711|1066
|b~volcán sepultó Pompeya|El Vesubio|El Etna|El Estrómboli|~4w
|b~piedra ayudó a descifrar los jeroglíficos|La piedra de Rosetta|La piedra del Sol|La piedra filosofal|La piedra de Blarney
geo0|b~forma tiene la Tierra, más o menos|De bola|De cubo|De plato|De estrella
|b~es más grande|Un océano|Un río|Un charco|Un lago
|b~sale de un volcán cuando entra en erupción|Lava|Nieve|Arena de playa|Agua del grifo
|d~país está la torre Eiffel|~9b|~6i|~dy|~50
geo1|i~el océano más grande|El Pacífico|El Atlántico|El Índico|El Ártico
|b~país tiene forma de bota|~5|~1k|~1z|~d
|l~país comparte España su frontera más larga|~bj|~bk|~bl|~bm
geo2|b~línea imaginaria divide la Tierra en norte y sur|El ecuador|El meridiano de Greenwich|El trópico de Cáncer|El círculo polar
|b~ciudad está en dos continentes, Europa y Asia|~2p|~6|~dz|~1a
geo3|i~la fosa oceánica más profunda|La de las Marianas|La de Puerto Rico|La de Tonga|La de Japón
geo0|c~Francia|~b|~p|~e|~6
|c~Italia|~e|~2q|~b|~p
|c~Portugal|~p|Oporto|~e|~f
|i~la capital del Reino Unido|~f|~6|~b|~p
|c~Alemania|~g|~3f|~6|~e
|c~Grecia|~6|~f|~p|~b
geo1|c~Rusia|~1a|~9c|~6q|~3g
|c~Japón|~20|~2r|~6r|~1l
|c~Argentina|~6s|~6t|Lima|~3h
|c~Irlanda|~6u|~1a|~6v|~3g
|c~Bélgica|~y|~3i|~a|~6v
|c~Austria|~6q|~6u|~3i|~52
|c~Egipto|~dz|~6w|~6x|~53
|c~Suecia|~3g|~a|~6u|~3i
|c~Polonia|~3i|~y|~1a|~3g
|c~Dinamarca|~52|~3i|~3g|~a
|c~Noruega|Oslo|~6u|~y|~1a
|c~Cuba|~6t|~6y|~54|~9d
|c~Perú|Lima|~6t|~6y|~6s
|c~Colombia|~9d|~6y|~6s|~55
|c~Venezuela|~6y|~6s|~6t|~55
|c~los Países Bajos|~a|Róterdam|~y|~52
|c~Hungría|~6v|~y|~3g|~3i
geo2|c~Canadá|~56|~2s|~3h|~54
|c~Australia|~6r|~21|~2r|~57
|c~Turquía|~3j|~2p|~57|~58
|c~Brasil|~55|~22|~3h|~56
|c~Finlandia|~23|~6z|~59|~3k
|c~Suiza|Berna|Zúrich|~70|Kiev
|c~la República Checa|~3l|~70|Kiev|~23
|c~Croacia|~3k|~70|~3l|~59
|c~Rumania|~59|~6z|~3k|~9e
|c~Bulgaria|~70|~59|~3l|~3k
|c~Marruecos|~5a|~5b|~6w|~6x
|c~Uruguay|~3h|~54|~55|~56
|c~Ecuador|Quito|Guayaquil|~54|~56
|c~Islandia|~9e|~23|~3k|~6v
|c~la India|Nueva Delhi|Bombay|~3j|~6r
|c~Corea del Sur|~1l|~57|~6r|~58
|c~Tailandia|~57|~3j|~9f|~2r
|c~Ucrania|Kiev|~59|~6z|Berna
|c~Serbia|~6z|Kiev|~23|~3k
|c~Vietnam|~58|~e0|~1l|~2r
|c~Kenia|~6x|~6w|~5a|~3m
|c~Filipinas|Manila|~57|~2r|~3j
|c~Nueva Zelanda|~e0|Auckland|~1l|~2r
|c~Irán|~2r|~3j|~58|~9f
|c~Irak|~9f|~58|~3j|~1l
|c~Argelia|~6w|~5a|~6x|~3m
|c~Chile|~54|~3h|~55|Quito
geo3|c~Eslovenia|~71|~3n|Riga|~5c
|c~Eslovaquia|~9g|~71|~3n|~9e
|c~Lituania|~5c|~72|~9g|~73
|c~Letonia|Riga|~72|~3n|~5c
|c~Estonia|~5d|Tirana|~3n|~71
|c~Nepal|~74|~75|~3o|~5e
|c~Senegal|~53|~76|~5a|~3m
|c~Etiopía|~9h|~53|~3m|~76
|c~Kazajistán|~9i|Almaty|Bakú|~77
|c~Azerbaiyán|Bakú|~5e|Doha|~75
|c~Georgia|~77|~74|Bakú|~78
|c~Armenia|~78|~3o|~9i|Doha
|c~Jamaica|~9j|~9k|~9l|~3h
|c~Paraguay|~9k|~9j|~9l|~56
|c~Nicaragua|~9l|~9k|~9j|Quito
|c~Angola|~76|~3m|~9h|~53
|c~Mozambique|~3m|~76|~9h|~53
|c~Pakistán|~5e|Karachi|~74|~3o
|c~Afganistán|~3o|~9i|~77|~5e
|c~Malta|~3n|~9g|~71|~5d
|c~Chipre|~73|~5d|~5c|~3n
|c~Albania|Tirana|~5d|~73|~72
|c~Macedonia del Norte|~72|~5c|~73|~5d
|c~Camboya|Nom Pen|~3o|~78|~5e
|c~Catar|Doha|~78|~75|~77
|c~Siria|~75|~74|Nom Pen|~3o
geo0|d~parte del mundo está Egipto|~l|~o|~24|~3p
|d~parte del mundo está Japón|~1b|~o|~3q|~l
|d~parte del mundo está España|~o|~1b|~l|~w
|d~parte del mundo está Marruecos|~l|~o|~1b|~w
|d~parte del mundo está Argentina|~3p|~3q|~24|~l
|d~parte del mundo está China|~1b|~w|~24|~o
|d~parte del mundo está Kenia|~l|~o|~1b|~w
|d~parte del mundo está India|~1b|~o|~24|~w
|d~parte del mundo está Canadá|~3q|~o|~l|~24
|d~parte del mundo está Italia|~o|~w|~l|~1b
|d~parte del mundo está Brasil|~3p|~3q|~l|~w
|d~parte del mundo está Nigeria|~l|~1b|~w|~3p
|d~parte del mundo está Noruega|~o|~w|~24|~1b
|d~parte del mundo está Perú|~3p|~w|~3q|~l
|d~parte del mundo está Tailandia|~1b|~l|~o|~24
|d~parte del mundo está Senegal|~l|~24|~3p|~3q
geo1|b~moneda se usa en Japón|El yen|~5f|~2t|~3r
|b~moneda se usa en el Reino Unido|La libra esterlina|~79|~2u|~5f
|b~moneda se usa en Suiza|~2u|~79|~5f|~25
|b~moneda se usa en Rusia|~5f|El yen|~2u|~79
|b~moneda se usa en la India|~79|~2u|~5f|~25
geo2|b~moneda se usa en Turquía|~7a|~7b|~25|~2t
|b~moneda se usa en Polonia|~25|~1v|~7b|~3s
|b~moneda se usa en Suecia|~1v|~3s|~7a|~5g
|b~moneda se usa en Marruecos|~5g|~1v|~2t|~9m
|b~moneda se usa en Israel|~3s|~7a|~3r|~5g
|b~moneda se usa en China|~7b|~3r|~2t|~25
|b~moneda se usa en Brasil|~2t|~9m|~5g|~25
|b~moneda se usa en Tailandia|~9m|~25|~3r|~5g
|b~moneda se usa en Corea del Sur|El won|~3r|~1v|~3s
|b~moneda se usa en Perú|~3r|~2t|~3s|~1v
|b~moneda se usa en la República Checa|~1v|~7b|~2t|~2u
geo3|b~moneda se usa en Hungría|~7c|~9n|~7d|~9o
|b~moneda se usa en Vietnam|~9o|~7e|~7d|~7c
|b~moneda se usa en Ucrania|~7d|~9n|~7e|~7c
|b~moneda se usa en Paraguay|~7e|~7d|~9o|~7c
|b~moneda se usa en Guatemala|~9n|~7e|~25|~3s
cie1|f~oxígeno|O|Ca|He|C
|b~elemento químico tiene el símbolo H|~92|Hierro|Plata|~9p
|f~carbono|C|Ag|Au|O
|b~elemento químico tiene el símbolo Au|Oro|~9p|Helio|Carbono
|f~hierro|Fe|C|Ag|Au
|b~elemento químico tiene el símbolo Ag|Plata|Carbono|~co|Helio
|f~nitrógeno|N|Au|H|Fe
|b~elemento químico tiene el símbolo Ca|Calcio|~9p|~92|Plata
|f~helio|He|O|Fe|N
cie2|b~elemento químico tiene el símbolo Na|Sodio|~9q|Silicio|Zinc
|f~potasio|K|Hg|Li|Mg
|b~elemento químico tiene el símbolo Cu|Cobre|Zinc|Plomo|~7f
|f~mercurio|Hg|Li|Na|Mg
|b~elemento químico tiene el símbolo Pb|Plomo|~9r|~9q|Cobre
|f~zinc|Zn|I|Ne|Pb
|b~elemento químico tiene el símbolo S|~7f|~9q|~9s|~9r
|f~cloro|Cl|Na|Pb|Li
|b~elemento químico tiene el símbolo I|Yodo|Litio|Zinc|Neón
|f~uranio|U|K|Al|I
|b~elemento químico tiene el símbolo Mg|Magnesio|~9s|~9r|Cloro
|f~neón|Ne|Pb|Na|Al
|b~elemento químico tiene el símbolo Al|~9s|~7f|Sodio|Cloro
|f~platino|Pt|Al|Na|Li
|b~elemento químico tiene el símbolo Li|Litio|~7f|Zinc|Plomo
|f~silicio|Si|Na|Al|Cl
cie3|b~elemento químico tiene el símbolo Sn|~9t|~7g|~9u|~7h
|f~fósforo|P|Bi|Sb|Ti
|b~elemento químico tiene el símbolo W|~e1|~7h|Flúor|Bismuto
|f~antimonio|Sb|Ni|W|Ti
|b~elemento químico tiene el símbolo Mn|~9u|~e1|~9t|~7h
|f~níquel|Ni|Mn|F|Sb
|b~elemento químico tiene el símbolo Ti|~9v|~7h|Fósforo|~7g
|f~cobalto|Co|F|Sn|Bi
|b~elemento químico tiene el símbolo As|Arsénico|~9v|~7g|~9u
|f~bismuto|Bi|Co|Mn|Sb
|b~elemento químico tiene el símbolo F|Flúor|~9t|~9v|~7g
art0|a~pintó «La Gioconda»|~1y|~2v|~19|~26
art1|a~pintó «Guernica»|~1j|~27|~2v|~19
|a~pintó «Las Meninas»|~26|~2v|~19|~1y
|a~pintó «La noche estrellada»|~x|~19|~1y|~2v
|a~pintó «La Última Cena»|~1y|~19|~27|~2v
|a~pintó «El grito»|~2v|~19|~5h|~9w
|a~pintó «El nacimiento de Venus»|~5i|~19|~1y|~x
|a~pintó «La persistencia de la memoria»|~19|~2v|~1y|~3e
art2|a~pintó «La joven de la perla»|~7i|~5i|~26|~1j
|a~pintó «La ronda de noche»|~2w|~9x|~5h|~2x
|a~pintó «El 3 de mayo en Madrid»|~3t|~x|~1j|~7i
|a~pintó «La Libertad guiando al pueblo»|~27|~2o|~3t|~1j
|a~pintó «El jardín de las delicias»|~2x|~5h|~26|~3e
|a~pintó «Impresión, sol naciente»|~3e|~2o|~2x|~5h
|a~pintó «Las señoritas de Avignon»|~1j|~27|~3t|~19
|a~pintó «La escuela de Atenas»|~9x|~2x|~1j|~2o
|a~pintó «La rendición de Breda»|~26|~3t|~27|~x
|a~pintó «Las hilanderas»|~26|~5i|~x|~2x
|a~pintó «La primavera»|~5i|~3t|~1j|~x
|a~pintó «La lechera»|~7i|~x|~1j|~27
|a~pintó «Saturno devorando a su hijo»|~3t|~x|~26|~27
|a~pintó «Los comedores de patatas»|~x|~27|~9w|~2x
|a~pintó «Las dos Fridas»|~9w|~26|~3e|~5i
|a~pintó «El entierro del conde de Orgaz»|~5h|~2x|~2o|~9x
|a~pintó «La creación de Adán»|~2o|~3e|~x|~7i
art3|a~pintó «American Gothic»|~7j|~2y|~5j|~2w
|a~pintó «Noctámbulos»|Edward Hopper|~3u|~5j|~2y
|a~pintó «El matrimonio Arnolfini»|~2y|~5k|~5j|~3u
|a~pintó «La lección de anatomía del doctor Tulp»|~2w|~7j|~7k|~3v
|a~pintó «Tarde de domingo en la isla de la Grande Jatte»|~5j|~5k|~2y|~3u
|a~pintó «Los jugadores de cartas»|~7k|~3v|~2w|~3w
|a~pintó «El caminante sobre el mar de nubes»|~7l|~7m|~5l|~3w
|a~pintó «Los embajadores»|~e2|~7l|~5l|~5k
|a~pintó «El carro de heno»|~9y|~3v|~7k|~2w
|a~pintó «Olympia»|~5k|~2y|~5j|~3v
|a~pintó «Baile en el Moulin de la Galette»|~3w|~7l|~9y|~5l
|a~pintó «El hijo del hombre»|~3u|~2y|~5k|~7j
|a~pintó «La gitana dormida»|~3v|~7m|~2w|~5l
|a~pintó «La torre de Babel»|~7m|~2y|~3w|~9y
|a~pintó «Los cazadores en la nieve»|~7m|~e2|~3v|~3w
|a~pintó «Judit decapitando a Holofernes»|~5l|~3w|~7l|~3u
|a~pintó «La traición de las imágenes»|~3u|~7j|~2w|~7k
cin1|a~dirigió «Titanic»|~z|~28|~9z|~5m
|a~dirigió «Tiburón»|~q|~9z|~28|~1m
|a~dirigió «E.T., el extraterrestre»|~q|~3x|~r|~1m
|a~dirigió «Parque Jurásico»|~q|~28|~1m|~3x
|a~dirigió «La guerra de las galaxias» (1977)|~9z|~3x|~28|~3y
|a~dirigió «Avatar»|~z|~28|~3x|~3y
|a~dirigió «Tiempos modernos»|~28|~2z|~3x|~q
|a~dirigió «El señor de los anillos: la comunidad del anillo»|~3x|~28|~z|~1m
cin2|a~dirigió «Los pájaros»|~5n|~z|~1m|~q
|a~dirigió «Pulp Fiction»|~1n|~3y|~r|~7n
|a~dirigió «La lista de Schindler»|~q|~1n|~z|~s
|a~dirigió «El padrino»|~e3|~z|~3z|~1n
|a~dirigió «2001: una odisea del espacio»|~s|~q|~1n|~r
|a~dirigió «El resplandor»|~s|~q|~1n|~30
|a~dirigió «Alien, el octavo pasajero»|~5m|~r|~z|~s
|a~dirigió «Blade Runner»|~5m|~1m|~s|~1n
|a~dirigió «Gladiator» (2000)|~5m|~s|~z|~7n
|a~dirigió «Terminator»|~z|~q|~1n|~2z
|a~dirigió «Origen»|~3y|~2z|~1n|~3z
|a~dirigió «Interstellar»|~3y|~2z|~r|~q
|a~dirigió «La vida es bella»|~2z|~z|~s|~30
|a~dirigió «Taxi Driver»|~5o|~3z|~30|~r
|a~dirigió «Forrest Gump»|~30|~s|~r|~3z
|a~dirigió «Regreso al futuro»|~30|~r|~3z|~1m
|a~dirigió «El viaje de Chihiro»|~1m|~s|~r|~7n
|a~dirigió «Mi vecino Totoro»|~1m|~s|~z|~1n
|a~dirigió «Los otros»|~7o|~s|~q|~3y
|a~dirigió «El laberinto del fauno»|~3z|~r|~2z|~30
|a~dirigió «Eduardo Manostijeras»|~7n|~5m|~r|~30
|a~dirigió «Todo sobre mi madre»|~r|~s|~q|~2z
cin3|a~dirigió «Vértigo»|~5n|~5p|~40|~41
|a~dirigió «La ventana indiscreta»|~5n|~5q|~7p|~29
|a~dirigió «Apocalypse Now»|~e3|~41|~e4|~29
|a~dirigió «Ciudadano Kane»|~7q|~5r|~2a|~42
|a~dirigió «Casablanca»|~5s|~7p|~2a|~7q
|a~dirigió «La dolce vita»|~5p|~7r|~7o|~41
|a~dirigió «Cinema Paradiso»|~e4|~5t|~40|~5r
|a~dirigió «Uno de los nuestros»|~5o|~5s|~29|~7q
|a~dirigió «El club de la lucha»|~5u|~29|~5v|~2a
|a~dirigió «Seven»|~5u|~5r|~5q|~5o
|a~dirigió «Los siete samuráis»|~29|~5v|~5t|~5w
|a~dirigió «Con faldas y a lo loco»|~5r|~5t|~5p|~5w
|a~dirigió «Parásitos»|~5q|~e5|~2a|~5n
|a~dirigió «Amélie»|~41|~a0|~5u|~7o
|a~dirigió «Mar adentro»|~7o|~41|~5p|~7p
|a~dirigió «Metrópolis»|~e5|~5s|~2a|~40
|a~dirigió «Million Dollar Baby»|~7p|~42|~7r|~a1
|a~dirigió «El silencio de los corderos»|~5t|~a2|~5v|~5o
|a~dirigió «El bueno, el feo y el malo»|~5v|~7r|~5w|~42
|a~dirigió «Belle de jour»|~2a|~5w|~5q|~29
|a~dirigió «El séptimo sello»|~a2|~5u|~5q|~29
|a~dirigió «Ladrón de bicicletas»|~a0|~40|~a2|~42
|a~dirigió «Bienvenido, Mister Marshall»|Luis García Berlanga|~41|~40|~5r
|a~dirigió «Los santos inocentes»|~a1|~29|~2a|~42
|a~dirigió «El espíritu de la colmena»|~42|~a1|~2a|~7q
|a~dirigió «El pianista»|~7r|~5t|~5p|~5n
|a~dirigió «Rocky»|~40|~a0|~5s|~5o
|a~dirigió «Lawrence de Arabia»|~5w|~5u|~5v|~5s
art0|a~escribió «Harry Potter y la piedra filosofal»|J. K. Rowling|~e6|~10|~43
|a~escribió «El Principito»|~e6|~31|~43|~44
art1|a~escribió «Don Quijote de la Mancha»|~7s|~5x|~43|~10
|a~escribió «Romeo y Julieta»|~45|~7s|~10|~44
|a~escribió «Veinte mil leguas de viaje submarino»|~1c|~44|~10|~43
|a~escribió «La vuelta al mundo en ochenta días»|~1c|~44|~31|~10
|a~escribió «Alicia en el país de las maravillas»|~43|~5x|~31|~10
|a~escribió «El hobbit»|~10|~7s|~44|~31
|a~escribió «Hamlet»|~45|~31|~10|~7s
|a~escribió «El libro de la selva»|~31|~10|~43|~5x
|a~escribió «Pippi Calzaslargas»|~5x|~31|~10|~1c
|a~escribió «Drácula»|~44|~5x|~10|~46
art2|a~escribió «Cien años de soledad»|~7t|~1d|~h|~7u
|a~escribió «1984»|~47|~e7|~a3|~2b
|a~escribió «Rebelión en la granja»|~47|~2b|~h|~46
|a~escribió «Orgullo y prejuicio»|~48|~1d|~11|~2c
|a~escribió «Moby Dick»|~11|~h|~49|~4a
|a~escribió «La metamorfosis»|~e8|~2b|~a4|~48
|a~escribió «Crimen y castigo»|~5y|~7t|~7v|~2c
|a~escribió «Guerra y paz»|~4b|~2b|~2c|~11
|a~escribió «Los miserables»|~32|~1d|~4a|~33
|a~escribió «Los tres mosqueteros»|~12|~33|~4c|~1d
|a~escribió «La isla del tesoro»|~5z|~5y|~2c|~11
|a~escribió «El retrato de Dorian Gray»|~7w|~49|~48|~46
|a~escribió «Robinson Crusoe»|~46|~1d|~48|~11
|a~escribió «Los viajes de Gulliver»|~4a|~h|~47|~4c
|a~escribió «El nombre de la rosa»|~2b|~46|~1d|~4c
|a~escribió «Los pilares de la Tierra»|~e7|~4c|~2c|~33
|a~escribió «La divina comedia»|~7v|~33|~49|~1d
|a~escribió «La historia interminable»|~4d|~a3|~2c|~4a
|a~escribió «Cuento de Navidad»|~33|~11|~7v|~5y
|a~escribió «Oliver Twist»|~33|~4a|~47|~7t
|a~escribió «Las aventuras de Tom Sawyer»|~4c|~a4|~11|~2b
|a~escribió «Asesinato en el Orient Express»|~h|~1d|~2c|~45
|a~escribió «La casa de los espíritus»|~2c|~47|~11|~7v
|a~escribió «La sombra del viento»|~a3|~h|~7u|~46
|a~escribió «Macbeth»|~45|~7t|~4a|~2b
|a~escribió «La casa de Bernarda Alba»|~7x|~45|~5y|~7u
|a~escribió «Platero y yo»|~7u|~11|~5y|~1d
|a~escribió «La Odisea»|Homero|~48|~11|~h
|a~escribió «El código Da Vinci»|~a4|~7w|~2b|~49
|a~escribió «Los juegos del hambre»|~49|~45|~7w|~11
art3|a~escribió «Ana Karenina»|~4b|~4e|~7y|~a5
|a~escribió «Nuestra Señora de París»|~32|~34|~a6|~7y
|a~escribió «El conde de Montecristo»|~12|~35|~a7|~7z
|a~escribió «El extraño caso del doctor Jekyll y el señor Hyde»|~5z|~80|~12|~35
|a~escribió «El Decamerón»|~a7|~4f|~a8|~60
|a~escribió «El viejo y el mar»|~a9|~60|~35|~12
|a~escribió «El gran Gatsby»|~80|~aa|~12|~4f
|a~escribió «Lolita»|~a8|~4g|~4h|~a7
|a~escribió «Un mundo feliz»|~4h|~a9|~32|~81
|a~escribió «Fahrenheit 451»|~34|~4b|~7z|~4g
|a~escribió «El guardián entre el centeno»|~4g|~12|~4h|~34
|a~escribió «Madame Bovary»|~81|~35|~4f|~a9
|a~escribió «Cumbres borrascosas»|~e9|~4e|~ab|~32
|a~escribió «Jane Eyre»|~35|~4f|~a8|~4b
|a~escribió «La familia de Pascual Duarte»|~4f|~4g|~81|~35
|a~escribió «El perfume»|~a5|~4h|~4d|~80
|a~escribió «El extranjero»|~7y|~34|~e9|~ea
|a~escribió «El proceso»|~e8|~32|~ab|~7z
|a~escribió «Esperando a Godot»|~ea|~7y|~4h|~4g
|a~escribió «Casa de muñecas»|~7z|~4e|~60|~4d
|a~escribió «Cándido»|~a6|~4e|~34|~4d
|a~escribió «Bodas de sangre»|~7x|~5z|~eb|~aa
|a~escribió «La vida es sueño»|~eb|~7x|~80|~81
|a~escribió «Fuenteovejuna»|~4e|~12|~32|~60
|a~escribió «Rayuela»|~60|~4b|~34|~35
|a~escribió «Pedro Páramo»|~ab|~4h|~a6|~4d
|a~escribió «Cantares gallegos»|~6g|~a5|~4e|~12
|a~escribió «La Regenta»|Leopoldo Alas, «Clarín»|~ec|~12|~4g
|a~escribió «Fortunata y Jacinta»|~aa|~6g|~12|~5z
|a~escribió «Las amistades peligrosas»|~ec|~7x|~4f|~5z
|a~escribió «Momo»|~4d|~4b|~34|~12
art1|a~compuso «Las cuatro estaciones»|~61|~62|~13|~4i
|a~compuso «Para Elisa»|~2d|~62|~61|~36
|a~compuso «El lago de los cisnes»|~62|~1o|~61|~1p
|a~compuso «El cascanueces»|~62|~1p|~61|~37
|a~compuso «La flauta mágica»|~37|~61|~62|~36
art2|a~compuso «Carmen»|~82|~13|~36|~1o
|a~compuso «Aida»|~t|~1o|~2d|~36
|a~compuso «La traviata»|~t|~13|~1p|~1o
|a~compuso «Las bodas de Fígaro»|~37|~1p|~2d|~ac
|a~compuso «Don Giovanni»|~37|~2d|~4i|~13
|a~compuso «El barbero de Sevilla»|~38|~13|~2d|~37
|a~compuso «Bolero»|~1o|~13|~2d|~36
|a~compuso «Concierto de Aranjuez»|~1p|~4i|~1o|~13
|a~compuso «El amor brujo»|~13|~82|~1o|~1p
|a~compuso «El Danubio azul»|~36|~2d|~1o|~4i
|a~compuso «Madama Butterfly»|~1e|~1p|~13|~82
|a~compuso «Pequeña serenata nocturna»|~37|~1p|~4i|~1o
|a~compuso «Pedro y el lobo»|~4i|~1p|~82|~13
|a~compuso la sonata «Claro de luna»|~2d|~36|~37|~13
art3|a~compuso «Rigoletto»|~t|~1q|~4j|~1f
|a~compuso «Nabucco»|~t|~1f|~4j|~1e
|a~compuso «Tosca»|~1e|~4k|~2e|~38
|a~compuso «Turandot»|~1e|~1f|~1q|~4j
|a~compuso «La bohème»|~1e|~t|~4j|~4k
|a~compuso «Guillermo Tell»|~38|~t|~2e|~83
|a~compuso «La consagración de la primavera»|~1f|~1q|~t|~38
|a~compuso «El Mesías»|~ad|~ac|~2e|~1f
|a~compuso «Rhapsody in Blue»|~4k|~1q|~1f|~2e
|a~compuso «Los planetas»|~63|~83|~1f|~38
|a~compuso «Cuadros de una exposición»|~4j|~1f|~4k|~63
|a~compuso «Tristán e Isolda»|~1q|~t|~4k|~1e
|a~compuso «Tannhäuser»|~1q|~63|~1f|~ed
|a~compuso «El holandés errante»|~1q|~t|~83|~63
|a~compuso «Peer Gynt»|~83|~t|~1e|~1q
|a~compuso «Scheherezade»|~ac|~ad|~2e|~1e
|a~compuso «El carnaval de los animales»|~2e|~t|~38|~ad
|a~compuso «Orfeo en los infiernos»|~ed|~4k|~2e|~38
|a~compuso «El pájaro de fuego»|~1f|~1e|~63|~2e
|a~compuso «Lohengrin»|~1q|~1e|~4j|~t
dep1|b~ciudad organizó los Juegos Olímpicos de verano de 1992|~15|~22|~f|~21
|b~ciudad organizó los Juegos Olímpicos de verano de 2012|~f|~22|~i|~15
|b~ciudad organizó los Juegos Olímpicos de verano de 2016|~22|~f|~15|~ee
|b~ciudad organizó los Juegos Olímpicos de verano de 2024|~b|~f|~15|~22
dep2|b~ciudad organizó los Juegos Olímpicos de verano de 1936|~g|~3f|~21|~i
|b~ciudad organizó los Juegos Olímpicos de verano de 1972|~3f|~6|~1a|~g
|b~ciudad organizó los Juegos Olímpicos de verano de 1980|~1a|~i|~ae|~21
|b~ciudad organizó los Juegos Olímpicos de verano de 1984|~ee|~g|~6|~21
|b~ciudad organizó los Juegos Olímpicos de verano de 1988|~1l|~6|~i|~1a
|b~ciudad organizó los Juegos Olímpicos de verano de 1996|~ae|~g|~21|~i
|b~ciudad organizó los Juegos Olímpicos de verano de 2000|~21|~6|~g|~ae
|b~ciudad organizó los Juegos Olímpicos de verano de 2004|~6|~i|~1l|~1a
|b~ciudad organizó los Juegos Olímpicos de verano de 2008|~i|~1l|~3f|~21
|b~ciudad organizó los Juegos Olímpicos de verano de 2020|~20|~1l|~g|~3f
|b~ciudad organizó los Juegos Olímpicos de verano de 1896|~6|~1a|~g|~i
dep3|b~ciudad organizó los Juegos Olímpicos de verano de 1900|~b|~20|~a|~23
|b~ciudad organizó los Juegos Olímpicos de verano de 1928|~a|~b|~4l|~64
|b~ciudad organizó los Juegos Olímpicos de verano de 1952|~23|~4l|~a|~20
|b~ciudad organizó los Juegos Olímpicos de verano de 1956|~64|~4l|~20|~ef
|b~ciudad organizó los Juegos Olímpicos de verano de 1960|~e|~20|~b|~23
|b~ciudad organizó los Juegos Olímpicos de verano de 1964|~20|~4l|~23|~64
|b~ciudad organizó los Juegos Olímpicos de verano de 1968|~ef|~a|~4l|~64
|b~ciudad organizó los Juegos Olímpicos de verano de 1976|~4l|~b|~64|~a
dep1|b~selección ganó el Mundial masculino de fútbol de 2010|~3d|~1|~5|~c
|b~selección ganó el Mundial masculino de fútbol de 2022|~9|~3d|~5|~1
dep2|b~selección ganó el Mundial masculino de fútbol de 1982|~5|~8|~c|~1
|b~selección ganó el Mundial masculino de fútbol de 1986|~9|~1|~5|~8
|b~selección ganó el Mundial masculino de fútbol de 1998|~1|~8|~5|~3d
|b~selección ganó el Mundial masculino de fútbol de 2002|~7|~5|~8|~1
|b~selección ganó el Mundial masculino de fútbol de 2006|~5|~1|~8|~c
|b~selección ganó el Mundial masculino de fútbol de 2014|~8|~c|~3d|~1
|b~selección ganó el Mundial masculino de fútbol de 2018|~1|~8|~5|~7
dep3|b~selección ganó el Mundial masculino de fútbol de 1930|~c|~7|~4m|~9
|b~selección ganó el Mundial masculino de fútbol de 1950|~c|~9|~7|~4m
|b~selección ganó el Mundial masculino de fútbol de 1958|~7|~c|~1w|~9
|b~selección ganó el Mundial masculino de fútbol de 1966|~1w|~4m|~7|~1
|b~selección ganó el Mundial masculino de fútbol de 1970|~7|~9|~c|~1w
|b~selección ganó el Mundial masculino de fútbol de 1974|~4m|~1w|~9|~c
|b~selección ganó el Mundial masculino de fútbol de 1978|~9|~7|~4m|~1w
|b~selección ganó el Mundial masculino de fútbol de 1990|~4m|~c|~7|~9
|b~selección ganó el Mundial masculino de fútbol de 1994|~7|~c|~1w|~9
geo1|g~Nilo|~2f|~2g|~1g|~af
|g~Ebro|~2f|~1g|~2g|~2h
geo2|g~Danubio|~2g|~2h|~1g|~4n
|g~Tajo|~1g|~2g|~2h|~2f
|g~Duero|~1g|~2h|~2g|~u
|g~Volga|~2h|~2g|~4o|~u
geo3|g~Ródano|~2f|~4n|~4o|~u
|g~Po|~ag|~4n|~u|~1g
|g~Ganges|~af|~2f|~u|~1g
|g~Elba|~4o|~ag|~af|~u
|g~Congo|~1g|~4n|~ag|~u
dep1|e~club de fútbol Bayern de Múnich|~8|~5|~7|~9
|e~club de fútbol Juventus|~5|~1z|~1k|~7
|e~club de fútbol Benfica|~1z|~5|~9|~1
dep2|e~club de fútbol Ajax|~65|~84|~1k|~1
|e~club de fútbol Boca Juniors|~9|~1|~7|~1k
|e~club de fútbol Oporto|~1z|~8|~1k|~1
|e~club de fútbol Borussia Dortmund|~8|~84|~1|~1z
|e~club de fútbol Flamengo|~7|~1z|~1k|~8
|e~club de fútbol Galatasaray|~84|~8|~1k|~1
|e~club de fútbol Olympiacos|~1k|~1z|~9|~1
dep3|e~club de fútbol PSV Eindhoven|~65|~ah|~85|~86
|e~club de fútbol Peñarol|~c|~ah|~65|~86
|e~club de fútbol Shakhtar Donetsk|~86|~c|~65|~4p
|e~club de fútbol Anderlecht|~ah|~c|~65|~4p
|e~club de fútbol Al-Ahly|~85|~86|~4p|~7
|e~club de fútbol Basilea|~4p|~85|~c|~84
cie2|h~planeta es luna Titán|~17|~18|~k|~14
|h~planeta es luna Ganimedes|~14|~17|~k|~18
|h~planeta es luna Fobos|~k|Urano|~14|~17
|h~planeta es luna Ío|~14|~k|~17|~18
cie3|h~planeta es luna Calisto|~14|~18|~17|~k
|h~planeta es luna Encélado|~17|Urano|~14|~18
|h~planeta es luna Tritón|~18|~17|~k|~14
|h~planeta es luna Deimos|~k|Urano|~14|~18
cas1g|d~comunidad autónoma está la provincia de Barcelona|~87|~2i|~1h|~88
|d~comunidad autónoma está la provincia de Pontevedra|~88|~87|~1h|~2i
|d~comunidad autónoma está la provincia de Zaragoza|~66|~87|~2i|~88
|d~comunidad autónoma está la provincia de Málaga|~4q|~j|~87|~88
cas2g|d~comunidad autónoma está la provincia de Toledo|~89|~67|~j|~8a
|d~comunidad autónoma está la provincia de Cáceres|~ai|~8a|~j|~1h
|d~comunidad autónoma está la provincia de Huesca|~66|~1h|~2i|~ai
|d~comunidad autónoma está la provincia de Cádiz|~4q|~1h|~j|~8a
|d~comunidad autónoma está la provincia de León|~1r|~j|~2i|~67
|d~comunidad autónoma está la provincia de Guipúzcoa|~8a|~j|~ai|~1h
cas3g|d~comunidad autónoma está la provincia de Soria|~1r|~j|~2i|~66
|d~comunidad autónoma está la provincia de Cuenca|~89|~1r|~j|~4q
|d~comunidad autónoma está la provincia de Teruel|~66|~1h|~j|~2i
|d~comunidad autónoma está la provincia de Zamora|~1r|~j|~4q|~1h
|d~comunidad autónoma está la provincia de Palencia|~1r|~67|~1h|~j
|d~comunidad autónoma está la provincia de Jaén|~4q|~2i|~1h|~1r
|d~comunidad autónoma está la provincia de Guadalajara|~89|~j|~1r|~66
|d~comunidad autónoma está la provincia de Albacete|~89|~j|~1r|~67
|d~comunidad autónoma está la provincia de Segovia|~1r|~j|~4q|~67
cas1g|d~provincia gallega está Vigo|~4|~3|~0|~2
|d~provincia gallega está Ferrol|~0|~2|~3|~4
cas2g|d~provincia gallega está Cambados|~4|~0|~3|~2
|d~provincia gallega está Sanxenxo|~4|~2|~3|~0
|d~provincia gallega está Monforte de Lemos|~2|~0|~4|~3
|d~provincia gallega está Ribadeo|~2|~4|~3|~0
|d~provincia gallega está Viveiro|~2|~4|~0|~3
|d~provincia gallega está Betanzos|~0|~4|~2|~3
|d~provincia gallega está Verín|~3|~0|~2|~4
|d~provincia gallega está Tui|~4|~0|~2|~3
|d~provincia gallega está Fisterra|~0|~3|~2|~4
|d~provincia gallega está O Grove|~4|~0|~3|~2
|d~provincia gallega está Vilagarcía de Arousa|~4|~3|~2|~0
cas3g|d~provincia gallega está Allariz|~3|~0|~4|~2
|d~provincia gallega está Mondoñedo|~2|~3|~4|~0
|d~provincia gallega está Sarria|~2|~0|~3|~4
|d~provincia gallega está Noia|~0|~4|~3|~2
|d~provincia gallega está Ortigueira|~0|~3|~4|~2
|d~provincia gallega está Lalín|~4|~2|~0|~3
|d~provincia gallega está Baiona|~4|~3|~0|~2
|d~provincia gallega está Muxía|~0|~4|~3|~2
|d~provincia gallega está O Carballiño|~3|~4|~2|~0
|d~provincia gallega está Foz|~2|~3|~4|~0
|d~provincia gallega está Burela|~2|~3|~4|~0
|d~provincia gallega está Padrón|~0|~4|~3|~2
|d~provincia gallega está A Estrada|~4|~0|~2|~3
art1e|e~grupo musical ABBA|~2j|~5|~1|~1s
|e~grupo musical U2|~2k|~aj|~d|~5
|e~grupo musical AC/DC|~4r|~aj|~1t|~d
|e~grupo musical BTS|~aj|~d|~1x|~2k
art2e|e~grupo musical Rammstein|~8|~2k|~1t|~d
|e~grupo musical Metallica|~1x|~1s|~1|~d
|e~grupo musical Nirvana|~1x|~1t|~1|~1s
|e~grupo musical Daft Punk|~1|~d|~1s|~2j
|e~grupo musical Scorpions|~8|~1|~2k|~d
|e~grupo musical The Cranberries|~2k|~d|~1|~5
|e~grupo musical a-ha|~d|~2k|~1|~5
|e~grupo musical Måneskin|~5|~1x|~1|~1s
|e~grupo musical Queen|~1t|~1x|~2k|~1s
|e~grupo musical Kraftwerk|~8|~d|~2k|~1t
|e~grupo musical The Rolling Stones|~1t|~1x|~1s|~d
|e~grupo musical Soda Stereo|~9|~d|~1t|~5
|e~grupo musical Maná|~1s|~d|~5|~1
art3e|e~grupo musical Roxette|~2j|~7|~4r|~2l
|e~grupo musical Nightwish|~68|~8|~2j|~7
|e~grupo musical INXS|~4r|~7|~9|~68
|e~grupo musical Sigur Rós|~eg|~9|~2l|~2j
|e~grupo musical Sepultura|~7|~2j|~8|~9
|e~grupo musical Die Toten Hosen|~8|~2j|~68|~2l
|e~grupo musical Arcade Fire|~2l|~eg|~8|~7
|e~grupo musical Los Fabulosos Cadillacs|~9|~2l|~4r|~68
art1|a~creó el personaje de Sherlock Holmes|~ak|~6o|~8b|~al
|a~creó el personaje de Hércules Poirot|~h|~8c|~69|~ak
|a~creó el personaje de James Bond|~8b|~ak|~am|~1c
|a~creó el personaje de Tintín|~am|~6o|~8b|~1c
|a~creó el personaje de Mafalda|~6o|~am|~8b|~69
art2|a~creó el personaje de Pinocho|~6a|~h|~69|~1c
|a~creó el personaje de Peter Pan|~69|~h|~8c|~6a
|a~creó el personaje de Snoopy|~al|~h|~6a|~4s
|a~creó el personaje de Garfield|~8d|~an|~ao|~1c
|a~creó el personaje de Tarzán|~8c|~h|~8e|~1c
|a~creó el personaje del capitán Nemo|~1c|~8d|~h|~69
|a~creó el personaje de Miss Marple|~h|~6a|~1c|~8d
|a~creó el personaje de Corto Maltés|~an|~6a|~ao|~8d
|a~creó el personaje de Lucky Luke|~ao|~an|~al|~8c
art3|a~creó el personaje de Arsène Lupin|~ap|~8f|~4t|~8g
|a~creó el personaje de Philip Marlowe|~eh|~39|~4t|~4u
|a~creó el personaje del comisario Maigret|~8g|~39|~4s|~8e
|a~creó el personaje de Pepe Carvalho|Manuel Vázquez Montalbán|~4s|~4t|~4u
|a~creó el personaje del Zorro|~4s|~8h|~39|~8f
|a~creó el personaje de Conan el Bárbaro|~39|~8f|~8h|~4u
|a~creó el personaje del capitán Alatriste|~8e|~aq|~39|~8h
|a~creó el personaje del comisario Montalbano|~4t|~39|~ap|~4s
|a~creó el personaje del padre Brown|~4u|~eh|~4s|~4t
|a~creó el personaje de Sam Spade|~8h|~4t|~4u|~ap
|a~creó el personaje de Lisbeth Salander|~8f|~39|~8g|~aq
|a~creó el personaje de Tom Ripley|~aq|~8e|~8g|~4u
geo0|d~ciudad está la torre Eiffel|~b|~e|~8i|~m
geo1|d~ciudad está la Sagrada Familia|~15|~3a|~e|~1i
|d~ciudad está la Estatua de la Libertad|~8i|~e|~f|~m
|d~ciudad está el museo del Louvre|~b|~8i|~3a|~e
|d~ciudad está la Alhambra|~3a|~e|~1i|~a
|d~ciudad está el Big Ben|~f|~e|~3a|~m
geo2|d~ciudad está la Puerta de Brandeburgo|~g|~2m|~6|~y
|d~ciudad está el Partenón|~6|~2m|~0|~y
|d~ciudad está Santa Sofía|~2p|~a|~1i|~2m
|d~ciudad está el Atomium|~y|~a|~m|~6
|d~ciudad está el puente Golden Gate|~ar|~f|~a|~22
|d~ciudad está el puente de Rialto|~6b|~a|~1i|~6
|d~ciudad está la Fontana de Trevi|~e|~y|~6|~2m
|d~ciudad está el rascacielos Burj Khalifa|~2m|~f|~a|~2q
|d~ciudad está el Cristo Redentor del Corcovado|~22|~9c|~0|~ar
|d~ciudad está la Giralda|~1i|~p|~f|~2m
|d~ciudad está el Rijksmuseum|~a|~0|~6|~8j
|d~ciudad está el museo del Hermitage|~9c|~ar|~8j|~22
|d~ciudad está la Galería Uffizi|~as|~a|~1i|~p
|d~ciudad está la Torre de Hércules|~0|~a|~f|~p
|d~ciudad están las Torres Petronas|~8j|~y|~m|~6
|d~ciudad está la Torre de Belém|~p|~6|~m|~2m
|d~ciudad está el Museo Reina Sofía|~m|~p|~6|~y
geo3|d~ciudad está el puente de Carlos|~3l|~b|~6q|~6c
|d~ciudad está el Ponte Vecchio|~as|~g|~b|~4v
|d~ciudad está el museo de Pérgamo|~g|~6b|~2q|~4v
|d~ciudad está la mezquita de Hassan II|~5b|~8k|~2s|~3l
|d~ciudad está el palacio de Schönbrunn|~6q|~b|~g|~i
|d~ciudad está el castillo de Wawel|~4v|~2s|~2q|~2p
|d~ciudad está el palacio de Topkapi|~2p|~15|~4v|~6c
|d~ciudad está el museo de Orsay|~b|~2p|~i|~g
|d~ciudad están los Museos Capitolinos|~e|~i|~6b|~4v
|d~ciudad está la Ciudad Prohibida|~i|~3l|~b|~15
|d~ciudad está el Palacio Ducal, junto a la plaza de San Marcos|~6b|~b|~2s|~6c
|d~ciudad está la mezquita Sheikh Zayed|~6c|~4v|~2q|~as
|d~ciudad está la Casa Batlló|~15|~52|~g|~2q
|d~ciudad está la Torre CN|~2s|~15|~6c|~i
|d~ciudad está la torre Space Needle|~8k|~6b|~2s|~5b
|d~ciudad está el teatro de La Scala|~2q|~i|~2s|~8k
art2|a~escribió «Frankenstein»|~1d|~7w|~49|~48
geo1|g~Amazonas|~1g|~2h|~2g|~u
geo2|g~Miño|~1g|~u|~2g|~2h
|g~Rin|~4o|~u|~2f|~2h
geo3|g~Vístula|~u|~4n|~2f|~4o
|g~Indo|~4n|~u|~2f|~4o
dep2|e~club de fútbol Paris Saint-Germain|~1|~1k|~1z|~7
geo2|d~ciudad está el museo del Prado|~m|~f|~2m|~8j
geo1|d~ciudad está el Coliseo|~e|~3a|~8i|~p
geo2|d~ciudad está el Museo Británico|~f|~6|~1i|~m
geo3|d~ciudad está la estatua de la Sirenita|~52|~2p|~8k|~5b
`;
