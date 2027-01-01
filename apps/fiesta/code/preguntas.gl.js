var PreguntasAviso = "As preguntas de capitais, países, obras e autores saen de Wikidata (https://www.wikidata.org), con licenza CC0. O resto das preguntas deste bloque son propias da aplicación.";
var PreguntasComienzos = {
  "a": "Cal é a capital ",
  "b": "Que cidade organizou os Xogos Olímpicos de verán de ",
  "c": "Quen escribiu «",
  "d": "En que ",
  "e": "Que selección gañou o Mundial masculino de fútbol de ",
  "f": "Quen dirixiu «",
  "g": "De que país é o grupo musical ",
  "h": "Que ",
  "i": "Quen ",
  "j": "De que país é o club de fútbol ",
  "k": "A que mar ou océano chega o río ",
  "l": "Cal é o símbolo químico do ",
  "m": "De que ",
  "n": "Como se chama ",
  "o": "Cal é ",
  "p": "Con que ",
  "q": "Cantos ",
  "r": "Cantas ",
  "s": "Como se ",
  "t": "A que ",
  "u": "Cal destes instrumentos ",
  "v": "Cal destas ",
  "w": "Entre que dous ",
  "x": "A quen ",
  "y": "Canto "
};
var Preguntas = `
cas0h|h~se come en España con cada badalada de fin de ano|Uvas|Cereixas|Castañas|Olivas
cas0h|r~uvas se comen en Fin de Ano|12|10|7|24
cas0h|i~trae agasallos en España a noite do 5 de xaneiro|Os Reis Magos|O Rato Pérez|A fada madriña|O coello de Pascua
cas0a|i~deixa unha moeda cando che cae un dente|O Rato Pérez|O gato con botas|O lobo feroz|O pato Donald
cas1c|p~se fai o gazpacho andaluz|Con tomate|Con cabaza|Con lentellas|Con cenoria
cas0c|p~dous ingredientes se fai sempre a tortilla española|Ovo e pataca|Pan e queixo|Arroz e polo|Fariña e mel
cas1g|m~comunidade é típica a paella|Da Comunitat Valenciana|De Galicia|De Asturias|De Estremadura
cas1g|d~cidade se celebran as Fallas|En Valencia|En Sevilla|En Bilbao|En Zaragoza
cas1g|d~cidade se corren os encerros de San Fermín|En Pamplona|En Burgos|En Logroño|En Toledo
cas2g|h~se guinda na festa de Buñol|Tomates|Fariña|Laranxas|Ovos
cas1g|o~a montaña máis alta de España|O Teide|O Mulhacén|O Aneto|O Naranjo de Bulnes
cas2g|o~a montaña máis alta da península ibérica|O Mulhacén|O Teide|O Aneto|O Veleta
cas1g|o~o río máis longo que discorre só por España|O Ebro|O Texo|O Douro|O Miño
cas2g|h~río pasa por Sevilla|O Guadalquivir|O Guadiana|O Ebro|O Texo
cas2g|h~río pasa por Zaragoza|O Ebro|O Douro|O Júcar|O Segura
cas2g|r~comunidades autónomas ten España|17|15|19|50
cas2g|r~provincias ten España|50|17|48|52
cas3h|d~ano se aprobou a Constitución española actual|1978|1931|1975|1986
cas3h|d~ano entrou España na Comunidade Económica Europea|1986|1975|1992|1999
cas2g|d~cidade foi a Exposición Universal de 1992|En Sevilla|En Barcelona|En Madrid|En Valencia
cas1a|h~arquitecto deseñou a Sagrada Familia|Antoni Gaudí|Santiago Calatrava|Rafael Moneo|Le Corbusier
cas2g|d~cidade está a Mesquita con arcos vermellos e brancos|En Córdoba|En Granada|En Málaga|En Toledo
cas1g|d~cidade está o acueduto romano máis famoso de España|En Segovia|En Cádiz|En Oviedo|En Murcia
cas2g|d~comunidade está a cova de Altamira|En Cantabria|En Asturias|En Navarra|En Aragón
cas2g|d~cidade están as Casas Colgadas|En Cuenca|En Ronda|En Ávila|En Soria
cas2g|h~cidade española conserva enteira a súa muralla medieval|Ávila|Madrid|Bilbao|Málaga
cas1g|t~arquipélago pertence Tenerife|Ás Canarias|Ás Baleares|Ás Cíes|Ás Azores
cas1g|v~illas está nas Baleares|Menorca|La Palma|Lanzarote|La Gomera
cas2g|o~a illa máis grande de España|Mallorca|Tenerife|Fuerteventura|Ibiza
cas2g|h~é o «silbo gomero»|Unha linguaxe asubiada|Un queixo|Un baile|Un vento
cas2g|De onde é típica a fabada|De Asturias|De Murcia|De Andalucía|De Canarias
cas2g|m~illa é típica a ensaimada|De Mallorca|De Tenerife|De Lanzarote|De La Palma
cas1e|h~instrumento acompaña case sempre o flamenco|A guitarra|O violín|A gaita|O piano
cas3h|h~rei mandou construír o mosteiro do Escorial|Filipe II|Carlos III|Afonso X|Fernando VII
cas3h|h~rei tiña o alcume de «o Sabio»|Afonso X|Filipe II|Carlos I|Pedro I
cas1h|i~eran os Reis Católicos|Isabel e Fernando|Carlos e Isabel|Filipe e María|Xoana e Filipe
cas1a|s~chamaba o cabalo de don Quixote|Rocinante|Babieca|Pegaso|Bucéfalo
cas1a|i~era o escudeiro de don Quixote|Sancho Panza|O Lazarillo|O Cid|Xoán Tenorio
cas2a|s~chamaba o cabalo do Cid|Babieca|Rocinante|Tornado|Platero
cas1a|p~confundiu don Quixote os muíños de vento|Con xigantes|Con dragóns|Con castelos|Con árbores
cas0g|m~cores é a bandeira de España|Vermella e amarela|Azul e branca|Verde e vermella|Branca e negra
cas0g|a~de España|Madrid|Barcelona|Sevilla|Valencia
cas2h|h~día é a festa nacional de España|O 12 de outubro|O 6 de decembro|O 2 de maio|O 25 de xullo
cas1g|a~de Galicia|Santiago de Compostela|A Coruña|Vigo|Lugo
cas0g|r~provincias ten Galicia|4|3|5|8
cas1h|h~día se celebra o Día de Galicia|O 25 de xullo|O 17 de maio|O 12 de outubro|O 1 de novembro
cas1h|h~día se celebran as Letras Galegas|O 17 de maio|O 25 de xullo|O 23 de abril|O 24 de xuño
cas2h|x~se lle dedicou o primeiro Día das Letras Galegas, en 1963|A Rosalía de Castro|A Castelao|A Curros Enríquez|A Emilia Pardo Bazán
cas1g|n~a torre romana da Coruña que é un faro|Torre de Hércules|Torre do Ouro|Torre de Breogán|Torre de Belém
cas1g|h~cidade galega está arrodeada por unha muralla romana completa|Lugo|Vigo|Ferrol|Ourense
cas2g|h~cidade galega é famosa polas súas augas termais|Ourense|A Coruña|Ferrol|Pontevedra
cas1h|h~froito se asa nas festas do magosto|A castaña|A noz|A landra|A abelá
cas1g|o~o río máis longo de Galicia|O Miño|O Sil|O Ulla|O Tambre
cas2g|p~país fai fronteira o Miño no seu último treito|Con Portugal|Con Francia|Con Andorra|Con Marrocos
cas1c|h~crustáceo se arrinca das rochas na Costa da Morte|O percebe|O camarón|O lumbrigante|A cigala
cas0c|h~animal se come «á feira», con aceite e pemento|O polbo|O porco|A sardiña|O polo
cas1c|p~se fai a torta de Santiago|Con améndoa|Con chocolate|Con mazá|Con limón
cas1g|h~pementos «uns pican e outros non»|Os de Padrón|Os do Piquillo|Os de Gernika|Os de Espelette
cas1e|h~instrumento é típico da música galega|A gaita|O saxofón|A harmónica|O banjo
cas1g|A onde leva o Camiño de Santiago|Á catedral de Santiago|Á Sagrada Familia|Á Alhambra|Á catedral de Burgos
cas1h|h~símbolo levan os peregrinos do Camiño de Santiago|Unha cuncha de vieira|Unha estrela de mar|Unha pluma de aguia|Unha folla de carballo
cas2h|n~o incensario xigante da catedral de Santiago|Botafumeiro|Berenguela|Pórtico|Obradoiro
cas3a|i~esculpiu o Pórtico da Gloria|O mestre Mateo|Gregorio Fernández|O mestre Estevo|Alonso Berruguete
cas2g|Fronte a que cidade están as illas Cíes|Fronte a Vigo|Fronte a Ferrol|Fronte á Coruña|Fronte a Ribadeo
cas2g|d~provincia está a praia das Catedrais|En Lugo|Na Coruña|En Pontevedra|En Asturias
cas2g|h~cabo galego crían os romanos que era a fin do mundo|Fisterra|Ortegal|Estaca de Bares|Vilán
cas2a|h~autor galego escribiu e debuxou «Cousas da vida»|Castelao|Celso Emilio Ferreiro|Manuel Rivas|Eduardo Pondal
cas3a|i~escribiu a letra do himno galego|Eduardo Pondal|Rosalía de Castro|Curros Enríquez|Ramón Cabanillas
cas3a|c~Los pazos de Ulloa»|Emilia Pardo Bazán|Rosalía de Castro|Concepción Arenal|Carmen Laforet
cas1h|h~nome lles dan en Galicia ás mulleres con poderes máxicos|Meigas|Fadas|Sereas|Ninfas
cas2h|h~é un hórreo|Un celeiro sobre pés|Un muíño de auga|Un forno de pan|Unha ponte de pedra
cas2h|h~personaxes do Entroido de Verín levan chocas|Os cigarróns|Os peliqueiros|As pantallas|Os boteiros
cas2g|n~tamén o carnaval en Galicia|Entroido|Magosto|Samaín|Romaría
cas1g|h~mar baña a costa de Asturias|O Cantábrico|O Mediterráneo|O Báltico|O de Alborán
cas1g|h~se bebe en Asturias botándoa desde o alto|Sidra|Horchata|Cervexa|Leite
cas1g|p~se fai a horchata valenciana|Con chufas|Con améndoas|Con arroz|Con avea
cas2g|h~cidade celebra a Tamborrada o 20 de xaneiro|San Sebastián|Santander|Xixón|Huelva
cas1h|h~se regala cun libro o día de Sant Jordi|Unha rosa|Unha candea|Un reloxo|Unha laranxa
cas2a|h~famoso museo de arte de Madrid abriu en 1819|O Prado|O Raíña Sofía|O Thyssen|O Sorolla
cas2c|h~animal protexido vive en Doñana e ten pinceis nas orellas|O lince ibérico|O oso pardo|O lobo ibérico|O gato montés
cas3c|h~científica galega foi unha pioneira no estudo do plancto mariño|Ángeles Alvariño|Margarita Salas|María Moliner|Clara Campoamor
cas2h|i~defendeu en 1931 o voto das mulleres en España|Clara Campoamor|María Moliner|Emilia Pardo Bazán|Sabela II
cas3c|i~gañou o Nobel de Medicina en 1906 por estudar as neuronas|Santiago Ramón y Cajal|Severo Ochoa|Gregorio Marañón|Isaac Peral
cas3c|i~inventou o autoxiro, antecesor do helicóptero|Juan de la Cierva|Isaac Peral|Leonardo Torres Quevedo|Narcís Monturiol
cas2c|i~deseñou un submarino eléctrico botado en Cádiz en 1888|Isaac Peral|Juan de la Cierva|Severo Ochoa|Blas de Lezo
cas1g|q~quilómetros mide aproximadamente a península de leste a oeste|Uns 1000|Uns 100|Uns 5000|Uns 20 000
dia0a|h~cor sae ao mesturar azul e amarelo|Verde|Laranxa|Morado|Marrón
dia0a|h~cor sae ao mesturar vermello e amarelo|Laranxa|Verde|Morado|Gris
dia0a|h~cor sae ao mesturar vermello e branco|Rosa|Verde|Laranxa|Azul
dia0c|q~días ten unha semana|7|5|10|12
dia0c|q~meses ten un ano|12|10|7|24
dia0c|h~día vai despois do xoves|O venres|O mércores|O sábado|O luns
dia0c|q~minutos ten unha hora|60|30|100|24
dia0c|r~horas ten un día|24|12|60|10
dia0c|h~mes vai despois de marzo|Abril|Febreiro|Maio|Xaneiro
dia0c|En España, en que estación do ano fai máis calor|No verán|No inverno|No outono|Na primavera
dia0c|d~estación lles caen as follas a moitas árbores|No outono|Na primavera|No verán|En ningunha
dia0c|m~cor ten que estar o semáforo para poder cruzar|Verde|Vermello|Amarelo|Azul
dia0c|p~se fai o queixo|Con leite|Con ovos|Con fariña|Con mel
dia0c|p~se fai o pan|Con fariña|Con mel|Con queixo|Con chocolate
dia0c|m~froita saen as pasas|Da uva|Do plátano|Da sandía|Do limón
dia0c|h~froita é amarela e se pela coa man|O plátano|O amorodo|A sandía|A uva
dia0c|h~usamos para ver a hora|Un reloxo|Unha regra|Un termómetro|Un compás
dia0c|Para que serve un termómetro|Para medir a temperatura|Para medir o peso|Para ver as estrelas|Para cortar papel
dia0c|r~rodas ten un triciclo|3|2|4|6
dia0d|r~rodas ten unha bicicleta|2|1|3|4
dia0c|r~cores se di que ten o arco da vella|7|5|10|12
dia0c|i~apaga os incendios|Os bombeiros|Os carteiros|Os panadeiros|Os pintores
dia0c|i~cura os animais|O veterinario|O dentista|O arquitecto|O piloto
dia0c|Onde se gardan os xeados para que non se derretan|No conxelador|No forno|No armario|Na lavadora
dia0c|y~é 5 + 3|8|7|9|6
dia0c|y~é 10 − 4|6|5|7|4
dia0c|y~é 3 × 4|12|7|9|14
dia0c|o~o dobre de 6|12|8|10|16
dia0c|q~lados ten un triángulo|3|4|5|6
dia0c|r~cousas hai nunha ducia|12|6|10|20
dia0c|h~hai que poñer no coche antes de arrancar|O cinto|O casco|O bañador|O paraugas
dia1c|q~días ten un ano bisesto|366|365|364|360
dia1c|q~anos son un século|100|10|50|1000
dia1c|q~gramos son un quilo|1000|100|10|500
dia1c|A cantos graos Celsius ferve a auga ao nivel do mar|A 100|A 50|A 80|A 150
dia1e|r~cartas ten unha baralla francesa sen comodíns|52|40|48|54
dia1e|Cales son os paus da baralla española|Ouros, copas, espadas e bastos|Picas, corazóns, rombos e trevos|Soles, lúas, copas e picas|Ouros, picas, copas e rombos
dia1e|r~casas ten un taboleiro de xadrez|64|32|81|100
dia1e|En xadrez, que peza se move en forma de L|O cabalo|O alfil|A torre|A dama
dia1c|y~suman as caras opostas dun dado|7|6|8|9
dia1g|m~país é típico o sushi|Do Xapón|De Tailandia|De México|De Grecia
dia1g|m~país é típica a pizza|De Italia|De Grecia|De Francia|De Turquía
dia1g|m~país son típicos os tacos|De México|Do Brasil|De Portugal|De Cuba
dia2c|p~se fai o hummus|Con garavanzos|Con lentellas|Con berenxena|Con fabas
dia2c|p~se fai o guacamole|Con aguacate|Con cogombro|Con chícharos|Con kiwi
dia2c|m~planta se saca o chocolate|Do cacao|Do café|Da vainilla|Da cana
dia2g|d~país naceu o queixo feta|En Grecia|En Suíza|En Italia|En Dinamarca
dia2c|h~metal líquido había nos termómetros antigos|O mercurio|O chumbo|O ferro|A prata
dia2h|h~día se celebra o Día Internacional da Muller|O 8 de marzo|O 1 de maio|O 14 de febreiro|O 25 de abril
dia2c|q~ceros ten un millón|6|5|7|9
nat0|h~animal fai o mel|A abella|A formiga|A bolboreta|A mosca
nat0|r~patas ten unha araña|8|6|4|10
nat0|h~animal ten o pescozo máis longo|A xirafa|O camelo|O cabalo|O elefante
nat0|d~se converte unha eiruga|En bolboreta|En araña|En miñoca|En libeliña
nat0|d~se converte un cágado|En ra|En peixe|En serpe|En lagarto
nat0|h~animal leva a súa cría nunha bolsa|O canguro|O coello|O raposo|O oso
nat0|n~a cría da vaca|Becerro|Poldro|Año|Leitón
nat0|n~a cría da ovella|Año|Becerro|Cabrito|Poldro
nat0|h~come un panda|Bambú|Peixe|Formigas|Mel
nat0|Onde viven os pingüíns emperador|Na Antártida|No Polo Norte|No deserto|Na selva
nat0|h~animal é o rei da selva nos contos|O león|O tigre|O lobo|O mono
nat0|h~animal ten trompa|O elefante|O rinoceronte|O hipopótamo|O crocodilo
nat0|h~animal ten raias brancas e negras|A cebra|A xirafa|O leopardo|O cervo
nat0|h~precisan as plantas para vivir|Auga e luz|Leite e pan|Sal e area|Fume e frío
nat0|h~parte da planta está baixo terra|A raíz|A flor|A folla|O froito
nat0|m~árbore saen as landras|Do carballo|Do piñeiro|Da maceira|Da palmeira
nat0|h~animal dorme colgado cabeza abaixo|O morcego|O moucho|O gato|A tartaruga
nat1|h~ave non voa e corre moi rápido|A avestruz|O cisne|O voitre|A gaivota
nat1|h~é un golfiño|Un mamífero|Un peixe|Un réptil|Un anfibio
nat1|h~animal cambia de cor para camuflarse ou comunicarse|O camaleón|O canguro|A cebra|O ourizo
nat1|h~animal garda graxa nas chepas|O camelo|O búfalo|O cabalo|A llama
nat1|r~chepas ten un dromedario|1|2|3|0
nat1|h~comen os coalas|Follas de eucalipto|Bambú|Peixes|Insectos
nat1|o~o mamífero que voa de verdade|O morcego|O esquío voador|O colugo|O golfiño
nat1|h~dinosauro tiña tres cornos na cabeza|O tricerátops|O tiranosauro|O diplodocus|O velociraptor
nat2|h~insecto produce a seda|O verme da seda|A abella|A cigarra|O grilo
nat2|o~o peixe máis grande do mundo|A quenlla balea|A quenlla branca|O atún vermello|A manta raia
nat2|o~a ave máis pequena do mundo|O colibrí abella|O pardal|O paporrubio|O xílgaro
nat2|h~cabaliño de mar leva os ovos na súa bolsa|O macho|A femia|Os dous|Ningún
nat2|h~árbores son as máis altas do mundo|As secuoias|As oliveiras|As palmeiras|Os cedros
nat2|o~o único continente sen formigas nativas|A Antártida|Oceanía|Europa|América
nat2|h~mamífero pon ovos|O ornitorrinco|O morcego|A lontra|O castor
nat3|q~ollos, simples e compostos, ten en total unha abella|5|2|4|8
nat3|m~se alimentan sobre todo as baleas azuis|De krill|De atúns|De focas|De algas
cie0|h~estrela nos dá luz e calor|O Sol|A Lúa|Venus|A estrela polar
cie0|d~se converte a auga cando se conxela|En xeo|En vapor|En sal|En nubes
cie0|p~parte do corpo ulimos|Co nariz|Cos ollos|Coas orellas|Coas mans
cie0|q~dedos tes entre as dúas mans|10|5|8|20
cie0|d~planeta vivimos|Na Terra|En Marte|En Xúpiter|En Venus
cie0|h~planeta ten os aneis máis rechamantes|Saturno|Marte|Venus|Mercurio
cie0|h~órgano bombea o sangue|O corazón|O cerebro|O estómago|O pulmón
cie0|h~atrae un imán|O ferro|A madeira|O papel|O plástico
cie0|p~parte do corpo pensamos|Co cerebro|Co corazón|Co estómago|Cos pulmóns
cie1|h~planeta se coñece como o planeta vermello|Marte|Venus|Saturno|Neptuno
cie1|o~a fórmula da auga|H₂O|CO₂|O₂|NaCl
cie1|h~gas precisamos respirar para vivir|Osíxeno|Helio|Metano|Hidróxeno
cie1|y~tarda a Terra en dar unha volta ao Sol|Un ano|Un día|Un mes|Unha semana
cie2|i~gañou o Nobel en dúas ciencias distintas, Física e Química|Marie Curie|Albert Einstein|Niels Bohr|Isaac Newton
cie2|h~científico propuxo a teoría da evolución por selección natural|Charles Darwin|Isaac Newton|Louis Pasteur|Nikola Tesla
cie2|h~instrumento mide os terremotos|O sismógrafo|O barómetro|O altímetro|O higrómetro
cie2|h~grupo sanguíneo é o doador universal de glóbulos vermellos|0 negativo|AB positivo|A positivo|B negativo
cie3|p~cifras empeza o número pi|3,1415|3,1614|3,1145|3,4115
cie3|h~partícula do átomo ten carga negativa|O electrón|O protón|O neutrón|O fotón
cie3|x~se lle atribúe o primeiro programa para unha máquina de calcular|Ada Lovelace|Alan Turing|Grace Hopper|Blaise Pascal
cin0|n~o boneco vaqueiro de «Toy Story»|Woody|Buzz|Rex|Slinky
cin0|h~clase de peixe é Nemo|Un peixe pallaso|Unha quenlla|Un peixe globo|Unha sardiña
cin0|n~o boneco de neve de «Frozen»|Olaf|Sven|Kristoff|Hans
cin0|h~lle medra a Pinocho cando mente|O nariz|As orellas|Os pés|O pelo
cin0|h~perdeu a Cincenta no baile|Un zapato|Un anel|A coroa|Unha luva
cin0|q~ananos acompañan a Brancaneves|7|5|3|9
cin0|m~cor é Shrek|Verde|Azul|Vermello|Amarelo
cin0|i~comeu á avoa de Carapuchiña|O lobo|O oso|O raposo|O cazador
cin0|p~material fixo a súa casa o porquiño máis traballador|Con ladrillos|Con palla|Con madeira|Con papel
cin0|n~o león que será rei en «O rei león»|Simba|Scar|Timón|Pumba
cin1|d~se transforma a carroza da Cincenta á medianoite|En cabaza|En rato|En mazá|En pedra
cin1|t~colexio de maxia vai Harry Potter|A Hogwarts|A Beauxbatons|A Durmstrang|A Narnia
cin1|i~é o pai de Luke Skywalker|Darth Vader|Obi-Wan Kenobi|Han Solo|Yoda
cin1|m~cor é a pel dos na'vi en «Avatar»|Azul|Verde|Vermella|Morada
cin1|h~superheroe é en realidade Bruce Wayne|Batman|Superman|Spider-Man|Iron Man
cin1|h~superheroe é en realidade Peter Parker|Spider-Man|Batman|Thor|Hulk
cin1|d~casa vive Bob Esponja|Nunha piña|Nunha cuncha|Nunha cabaza|Nun barco
cin1|h~hai que botar ao lume en «O señor dos aneis»|O anel único|A espada rota|A coroa do rei|O mapa do anano
cin1|h~estatua dourada entrega a Academia de Hollywood|O Óscar|O Goya|A Palma de Ouro|O Oso de Ouro
cin2|s~chaman os premios do cine español|Goya|Óscar|César|BAFTA
cin2|s~chaman os premios do audiovisual galego|Mestre Mateo|Goya|Gaudí|Feroz
cin2|d~cidade se entrega a Palma de Ouro|En Cannes|En Venecia|En Berlín|En San Sebastián
cin2|h~premio lle dá o festival de San Sebastián á mellor película|A Cuncha de Ouro|O León de Ouro|O Oso de Ouro|A Palma de Ouro
cin2|h~actriz foi Leia en «A guerra das galaxias»|Carrie Fisher|Sigourney Weaver|Meryl Streep|Jodie Foster
cin2|i~interpretou a Indiana Jones en «Na procura da arca perdida»|Harrison Ford|Sean Connery|Mel Gibson|Tom Hanks
cin2|h~actriz española gañou o Óscar por «Vicky Cristina Barcelona»|Penélope Cruz|Carmen Maura|Maribel Verdú|Victoria Abril
cin3|i~é o Gordo de «O Gordo e o Fraco»|Oliver Hardy|Stan Laurel|Buster Keaton|Harold Lloyd
cin3|h~irmáns fixeron unha famosa proxección de cine en París en 1895|Os Lumière|Os Marx|Os Grimm|Os Wright
cin3|h~palabra murmura Kane ao morrer en «Cidadán Kane»|Rosebud|Xanadu|Susan|Charles
dep0|p~parte do corpo non se pode tocar o balón en fútbol|Coas mans|Cos pés|Coa cabeza|Co peito
dep0|d~deporte se mete o balón nunha canastra|En baloncesto|En fútbol|En tenis|En natación
dep0|h~medalla gaña quen queda en primeiro lugar|A de ouro|A de prata|A de bronce|A de ferro
dep0|d~deporte se usan unha raqueta e unha rede no medio|En tenis|En fútbol|En xudo|En ciclismo
dep0|h~leva un ciclista na cabeza para protexerse|Un casco|Unha gorra|Unha coroa|Unha pucha
dep1|Cada cantos anos se celebran os Xogos Olímpicos de verán|Cada 4|Cada 2|Cada 5|Cada 10
dep1|q~aros ten o símbolo olímpico|5|4|6|7
dep1|q~xogadores de cada equipo hai na pista en baloncesto|5|6|7|11
dep1|q~puntos vale un triplo en baloncesto|3|1|2|4
dep1|m~cor é o maillot do líder do Tour de Francia|Amarelo|Vermello|Rosa|Verde
dep2|m~cor é o maillot do líder do Giro de Italia|Rosa|Amarelo|Vermello|Azul
dep2|i~marcou o gol de España na final do Mundial de 2010|Andrés Iniesta|David Villa|Fernando Torres|Xavi Hernández
dep2|h~selección gañou o Mundial feminino de fútbol de 2023|España|Inglaterra|Os Estados Unidos|Alemaña
dep1|h~torneo gañou Rafa Nadal 14 veces|Roland Garros|Wimbledon|O Aberto de Australia|O Aberto dos EUA
dep2|d~superficie se xoga Wimbledon|En herba|En terra batida|En pista dura|En moqueta
dep2|q~quilómetros ten unha maratón, máis ou menos|42|21|50|100
dep2|m~país é o velocista Usain Bolt|De Xamaica|Dos Estados Unidos|De Kenya|De Cuba
dep2|d~deporte destacou Michael Phelps|En natación|En atletismo|En remo|En ximnasia
dep2|h~galego foi cinco veces campión do mundo de tríatlon|Javier Gómez Noya|David Cal|Óscar Pereiro|Iván Raña
dep3|d~deporte gañou cinco medallas olímpicas o galego David Cal|En piragüismo|En vela|En remo|En ciclismo
dep2|h~equipo xoga no estadio de Balaídos|O Celta de Vigo|O Deportivo|O Racing de Ferrol|O Lugo
dep2|h~equipo xoga no estadio de Riazor|O Deportivo|O Celta de Vigo|O Compostela|O Pontevedra
dep3|d~ano gañou a Liga o Deportivo da Coruña|2000|1994|1996|2004
dep3|q~xogadores saen ao campo nun equipo de rugby union|15|11|13|7
dep2|q~xogadores hai na pista nun equipo de voleibol|6|5|7|11
dep3|d~país naceu o xudo|No Xapón|Na China|En Corea do Sur|No Brasil
art0|r~cordas ten unha guitarra española|6|4|5|8
art0|h~instrumento ten teclas brancas e negras|O piano|A frauta|O tambor|A guitarra
art0|h~nota vai despois de do, re, mi|Fa|Sol|La|Si
art0|h~instrumento se toca con baquetas|O tambor|A trompeta|O violín|A frauta
art1|h~pintor cortou parte dunha orella|Vincent van Gogh|Pablo Picasso|Salvador Dalí|Claude Monet
art1|d~cidade naceu Pablo Picasso|En Málaga|En Barcelona|En Sevilla|En Madrid
art1e|m~cidade inglesa eran The Beatles|De Liverpool|De Londres|De Manchester|De Bristol
art1e|i~foi o cantante de Queen|Freddie Mercury|David Bowie|Elton John|Mick Jagger
art1e|t~cantante lle chamaban «o rei do pop»|Michael Jackson|Elvis Presley|Prince|Stevie Wonder
art1e|m~país é a cantante Shakira|De Colombia|De México|Da Arxentina|De Cuba
art2e|h~cantante compuxo e gravou primeiro «Un ramito de violetas»|Cecilia|Mari Trini|Rocío Jurado|Massiel
art2e|h~grupo galego cantaba «Miña terra galega»|Siniestro Total|Os Resentidos|Golpes Bajos|Luar na Lubre
art2e|h~instrumento toca Carlos Núñez|A gaita|O piano|O violín|A batería
art2e|h~cantante gañou Eurovisión en 1968 con «La, la, la»|Massiel|Salomé|Karina|Rocío Jurado
art2|h~compositor seguiu creando música despois de quedar xordo|Beethoven|Mozart|Vivaldi|Chopin
art2|p~movemento se relaciona a Claude Monet|O impresionismo|O cubismo|O surrealismo|O barroco
art2|i~esculpiu o «David» de mármore que está en Florencia|Miguel Anxo|Leonardo da Vinci|Rodin|Botticelli
art3|i~esculpiu «O pensador»|Auguste Rodin|Miguel Anxo|Bernini|Donatello
art1|No conto, que usou Hansel para marcar o camiño a segunda vez|Faragullas de pan|Pedras brancas|Follas secas|Caramelos
art1|h~detective creou Arthur Conan Doyle|Sherlock Holmes|Hércules Poirot|Miss Marple|Maigret
art1|n~o can de Tintín|Milú|Idéfix|Snoopy|Pluto
art1|h~galo caeu na marmita da poción cando era pequeno|Obélix|Astérix|Panorámix|Abraracúrcix
art1|i~debuxou a Mortadelo y Filemón|Francisco Ibáñez|Quino|Jan|Escobar
his0|Onde pintaban animais as persoas da prehistoria|En covas|En castelos|En barcos|En igrexas
his0|i~vivía nos castelos da Idade Media|Os nobres e os reis|Os dinosauros|Os astronautas|Os robots
his0|d~país construíron os faraóns as pirámides de Guiza|En Exipto|En México|En Grecia|Na China
his1|d~ano chegou Cristovo Colón a América|1492|1392|1592|1789
his1|s~chamaban as tres naves de Colón|A Pinta, a Niña e a Santa María|A Trinidad, a Victoria e a Concepción|A Niña, a Victoria e a Santa Ana|A Pinta, a Trinidad e a Santiago
his1|h~escritura usaban os antigos exipcios nos seus templos|Xeroglíficos|Runas|Letras latinas|Ideogramas chineses
his1|h~pobo construíu o Coliseo|Os romanos|Os gregos|Os exipcios|Os viquingos
his1|h~pobo construíu Machu Picchu|Os incas|Os maias|Os aztecas|Os olmecas
his2|d~ano caeu o Muro de Berlín|1989|1961|1975|1999
his2|i~completou a primeira volta ao mundo tras morrer Magalláns|Juan Sebastián Elcano|Hernán Cortés|Vasco da Gama|Francisco Pizarro
his2|d~século empezou a Revolución francesa|No XVIII|No XVI|No XVII|No XIX
his2|i~foi a primeira muller en viaxar ao espazo|Valentina Tereshkova|Sally Ride|Amelia Earhart|Marie Curie
his2|i~foi a primeira persoa en viaxar ao espazo|Iuri Gagarin|Neil Armstrong|John Glenn|Buzz Aldrin
his2|i~introduciu a imprenta de tipos móbiles en Europa|Johannes Gutenberg|Leonardo da Vinci|Galileo Galilei|Martiño Lutero
his3|d~ano caeu o Imperio romano de Occidente|476|325|711|1066
his3|h~volcán sepultou Pompeia|O Vesuvio|O Etna|O Stromboli|O Teide
his3|h~pedra axudou a descifrar os xeroglíficos|A pedra de Rosetta|A pedra do Sol|A pedra filosofal|A pedra de Blarney
geo0|h~forma ten a Terra, máis ou menos|De bóla|De cubo|De prato|De estrela
geo0|h~é máis grande|Un océano|Un río|Unha poza|Un lago
geo0|h~sae dun volcán cando entra en erupción|Lava|Neve|Area de praia|Auga da billa
geo0|d~país está a torre Eiffel|En Francia|En Italia|En España|No Xapón
geo1|o~o océano máis grande|O Pacífico|O Atlántico|O Índico|O Ártico
geo1|h~país ten forma de bota|Italia|Grecia|Portugal|Noruega
geo1|p~país comparte España a súa fronteira máis longa|Con Portugal|Con Francia|Con Andorra|Con Marrocos
geo2|h~liña imaxinaria divide a Terra en norte e sur|O ecuador|O meridiano de Greenwich|O trópico de Cáncer|O círculo polar
geo2|h~cidade está en dous continentes, Europa e Asia|Istambul|Atenas|O Cairo|Moscova
geo3|o~a fosa oceánica máis profunda|A das Marianas|A de Porto Rico|A de Tonga|A do Xapón
geo0|a~de Francia|París|Lisboa|Roma|Atenas
geo0|a~de Italia|Roma|Milán|París|Lisboa
geo0|a~de Portugal|Lisboa|Porto|Roma|Londres
geo0|a~do Reino Unido|Londres|Atenas|París|Lisboa
geo0|a~de Alemaña|Berlín|Múnic|Atenas|Roma
geo0|a~de Grecia|Atenas|Londres|Lisboa|París
geo1|a~de Rusia|Moscova|San Petersburgo|Viena|Estocolmo
geo1|a~do Xapón|Tokio|Teherán|Camberra|Seúl
geo1|a~da Arxentina|Buenos Aires|A Habana|Lima|Montevideo
geo1|a~de Irlanda|Dublín|Moscova|Budapest|Estocolmo
geo1|a~de Bélxica|Bruxelas|Varsovia|Ámsterdam|Budapest
geo1|a~de Austria|Viena|Dublín|Varsovia|Copenhague
geo1|a~de Exipto|O Cairo|Alxer|Nairobi|Dakar
geo1|a~de Suecia|Estocolmo|Ámsterdam|Dublín|Varsovia
geo1|a~de Polonia|Varsovia|Bruxelas|Moscova|Estocolmo
geo1|a~de Dinamarca|Copenhague|Varsovia|Estocolmo|Ámsterdam
geo1|a~de Noruega|Oslo|Dublín|Bruxelas|Moscova
geo1|a~de Cuba|A Habana|Caracas|Santiago|Bogotá
geo1|a~do Perú|Lima|A Habana|Caracas|Buenos Aires
geo1|a~de Colombia|Bogotá|Caracas|Buenos Aires|Brasilia
geo1|a~de Venezuela|Caracas|Buenos Aires|A Habana|Brasilia
geo1|a~dos Países Baixos|Ámsterdam|Rotterdam|Bruxelas|Copenhague
geo1|a~de Hungría|Budapest|Bruxelas|Estocolmo|Varsovia
geo2|a~do Canadá|Ottawa|Toronto|Montevideo|Santiago
geo2|a~de Australia|Camberra|Sidney|Teherán|Bangkok
geo2|a~de Turquía|Ankara|Istambul|Bangkok|Hanoi
geo2|a~do Brasil|Brasilia|Río de Xaneiro|Montevideo|Ottawa
geo2|a~de Finlandia|Helsinqui|Belgrado|Bucarest|Zagreb
geo2|a~de Suíza|Berna|Zúric|Sofía|Kíiv
geo2|a~da República Checa|Praga|Sofía|Kíiv|Helsinqui
geo2|a~de Croacia|Zagreb|Sofía|Praga|Bucarest
geo2|a~de Romanía|Bucarest|Belgrado|Zagreb|Reiquiavik
geo2|a~de Bulgaria|Sofía|Bucarest|Praga|Zagreb
geo2|a~de Marrocos|Rabat|Casablanca|Alxer|Nairobi
geo2|a~do Uruguai|Montevideo|Santiago|Brasilia|Ottawa
geo2|a~de Ecuador|Quito|Guayaquil|Santiago|Ottawa
geo2|a~de Islandia|Reiquiavik|Helsinqui|Zagreb|Budapest
geo2|a~da India|Nova Deli|Bombai|Ankara|Camberra
geo2|a~de Corea do Sur|Seúl|Bangkok|Camberra|Hanoi
geo2|a~de Tailandia|Bangkok|Ankara|Bagdad|Teherán
geo2|a~de Ucraína|Kíiv|Bucarest|Belgrado|Berna
geo2|a~de Serbia|Belgrado|Kíiv|Helsinqui|Zagreb
geo2|a~de Vietnam|Hanoi|Wellington|Seúl|Teherán
geo2|a~de Kenya|Nairobi|Alxer|Rabat|Maputo
geo2|a~das Filipinas|Manila|Bangkok|Teherán|Ankara
geo2|a~de Nova Zelandia|Wellington|Auckland|Seúl|Teherán
geo2|a~do Irán|Teherán|Ankara|Hanoi|Bagdad
geo2|a~do Iraq|Bagdad|Hanoi|Ankara|Seúl
geo2|a~de Alxeria|Alxer|Rabat|Nairobi|Maputo
geo2|a~de Chile|Santiago|Montevideo|Brasilia|Quito
geo3|a~de Eslovenia|Liubliana|A Valeta|Riga|Vilnius
geo3|a~de Eslovaquia|Bratislava|Liubliana|A Valeta|Reiquiavik
geo3|a~de Lituania|Vilnius|Skopje|Bratislava|Nicosia
geo3|a~de Letonia|Riga|Skopje|A Valeta|Vilnius
geo3|a~de Estonia|Talín|Tirana|A Valeta|Liubliana
geo3|a~do Nepal|Katmandú|Damasco|Cabul|Islamabad
geo3|a~do Senegal|Dakar|Luanda|Rabat|Maputo
geo3|a~de Etiopía|Adís Abeba|Dakar|Maputo|Luanda
geo3|a~de Casaquistán|Astaná|Almaty|Bakú|Tbilisi
geo3|a~de Acerbaixán|Bakú|Islamabad|Doha|Damasco
geo3|a~de Xeorxia|Tbilisi|Katmandú|Bakú|Iereván
geo3|a~de Armenia|Iereván|Cabul|Astaná|Doha
geo3|a~de Xamaica|Kingston|Asunción|Managua|Montevideo
geo3|a~do Paraguai|Asunción|Kingston|Managua|Ottawa
geo3|a~de Nicaragua|Managua|Asunción|Kingston|Quito
geo3|a~de Angola|Luanda|Maputo|Adís Abeba|Dakar
geo3|a~de Mozambique|Maputo|Luanda|Adís Abeba|Dakar
geo3|a~do Paquistán|Islamabad|Karachi|Katmandú|Cabul
geo3|a~de Afganistán|Cabul|Astaná|Tbilisi|Islamabad
geo3|a~de Malta|A Valeta|Bratislava|Liubliana|Talín
geo3|a~de Chipre|Nicosia|Talín|Vilnius|A Valeta
geo3|a~de Albania|Tirana|Talín|Nicosia|Skopje
geo3|a~de Macedonia do Norte|Skopje|Vilnius|Nicosia|Talín
geo3|a~de Camboxa|Phnom Penh|Cabul|Iereván|Islamabad
geo3|a~de Qatar|Doha|Iereván|Damasco|Tbilisi
geo3|a~de Siria|Damasco|Katmandú|Phnom Penh|Cabul
geo0|d~parte do mundo está Exipto|África|Europa|Antártida|América do Sur
geo0|d~parte do mundo está o Xapón|Asia|Europa|América do Norte|África
geo0|d~parte do mundo está España|Europa|Asia|África|Oceanía
geo0|d~parte do mundo está Marrocos|África|Europa|Asia|Oceanía
geo0|d~parte do mundo está a Arxentina|América do Sur|América do Norte|Antártida|África
geo0|d~parte do mundo está a China|Asia|Oceanía|Antártida|Europa
geo0|d~parte do mundo está Kenya|África|Europa|Asia|Oceanía
geo0|d~parte do mundo está a India|Asia|Europa|Antártida|Oceanía
geo0|d~parte do mundo está o Canadá|América do Norte|Europa|África|Antártida
geo0|d~parte do mundo está Italia|Europa|Oceanía|África|Asia
geo0|d~parte do mundo está o Brasil|América do Sur|América do Norte|África|Oceanía
geo0|d~parte do mundo está Nixeria|África|Asia|Oceanía|América do Sur
geo0|d~parte do mundo está Noruega|Europa|Oceanía|Antártida|Asia
geo0|d~parte do mundo está o Perú|América do Sur|Oceanía|América do Norte|África
geo0|d~parte do mundo está Tailandia|Asia|África|Europa|Antártida
geo0|d~parte do mundo está o Senegal|África|Antártida|América do Sur|América do Norte
geo1|h~moeda se usa no Xapón|O ien|O rublo|O real|O sol
geo1|h~moeda se usa no Reino Unido|A libra esterlina|A rupia|O franco|O rublo
geo1|h~moeda se usa en Suíza|O franco|A rupia|O rublo|O zloty
geo1|h~moeda se usa en Rusia|O rublo|O ien|O franco|A rupia
geo1|h~moeda se usa na India|A rupia|O franco|O rublo|O zloty
geo2|h~moeda se usa en Turquía|A lira|O iuán|O zloty|O real
geo2|h~moeda se usa en Polonia|O zloty|A coroa|O iuán|O xéquel
geo2|h~moeda se usa en Suecia|A coroa|O xéquel|A lira|O dirham
geo2|h~moeda se usa en Marrocos|O dirham|A coroa|O real|O baht
geo2|h~moeda se usa en Israel|O xéquel|A lira|O sol|O dirham
geo2|h~moeda se usa na China|O iuán|O sol|O real|O zloty
geo2|h~moeda se usa no Brasil|O real|O baht|O dirham|O zloty
geo2|h~moeda se usa en Tailandia|O baht|O zloty|O sol|O dirham
geo2|h~moeda se usa en Corea do Sur|O won|O sol|A coroa|O xéquel
geo2|h~moeda se usa no Perú|O sol|O real|O xéquel|A coroa
geo2|h~moeda se usa na República Checa|A coroa|O iuán|O real|O franco
geo3|h~moeda se usa en Hungría|O forinto|O quetzal|A hrivna|O dong
geo3|h~moeda se usa en Vietnam|O dong|O guaraní|A hrivna|O forinto
geo3|h~moeda se usa en Ucraína|A hrivna|O quetzal|O guaraní|O forinto
geo3|h~moeda se usa no Paraguai|O guaraní|A hrivna|O dong|O forinto
geo3|h~moeda se usa en Guatemala|O quetzal|O guaraní|O zloty|O xéquel
cie1|l~osíxeno|O|Ca|He|C
cie1|h~elemento químico ten o símbolo H|Hidróxeno|Ferro|Prata|Nitróxeno
cie1|l~carbono|C|Ag|Au|O
cie1|h~elemento químico ten o símbolo Au|Ouro|Nitróxeno|Helio|Carbono
cie1|l~ferro|Fe|C|Ag|Au
cie1|h~elemento químico ten o símbolo Ag|Prata|Carbono|Osíxeno|Helio
cie1|l~nitróxeno|N|Au|H|Fe
cie1|h~elemento químico ten o símbolo Ca|Calcio|Nitróxeno|Hidróxeno|Prata
cie1|l~helio|He|O|Fe|N
cie2|h~elemento químico ten o símbolo Na|Sodio|Uranio|Silicio|Cinc
cie2|l~potasio|K|Hg|Li|Mg
cie2|h~elemento químico ten o símbolo Cu|Cobre|Cinc|Chumbo|Xofre
cie2|l~mercurio|Hg|Li|Na|Mg
cie2|h~elemento químico ten o símbolo Pb|Chumbo|Potasio|Uranio|Cobre
cie2|l~cinc|Zn|I|Ne|Pb
cie2|h~elemento químico ten o símbolo S|Xofre|Uranio|Aluminio|Potasio
cie2|l~cloro|Cl|Na|Pb|Li
cie2|h~elemento químico ten o símbolo I|Iodo|Litio|Cinc|Neon
cie2|l~uranio|U|K|Al|I
cie2|h~elemento químico ten o símbolo Mg|Magnesio|Aluminio|Potasio|Cloro
cie2|l~neon|Ne|Pb|Na|Al
cie2|h~elemento químico ten o símbolo Al|Aluminio|Xofre|Sodio|Cloro
cie2|l~platino|Pt|Al|Na|Li
cie2|h~elemento químico ten o símbolo Li|Litio|Xofre|Cinc|Chumbo
cie2|l~silicio|Si|Na|Al|Cl
cie3|h~elemento químico ten o símbolo Sn|Estaño|Níquel|Manganeso|Cobalto
cie3|l~fósforo|P|Bi|Sb|Ti
cie3|h~elemento químico ten o símbolo W|Volframio|Cobalto|Flúor|Bismuto
cie3|l~antimonio|Sb|Ni|W|Ti
cie3|h~elemento químico ten o símbolo Mn|Manganeso|Volframio|Estaño|Cobalto
cie3|l~níquel|Ni|Mn|F|Sb
cie3|h~elemento químico ten o símbolo Ti|Titanio|Cobalto|Fósforo|Níquel
cie3|l~cobalto|Co|F|Sn|Bi
cie3|h~elemento químico ten o símbolo As|Arsénico|Titanio|Níquel|Manganeso
cie3|l~bismuto|Bi|Co|Mn|Sb
cie3|h~elemento químico ten o símbolo F|Flúor|Estaño|Titanio|Níquel
art0|i~pintou «A Gioconda»|Leonardo da Vinci|Edvard Munch|Salvador Dalí|Diego Velázquez
art1|i~pintou «Guernica»|Pablo Picasso|Eugène Delacroix|Edvard Munch|Salvador Dalí
art1|i~pintou «As Meninas»|Diego Velázquez|Edvard Munch|Salvador Dalí|Leonardo da Vinci
art1|i~pintou «A noite estrelada»|Vincent van Gogh|Salvador Dalí|Leonardo da Vinci|Edvard Munch
art1|i~pintou «A Última Cea»|Leonardo da Vinci|Salvador Dalí|Eugène Delacroix|Edvard Munch
art1|i~pintou «O berro»|Edvard Munch|Salvador Dalí|El Greco|Frida Kahlo
art1|i~pintou «O nacemento de Venus»|Sandro Botticelli|Salvador Dalí|Leonardo da Vinci|Vincent van Gogh
art1|i~pintou «A persistencia da memoria»|Salvador Dalí|Edvard Munch|Leonardo da Vinci|Claude Monet
art2|i~pintou «A moza da perla»|Johannes Vermeer|Sandro Botticelli|Diego Velázquez|Pablo Picasso
art2|i~pintou «A rolda de noite»|Rembrandt|Rafael|El Greco|O Bosco
art2|i~pintou «O 3 de maio en Madrid»|Francisco de Goya|Vincent van Gogh|Pablo Picasso|Johannes Vermeer
art2|i~pintou «A Liberdade guiando o pobo»|Eugène Delacroix|Miguel Anxo|Francisco de Goya|Pablo Picasso
art2|i~pintou «O xardín das delicias»|O Bosco|El Greco|Diego Velázquez|Claude Monet
art2|i~pintou «Impresión, sol nacente»|Claude Monet|Miguel Anxo|O Bosco|El Greco
art2|i~pintou «As señoritas de Avignon»|Pablo Picasso|Eugène Delacroix|Francisco de Goya|Salvador Dalí
art2|i~pintou «A escola de Atenas»|Rafael|O Bosco|Pablo Picasso|Miguel Anxo
art2|i~pintou «A rendición de Breda»|Diego Velázquez|Francisco de Goya|Eugène Delacroix|Vincent van Gogh
art2|i~pintou «As fiandeiras»|Diego Velázquez|Sandro Botticelli|Vincent van Gogh|O Bosco
art2|i~pintou «A primavera»|Sandro Botticelli|Francisco de Goya|Pablo Picasso|Vincent van Gogh
art2|i~pintou «A leiteira»|Johannes Vermeer|Vincent van Gogh|Pablo Picasso|Eugène Delacroix
art2|i~pintou «Saturno devorando un fillo»|Francisco de Goya|Vincent van Gogh|Diego Velázquez|Eugène Delacroix
art2|i~pintou «Os comedores de patacas»|Vincent van Gogh|Eugène Delacroix|Frida Kahlo|O Bosco
art2|i~pintou «As dúas Fridas»|Frida Kahlo|Diego Velázquez|Claude Monet|Sandro Botticelli
art2|i~pintou «O enterro do conde de Orgaz»|El Greco|O Bosco|Miguel Anxo|Rafael
art2|i~pintou «A creación de Adán»|Miguel Anxo|Claude Monet|Vincent van Gogh|Johannes Vermeer
art3|i~pintou «American Gothic»|Grant Wood|Jan van Eyck|Georges Seurat|Rembrandt
art3|i~pintou «Noctámbulos»|Edward Hopper|René Magritte|Georges Seurat|Jan van Eyck
art3|i~pintou «O matrimonio Arnolfini»|Jan van Eyck|Édouard Manet|Georges Seurat|René Magritte
art3|i~pintou «A lección de anatomía do doutor Tulp»|Rembrandt|Grant Wood|Paul Cézanne|Henri Rousseau
art3|i~pintou «Tarde de domingo na illa da Grande Jatte»|Georges Seurat|Édouard Manet|Jan van Eyck|René Magritte
art3|i~pintou «Os xogadores de cartas»|Paul Cézanne|Henri Rousseau|Rembrandt|Pierre-Auguste Renoir
art3|i~pintou «O camiñante sobre o mar de néboa»|Caspar David Friedrich|Brueghel o Vello|Artemisia Gentileschi|Pierre-Auguste Renoir
art3|i~pintou «Os embaixadores»|Hans Holbein o Mozo|Caspar David Friedrich|Artemisia Gentileschi|Édouard Manet
art3|i~pintou «O carro de herba seca»|John Constable|Henri Rousseau|Paul Cézanne|Rembrandt
art3|i~pintou «Olympia»|Édouard Manet|Jan van Eyck|Georges Seurat|Henri Rousseau
art3|i~pintou «Baile no Moulin de la Galette»|Pierre-Auguste Renoir|Caspar David Friedrich|John Constable|Artemisia Gentileschi
art3|i~pintou «O fillo do home»|René Magritte|Jan van Eyck|Édouard Manet|Grant Wood
art3|i~pintou «A xitana durmida»|Henri Rousseau|Brueghel o Vello|Rembrandt|Artemisia Gentileschi
art3|i~pintou «A torre de Babel»|Brueghel o Vello|Jan van Eyck|Pierre-Auguste Renoir|John Constable
art3|i~pintou «Os cazadores na neve»|Brueghel o Vello|Hans Holbein o Mozo|Henri Rousseau|Pierre-Auguste Renoir
art3|i~pintou «Xudit decapitando a Holofernes»|Artemisia Gentileschi|Pierre-Auguste Renoir|Caspar David Friedrich|René Magritte
art3|i~pintou «A traizón das imaxes»|René Magritte|Grant Wood|Rembrandt|Paul Cézanne
cin1|f~Titanic»|James Cameron|Charles Chaplin|George Lucas|Ridley Scott
cin1|f~Quenlla»|Steven Spielberg|George Lucas|Charles Chaplin|Hayao Miyazaki
cin1|f~E.T., o extraterrestre»|Steven Spielberg|Peter Jackson|Pedro Almodóvar|Hayao Miyazaki
cin1|f~Parque Xurásico»|Steven Spielberg|Charles Chaplin|Hayao Miyazaki|Peter Jackson
cin1|f~A guerra das galaxias» (1977)|George Lucas|Peter Jackson|Charles Chaplin|Christopher Nolan
cin1|f~Avatar»|James Cameron|Charles Chaplin|Peter Jackson|Christopher Nolan
cin1|f~Tempos modernos»|Charles Chaplin|Roberto Benigni|Peter Jackson|Steven Spielberg
cin1|f~O señor dos aneis: a comunidade do anel»|Peter Jackson|Charles Chaplin|James Cameron|Hayao Miyazaki
cin2|f~Os paxaros»|Alfred Hitchcock|James Cameron|Hayao Miyazaki|Steven Spielberg
cin2|f~Pulp Fiction»|Quentin Tarantino|Christopher Nolan|Pedro Almodóvar|Tim Burton
cin2|f~A lista de Schindler»|Steven Spielberg|Quentin Tarantino|James Cameron|Stanley Kubrick
cin2|f~O padriño»|Francis Ford Coppola|James Cameron|Guillermo del Toro|Quentin Tarantino
cin2|f~2001: unha odisea do espazo»|Stanley Kubrick|Steven Spielberg|Quentin Tarantino|Pedro Almodóvar
cin2|f~O resplandor»|Stanley Kubrick|Steven Spielberg|Quentin Tarantino|Robert Zemeckis
cin2|f~Alien, o oitavo pasaxeiro»|Ridley Scott|Pedro Almodóvar|James Cameron|Stanley Kubrick
cin2|f~Blade Runner»|Ridley Scott|Hayao Miyazaki|Stanley Kubrick|Quentin Tarantino
cin2|f~Gladiator» (2000)|Ridley Scott|Stanley Kubrick|James Cameron|Tim Burton
cin2|f~Terminator»|James Cameron|Steven Spielberg|Quentin Tarantino|Roberto Benigni
cin2|f~Orixe»|Christopher Nolan|Roberto Benigni|Quentin Tarantino|Guillermo del Toro
cin2|f~Interstellar»|Christopher Nolan|Roberto Benigni|Pedro Almodóvar|Steven Spielberg
cin2|f~A vida é bela»|Roberto Benigni|James Cameron|Stanley Kubrick|Robert Zemeckis
cin2|f~Taxi Driver»|Martin Scorsese|Guillermo del Toro|Robert Zemeckis|Pedro Almodóvar
cin2|f~Forrest Gump»|Robert Zemeckis|Stanley Kubrick|Pedro Almodóvar|Guillermo del Toro
cin2|f~Regreso ao futuro»|Robert Zemeckis|Pedro Almodóvar|Guillermo del Toro|Hayao Miyazaki
cin2|f~A viaxe de Chihiro»|Hayao Miyazaki|Stanley Kubrick|Pedro Almodóvar|Tim Burton
cin2|f~O meu veciño Totoro»|Hayao Miyazaki|Stanley Kubrick|James Cameron|Quentin Tarantino
cin2|f~Os outros»|Alejandro Amenábar|Stanley Kubrick|Steven Spielberg|Christopher Nolan
cin2|f~O labirinto do fauno»|Guillermo del Toro|Pedro Almodóvar|Roberto Benigni|Robert Zemeckis
cin2|f~Eduardo Mans de Tesoira»|Tim Burton|Ridley Scott|Pedro Almodóvar|Robert Zemeckis
cin2|f~Todo sobre miña nai»|Pedro Almodóvar|Stanley Kubrick|Steven Spielberg|Roberto Benigni
cin3|f~Vertixe»|Alfred Hitchcock|Federico Fellini|John G. Avildsen|Jean-Pierre Jeunet
cin3|f~A xanela indiscreta»|Alfred Hitchcock|Bong Joon-ho|Clint Eastwood|Akira Kurosawa
cin3|f~Apocalypse Now»|Francis Ford Coppola|Jean-Pierre Jeunet|Giuseppe Tornatore|Akira Kurosawa
cin3|f~Cidadán Kane»|Orson Welles|Billy Wilder|Luis Buñuel|Víctor Erice
cin3|f~Casablanca»|Michael Curtiz|Clint Eastwood|Luis Buñuel|Orson Welles
cin3|f~La dolce vita»|Federico Fellini|Roman Polanski|Alejandro Amenábar|Jean-Pierre Jeunet
cin3|f~Cinema Paradiso»|Giuseppe Tornatore|Jonathan Demme|John G. Avildsen|Billy Wilder
cin3|f~Un dos nosos»|Martin Scorsese|Michael Curtiz|Akira Kurosawa|Orson Welles
cin3|f~O club da loita»|David Fincher|Akira Kurosawa|Sergio Leone|Luis Buñuel
cin3|f~Seven»|David Fincher|Billy Wilder|Bong Joon-ho|Martin Scorsese
cin3|f~Os sete samurais»|Akira Kurosawa|Sergio Leone|Jonathan Demme|David Lean
cin3|f~Con saias e ao tolo»|Billy Wilder|Jonathan Demme|Federico Fellini|David Lean
cin3|f~Parasitos»|Bong Joon-ho|Fritz Lang|Luis Buñuel|Alfred Hitchcock
cin3|f~Amélie»|Jean-Pierre Jeunet|Vittorio De Sica|David Fincher|Alejandro Amenábar
cin3|f~Mar adentro»|Alejandro Amenábar|Jean-Pierre Jeunet|Federico Fellini|Clint Eastwood
cin3|f~Metrópole»|Fritz Lang|Michael Curtiz|Luis Buñuel|John G. Avildsen
cin3|f~Million Dollar Baby»|Clint Eastwood|Víctor Erice|Roman Polanski|Mario Camus
cin3|f~O silencio dos años»|Jonathan Demme|Ingmar Bergman|Sergio Leone|Martin Scorsese
cin3|f~O bo, o feo e o malo»|Sergio Leone|Roman Polanski|David Lean|Víctor Erice
cin3|f~Belle de jour»|Luis Buñuel|David Lean|Bong Joon-ho|Akira Kurosawa
cin3|f~O sétimo selo»|Ingmar Bergman|David Fincher|Bong Joon-ho|Akira Kurosawa
cin3|f~Ladrón de bicicletas»|Vittorio De Sica|John G. Avildsen|Ingmar Bergman|Víctor Erice
cin3|f~Benvido, Mister Marshall»|Luis García Berlanga|Jean-Pierre Jeunet|John G. Avildsen|Billy Wilder
cin3|f~Os santos inocentes»|Mario Camus|Akira Kurosawa|Luis Buñuel|Víctor Erice
cin3|f~O espírito da colmea»|Víctor Erice|Mario Camus|Luis Buñuel|Orson Welles
cin3|f~O pianista»|Roman Polanski|Jonathan Demme|Federico Fellini|Alfred Hitchcock
cin3|f~Rocky»|John G. Avildsen|Vittorio De Sica|Michael Curtiz|Martin Scorsese
cin3|f~Lawrence de Arabia»|David Lean|David Fincher|Sergio Leone|Michael Curtiz
art0|c~Harry Potter e a pedra filosofal»|J. K. Rowling|Antoine de Saint-Exupéry|J. R. R. Tolkien|Lewis Carroll
art0|c~O Principiño»|Antoine de Saint-Exupéry|Rudyard Kipling|Lewis Carroll|Bram Stoker
art1|c~Don Quixote da Mancha»|Miguel de Cervantes|Astrid Lindgren|Lewis Carroll|J. R. R. Tolkien
art1|c~Romeu e Xulieta»|William Shakespeare|Miguel de Cervantes|J. R. R. Tolkien|Bram Stoker
art1|c~Vinte mil leguas de viaxe submarina»|Jules Verne|Bram Stoker|J. R. R. Tolkien|Lewis Carroll
art1|c~A volta ao mundo en oitenta días»|Jules Verne|Bram Stoker|Rudyard Kipling|J. R. R. Tolkien
art1|c~Alicia no país das marabillas»|Lewis Carroll|Astrid Lindgren|Rudyard Kipling|J. R. R. Tolkien
art1|c~O hobbit»|J. R. R. Tolkien|Miguel de Cervantes|Bram Stoker|Rudyard Kipling
art1|c~Hamlet»|William Shakespeare|Rudyard Kipling|J. R. R. Tolkien|Miguel de Cervantes
art1|c~O libro da selva»|Rudyard Kipling|J. R. R. Tolkien|Lewis Carroll|Astrid Lindgren
art1|c~Pippi Mediaslongas»|Astrid Lindgren|Rudyard Kipling|J. R. R. Tolkien|Jules Verne
art1|c~Drácula»|Bram Stoker|Astrid Lindgren|J. R. R. Tolkien|Daniel Defoe
art2|c~Cen anos de soidade»|Gabriel García Márquez|Mary Shelley|Agatha Christie|Juan Ramón Jiménez
art2|c~1984»|George Orwell|Ken Follett|Carlos Ruiz Zafón|Umberto Eco
art2|c~Rebelión na granxa»|George Orwell|Umberto Eco|Agatha Christie|Daniel Defoe
art2|c~Orgullo e prexuízo»|Jane Austen|Mary Shelley|Herman Melville|Isabel Allende
art2|c~Moby Dick»|Herman Melville|Agatha Christie|Suzanne Collins|Jonathan Swift
art2|c~A metamorfose»|Franz Kafka|Umberto Eco|Dan Brown|Jane Austen
art2|c~Crime e castigo»|Fiódor Dostoievski|Gabriel García Márquez|Dante Alighieri|Isabel Allende
art2|c~Guerra e paz»|Lev Tolstoi|Umberto Eco|Isabel Allende|Herman Melville
art2|c~Os miserables»|Victor Hugo|Mary Shelley|Jonathan Swift|Charles Dickens
art2|c~Os tres mosqueteiros»|Alexandre Dumas|Charles Dickens|Mark Twain|Mary Shelley
art2|c~A illa do tesouro»|Robert Louis Stevenson|Fiódor Dostoievski|Isabel Allende|Herman Melville
art2|c~O retrato de Dorian Gray»|Oscar Wilde|Suzanne Collins|Jane Austen|Daniel Defoe
art2|c~Robinson Crusoe»|Daniel Defoe|Mary Shelley|Jane Austen|Herman Melville
art2|c~As viaxes de Gulliver»|Jonathan Swift|Agatha Christie|George Orwell|Mark Twain
art2|c~O nome da rosa»|Umberto Eco|Daniel Defoe|Mary Shelley|Mark Twain
art2|c~Os piares da Terra»|Ken Follett|Mark Twain|Isabel Allende|Charles Dickens
art2|c~A divina comedia»|Dante Alighieri|Charles Dickens|Suzanne Collins|Mary Shelley
art2|c~A historia interminable»|Michael Ende|Carlos Ruiz Zafón|Isabel Allende|Jonathan Swift
art2|c~Conto de Nadal»|Charles Dickens|Herman Melville|Dante Alighieri|Fiódor Dostoievski
art2|c~Oliver Twist»|Charles Dickens|Jonathan Swift|George Orwell|Gabriel García Márquez
art2|c~As aventuras de Tom Sawyer»|Mark Twain|Dan Brown|Herman Melville|Umberto Eco
art2|c~Asasinato no Orient Express»|Agatha Christie|Mary Shelley|Isabel Allende|William Shakespeare
art2|c~A casa dos espíritos»|Isabel Allende|George Orwell|Herman Melville|Dante Alighieri
art2|c~A sombra do vento»|Carlos Ruiz Zafón|Agatha Christie|Juan Ramón Jiménez|Daniel Defoe
art2|c~Macbeth»|William Shakespeare|Gabriel García Márquez|Jonathan Swift|Umberto Eco
art2|c~A casa de Bernarda Alba»|Federico García Lorca|William Shakespeare|Fiódor Dostoievski|Juan Ramón Jiménez
art2|c~Platero e eu»|Juan Ramón Jiménez|Herman Melville|Fiódor Dostoievski|Mary Shelley
art2|c~A Odisea»|Homero|Jane Austen|Herman Melville|Agatha Christie
art2|c~O código Da Vinci»|Dan Brown|Oscar Wilde|Umberto Eco|Suzanne Collins
art2|c~Os xogos da fame»|Suzanne Collins|William Shakespeare|Oscar Wilde|Herman Melville
art3|c~Anna Karenina»|Lev Tolstoi|Lope de Vega|Albert Camus|Patrick Süskind
art3|c~Nosa Señora de París»|Victor Hugo|Ray Bradbury|Voltaire|Albert Camus
art3|c~O conde de Montecristo»|Alexandre Dumas|Charlotte Brontë|Giovanni Boccaccio|Henrik Ibsen
art3|c~O estraño caso do doutor Jekyll e o señor Hyde»|Robert Louis Stevenson|F. Scott Fitzgerald|Alexandre Dumas|Charlotte Brontë
art3|c~O Decamerón»|Giovanni Boccaccio|Camilo José Cela|Vladimir Nabokov|Julio Cortázar
art3|c~O vello e o mar»|Ernest Hemingway|Julio Cortázar|Charlotte Brontë|Alexandre Dumas
art3|c~O gran Gatsby»|F. Scott Fitzgerald|Benito Pérez Galdós|Alexandre Dumas|Camilo José Cela
art3|c~Lolita»|Vladimir Nabokov|J. D. Salinger|Aldous Huxley|Giovanni Boccaccio
art3|c~Un mundo feliz»|Aldous Huxley|Ernest Hemingway|Victor Hugo|Gustave Flaubert
art3|c~Fahrenheit 451»|Ray Bradbury|Lev Tolstoi|Henrik Ibsen|J. D. Salinger
art3|c~O vixía no centeo»|J. D. Salinger|Alexandre Dumas|Aldous Huxley|Ray Bradbury
art3|c~Madame Bovary»|Gustave Flaubert|Charlotte Brontë|Camilo José Cela|Ernest Hemingway
art3|c~Cumes borrascosos»|Emily Brontë|Lope de Vega|Juan Rulfo|Victor Hugo
art3|c~Jane Eyre»|Charlotte Brontë|Camilo José Cela|Vladimir Nabokov|Lev Tolstoi
art3|c~A familia de Pascual Duarte»|Camilo José Cela|J. D. Salinger|Gustave Flaubert|Charlotte Brontë
art3|c~O perfume»|Patrick Süskind|Aldous Huxley|Michael Ende|F. Scott Fitzgerald
art3|c~O estranxeiro»|Albert Camus|Ray Bradbury|Emily Brontë|Samuel Beckett
art3|c~O proceso»|Franz Kafka|Victor Hugo|Juan Rulfo|Henrik Ibsen
art3|c~Agardando a Godot»|Samuel Beckett|Albert Camus|Aldous Huxley|J. D. Salinger
art3|c~Casa de bonecas»|Henrik Ibsen|Lope de Vega|Julio Cortázar|Michael Ende
art3|c~Cándido»|Voltaire|Lope de Vega|Ray Bradbury|Michael Ende
art3|c~Vodas de sangue»|Federico García Lorca|Robert Louis Stevenson|Pedro Calderón de la Barca|Benito Pérez Galdós
art3|c~A vida é soño»|Pedro Calderón de la Barca|Federico García Lorca|F. Scott Fitzgerald|Gustave Flaubert
art3|c~Fuenteovejuna»|Lope de Vega|Alexandre Dumas|Victor Hugo|Julio Cortázar
art3|c~Rayuela»|Julio Cortázar|Lev Tolstoi|Ray Bradbury|Charlotte Brontë
art3|c~Pedro Páramo»|Juan Rulfo|Aldous Huxley|Voltaire|Michael Ende
art3|c~Cantares gallegos»|Rosalía de Castro|Patrick Süskind|Lope de Vega|Alexandre Dumas
art3|c~La Regenta»|Leopoldo Alas, «Clarín»|Pierre Choderlos de Laclos|Alexandre Dumas|J. D. Salinger
art3|c~Fortunata e Jacinta»|Benito Pérez Galdós|Rosalía de Castro|Alexandre Dumas|Robert Louis Stevenson
art3|c~As amizades perigosas»|Pierre Choderlos de Laclos|Federico García Lorca|Camilo José Cela|Robert Louis Stevenson
art3|c~Momo»|Michael Ende|Lev Tolstoi|Ray Bradbury|Alexandre Dumas
art1|i~compuxo «As catro estacións»|Antonio Vivaldi|Piotr Chaikovski|Manuel de Falla|Serguei Prokofiev
art1|i~compuxo «Para Elisa»|Ludwig van Beethoven|Piotr Chaikovski|Antonio Vivaldi|Johann Strauss (fillo)
art1|i~compuxo «O lago dos cisnes»|Piotr Chaikovski|Maurice Ravel|Antonio Vivaldi|Joaquín Rodrigo
art1|i~compuxo «O crebanoces»|Piotr Chaikovski|Joaquín Rodrigo|Antonio Vivaldi|Wolfgang Amadeus Mozart
art1|i~compuxo «A frauta máxica»|Wolfgang Amadeus Mozart|Antonio Vivaldi|Piotr Chaikovski|Johann Strauss (fillo)
art2|i~compuxo «Carmen»|Georges Bizet|Manuel de Falla|Johann Strauss (fillo)|Maurice Ravel
art2|i~compuxo «Aida»|Giuseppe Verdi|Maurice Ravel|Ludwig van Beethoven|Johann Strauss (fillo)
art2|i~compuxo «La traviata»|Giuseppe Verdi|Manuel de Falla|Joaquín Rodrigo|Maurice Ravel
art2|i~compuxo «As vodas de Fígaro»|Wolfgang Amadeus Mozart|Joaquín Rodrigo|Ludwig van Beethoven|Nikolai Rimski-Korsakov
art2|i~compuxo «Don Giovanni»|Wolfgang Amadeus Mozart|Ludwig van Beethoven|Serguei Prokofiev|Manuel de Falla
art2|i~compuxo «O barbeiro de Sevilla»|Gioachino Rossini|Manuel de Falla|Ludwig van Beethoven|Wolfgang Amadeus Mozart
art2|i~compuxo «Bolero»|Maurice Ravel|Manuel de Falla|Ludwig van Beethoven|Johann Strauss (fillo)
art2|i~compuxo «Concierto de Aranjuez»|Joaquín Rodrigo|Serguei Prokofiev|Maurice Ravel|Manuel de Falla
art2|i~compuxo «El amor brujo»|Manuel de Falla|Georges Bizet|Maurice Ravel|Joaquín Rodrigo
art2|i~compuxo «O Danubio azul»|Johann Strauss (fillo)|Ludwig van Beethoven|Maurice Ravel|Serguei Prokofiev
art2|i~compuxo «Madama Butterfly»|Giacomo Puccini|Joaquín Rodrigo|Manuel de Falla|Georges Bizet
art2|i~compuxo «Pequena serenata nocturna»|Wolfgang Amadeus Mozart|Joaquín Rodrigo|Serguei Prokofiev|Maurice Ravel
art2|i~compuxo «Pedro e o lobo»|Serguei Prokofiev|Joaquín Rodrigo|Georges Bizet|Manuel de Falla
art2|i~compuxo a sonata «Claro de lúa»|Ludwig van Beethoven|Johann Strauss (fillo)|Wolfgang Amadeus Mozart|Manuel de Falla
art3|i~compuxo «Rigoletto»|Giuseppe Verdi|Richard Wagner|Modest Musorgski|Igor Stravinski
art3|i~compuxo «Nabucco»|Giuseppe Verdi|Igor Stravinski|Modest Musorgski|Giacomo Puccini
art3|i~compuxo «Tosca»|Giacomo Puccini|George Gershwin|Camille Saint-Saëns|Gioachino Rossini
art3|i~compuxo «Turandot»|Giacomo Puccini|Igor Stravinski|Richard Wagner|Modest Musorgski
art3|i~compuxo «La bohème»|Giacomo Puccini|Giuseppe Verdi|Modest Musorgski|George Gershwin
art3|i~compuxo «Guillerme Tell»|Gioachino Rossini|Giuseppe Verdi|Camille Saint-Saëns|Edvard Grieg
art3|i~compuxo «A consagración da primavera»|Igor Stravinski|Richard Wagner|Giuseppe Verdi|Gioachino Rossini
art3|i~compuxo «O Mesías»|Georg Friedrich Händel|Nikolai Rimski-Korsakov|Camille Saint-Saëns|Igor Stravinski
art3|i~compuxo «Rhapsody in Blue»|George Gershwin|Richard Wagner|Igor Stravinski|Camille Saint-Saëns
art3|i~compuxo «Os planetas»|Gustav Holst|Edvard Grieg|Igor Stravinski|Gioachino Rossini
art3|i~compuxo «Cadros dunha exposición»|Modest Musorgski|Igor Stravinski|George Gershwin|Gustav Holst
art3|i~compuxo «Tristán e Isolda»|Richard Wagner|Giuseppe Verdi|George Gershwin|Giacomo Puccini
art3|i~compuxo «Tannhäuser»|Richard Wagner|Gustav Holst|Igor Stravinski|Jacques Offenbach
art3|i~compuxo «O holandés errante»|Richard Wagner|Giuseppe Verdi|Edvard Grieg|Gustav Holst
art3|i~compuxo «Peer Gynt»|Edvard Grieg|Giuseppe Verdi|Giacomo Puccini|Richard Wagner
art3|i~compuxo «Scheherezade»|Nikolai Rimski-Korsakov|Georg Friedrich Händel|Camille Saint-Saëns|Giacomo Puccini
art3|i~compuxo «O carnaval dos animais»|Camille Saint-Saëns|Giuseppe Verdi|Gioachino Rossini|Georg Friedrich Händel
art3|i~compuxo «Orfeo nos infernos»|Jacques Offenbach|George Gershwin|Camille Saint-Saëns|Gioachino Rossini
art3|i~compuxo «O paxaro de lume»|Igor Stravinski|Giacomo Puccini|Gustav Holst|Camille Saint-Saëns
art3|i~compuxo «Lohengrin»|Richard Wagner|Giacomo Puccini|Modest Musorgski|Giuseppe Verdi
dep1|b~1992|Barcelona|Río de Xaneiro|Londres|Sidney
dep1|b~2012|Londres|Río de Xaneiro|Pequín|Barcelona
dep1|b~2016|Río de Xaneiro|Londres|Barcelona|Os Ánxeles
dep1|b~2024|París|Londres|Barcelona|Río de Xaneiro
dep2|b~1936|Berlín|Múnic|Sidney|Pequín
dep2|b~1972|Múnic|Atenas|Moscova|Berlín
dep2|b~1980|Moscova|Pequín|Atlanta|Sidney
dep2|b~1984|Os Ánxeles|Berlín|Atenas|Sidney
dep2|b~1988|Seúl|Atenas|Pequín|Moscova
dep2|b~1996|Atlanta|Berlín|Sidney|Pequín
dep2|b~2000|Sidney|Atenas|Berlín|Atlanta
dep2|b~2004|Atenas|Pequín|Seúl|Moscova
dep2|b~2008|Pequín|Seúl|Múnic|Sidney
dep2|b~2020|Tokio|Seúl|Berlín|Múnic
dep2|b~1896|Atenas|Moscova|Berlín|Pequín
dep3|b~1900|París|Tokio|Ámsterdam|Helsinqui
dep3|b~1928|Ámsterdam|París|Montreal|Melbourne
dep3|b~1952|Helsinqui|Montreal|Ámsterdam|Tokio
dep3|b~1956|Melbourne|Montreal|Tokio|Cidade de México
dep3|b~1960|Roma|Tokio|París|Helsinqui
dep3|b~1964|Tokio|Montreal|Helsinqui|Melbourne
dep3|b~1968|Cidade de México|Ámsterdam|Montreal|Melbourne
dep3|b~1976|Montreal|París|Melbourne|Ámsterdam
dep1|e~2010|España|Francia|Italia|Uruguai
dep1|e~2022|Arxentina|España|Italia|Francia
dep2|e~1982|Italia|Alemaña|Uruguai|Francia
dep2|e~1986|Arxentina|Francia|Italia|Alemaña
dep2|e~1998|Francia|Alemaña|Italia|España
dep2|e~2002|Brasil|Italia|Alemaña|Francia
dep2|e~2006|Italia|Francia|Alemaña|Uruguai
dep2|e~2014|Alemaña|Uruguai|España|Francia
dep2|e~2018|Francia|Alemaña|Italia|Brasil
dep3|e~1930|Uruguai|Brasil|Alemaña Federal|Arxentina
dep3|e~1950|Uruguai|Arxentina|Brasil|Alemaña Federal
dep3|e~1958|Brasil|Uruguai|Inglaterra|Arxentina
dep3|e~1966|Inglaterra|Alemaña Federal|Brasil|Francia
dep3|e~1970|Brasil|Arxentina|Uruguai|Inglaterra
dep3|e~1974|Alemaña Federal|Inglaterra|Arxentina|Uruguai
dep3|e~1978|Arxentina|Brasil|Alemaña Federal|Inglaterra
dep3|e~1990|Alemaña Federal|Uruguai|Brasil|Arxentina
dep3|e~1994|Brasil|Uruguai|Inglaterra|Arxentina
geo1|k~Nilo|O mar Mediterráneo|O mar Negro|O océano Atlántico|O golfo de Bengala
geo1|k~Ebro|O mar Mediterráneo|O océano Atlántico|O mar Negro|O mar Caspio
geo2|k~Danubio|O mar Negro|O mar Caspio|O océano Atlántico|O mar Arábigo
geo2|k~Texo|O océano Atlántico|O mar Negro|O mar Caspio|O mar Mediterráneo
geo2|k~Douro|O océano Atlántico|O mar Caspio|O mar Negro|O mar Báltico
geo2|k~Volga|O mar Caspio|O mar Negro|O mar do Norte|O mar Báltico
geo3|k~Ródano|O mar Mediterráneo|O mar Arábigo|O mar do Norte|O mar Báltico
geo3|k~Po|O mar Adriático|O mar Arábigo|O mar Báltico|O océano Atlántico
geo3|k~Ganxes|O golfo de Bengala|O mar Mediterráneo|O mar Báltico|O océano Atlántico
geo3|k~Elba|O mar do Norte|O mar Adriático|O golfo de Bengala|O mar Báltico
geo3|k~Congo|O océano Atlántico|O mar Arábigo|O mar Adriático|O mar Báltico
dep1|j~Bayern de Múnic|Alemaña|Italia|Brasil|Arxentina
dep1|j~Juventus|Italia|Portugal|Grecia|Brasil
dep1|j~Benfica|Portugal|Italia|Arxentina|Francia
dep2|j~Ajax|Países Baixos|Turquía|Grecia|Francia
dep2|j~Boca Juniors|Arxentina|Francia|Brasil|Grecia
dep2|j~Porto|Portugal|Alemaña|Grecia|Francia
dep2|j~Borussia Dortmund|Alemaña|Turquía|Francia|Portugal
dep2|j~Flamengo|Brasil|Portugal|Grecia|Alemaña
dep2|j~Galatasaray|Turquía|Alemaña|Grecia|Francia
dep2|j~Olympiacos|Grecia|Portugal|Arxentina|Francia
dep3|j~PSV Eindhoven|Países Baixos|Bélxica|Exipto|Ucraína
dep3|j~Peñarol|Uruguai|Bélxica|Países Baixos|Ucraína
dep3|j~Shakhtar Donetsk|Ucraína|Uruguai|Países Baixos|Suíza
dep3|j~Anderlecht|Bélxica|Uruguai|Países Baixos|Suíza
dep3|j~Al-Ahly|Exipto|Ucraína|Suíza|Brasil
dep3|j~Basilea|Suíza|Exipto|Uruguai|Turquía
cie2|m~planeta é lúa Titán|Saturno|Neptuno|Marte|Xúpiter
cie2|m~planeta é lúa Ganimedes|Xúpiter|Saturno|Marte|Neptuno
cie2|m~planeta é lúa Fobos|Marte|Urano|Xúpiter|Saturno
cie2|m~planeta é lúa Ío|Xúpiter|Marte|Saturno|Neptuno
cie3|m~planeta é lúa Calisto|Xúpiter|Neptuno|Saturno|Marte
cie3|m~planeta é lúa Encélado|Saturno|Urano|Xúpiter|Neptuno
cie3|m~planeta é lúa Tritón|Neptuno|Saturno|Marte|Xúpiter
cie3|m~planeta é lúa Deimos|Marte|Urano|Xúpiter|Neptuno
cas1g|d~comunidade autónoma está a provincia de Barcelona|Cataluña|Asturias|Navarra|Galicia
cas1g|d~comunidade autónoma está a provincia de Pontevedra|Galicia|Cataluña|Navarra|Asturias
cas1g|d~comunidade autónoma está a provincia de Zaragoza|Aragón|Cataluña|Asturias|Galicia
cas1g|d~comunidade autónoma está a provincia de Málaga|Andalucía|Rexión de Murcia|Cataluña|Galicia
cas2g|d~comunidade autónoma está a provincia de Toledo|Castela-A Mancha|Comunidade de Madrid|Rexión de Murcia|País Vasco
cas2g|d~comunidade autónoma está a provincia de Cáceres|Estremadura|País Vasco|Rexión de Murcia|Navarra
cas2g|d~comunidade autónoma está a provincia de Huesca|Aragón|Navarra|Asturias|Estremadura
cas2g|d~comunidade autónoma está a provincia de Cádiz|Andalucía|Navarra|Rexión de Murcia|País Vasco
cas2g|d~comunidade autónoma está a provincia de León|Castela e León|Rexión de Murcia|Asturias|Comunidade de Madrid
cas2g|d~comunidade autónoma está a provincia de Guipúscoa|País Vasco|Rexión de Murcia|Estremadura|Navarra
cas3g|d~comunidade autónoma está a provincia de Soria|Castela e León|Rexión de Murcia|Asturias|Aragón
cas3g|d~comunidade autónoma está a provincia de Cuenca|Castela-A Mancha|Castela e León|Rexión de Murcia|Andalucía
cas3g|d~comunidade autónoma está a provincia de Teruel|Aragón|Navarra|Rexión de Murcia|Asturias
cas3g|d~comunidade autónoma está a provincia de Zamora|Castela e León|Rexión de Murcia|Andalucía|Navarra
cas3g|d~comunidade autónoma está a provincia de Palencia|Castela e León|Comunidade de Madrid|Navarra|Rexión de Murcia
cas3g|d~comunidade autónoma está a provincia de Xaén|Andalucía|Asturias|Navarra|Castela e León
cas3g|d~comunidade autónoma está a provincia de Guadalaxara|Castela-A Mancha|Rexión de Murcia|Castela e León|Aragón
cas3g|d~comunidade autónoma está a provincia de Albacete|Castela-A Mancha|Rexión de Murcia|Castela e León|Comunidade de Madrid
cas3g|d~comunidade autónoma está a provincia de Segovia|Castela e León|Rexión de Murcia|Andalucía|Comunidade de Madrid
cas1g|d~provincia galega está Vigo|Pontevedra|Ourense|A Coruña|Lugo
cas1g|d~provincia galega está Ferrol|A Coruña|Lugo|Ourense|Pontevedra
cas2g|d~provincia galega está Cambados|Pontevedra|A Coruña|Ourense|Lugo
cas2g|d~provincia galega está Sanxenxo|Pontevedra|Lugo|Ourense|A Coruña
cas2g|d~provincia galega está Monforte de Lemos|Lugo|A Coruña|Pontevedra|Ourense
cas2g|d~provincia galega está Ribadeo|Lugo|Pontevedra|Ourense|A Coruña
cas2g|d~provincia galega está Viveiro|Lugo|Pontevedra|A Coruña|Ourense
cas2g|d~provincia galega está Betanzos|A Coruña|Pontevedra|Lugo|Ourense
cas2g|d~provincia galega está Verín|Ourense|A Coruña|Lugo|Pontevedra
cas2g|d~provincia galega está Tui|Pontevedra|A Coruña|Lugo|Ourense
cas2g|d~provincia galega está Fisterra|A Coruña|Ourense|Lugo|Pontevedra
cas2g|d~provincia galega está O Grove|Pontevedra|A Coruña|Ourense|Lugo
cas2g|d~provincia galega está Vilagarcía de Arousa|Pontevedra|Ourense|Lugo|A Coruña
cas3g|d~provincia galega está Allariz|Ourense|A Coruña|Pontevedra|Lugo
cas3g|d~provincia galega está Mondoñedo|Lugo|Ourense|Pontevedra|A Coruña
cas3g|d~provincia galega está Sarria|Lugo|A Coruña|Ourense|Pontevedra
cas3g|d~provincia galega está Noia|A Coruña|Pontevedra|Ourense|Lugo
cas3g|d~provincia galega está Ortigueira|A Coruña|Ourense|Pontevedra|Lugo
cas3g|d~provincia galega está Lalín|Pontevedra|Lugo|A Coruña|Ourense
cas3g|d~provincia galega está Baiona|Pontevedra|Ourense|A Coruña|Lugo
cas3g|d~provincia galega está Muxía|A Coruña|Pontevedra|Ourense|Lugo
cas3g|d~provincia galega está O Carballiño|Ourense|Pontevedra|Lugo|A Coruña
cas3g|d~provincia galega está Foz|Lugo|Ourense|Pontevedra|A Coruña
cas3g|d~provincia galega está Burela|Lugo|Ourense|Pontevedra|A Coruña
cas3g|d~provincia galega está Padrón|A Coruña|Pontevedra|Ourense|Lugo
cas3g|d~provincia galega está A Estrada|Pontevedra|A Coruña|Lugo|Ourense
art1e|g~ABBA|Suecia|Italia|Francia|México
art1e|g~U2|Irlanda|Corea do Sur|Noruega|Italia
art1e|g~AC/DC|Australia|Corea do Sur|Reino Unido|Noruega
art1e|g~BTS|Corea do Sur|Noruega|Estados Unidos|Irlanda
art2e|g~Rammstein|Alemaña|Irlanda|Reino Unido|Noruega
art2e|g~Metallica|Estados Unidos|México|Francia|Noruega
art2e|g~Nirvana|Estados Unidos|Reino Unido|Francia|México
art2e|g~Daft Punk|Francia|Noruega|México|Suecia
art2e|g~Scorpions|Alemaña|Francia|Irlanda|Noruega
art2e|g~The Cranberries|Irlanda|Noruega|Francia|Italia
art2e|g~a-ha|Noruega|Irlanda|Francia|Italia
art2e|g~Måneskin|Italia|Estados Unidos|Francia|México
art2e|g~Queen|Reino Unido|Estados Unidos|Irlanda|México
art2e|g~Kraftwerk|Alemaña|Noruega|Irlanda|Reino Unido
art2e|g~The Rolling Stones|Reino Unido|Estados Unidos|México|Noruega
art2e|g~Soda Stereo|Arxentina|Noruega|Reino Unido|Italia
art2e|g~Maná|México|Noruega|Italia|Francia
art3e|g~Roxette|Suecia|Brasil|Australia|Canadá
art3e|g~Nightwish|Finlandia|Alemaña|Suecia|Brasil
art3e|g~INXS|Australia|Brasil|Arxentina|Finlandia
art3e|g~Sigur Rós|Islandia|Arxentina|Canadá|Suecia
art3e|g~Sepultura|Brasil|Suecia|Alemaña|Arxentina
art3e|g~Die Toten Hosen|Alemaña|Suecia|Finlandia|Canadá
art3e|g~Arcade Fire|Canadá|Islandia|Alemaña|Brasil
art3e|g~Los Fabulosos Cadillacs|Arxentina|Canadá|Australia|Finlandia
art1|i~creou o personaxe de Sherlock Holmes|Arthur Conan Doyle|Quino|Ian Fleming|Charles M. Schulz
art1|i~creou o personaxe de Hércules Poirot|Agatha Christie|Edgar Rice Burroughs|J. M. Barrie|Arthur Conan Doyle
art1|i~creou o personaxe de James Bond|Ian Fleming|Arthur Conan Doyle|Hergé|Jules Verne
art1|i~creou o personaxe de Tintín|Hergé|Quino|Ian Fleming|Jules Verne
art1|i~creou o personaxe de Mafalda|Quino|Hergé|Ian Fleming|J. M. Barrie
art2|i~creou o personaxe de Pinocho|Carlo Collodi|Agatha Christie|J. M. Barrie|Jules Verne
art2|i~creou o personaxe de Peter Pan|J. M. Barrie|Agatha Christie|Edgar Rice Burroughs|Carlo Collodi
art2|i~creou o personaxe de Snoopy|Charles M. Schulz|Agatha Christie|Carlo Collodi|Johnston McCulley
art2|i~creou o personaxe de Garfield|Jim Davis|Hugo Pratt|Morris|Jules Verne
art2|i~creou o personaxe de Tarzán|Edgar Rice Burroughs|Agatha Christie|Arturo Pérez-Reverte|Jules Verne
art2|i~creou o personaxe do capitán Nemo|Jules Verne|Jim Davis|Agatha Christie|J. M. Barrie
art2|i~creou o personaxe de Miss Marple|Agatha Christie|Carlo Collodi|Jules Verne|Jim Davis
art2|i~creou o personaxe de Corto Maltés|Hugo Pratt|Carlo Collodi|Morris|Jim Davis
art2|i~creou o personaxe de Lucky Luke|Morris|Hugo Pratt|Charles M. Schulz|Edgar Rice Burroughs
art3|i~creou o personaxe de Arsène Lupin|Maurice Leblanc|Stieg Larsson|Andrea Camilleri|Georges Simenon
art3|i~creou o personaxe de Philip Marlowe|Raymond Chandler|Robert E. Howard|Andrea Camilleri|G. K. Chesterton
art3|i~creou o personaxe do comisario Maigret|Georges Simenon|Robert E. Howard|Johnston McCulley|Arturo Pérez-Reverte
art3|i~creou o personaxe de Pepe Carvalho|Manuel Vázquez Montalbán|Johnston McCulley|Andrea Camilleri|G. K. Chesterton
art3|i~creou o personaxe do Zorro|Johnston McCulley|Dashiell Hammett|Robert E. Howard|Stieg Larsson
art3|i~creou o personaxe de Conan o Bárbaro|Robert E. Howard|Stieg Larsson|Dashiell Hammett|G. K. Chesterton
art3|i~creou o personaxe do capitán Alatriste|Arturo Pérez-Reverte|Patricia Highsmith|Robert E. Howard|Dashiell Hammett
art3|i~creou o personaxe do comisario Montalbano|Andrea Camilleri|Robert E. Howard|Maurice Leblanc|Johnston McCulley
art3|i~creou o personaxe do pai Brown|G. K. Chesterton|Raymond Chandler|Johnston McCulley|Andrea Camilleri
art3|i~creou o personaxe de Sam Spade|Dashiell Hammett|Andrea Camilleri|G. K. Chesterton|Maurice Leblanc
art3|i~creou o personaxe de Lisbeth Salander|Stieg Larsson|Robert E. Howard|Georges Simenon|Patricia Highsmith
art3|i~creou o personaxe de Tom Ripley|Patricia Highsmith|Arturo Pérez-Reverte|Georges Simenon|G. K. Chesterton
geo0|d~cidade está a torre Eiffel|París|Roma|Nova York|Madrid
geo1|d~cidade está a Sagrada Familia|Barcelona|Granada|Roma|Sevilla
geo1|d~cidade está a Estatua da Liberdade|Nova York|Roma|Londres|Madrid
geo1|d~cidade está o museo do Louvre|París|Nova York|Granada|Roma
geo1|d~cidade está a Alhambra|Granada|Roma|Sevilla|Ámsterdam
geo1|d~cidade está o Big Ben|Londres|Roma|Granada|Madrid
geo2|d~cidade está a Porta de Brandeburgo|Berlín|Dubai|Atenas|Bruxelas
geo2|d~cidade está o Partenón|Atenas|Dubai|A Coruña|Bruxelas
geo2|d~cidade está Santa Sofía|Istambul|Ámsterdam|Sevilla|Dubai
geo2|d~cidade está o Atomium|Bruxelas|Ámsterdam|Madrid|Atenas
geo2|d~cidade está a ponte Golden Gate|San Francisco|Londres|Ámsterdam|Río de Xaneiro
geo2|d~cidade está a ponte de Rialto|Venecia|Ámsterdam|Sevilla|Atenas
geo2|d~cidade está a Fontana de Trevi|Roma|Bruxelas|Atenas|Dubai
geo2|d~cidade está o rañaceos Burj Khalifa|Dubai|Londres|Ámsterdam|Milán
geo2|d~cidade está o Cristo Redentor do Corcovado|Río de Xaneiro|San Petersburgo|A Coruña|San Francisco
geo2|d~cidade está a Giralda|Sevilla|Lisboa|Londres|Dubai
geo2|d~cidade está o Rijksmuseum|Ámsterdam|A Coruña|Atenas|Kuala Lumpur
geo2|d~cidade está o museo do Hermitage|San Petersburgo|San Francisco|Kuala Lumpur|Río de Xaneiro
geo2|d~cidade está a Galería Uffizi|Florencia|Ámsterdam|Sevilla|Lisboa
geo2|d~cidade está a Torre de Hércules|A Coruña|Ámsterdam|Londres|Lisboa
geo2|d~cidade están as Torres Petronas|Kuala Lumpur|Bruxelas|Madrid|Atenas
geo2|d~cidade está a Torre de Belém|Lisboa|Atenas|Madrid|Dubai
geo2|d~cidade está o Museo Raíña Sofía|Madrid|Lisboa|Atenas|Bruxelas
geo3|d~cidade está a ponte de Carlos|Praga|París|Viena|Abu Dabi
geo3|d~cidade está o Ponte Vecchio|Florencia|Berlín|París|Cracovia
geo3|d~cidade está o museo de Pérgamo|Berlín|Venecia|Milán|Cracovia
geo3|d~cidade está a mesquita de Hassan II|Casablanca|Seattle|Toronto|Praga
geo3|d~cidade está o palacio de Schönbrunn|Viena|París|Berlín|Pequín
geo3|d~cidade está o castelo de Wawel|Cracovia|Toronto|Milán|Istambul
geo3|d~cidade está o palacio de Topkapi|Istambul|Barcelona|Cracovia|Abu Dabi
geo3|d~cidade está o museo de Orsay|París|Istambul|Pequín|Berlín
geo3|d~cidade están os Museos Capitolinos|Roma|Pequín|Venecia|Cracovia
geo3|d~cidade está a Cidade Prohibida|Pequín|Praga|París|Barcelona
geo3|d~cidade está o Palacio Ducal, a carón da praza de San Marcos|Venecia|París|Toronto|Abu Dabi
geo3|d~cidade está a mesquita Sheikh Zayed|Abu Dabi|Cracovia|Milán|Florencia
geo3|d~cidade está a Casa Batlló|Barcelona|Copenhague|Berlín|Milán
geo3|d~cidade está a Torre CN|Toronto|Barcelona|Abu Dabi|Pequín
geo3|d~cidade está a torre Space Needle|Seattle|Venecia|Toronto|Casablanca
geo3|d~cidade está o teatro da Scala|Milán|Pequín|Toronto|Seattle
art2|c~Frankenstein»|Mary Shelley|Oscar Wilde|Suzanne Collins|Jane Austen
geo1|k~Amazonas|O océano Atlántico|O mar Caspio|O mar Negro|O mar Báltico
geo2|k~Miño|O océano Atlántico|O mar Báltico|O mar Negro|O mar Caspio
geo2|k~Rin|O mar do Norte|O mar Báltico|O mar Mediterráneo|O mar Caspio
geo3|k~Vístula|O mar Báltico|O mar Arábigo|O mar Mediterráneo|O mar do Norte
geo3|k~Indo|O mar Arábigo|O mar Báltico|O mar Mediterráneo|O mar do Norte
dep2|j~Paris Saint-Germain|Francia|Grecia|Portugal|Brasil
geo2|d~cidade está o museo do Prado|Madrid|Londres|Dubai|Kuala Lumpur
geo1|d~cidade está o Coliseo|Roma|Granada|Nova York|Lisboa
geo2|d~cidade está o Museo Británico|Londres|Atenas|Sevilla|Madrid
geo3|d~cidade está a estatua da Sereíña|Copenhague|Istambul|Seattle|Casablanca
`;
