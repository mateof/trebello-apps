var PreguntasAviso = "The questions about capitals, countries, works and authors come from Wikidata (https://www.wikidata.org), under CC0. The other questions in this group were written for this app.";
var PreguntasComienzos = {
  "a": "Which ",
  "b": "What is the capital of ",
  "c": "In which ",
  "d": "Who wrote “",
  "e": "Who directed “",
  "f": "What is the ",
  "g": "Who created the character ",
  "h": "Who painted “",
  "i": "Who composed “",
  "j": "How many ",
  "k": "What ",
  "l": "Who ",
  "m": "Where ",
  "n": "On which "
};
var Preguntas = `
cas0h|k~do people in Spain eat with each stroke of midnight on New Year's Eve|Grapes|Cherries|Chestnuts|Olives
cas0h|j~grapes do people in Spain eat at New Year|12|10|7|24
cas0h|l~brings presents in Spain on the night of 5 January|The Three Wise Men|The Tooth Mouse|The Fairy Godmother|The Easter Bunny
cas0a|l~leaves a coin for a lost tooth in Spain|Pérez the Mouse|Puss in Boots|The Big Bad Wolf|The Easter Bunny
cas1c|f~main ingredient of Andalusian gazpacho|Tomato|Pumpkin|Lentils|Carrot
cas0c|a~two ingredients are always in a Spanish omelette|Eggs and potatoes|Bread and cheese|Rice and chicken|Flour and honey
cas1g|a~Spanish region is paella from|Valencia|Galicia|Asturias|Extremadura
cas1g|c~city is the Fallas festival held|Valencia|Seville|Bilbao|Zaragoza
cas1g|c~city do the San Fermín bull runs take place|Pamplona|Burgos|Logroño|Toledo
cas2g|k~do people throw at the festival in Buñol|Tomatoes|Flour|Oranges|Eggs
cas1g|f~highest mountain in Spain|Teide|Mulhacén|Aneto|Naranjo de Bulnes
cas2g|f~highest mountain on the Iberian Peninsula|Mulhacén|Teide|Aneto|Veleta
cas1g|f~longest river that flows only through Spain|The Ebro|The Tagus|The Douro|The Minho
cas2g|a~river flows through Seville|The Guadalquivir|The Guadiana|The Ebro|The Tagus
cas2g|a~river flows through Zaragoza|The Ebro|The Douro|The Júcar|The Segura
cas2g|j~autonomous communities does Spain have|17|15|19|50
cas2g|j~provinces does Spain have|50|17|48|52
cas3h|c~year was Spain's current constitution approved|1978|1931|1975|1986
cas3h|c~year did Spain join the European Economic Community|1986|1975|1992|1999
cas2g|a~Spanish city hosted the 1992 Universal Exposition|Seville|Barcelona|Madrid|Valencia
cas1a|a~architect designed the Sagrada Família|Antoni Gaudí|Santiago Calatrava|Rafael Moneo|Le Corbusier
cas2g|c~Spanish city is the mosque with red and white arches|Córdoba|Granada|Málaga|Toledo
cas1g|a~city has Spain's most famous Roman aqueduct|Segovia|Cádiz|Oviedo|Murcia
cas2g|c~Spanish region is the Altamira cave|Cantabria|Asturias|Navarre|Aragon
cas2g|a~Spanish city is known for its Hanging Houses|Cuenca|Ronda|Ávila|Soria
cas2g|a~Spanish city still has its complete medieval wall|Ávila|Madrid|Bilbao|Málaga
cas1g|a~group of islands does Tenerife belong to|The Canaries|The Balearics|The Cíes|The Azores
cas1g|a~of these islands is in the Balearics|Menorca|La Palma|Lanzarote|La Gomera
cas2g|k~is Spain's largest island|Majorca|Tenerife|Fuerteventura|Ibiza
cas2g|f~“silbo gomero” of La Gomera|A whistled language|A cheese|A dance|A wind
cas2g|a~Spanish region is the bean stew fabada from|Asturias|Murcia|Andalusia|The Canary Islands
cas2g|a~island is the pastry called ensaimada from|Majorca|Tenerife|Lanzarote|La Palma
cas1e|a~instrument usually accompanies flamenco|The guitar|The violin|The bagpipes|The piano
cas3h|a~king had the monastery of El Escorial built|Philip II|Charles III|Alfonso X|Ferdinand VII
cas3h|a~Castilian king was known as “the Wise”|Alfonso X|Philip II|Charles I|Peter I
cas1h|l~were Spain's Catholic Monarchs|Isabella and Ferdinand|Charles and Isabella|Philip and Mary|Joanna and Philip
cas1a|k~was the name of Don Quixote's horse|Rocinante|Babieca|Pegasus|Bucephalus
cas1a|l~was Don Quixote's squire|Sancho Panza|Lazarillo|El Cid|Don Juan
cas2a|k~was the name of El Cid's horse|Babieca|Rocinante|Tornado|Platero
cas1a|k~did Don Quixote think the windmills were|Giants|Dragons|Castles|Trees
cas0g|k~colours are the stripes on the Spanish flag|Red and yellow|Blue and white|Green and red|Black and white
cas0g|b~Spain|Madrid|Barcelona|Seville|Valencia
cas2h|n~date is Spain's national day|12 October|6 December|2 May|25 July
cas1g|b~Galicia|Santiago de Compostela|A Coruña|Vigo|Lugo
cas0g|j~provinces does Galicia have|4|3|5|8
cas1h|n~date is the Day of Galicia|25 July|17 May|12 October|1 November
cas1h|n~date is Galician Literature Day|17 May|25 July|23 April|24 June
cas2h|l~was honoured on the first Galician Literature Day, in 1963|Rosalía de Castro|Castelao|Curros Enríquez|Emilia Pardo Bazán
cas1g|f~Roman lighthouse in A Coruña called|Tower of Hercules|Torre del Oro|Tower of Breogán|Belém Tower
cas1g|a~Galician city is surrounded by a complete Roman wall|Lugo|Vigo|Ferrol|Ourense
cas2g|a~Galician city is famous for its hot springs|Ourense|A Coruña|Ferrol|Pontevedra
cas1h|k~is roasted at the Galician magosto festivals|Chestnuts|Walnuts|Acorns|Hazelnuts
cas1g|f~longest river in Galicia|The Minho|The Sil|The Ulla|The Tambre
cas2g|The last stretch of the River Minho is a border with which country|Portugal|France|Andorra|Morocco
cas1c|a~shellfish is pulled off the rocks on the Costa da Morte|Goose barnacles|Shrimps|Lobsters|Prawns
cas0c|a~animal is eaten “á feira”, with oil and paprika, in Galicia|Octopus|Pig|Sardines|Chicken
cas1c|f~main ingredient of a Santiago cake|Almonds|Chocolate|Apples|Lemons
cas1g|a~Spanish peppers are said to be “some hot, some not”|Padrón|Piquillo|Gernika|Espelette
cas1e|a~instrument is typical of Galician music|The bagpipes|The saxophone|The harmonica|The banjo
cas1g|m~does the Camino de Santiago end|Santiago Cathedral|The Sagrada Família|The Alhambra|Burgos Cathedral
cas1h|k~symbol do pilgrims on the Camino de Santiago carry|A scallop shell|A starfish|An eagle feather|An oak leaf
cas2h|f~giant incense burner in Santiago Cathedral called|Botafumeiro|Berenguela|Pórtico|Obradoiro
cas3a|l~carved the Pórtico da Gloria|Master Mateo|Gregorio Fernández|Master Esteban|Alonso Berruguete
cas2g|The Cíes Islands lie off which city|Vigo|Ferrol|A Coruña|Ribadeo
cas2g|c~province is As Catedrais beach|Lugo|A Coruña|Pontevedra|Asturias
cas2g|a~Galician cape did the Romans think was the end of the world|Fisterra|Ortegal|Estaca de Bares|Vilán
cas2a|a~Galician author wrote and drew “Cousas da vida”|Castelao|Celso Emilio Ferreiro|Manuel Rivas|Eduardo Pondal
cas3a|l~wrote the words of the Galician anthem|Eduardo Pondal|Rosalía de Castro|Curros Enríquez|Ramón Cabanillas
cas3a|l~wrote the novel “Los pazos de Ulloa”|Emilia Pardo Bazán|Rosalía de Castro|Concepción Arenal|Carmen Laforet
cas1h|k~are witches called in Galicia|Meigas|Mouras|Lavandeiras|Xanas
cas2h|k~is an hórreo|A granary on pillars|A water mill|A bread oven|A stone bridge
cas2h|a~carnival characters from Verín wear cowbells|Cigarróns|Peliqueiros|Pantallas|Boteiros
cas2g|k~is carnival called in Galician|Entroido|Magosto|Samaín|Romaría
cas1g|a~sea lies off the coast of Asturias|The Cantabrian Sea|The Mediterranean|The Baltic|The Alboran Sea
cas1g|a~drink is poured from a height in Asturias|Cider|Horchata|Red wine|Beer
cas1g|k~is Valencian horchata made from|Tiger nuts|Almonds|Rice|Oats
cas2g|a~city holds the Tamborrada on 20 January|San Sebastián|Santander|Gijón|Huelva
cas1h|k~is given along with a book on Saint George's Day in Catalonia|A rose|A candle|A watch|An orange
cas2a|a~famous Madrid art museum opened in 1819|The Prado|The Reina Sofía|The Thyssen|The Sorolla
cas2c|a~protected animal with tufted ears lives in Doñana|The Iberian lynx|The brown bear|The Iberian wolf|The wildcat
cas3c|a~Galician scientist was a pioneer in the study of marine plankton|Ángeles Alvariño|Margarita Salas|María Moliner|Clara Campoamor
cas2h|l~championed votes for women in Spain in 1931|Clara Campoamor|María Moliner|Emilia Pardo Bazán|Isabella II
cas3c|a~Spaniard won the 1906 Nobel Prize in Medicine for work on neurons|Santiago Ramón y Cajal|Severo Ochoa|Gregorio Marañón|Isaac Peral
cas3c|l~invented the autogyro, a forerunner of the helicopter|Juan de la Cierva|Isaac Peral|Leonardo Torres Quevedo|Narcís Monturiol
cas2c|l~designed an electric submarine launched in Cádiz in 1888|Isaac Peral|Juan de la Cierva|Severo Ochoa|Blas de Lezo
cas1g|About how many kilometres wide is the Iberian Peninsula|About 1,000|About 100|About 5,000|About 20,000
dia0a|k~colour do you get by mixing blue and yellow|Green|Orange|Purple|Brown
dia0a|k~colour do you get by mixing red and yellow|Orange|Green|Purple|Grey
dia0a|k~colour do you get by mixing red and white|Pink|Green|Orange|Blue
dia0c|j~days are in a week|7|5|10|12
dia0c|j~months are in a year|12|10|7|24
dia0c|a~day comes after Thursday|Friday|Wednesday|Saturday|Monday
dia0c|j~minutes are in an hour|60|30|100|24
dia0c|j~hours are in a day|24|12|60|10
dia0c|a~month comes after March|April|February|May|January
dia0c|a~season is the hottest in Spain|Summer|Winter|Autumn|Spring
dia0c|c~season do many trees lose their leaves|Autumn|Spring|Summer|None
dia0c|k~colour must the light be before you cross the road|Green|Red|Amber|Blue
dia0c|k~is cheese made from|Milk|Eggs|Flour|Honey
dia0c|k~is bread mainly made from|Flour|Honey|Cheese|Chocolate
dia0c|a~fruit are raisins made from|Grapes|Bananas|Watermelons|Lemons
dia0c|a~fruit is yellow and easy to peel by hand|The banana|The strawberry|The watermelon|The grape
dia0c|k~do we use to tell the time|A clock|A ruler|A thermometer|A compass
dia0c|k~does a thermometer measure|Temperature|Weight|Length|Time
dia0c|j~wheels does a tricycle have|3|2|4|6
dia0d|j~wheels does a bicycle have|2|1|3|4
dia0c|j~colours is a rainbow said to have|7|5|10|12
dia0c|l~puts out fires|Firefighters|Postal workers|Bakers|Painters
dia0c|l~looks after sick animals|A vet|A dentist|An architect|A pilot
dia0c|m~do you keep ice cream so it does not melt|In the freezer|In the oven|In the wardrobe|In the washing machine
dia0c|k~is 5 + 3|8|7|9|6
dia0c|k~is 10 − 4|6|5|7|4
dia0c|k~is 3 × 4|12|7|9|14
dia0c|k~is double 6|12|8|10|16
dia0c|j~sides does a triangle have|3|4|5|6
dia0c|j~things are in a dozen|12|6|10|20
dia0c|k~must you put on in a car before it sets off|A seat belt|A helmet|A swimsuit|Goggles
dia1c|j~days are in a leap year|366|365|364|360
dia1c|j~years are in a century|100|10|50|1000
dia1c|j~grams are in a kilogram|1000|100|10|500
dia1c|At how many degrees Celsius does water boil at sea level|100|50|80|150
dia1e|j~cards are in a standard deck without jokers|52|40|48|54
dia1e|k~are the suits of a Spanish deck|Coins, cups, swords and clubs|Spades, hearts, diamonds and clubs|Suns, moons, cups and spades|Coins, spades, cups and hearts
dia1e|j~squares are on a chessboard|64|32|81|100
dia1e|In chess, which piece moves in an L shape|The knight|The bishop|The rook|The queen
dia1c|k~do opposite faces of a die add up to|7|6|8|9
dia1g|a~country is sushi from|Japan|Thailand|Mexico|Greece
dia1g|a~country is pizza from|Italy|Greece|France|Turkey
dia1g|a~country are tacos from|Mexico|Brazil|Portugal|Cuba
dia2c|k~is hummus made from|Chickpeas|Lentils|Aubergine|Beans
dia2c|k~is guacamole made from|Avocado|Cucumber|Peas|Kiwi
dia2c|a~plant does chocolate come from|Cacao|Coffee|Vanilla|Sugar cane
dia2g|a~country is feta cheese from|Greece|Switzerland|Italy|Denmark
dia2c|a~liquid metal was used in old thermometers|Mercury|Lead|Iron|Silver
dia2h|When is International Women's Day|8 March|1 May|14 February|25 April
dia2c|j~zeros are in a million|6|5|7|9
nat0|a~animal makes honey|The bee|The ant|The butterfly|The fly
nat0|j~legs does a spider have|8|6|4|10
nat0|a~animal has the longest neck|The giraffe|The camel|The horse|The elephant
nat0|k~does a caterpillar turn into|A butterfly|A spider|A worm|A dragonfly
nat0|k~does a tadpole turn into|A frog|A fish|A snake|A lizard
nat0|a~animal carries its baby in a pouch|The kangaroo|The rabbit|The fox|The bear
nat0|k~is a baby cow called|A calf|A foal|A lamb|A piglet
nat0|k~is a baby sheep called|A lamb|A calf|A kid|A foal
nat0|k~does a panda eat|Bamboo|Fish|Ants|Honey
nat0|m~do emperor penguins live|Antarctica|The North Pole|The desert|The jungle
nat0|a~animal is called the king of the jungle|The lion|The tiger|The wolf|The monkey
nat0|a~animal has a trunk|The elephant|The rhinoceros|The hippopotamus|The crocodile
nat0|a~animal has black and white stripes|The zebra|The giraffe|The leopard|The deer
nat0|k~do plants need to live|Water and light|Milk and bread|Salt and sand|Smoke and cold
nat0|a~part of a plant is usually underground|The root|The flower|The leaf|The fruit
nat0|a~tree do acorns come from|The oak|The pine|The apple tree|The palm
nat0|a~animal sleeps hanging upside down|The bat|The owl|The cat|The tortoise
nat1|a~bird cannot fly but runs very fast|The ostrich|The swan|The vulture|The seagull
nat1|k~kind of animal is a dolphin|A mammal|A fish|A reptile|An amphibian
nat1|a~animal is famous for changing colour|The chameleon|The kangaroo|The zebra|The hedgehog
nat1|a~animal stores fat in its humps|The camel|The buffalo|The horse|The llama
nat1|j~humps does a dromedary have|1|2|3|0
nat1|k~do koalas eat|Eucalyptus leaves|Bamboo|Fish|Insects
nat1|a~mammal can truly fly|The bat|The flying squirrel|The colugo|The dolphin
nat1|a~dinosaur had three horns on its head|Triceratops|Tyrannosaurus|Diplodocus|Velociraptor
nat2|a~insect produces silk for cloth|The silkworm|The bee|The cicada|The cricket
nat2|f~largest fish in the world|The whale shark|The great white shark|The bluefin tuna|The manta ray
nat2|f~smallest bird in the world|The bee hummingbird|The sparrow|The robin|The goldfinch
nat2|a~seahorse carries the eggs in its pouch|The male|The female|Both|Neither
nat2|a~trees are the tallest in the world|Redwoods|Olive trees|Palm trees|Cedars
nat2|a~is the only continent with no native ants|Antarctica|Oceania|Europe|South America
nat2|a~mammal lays eggs|The platypus|The bat|The otter|The beaver
nat3|j~eyes, simple and compound, does a bee have in total|5|2|4|8
nat3|k~do blue whales mainly eat|Krill|Tuna|Seals|Seaweed
cie0|a~star gives us light and heat|The Sun|The Moon|Venus|The North Star
cie0|k~does water become when it freezes|Ice|Steam|Salt|Clouds
cie0|a~part of the body do we smell with|The nose|The eyes|The ears|The hands
cie0|j~fingers and thumbs do two hands have|10|5|8|20
cie0|a~planet do we live on|Earth|Mars|Jupiter|Venus
cie0|a~planet has the most striking rings|Saturn|Mars|Venus|Mercury
cie0|a~organ pumps blood|The heart|The brain|The stomach|The lung
cie0|k~does a magnet attract|Iron|Wood|Paper|Plastic
cie0|a~part of the body do we think with|The brain|The heart|The stomach|The lungs
cie1|a~planet is known as the red planet|Mars|Venus|Saturn|Neptune
cie1|f~formula for water|H₂O|CO₂|O₂|NaCl
cie1|a~gas do we need to breathe to live|Oxygen|Helium|Methane|Hydrogen
cie1|How long does the Earth take to go round the Sun|A year|A day|A month|A week
cie2|l~won Nobel Prizes in two sciences, Physics and Chemistry|Marie Curie|Albert Einstein|Niels Bohr|Isaac Newton
cie2|a~scientist proposed evolution by natural selection|Charles Darwin|Isaac Newton|Louis Pasteur|Nikola Tesla
cie2|a~instrument records earthquakes|A seismograph|A barometer|An altimeter|A hygrometer
cie2|a~blood group is the universal red cell donor|O negative|AB positive|A positive|B negative
cie3|k~are the first digits of pi|3.1415|3.1614|3.1145|3.4115
cie3|a~particle in an atom has a negative charge|The electron|The proton|The neutron|The nucleus
cie3|l~is credited with the first program for a calculating machine|Ada Lovelace|Alan Turing|Grace Hopper|Blaise Pascal
cin0|f~cowboy in “Toy Story” called|Woody|Buzz|Rex|Slinky
cin0|k~kind of fish is Nemo|A clownfish|A shark|A pufferfish|A sardine
cin0|f~snowman in “Frozen” called|Olaf|Sven|Kristoff|Hans
cin0|k~grows when Pinocchio tells a lie|His nose|His ears|His feet|His hair
cin0|k~did Cinderella lose at the ball|A slipper|A ring|Her crown|A glove
cin0|j~dwarfs live with Snow White|7|5|3|9
cin0|k~colour is Shrek|Green|Blue|Red|Yellow
cin0|l~ate Little Red Riding Hood's grandmother|The wolf|The bear|The fox|The hunter
cin0|k~did the wisest of the three little pigs build his house with|Bricks|Straw|Sticks|Paper
cin0|f~young lion in “The Lion King” called|Simba|Scar|Timon|Pumbaa
cin1|k~does Cinderella's carriage turn into at midnight|A pumpkin|A mouse|An apple|A stone
cin1|a~school of magic does Harry Potter attend|Hogwarts|Beauxbatons|Durmstrang|Narnia
cin1|l~is Luke Skywalker's father|Darth Vader|Obi-Wan Kenobi|Han Solo|Yoda
cin1|k~colour is the skin of the Na'vi in “Avatar”|Blue|Green|Red|Purple
cin1|a~superhero is really Bruce Wayne|Batman|Superman|Spider-Man|Iron Man
cin1|a~superhero is really Peter Parker|Spider-Man|Batman|Thor|Hulk
cin1|k~does SpongeBob live in|A pineapple|A shell|A pumpkin|A boat
cin1|k~must be thrown into the fire in “The Lord of the Rings”|The One Ring|The broken sword|The king's crown|The dwarf's map
cin1|a~golden statuette does the Hollywood Academy award|The Oscar|The Goya|The Palme d'Or|The Golden Bear
cin2|k~are Spain's main film awards called|Goya|Óscar|César|BAFTA
cin2|k~are Galicia's film and TV awards called|Mestre Mateo|Goya|Gaudí|Feroz
cin2|c~city is the Palme d'Or awarded|Cannes|Venice|Berlin|San Sebastián
cin2|f~top prize at the San Sebastián film festival|The Golden Shell|The Golden Lion|The Golden Bear|The Palme d'Or
cin2|l~played Princess Leia in “Star Wars”|Carrie Fisher|Sigourney Weaver|Meryl Streep|Jodie Foster
cin2|l~played Indiana Jones in “Raiders of the Lost Ark”|Harrison Ford|Sean Connery|Mel Gibson|Tom Hanks
cin2|a~Spanish actress won an Oscar for “Vicky Cristina Barcelona”|Penélope Cruz|Carmen Maura|Maribel Verdú|Victoria Abril
cin3|In Laurel and Hardy, who was the larger one|Oliver Hardy|Stan Laurel|Buster Keaton|Harold Lloyd
cin3|a~brothers held a famous film screening in Paris in 1895|Lumière|Marx|Grimm|Wright
cin3|a~word does Kane whisper as he dies in “Citizen Kane”|Rosebud|Xanadu|Susan|Charles
dep0|a~part of the body may footballers not use to play the ball|The hands|The feet|The head|The chest
dep0|c~sport do you throw the ball through a hoop|Basketball|Football|Tennis|Swimming
dep0|a~medal does the winner get|Gold|Silver|Bronze|Iron
dep0|a~sport uses a racket and a net across the court|Tennis|Football|Judo|Cycling
dep0|k~does a cyclist wear to protect their head|A helmet|A cap|A crown|A woolly hat
dep1|How often are the Summer Olympics held|Every 4 years|Every 2 years|Every 5 years|Every 10 years
dep1|j~rings are in the Olympic symbol|5|4|6|7
dep1|j~players per team are on court in basketball|5|6|7|11
dep1|j~points is a shot from beyond the arc worth in basketball|3|1|2|4
dep1|k~colour jersey does the Tour de France leader wear|Yellow|Red|Pink|Green
dep2|k~colour jersey does the leader of the Giro d'Italia wear|Pink|Yellow|Red|Blue
dep2|l~scored Spain's goal in the 2010 World Cup final|Andrés Iniesta|David Villa|Fernando Torres|Xavi Hernández
dep2|a~team won the 2023 Women's World Cup|Spain|England|The United States|Germany
dep1|a~tournament did Rafael Nadal win 14 times|The French Open|Wimbledon|The Australian Open|The US Open
dep2|k~surface is Wimbledon played on|Grass|Clay|Hard court|Carpet
dep2|About how many kilometres long is a marathon|42|21|50|100
dep2|a~country is the sprinter Usain Bolt from|Jamaica|The United States|Kenya|Cuba
dep2|c~sport did Michael Phelps excel|Swimming|Athletics|Rowing|Gymnastics
dep2|a~Galician athlete was world triathlon champion five times|Javier Gómez Noya|David Cal|Óscar Pereiro|Iván Raña
dep3|c~sport did the Galician David Cal win five Olympic medals|Canoeing|Sailing|Rowing|Cycling
dep2|a~team plays at Balaídos stadium|Celta Vigo|Deportivo|Racing de Ferrol|Lugo
dep2|a~team plays at Riazor stadium|Deportivo|Celta Vigo|Compostela|Pontevedra
dep3|c~year did Deportivo win the Spanish league|2000|1994|1996|2004
dep3|j~players does a rugby union team field|15|11|13|7
dep2|j~players per team are on court in volleyball|6|5|7|11
dep3|c~country did judo begin|Japan|China|South Korea|Brazil
art0|j~strings does a classical guitar have|6|4|5|8
art0|a~instrument has black and white keys|The piano|The flute|The drum|The guitar
art0|a~note comes after do, re, mi|Fa|So|La|Ti
art0|a~instrument is played with sticks|The drum|The trumpet|The violin|The flute
art1|a~painter cut off part of his ear|Vincent van Gogh|Pablo Picasso|Salvador Dalí|Claude Monet
art1|c~city was Pablo Picasso born|Málaga|Barcelona|Seville|Madrid
art1e|a~English city were The Beatles from|Liverpool|London|Manchester|Bristol
art1e|l~was the lead singer of Queen|Freddie Mercury|David Bowie|Elton John|Mick Jagger
art1e|a~singer was called “the King of Pop”|Michael Jackson|Elvis Presley|Prince|Stevie Wonder
art1e|a~country is the singer Shakira from|Colombia|Mexico|Argentina|Cuba
art2e|a~Spanish singer wrote and first recorded “Un ramito de violetas”|Cecilia|Mari Trini|Rocío Jurado|Massiel
art2e|a~Galician band sang “Miña terra galega”|Siniestro Total|Os Resentidos|Golpes Bajos|Luar na Lubre
art2e|a~instrument is Carlos Núñez known for|The bagpipes|The piano|The violin|The drums
art2e|a~Spanish singer won Eurovision in 1968 with “La, la, la”|Massiel|Salomé|Karina|Rocío Jurado
art2|a~composer kept writing music after going deaf|Beethoven|Mozart|Vivaldi|Chopin
art2|a~movement is Claude Monet associated with|Impressionism|Cubism|Surrealism|Baroque
art2|l~carved the marble “David” in Florence|Michelangelo|Leonardo da Vinci|Rodin|Botticelli
art3|l~made the sculpture “The Thinker”|Auguste Rodin|Michelangelo|Bernini|Donatello
art1|k~did Hansel drop to mark the path the second time|Breadcrumbs|White stones|Dry leaves|Sweets
art1|a~detective did Arthur Conan Doyle create|Sherlock Holmes|Hercule Poirot|Miss Marple|Maigret
art1|k~is Tintin's dog called|Snowy|Dogmatix|Snoopy|Pluto
art1|a~Gaul fell into the magic potion as a baby|Obelix|Asterix|Getafix|Vitalstatistix
art1|l~created the comic “Mortadelo y Filemón”|Francisco Ibáñez|Quino|Jan|Escobar
his0|m~did prehistoric people paint animals|In caves|In castles|On ships|In churches
his0|l~lived in castles in the Middle Ages|Lords and kings|Dinosaurs|Astronauts|Robots
his0|c~country did the pharaohs build the pyramids of Giza|Egypt|Mexico|Greece|China
his1|c~year did Columbus reach the Americas|1492|1392|1592|1789
his1|k~were Columbus's three ships called|Pinta, Niña and Santa María|Trinidad, Victoria and Concepción|Niña, Victoria and Santa Ana|Pinta, Trinidad and Santiago
his1|a~writing did the ancient Egyptians use in temples|Hieroglyphs|Runes|Latin letters|Chinese characters
his1|l~built the Colosseum|The Romans|The Greeks|The Egyptians|The Vikings
his1|l~built Machu Picchu|The Incas|The Maya|The Aztecs|The Olmecs
his2|c~year did the Berlin Wall fall|1989|1961|1975|1999
his2|l~completed the first voyage round the world after Magellan died|Juan Sebastián Elcano|Hernán Cortés|Vasco da Gama|Francisco Pizarro
his2|c~century did the French Revolution begin|The 18th|The 16th|The 17th|The 19th
his2|l~was the first woman in space|Valentina Tereshkova|Sally Ride|Amelia Earhart|Marie Curie
his2|l~was the first person in space|Yuri Gagarin|Neil Armstrong|John Glenn|Buzz Aldrin
his2|l~introduced movable-type printing to Europe|Johannes Gutenberg|Leonardo da Vinci|Galileo Galilei|Martin Luther
his3|c~year did the Western Roman Empire fall|476|325|711|1066
his3|a~volcano buried Pompeii|Vesuvius|Etna|Stromboli|Teide
his3|a~stone helped to decipher hieroglyphs|The Rosetta Stone|The Sun Stone|The Philosopher's Stone|The Blarney Stone
geo0|k~shape is the Earth, more or less|A ball|A cube|A plate|A star
geo0|a~is the biggest|An ocean|A river|A puddle|A lake
geo0|k~comes out of an erupting volcano|Lava|Snow|Beach sand|Tap water
geo0|c~country is the Eiffel Tower|France|Italy|Spain|Japan
geo1|f~largest ocean|The Pacific|The Atlantic|The Indian|The Arctic
geo1|a~country is shaped like a boot|Italy|Greece|Portugal|Norway
geo1|a~country shares the longest border with Spain|Portugal|France|Andorra|Morocco
geo2|a~imaginary line divides the Earth into north and south|The Equator|The Greenwich meridian|The Tropic of Cancer|The polar circle
geo2|a~city lies in both Europe and Asia|Istanbul|Athens|Cairo|Moscow
geo3|f~deepest ocean trench|The Mariana Trench|The Puerto Rico Trench|The Tonga Trench|The Japan Trench
geo0|b~France|Paris|Lisbon|Rome|Athens
geo0|b~Italy|Rome|Milan|Paris|Lisbon
geo0|b~Portugal|Lisbon|Porto|Rome|London
geo0|b~the United Kingdom|London|Athens|Paris|Lisbon
geo0|b~Germany|Berlin|Munich|Athens|Rome
geo0|b~Greece|Athens|London|Lisbon|Paris
geo1|b~Russia|Moscow|Saint Petersburg|Vienna|Stockholm
geo1|b~Japan|Tokyo|Tehran|Canberra|Seoul
geo1|b~Argentina|Buenos Aires|Havana|Lima|Montevideo
geo1|b~Ireland|Dublin|Moscow|Budapest|Stockholm
geo1|b~Belgium|Brussels|Warsaw|Amsterdam|Budapest
geo1|b~Austria|Vienna|Dublin|Warsaw|Copenhagen
geo1|b~Egypt|Cairo|Algiers|Nairobi|Dakar
geo1|b~Sweden|Stockholm|Amsterdam|Dublin|Warsaw
geo1|b~Poland|Warsaw|Brussels|Moscow|Stockholm
geo1|b~Denmark|Copenhagen|Warsaw|Stockholm|Amsterdam
geo1|b~Norway|Oslo|Dublin|Brussels|Moscow
geo1|b~Cuba|Havana|Caracas|Santiago|Bogotá
geo1|b~Peru|Lima|Havana|Caracas|Buenos Aires
geo1|b~Colombia|Bogotá|Caracas|Buenos Aires|Brasília
geo1|b~Venezuela|Caracas|Buenos Aires|Havana|Brasília
geo1|b~the Netherlands|Amsterdam|Rotterdam|Brussels|Copenhagen
geo1|b~Hungary|Budapest|Brussels|Stockholm|Warsaw
geo2|b~Canada|Ottawa|Toronto|Montevideo|Santiago
geo2|b~Australia|Canberra|Sydney|Tehran|Bangkok
geo2|b~Turkey|Ankara|Istanbul|Bangkok|Hanoi
geo2|b~Brazil|Brasília|Rio de Janeiro|Montevideo|Ottawa
geo2|b~Finland|Helsinki|Belgrade|Bucharest|Zagreb
geo2|b~Switzerland|Bern|Zurich|Sofia|Kyiv
geo2|b~the Czech Republic|Prague|Sofia|Kyiv|Helsinki
geo2|b~Croatia|Zagreb|Sofia|Prague|Bucharest
geo2|b~Romania|Bucharest|Belgrade|Zagreb|Reykjavík
geo2|b~Bulgaria|Sofia|Bucharest|Prague|Zagreb
geo2|b~Morocco|Rabat|Casablanca|Algiers|Nairobi
geo2|b~Uruguay|Montevideo|Santiago|Brasília|Ottawa
geo2|b~Ecuador|Quito|Guayaquil|Santiago|Ottawa
geo2|b~Iceland|Reykjavík|Helsinki|Zagreb|Budapest
geo2|b~India|New Delhi|Mumbai|Ankara|Canberra
geo2|b~South Korea|Seoul|Bangkok|Canberra|Hanoi
geo2|b~Thailand|Bangkok|Ankara|Baghdad|Tehran
geo2|b~Ukraine|Kyiv|Bucharest|Belgrade|Bern
geo2|b~Serbia|Belgrade|Kyiv|Helsinki|Zagreb
geo2|b~Vietnam|Hanoi|Wellington|Seoul|Tehran
geo2|b~Kenya|Nairobi|Algiers|Rabat|Maputo
geo2|b~the Philippines|Manila|Bangkok|Tehran|Ankara
geo2|b~New Zealand|Wellington|Auckland|Seoul|Tehran
geo2|b~Iran|Tehran|Ankara|Hanoi|Baghdad
geo2|b~Iraq|Baghdad|Hanoi|Ankara|Seoul
geo2|b~Algeria|Algiers|Rabat|Nairobi|Maputo
geo2|b~Chile|Santiago|Montevideo|Brasília|Quito
geo3|b~Slovenia|Ljubljana|Valletta|Riga|Vilnius
geo3|b~Slovakia|Bratislava|Ljubljana|Valletta|Reykjavík
geo3|b~Lithuania|Vilnius|Skopje|Bratislava|Nicosia
geo3|b~Latvia|Riga|Skopje|Valletta|Vilnius
geo3|b~Estonia|Tallinn|Tirana|Valletta|Ljubljana
geo3|b~Nepal|Kathmandu|Damascus|Kabul|Islamabad
geo3|b~Senegal|Dakar|Luanda|Rabat|Maputo
geo3|b~Ethiopia|Addis Ababa|Dakar|Maputo|Luanda
geo3|b~Kazakhstan|Astana|Almaty|Baku|Tbilisi
geo3|b~Azerbaijan|Baku|Islamabad|Doha|Damascus
geo3|b~Georgia|Tbilisi|Kathmandu|Baku|Yerevan
geo3|b~Armenia|Yerevan|Kabul|Astana|Doha
geo3|b~Jamaica|Kingston|Asunción|Managua|Montevideo
geo3|b~Paraguay|Asunción|Kingston|Managua|Ottawa
geo3|b~Nicaragua|Managua|Asunción|Kingston|Quito
geo3|b~Angola|Luanda|Maputo|Addis Ababa|Dakar
geo3|b~Mozambique|Maputo|Luanda|Addis Ababa|Dakar
geo3|b~Pakistan|Islamabad|Karachi|Kathmandu|Kabul
geo3|b~Afghanistan|Kabul|Astana|Tbilisi|Islamabad
geo3|b~Malta|Valletta|Bratislava|Ljubljana|Tallinn
geo3|b~Cyprus|Nicosia|Tallinn|Vilnius|Valletta
geo3|b~Albania|Tirana|Tallinn|Nicosia|Skopje
geo3|b~North Macedonia|Skopje|Vilnius|Nicosia|Tallinn
geo3|b~Cambodia|Phnom Penh|Kabul|Yerevan|Islamabad
geo3|b~Qatar|Doha|Yerevan|Damascus|Tbilisi
geo3|b~Syria|Damascus|Kathmandu|Phnom Penh|Kabul
geo0|c~part of the world is Egypt|Africa|Europe|Antarctica|South America
geo0|c~part of the world is Japan|Asia|Europe|North America|Africa
geo0|c~part of the world is Spain|Europe|Asia|Africa|Oceania
geo0|c~part of the world is Morocco|Africa|Europe|Asia|Oceania
geo0|c~part of the world is Argentina|South America|North America|Antarctica|Africa
geo0|c~part of the world is China|Asia|Oceania|Antarctica|Europe
geo0|c~part of the world is Kenya|Africa|Europe|Asia|Oceania
geo0|c~part of the world is India|Asia|Europe|Antarctica|Oceania
geo0|c~part of the world is Canada|North America|Europe|Africa|Antarctica
geo0|c~part of the world is Italy|Europe|Oceania|Africa|Asia
geo0|c~part of the world is Brazil|South America|North America|Africa|Oceania
geo0|c~part of the world is Nigeria|Africa|Asia|Oceania|South America
geo0|c~part of the world is Norway|Europe|Oceania|Antarctica|Asia
geo0|c~part of the world is Peru|South America|Oceania|North America|Africa
geo0|c~part of the world is Thailand|Asia|Africa|Europe|Antarctica
geo0|c~part of the world is Senegal|Africa|Antarctica|South America|North America
geo1|a~currency is used in Japan|The yen|The ruble|The real|The sol
geo1|a~currency is used in the United Kingdom|The pound|The rupee|The franc|The ruble
geo1|a~currency is used in Switzerland|The franc|The rupee|The ruble|The złoty
geo1|a~currency is used in Russia|The ruble|The yen|The franc|The rupee
geo1|a~currency is used in India|The rupee|The franc|The ruble|The złoty
geo2|a~currency is used in Turkey|The lira|The yuan|The złoty|The real
geo2|a~currency is used in Poland|The złoty|The crown|The yuan|The shekel
geo2|a~currency is used in Sweden|The crown|The shekel|The lira|The dirham
geo2|a~currency is used in Morocco|The dirham|The crown|The real|The baht
geo2|a~currency is used in Israel|The shekel|The lira|The sol|The dirham
geo2|a~currency is used in China|The yuan|The sol|The real|The złoty
geo2|a~currency is used in Brazil|The real|The baht|The dirham|The złoty
geo2|a~currency is used in Thailand|The baht|The złoty|The sol|The dirham
geo2|a~currency is used in South Korea|The won|The sol|The crown|The shekel
geo2|a~currency is used in Peru|The sol|The real|The shekel|The crown
geo2|a~currency is used in the Czech Republic|The crown|The yuan|The real|The franc
geo3|a~currency is used in Hungary|The forint|The quetzal|The hryvnia|The dong
geo3|a~currency is used in Vietnam|The dong|The guaraní|The hryvnia|The forint
geo3|a~currency is used in Ukraine|The hryvnia|The quetzal|The guaraní|The forint
geo3|a~currency is used in Paraguay|The guaraní|The hryvnia|The dong|The forint
geo3|a~currency is used in Guatemala|The quetzal|The guaraní|The złoty|The shekel
cie1|f~chemical symbol for oxygen|O|Ca|He|C
cie1|a~chemical element has the symbol H|Hydrogen|Iron|Silver|Nitrogen
cie1|f~chemical symbol for carbon|C|Ag|Au|O
cie1|a~chemical element has the symbol Au|Gold|Nitrogen|Helium|Carbon
cie1|f~chemical symbol for iron|Fe|C|Ag|Au
cie1|a~chemical element has the symbol Ag|Silver|Carbon|Oxygen|Helium
cie1|f~chemical symbol for nitrogen|N|Au|H|Fe
cie1|a~chemical element has the symbol Ca|Calcium|Nitrogen|Hydrogen|Silver
cie1|f~chemical symbol for helium|He|O|Fe|N
cie2|a~chemical element has the symbol Na|Sodium|Uranium|Silicon|Zinc
cie2|f~chemical symbol for potassium|K|Hg|Li|Mg
cie2|a~chemical element has the symbol Cu|Copper|Zinc|Lead|Sulfur
cie2|f~chemical symbol for mercury|Hg|Li|Na|Mg
cie2|a~chemical element has the symbol Pb|Lead|Potassium|Uranium|Copper
cie2|f~chemical symbol for zinc|Zn|I|Ne|Pb
cie2|a~chemical element has the symbol S|Sulfur|Uranium|Aluminium|Potassium
cie2|f~chemical symbol for chlorine|Cl|Na|Pb|Li
cie2|a~chemical element has the symbol I|Iodine|Lithium|Zinc|Neon
cie2|f~chemical symbol for uranium|U|K|Al|I
cie2|a~chemical element has the symbol Mg|Magnesium|Aluminium|Potassium|Chlorine
cie2|f~chemical symbol for neon|Ne|Pb|Na|Al
cie2|a~chemical element has the symbol Al|Aluminium|Sulfur|Sodium|Chlorine
cie2|f~chemical symbol for platinum|Pt|Al|Na|Li
cie2|a~chemical element has the symbol Li|Lithium|Sulfur|Zinc|Lead
cie2|f~chemical symbol for silicon|Si|Na|Al|Cl
cie3|a~chemical element has the symbol Sn|Tin|Nickel|Manganese|Cobalt
cie3|f~chemical symbol for phosphorus|P|Bi|Sb|Ti
cie3|a~chemical element has the symbol W|Tungsten|Cobalt|Fluorine|Bismuth
cie3|f~chemical symbol for antimony|Sb|Ni|W|Ti
cie3|a~chemical element has the symbol Mn|Manganese|Tungsten|Tin|Cobalt
cie3|f~chemical symbol for nickel|Ni|Mn|F|Sb
cie3|a~chemical element has the symbol Ti|Titanium|Cobalt|Phosphorus|Nickel
cie3|f~chemical symbol for cobalt|Co|F|Sn|Bi
cie3|a~chemical element has the symbol As|Arsenic|Titanium|Nickel|Manganese
cie3|f~chemical symbol for bismuth|Bi|Co|Mn|Sb
cie3|a~chemical element has the symbol F|Fluorine|Tin|Titanium|Nickel
art0|h~Mona Lisa”|Leonardo da Vinci|Edvard Munch|Salvador Dalí|Diego Velázquez
art1|h~Guernica”|Pablo Picasso|Eugène Delacroix|Edvard Munch|Salvador Dalí
art1|h~Las Meninas”|Diego Velázquez|Edvard Munch|Salvador Dalí|Leonardo da Vinci
art1|h~The Starry Night”|Vincent van Gogh|Salvador Dalí|Leonardo da Vinci|Edvard Munch
art1|h~The Last Supper”|Leonardo da Vinci|Salvador Dalí|Eugène Delacroix|Edvard Munch
art1|h~The Scream”|Edvard Munch|Salvador Dalí|El Greco|Frida Kahlo
art1|h~The Birth of Venus”|Sandro Botticelli|Salvador Dalí|Leonardo da Vinci|Vincent van Gogh
art1|h~The Persistence of Memory”|Salvador Dalí|Edvard Munch|Leonardo da Vinci|Claude Monet
art2|h~Girl with a Pearl Earring”|Johannes Vermeer|Sandro Botticelli|Diego Velázquez|Pablo Picasso
art2|h~The Night Watch”|Rembrandt|Raphael|El Greco|Hieronymus Bosch
art2|h~The Third of May 1808”|Francisco de Goya|Vincent van Gogh|Pablo Picasso|Johannes Vermeer
art2|h~Liberty Leading the People”|Eugène Delacroix|Michelangelo|Francisco de Goya|Pablo Picasso
art2|h~The Garden of Earthly Delights”|Hieronymus Bosch|El Greco|Diego Velázquez|Claude Monet
art2|h~Impression, Sunrise”|Claude Monet|Michelangelo|Hieronymus Bosch|El Greco
art2|h~Les Demoiselles d'Avignon”|Pablo Picasso|Eugène Delacroix|Francisco de Goya|Salvador Dalí
art2|h~The School of Athens”|Raphael|Hieronymus Bosch|Pablo Picasso|Michelangelo
art2|h~The Surrender of Breda”|Diego Velázquez|Francisco de Goya|Eugène Delacroix|Vincent van Gogh
art2|h~The Spinners”|Diego Velázquez|Sandro Botticelli|Vincent van Gogh|Hieronymus Bosch
art2|h~Primavera”|Sandro Botticelli|Francisco de Goya|Pablo Picasso|Vincent van Gogh
art2|h~The Milkmaid”|Johannes Vermeer|Vincent van Gogh|Pablo Picasso|Eugène Delacroix
art2|h~Saturn Devouring His Son”|Francisco de Goya|Vincent van Gogh|Diego Velázquez|Eugène Delacroix
art2|h~The Potato Eaters”|Vincent van Gogh|Eugène Delacroix|Frida Kahlo|Hieronymus Bosch
art2|h~The Two Fridas”|Frida Kahlo|Diego Velázquez|Claude Monet|Sandro Botticelli
art2|h~The Burial of the Count of Orgaz”|El Greco|Hieronymus Bosch|Michelangelo|Raphael
art2|h~The Creation of Adam”|Michelangelo|Claude Monet|Vincent van Gogh|Johannes Vermeer
art3|h~American Gothic”|Grant Wood|Jan van Eyck|Georges Seurat|Rembrandt
art3|h~Nighthawks”|Edward Hopper|René Magritte|Georges Seurat|Jan van Eyck
art3|h~The Arnolfini Portrait”|Jan van Eyck|Édouard Manet|Georges Seurat|René Magritte
art3|h~The Anatomy Lesson of Dr Nicolaes Tulp”|Rembrandt|Grant Wood|Paul Cézanne|Henri Rousseau
art3|h~A Sunday Afternoon on the Island of La Grande Jatte”|Georges Seurat|Édouard Manet|Jan van Eyck|René Magritte
art3|h~The Card Players”|Paul Cézanne|Henri Rousseau|Rembrandt|Pierre-Auguste Renoir
art3|h~Wanderer above the Sea of Fog”|Caspar David Friedrich|Pieter Bruegel the Elder|Artemisia Gentileschi|Pierre-Auguste Renoir
art3|h~The Ambassadors”|Hans Holbein the Younger|Caspar David Friedrich|Artemisia Gentileschi|Édouard Manet
art3|h~The Hay Wain”|John Constable|Henri Rousseau|Paul Cézanne|Rembrandt
art3|h~Olympia”|Édouard Manet|Jan van Eyck|Georges Seurat|Henri Rousseau
art3|h~Bal du moulin de la Galette”|Pierre-Auguste Renoir|Caspar David Friedrich|John Constable|Artemisia Gentileschi
art3|h~The Son of Man”|René Magritte|Jan van Eyck|Édouard Manet|Grant Wood
art3|h~The Sleeping Gypsy”|Henri Rousseau|Pieter Bruegel the Elder|Rembrandt|Artemisia Gentileschi
art3|h~The Tower of Babel”|Pieter Bruegel the Elder|Jan van Eyck|Pierre-Auguste Renoir|John Constable
art3|h~The Hunters in the Snow”|Pieter Bruegel the Elder|Hans Holbein the Younger|Henri Rousseau|Pierre-Auguste Renoir
art3|h~Judith Slaying Holofernes”|Artemisia Gentileschi|Pierre-Auguste Renoir|Caspar David Friedrich|René Magritte
art3|h~The Treachery of Images”|René Magritte|Grant Wood|Rembrandt|Paul Cézanne
cin1|e~Titanic”|James Cameron|Charlie Chaplin|George Lucas|Ridley Scott
cin1|e~Jaws”|Steven Spielberg|George Lucas|Charlie Chaplin|Hayao Miyazaki
cin1|e~E.T. the Extra-Terrestrial”|Steven Spielberg|Peter Jackson|Pedro Almodóvar|Hayao Miyazaki
cin1|e~Jurassic Park”|Steven Spielberg|Charlie Chaplin|Hayao Miyazaki|Peter Jackson
cin1|e~Star Wars” (1977)|George Lucas|Peter Jackson|Charlie Chaplin|Christopher Nolan
cin1|e~Avatar”|James Cameron|Charlie Chaplin|Peter Jackson|Christopher Nolan
cin1|e~Modern Times”|Charlie Chaplin|Roberto Benigni|Peter Jackson|Steven Spielberg
cin1|e~The Lord of the Rings: The Fellowship of the Ring”|Peter Jackson|Charlie Chaplin|James Cameron|Hayao Miyazaki
cin2|e~The Birds”|Alfred Hitchcock|James Cameron|Hayao Miyazaki|Steven Spielberg
cin2|e~Pulp Fiction”|Quentin Tarantino|Christopher Nolan|Pedro Almodóvar|Tim Burton
cin2|e~Schindler's List”|Steven Spielberg|Quentin Tarantino|James Cameron|Stanley Kubrick
cin2|e~The Godfather”|Francis Ford Coppola|James Cameron|Guillermo del Toro|Quentin Tarantino
cin2|e~2001: A Space Odyssey”|Stanley Kubrick|Steven Spielberg|Quentin Tarantino|Pedro Almodóvar
cin2|e~The Shining”|Stanley Kubrick|Steven Spielberg|Quentin Tarantino|Robert Zemeckis
cin2|e~Alien”|Ridley Scott|Pedro Almodóvar|James Cameron|Stanley Kubrick
cin2|e~Blade Runner”|Ridley Scott|Hayao Miyazaki|Stanley Kubrick|Quentin Tarantino
cin2|e~Gladiator” (2000)|Ridley Scott|Stanley Kubrick|James Cameron|Tim Burton
cin2|e~The Terminator”|James Cameron|Steven Spielberg|Quentin Tarantino|Roberto Benigni
cin2|e~Inception”|Christopher Nolan|Roberto Benigni|Quentin Tarantino|Guillermo del Toro
cin2|e~Interstellar”|Christopher Nolan|Roberto Benigni|Pedro Almodóvar|Steven Spielberg
cin2|e~Life Is Beautiful”|Roberto Benigni|James Cameron|Stanley Kubrick|Robert Zemeckis
cin2|e~Taxi Driver”|Martin Scorsese|Guillermo del Toro|Robert Zemeckis|Pedro Almodóvar
cin2|e~Forrest Gump”|Robert Zemeckis|Stanley Kubrick|Pedro Almodóvar|Guillermo del Toro
cin2|e~Back to the Future”|Robert Zemeckis|Pedro Almodóvar|Guillermo del Toro|Hayao Miyazaki
cin2|e~Spirited Away”|Hayao Miyazaki|Stanley Kubrick|Pedro Almodóvar|Tim Burton
cin2|e~My Neighbor Totoro”|Hayao Miyazaki|Stanley Kubrick|James Cameron|Quentin Tarantino
cin2|e~The Others”|Alejandro Amenábar|Stanley Kubrick|Steven Spielberg|Christopher Nolan
cin2|e~Pan's Labyrinth”|Guillermo del Toro|Pedro Almodóvar|Roberto Benigni|Robert Zemeckis
cin2|e~Edward Scissorhands”|Tim Burton|Ridley Scott|Pedro Almodóvar|Robert Zemeckis
cin2|e~All About My Mother”|Pedro Almodóvar|Stanley Kubrick|Steven Spielberg|Roberto Benigni
cin3|e~Vertigo”|Alfred Hitchcock|Federico Fellini|John G. Avildsen|Jean-Pierre Jeunet
cin3|e~Rear Window”|Alfred Hitchcock|Bong Joon-ho|Clint Eastwood|Akira Kurosawa
cin3|e~Apocalypse Now”|Francis Ford Coppola|Jean-Pierre Jeunet|Giuseppe Tornatore|Akira Kurosawa
cin3|e~Citizen Kane”|Orson Welles|Billy Wilder|Luis Buñuel|Víctor Erice
cin3|e~Casablanca”|Michael Curtiz|Clint Eastwood|Luis Buñuel|Orson Welles
cin3|e~La Dolce Vita”|Federico Fellini|Roman Polanski|Alejandro Amenábar|Jean-Pierre Jeunet
cin3|e~Cinema Paradiso”|Giuseppe Tornatore|Jonathan Demme|John G. Avildsen|Billy Wilder
cin3|e~Goodfellas”|Martin Scorsese|Michael Curtiz|Akira Kurosawa|Orson Welles
cin3|e~Fight Club”|David Fincher|Akira Kurosawa|Sergio Leone|Luis Buñuel
cin3|e~Seven”|David Fincher|Billy Wilder|Bong Joon-ho|Martin Scorsese
cin3|e~Seven Samurai”|Akira Kurosawa|Sergio Leone|Jonathan Demme|David Lean
cin3|e~Some Like It Hot”|Billy Wilder|Jonathan Demme|Federico Fellini|David Lean
cin3|e~Parasite”|Bong Joon-ho|Fritz Lang|Luis Buñuel|Alfred Hitchcock
cin3|e~Amélie”|Jean-Pierre Jeunet|Vittorio De Sica|David Fincher|Alejandro Amenábar
cin3|e~The Sea Inside”|Alejandro Amenábar|Jean-Pierre Jeunet|Federico Fellini|Clint Eastwood
cin3|e~Metropolis” (1927)|Fritz Lang|Michael Curtiz|Luis Buñuel|John G. Avildsen
cin3|e~Million Dollar Baby”|Clint Eastwood|Víctor Erice|Roman Polanski|Mario Camus
cin3|e~The Silence of the Lambs”|Jonathan Demme|Ingmar Bergman|Sergio Leone|Martin Scorsese
cin3|e~The Good, the Bad and the Ugly”|Sergio Leone|Roman Polanski|David Lean|Víctor Erice
cin3|e~Belle de Jour”|Luis Buñuel|David Lean|Bong Joon-ho|Akira Kurosawa
cin3|e~The Seventh Seal”|Ingmar Bergman|David Fincher|Bong Joon-ho|Akira Kurosawa
cin3|e~Bicycle Thieves”|Vittorio De Sica|John G. Avildsen|Ingmar Bergman|Víctor Erice
cin3|e~Welcome Mr. Marshall!”|Luis García Berlanga|Jean-Pierre Jeunet|John G. Avildsen|Billy Wilder
cin3|e~The Holy Innocents”|Mario Camus|Akira Kurosawa|Luis Buñuel|Víctor Erice
cin3|e~The Spirit of the Beehive”|Víctor Erice|Mario Camus|Luis Buñuel|Orson Welles
cin3|e~The Pianist”|Roman Polanski|Jonathan Demme|Federico Fellini|Alfred Hitchcock
cin3|e~Rocky”|John G. Avildsen|Vittorio De Sica|Michael Curtiz|Martin Scorsese
cin3|e~Lawrence of Arabia”|David Lean|David Fincher|Sergio Leone|Michael Curtiz
art0|d~Harry Potter and the Philosopher's Stone”|J. K. Rowling|Antoine de Saint-Exupéry|J. R. R. Tolkien|Lewis Carroll
art0|d~The Little Prince”|Antoine de Saint-Exupéry|Rudyard Kipling|Lewis Carroll|Bram Stoker
art1|d~Don Quixote”|Miguel de Cervantes|Astrid Lindgren|Lewis Carroll|J. R. R. Tolkien
art1|d~Romeo and Juliet”|William Shakespeare|Miguel de Cervantes|J. R. R. Tolkien|Bram Stoker
art1|d~Twenty Thousand Leagues Under the Sea”|Jules Verne|Bram Stoker|J. R. R. Tolkien|Lewis Carroll
art1|d~Around the World in Eighty Days”|Jules Verne|Bram Stoker|Rudyard Kipling|J. R. R. Tolkien
art1|d~Alice's Adventures in Wonderland”|Lewis Carroll|Astrid Lindgren|Rudyard Kipling|J. R. R. Tolkien
art1|d~The Hobbit”|J. R. R. Tolkien|Miguel de Cervantes|Bram Stoker|Rudyard Kipling
art1|d~Hamlet”|William Shakespeare|Rudyard Kipling|J. R. R. Tolkien|Miguel de Cervantes
art1|d~The Jungle Book”|Rudyard Kipling|J. R. R. Tolkien|Lewis Carroll|Astrid Lindgren
art1|d~Pippi Longstocking”|Astrid Lindgren|Rudyard Kipling|J. R. R. Tolkien|Jules Verne
art1|d~Dracula”|Bram Stoker|Astrid Lindgren|J. R. R. Tolkien|Daniel Defoe
art2|d~One Hundred Years of Solitude”|Gabriel García Márquez|Mary Shelley|Agatha Christie|Juan Ramón Jiménez
art2|d~Nineteen Eighty-Four”|George Orwell|Ken Follett|Carlos Ruiz Zafón|Umberto Eco
art2|d~Animal Farm”|George Orwell|Umberto Eco|Agatha Christie|Daniel Defoe
art2|d~Pride and Prejudice”|Jane Austen|Mary Shelley|Herman Melville|Isabel Allende
art2|d~Moby-Dick”|Herman Melville|Agatha Christie|Suzanne Collins|Jonathan Swift
art2|d~The Metamorphosis”|Franz Kafka|Umberto Eco|Dan Brown|Jane Austen
art2|d~Crime and Punishment”|Fyodor Dostoevsky|Gabriel García Márquez|Dante Alighieri|Isabel Allende
art2|d~War and Peace”|Leo Tolstoy|Umberto Eco|Isabel Allende|Herman Melville
art2|d~Les Misérables”|Victor Hugo|Mary Shelley|Jonathan Swift|Charles Dickens
art2|d~The Three Musketeers”|Alexandre Dumas|Charles Dickens|Mark Twain|Mary Shelley
art2|d~Treasure Island”|Robert Louis Stevenson|Fyodor Dostoevsky|Isabel Allende|Herman Melville
art2|d~The Picture of Dorian Gray”|Oscar Wilde|Suzanne Collins|Jane Austen|Daniel Defoe
art2|d~Robinson Crusoe”|Daniel Defoe|Mary Shelley|Jane Austen|Herman Melville
art2|d~Gulliver's Travels”|Jonathan Swift|Agatha Christie|George Orwell|Mark Twain
art2|d~The Name of the Rose”|Umberto Eco|Daniel Defoe|Mary Shelley|Mark Twain
art2|d~The Pillars of the Earth”|Ken Follett|Mark Twain|Isabel Allende|Charles Dickens
art2|d~The Divine Comedy”|Dante Alighieri|Charles Dickens|Suzanne Collins|Mary Shelley
art2|d~The Neverending Story”|Michael Ende|Carlos Ruiz Zafón|Isabel Allende|Jonathan Swift
art2|d~A Christmas Carol”|Charles Dickens|Herman Melville|Dante Alighieri|Fyodor Dostoevsky
art2|d~Oliver Twist”|Charles Dickens|Jonathan Swift|George Orwell|Gabriel García Márquez
art2|d~The Adventures of Tom Sawyer”|Mark Twain|Dan Brown|Herman Melville|Umberto Eco
art2|d~Murder on the Orient Express”|Agatha Christie|Mary Shelley|Isabel Allende|William Shakespeare
art2|d~The House of the Spirits”|Isabel Allende|George Orwell|Herman Melville|Dante Alighieri
art2|d~The Shadow of the Wind”|Carlos Ruiz Zafón|Agatha Christie|Juan Ramón Jiménez|Daniel Defoe
art2|d~Macbeth”|William Shakespeare|Gabriel García Márquez|Jonathan Swift|Umberto Eco
art2|d~The House of Bernarda Alba”|Federico García Lorca|William Shakespeare|Fyodor Dostoevsky|Juan Ramón Jiménez
art2|d~Platero and I”|Juan Ramón Jiménez|Herman Melville|Fyodor Dostoevsky|Mary Shelley
art2|d~The Odyssey”|Homer|Jane Austen|Herman Melville|Agatha Christie
art2|d~The Da Vinci Code”|Dan Brown|Oscar Wilde|Umberto Eco|Suzanne Collins
art2|d~The Hunger Games”|Suzanne Collins|William Shakespeare|Oscar Wilde|Herman Melville
art3|d~Anna Karenina”|Leo Tolstoy|Lope de Vega|Albert Camus|Patrick Süskind
art3|d~The Hunchback of Notre-Dame”|Victor Hugo|Ray Bradbury|Voltaire|Albert Camus
art3|d~The Count of Monte Cristo”|Alexandre Dumas|Charlotte Brontë|Giovanni Boccaccio|Henrik Ibsen
art3|d~Strange Case of Dr Jekyll and Mr Hyde”|Robert Louis Stevenson|F. Scott Fitzgerald|Alexandre Dumas|Charlotte Brontë
art3|d~The Decameron”|Giovanni Boccaccio|Camilo José Cela|Vladimir Nabokov|Julio Cortázar
art3|d~The Old Man and the Sea”|Ernest Hemingway|Julio Cortázar|Charlotte Brontë|Alexandre Dumas
art3|d~The Great Gatsby”|F. Scott Fitzgerald|Benito Pérez Galdós|Alexandre Dumas|Camilo José Cela
art3|d~Lolita”|Vladimir Nabokov|J. D. Salinger|Aldous Huxley|Giovanni Boccaccio
art3|d~Brave New World”|Aldous Huxley|Ernest Hemingway|Victor Hugo|Gustave Flaubert
art3|d~Fahrenheit 451”|Ray Bradbury|Leo Tolstoy|Henrik Ibsen|J. D. Salinger
art3|d~The Catcher in the Rye”|J. D. Salinger|Alexandre Dumas|Aldous Huxley|Ray Bradbury
art3|d~Madame Bovary”|Gustave Flaubert|Charlotte Brontë|Camilo José Cela|Ernest Hemingway
art3|d~Wuthering Heights”|Emily Brontë|Lope de Vega|Juan Rulfo|Victor Hugo
art3|d~Jane Eyre”|Charlotte Brontë|Camilo José Cela|Vladimir Nabokov|Leo Tolstoy
art3|d~The Family of Pascual Duarte”|Camilo José Cela|J. D. Salinger|Gustave Flaubert|Charlotte Brontë
art3|d~Perfume”|Patrick Süskind|Aldous Huxley|Michael Ende|F. Scott Fitzgerald
art3|d~The Stranger”|Albert Camus|Ray Bradbury|Emily Brontë|Samuel Beckett
art3|d~The Trial”|Franz Kafka|Victor Hugo|Juan Rulfo|Henrik Ibsen
art3|d~Waiting for Godot”|Samuel Beckett|Albert Camus|Aldous Huxley|J. D. Salinger
art3|d~A Doll's House”|Henrik Ibsen|Lope de Vega|Julio Cortázar|Michael Ende
art3|d~Candide”|Voltaire|Lope de Vega|Ray Bradbury|Michael Ende
art3|d~Blood Wedding”|Federico García Lorca|Robert Louis Stevenson|Pedro Calderón de la Barca|Benito Pérez Galdós
art3|d~Life Is a Dream”|Pedro Calderón de la Barca|Federico García Lorca|F. Scott Fitzgerald|Gustave Flaubert
art3|d~Fuenteovejuna”|Lope de Vega|Alexandre Dumas|Victor Hugo|Julio Cortázar
art3|d~Hopscotch”|Julio Cortázar|Leo Tolstoy|Ray Bradbury|Charlotte Brontë
art3|d~Pedro Páramo”|Juan Rulfo|Aldous Huxley|Voltaire|Michael Ende
art3|d~Cantares gallegos”|Rosalía de Castro|Patrick Süskind|Lope de Vega|Alexandre Dumas
art3|d~La Regenta”|Leopoldo Alas, “Clarín”|Pierre Choderlos de Laclos|Alexandre Dumas|J. D. Salinger
art3|d~Fortunata and Jacinta”|Benito Pérez Galdós|Rosalía de Castro|Alexandre Dumas|Robert Louis Stevenson
art3|d~Dangerous Liaisons”|Pierre Choderlos de Laclos|Federico García Lorca|Camilo José Cela|Robert Louis Stevenson
art3|d~Momo”|Michael Ende|Leo Tolstoy|Ray Bradbury|Alexandre Dumas
art1|i~The Four Seasons”|Antonio Vivaldi|Pyotr Tchaikovsky|Manuel de Falla|Sergei Prokofiev
art1|i~Für Elise”|Ludwig van Beethoven|Pyotr Tchaikovsky|Antonio Vivaldi|Johann Strauss II
art1|i~Swan Lake”|Pyotr Tchaikovsky|Maurice Ravel|Antonio Vivaldi|Joaquín Rodrigo
art1|i~The Nutcracker”|Pyotr Tchaikovsky|Joaquín Rodrigo|Antonio Vivaldi|Wolfgang Amadeus Mozart
art1|i~The Magic Flute”|Wolfgang Amadeus Mozart|Antonio Vivaldi|Pyotr Tchaikovsky|Johann Strauss II
art2|i~Carmen”|Georges Bizet|Manuel de Falla|Johann Strauss II|Maurice Ravel
art2|i~Aida”|Giuseppe Verdi|Maurice Ravel|Ludwig van Beethoven|Johann Strauss II
art2|i~La traviata”|Giuseppe Verdi|Manuel de Falla|Joaquín Rodrigo|Maurice Ravel
art2|i~The Marriage of Figaro”|Wolfgang Amadeus Mozart|Joaquín Rodrigo|Ludwig van Beethoven|Nikolai Rimsky-Korsakov
art2|i~Don Giovanni”|Wolfgang Amadeus Mozart|Ludwig van Beethoven|Sergei Prokofiev|Manuel de Falla
art2|i~The Barber of Seville”|Gioachino Rossini|Manuel de Falla|Ludwig van Beethoven|Wolfgang Amadeus Mozart
art2|i~Boléro”|Maurice Ravel|Manuel de Falla|Ludwig van Beethoven|Johann Strauss II
art2|i~Concierto de Aranjuez”|Joaquín Rodrigo|Sergei Prokofiev|Maurice Ravel|Manuel de Falla
art2|i~El amor brujo”|Manuel de Falla|Georges Bizet|Maurice Ravel|Joaquín Rodrigo
art2|i~The Blue Danube”|Johann Strauss II|Ludwig van Beethoven|Maurice Ravel|Sergei Prokofiev
art2|i~Madama Butterfly”|Giacomo Puccini|Joaquín Rodrigo|Manuel de Falla|Georges Bizet
art2|i~Eine kleine Nachtmusik”|Wolfgang Amadeus Mozart|Joaquín Rodrigo|Sergei Prokofiev|Maurice Ravel
art2|i~Peter and the Wolf”|Sergei Prokofiev|Joaquín Rodrigo|Georges Bizet|Manuel de Falla
art2|i~Moonlight Sonata”|Ludwig van Beethoven|Johann Strauss II|Wolfgang Amadeus Mozart|Manuel de Falla
art3|i~Rigoletto”|Giuseppe Verdi|Richard Wagner|Modest Mussorgsky|Igor Stravinsky
art3|i~Nabucco”|Giuseppe Verdi|Igor Stravinsky|Modest Mussorgsky|Giacomo Puccini
art3|i~Tosca”|Giacomo Puccini|George Gershwin|Camille Saint-Saëns|Gioachino Rossini
art3|i~Turandot”|Giacomo Puccini|Igor Stravinsky|Richard Wagner|Modest Mussorgsky
art3|i~La bohème”|Giacomo Puccini|Giuseppe Verdi|Modest Mussorgsky|George Gershwin
art3|i~William Tell”|Gioachino Rossini|Giuseppe Verdi|Camille Saint-Saëns|Edvard Grieg
art3|i~The Rite of Spring”|Igor Stravinsky|Richard Wagner|Giuseppe Verdi|Gioachino Rossini
art3|i~Messiah”|George Frideric Handel|Nikolai Rimsky-Korsakov|Camille Saint-Saëns|Igor Stravinsky
art3|i~Rhapsody in Blue”|George Gershwin|Richard Wagner|Igor Stravinsky|Camille Saint-Saëns
art3|i~The Planets”|Gustav Holst|Edvard Grieg|Igor Stravinsky|Gioachino Rossini
art3|i~Pictures at an Exhibition”|Modest Mussorgsky|Igor Stravinsky|George Gershwin|Gustav Holst
art3|i~Tristan und Isolde”|Richard Wagner|Giuseppe Verdi|George Gershwin|Giacomo Puccini
art3|i~Tannhäuser”|Richard Wagner|Gustav Holst|Igor Stravinsky|Jacques Offenbach
art3|i~The Flying Dutchman”|Richard Wagner|Giuseppe Verdi|Edvard Grieg|Gustav Holst
art3|i~Peer Gynt”|Edvard Grieg|Giuseppe Verdi|Giacomo Puccini|Richard Wagner
art3|i~Scheherazade”|Nikolai Rimsky-Korsakov|George Frideric Handel|Camille Saint-Saëns|Giacomo Puccini
art3|i~The Carnival of the Animals”|Camille Saint-Saëns|Giuseppe Verdi|Gioachino Rossini|George Frideric Handel
art3|i~Orpheus in the Underworld”|Jacques Offenbach|George Gershwin|Camille Saint-Saëns|Gioachino Rossini
art3|i~The Firebird”|Igor Stravinsky|Giacomo Puccini|Gustav Holst|Camille Saint-Saëns
art3|i~Lohengrin”|Richard Wagner|Giacomo Puccini|Modest Mussorgsky|Giuseppe Verdi
dep1|a~city hosted the 1992 Summer Olympics|Barcelona|Rio de Janeiro|London|Sydney
dep1|a~city hosted the 2012 Summer Olympics|London|Rio de Janeiro|Beijing|Barcelona
dep1|a~city hosted the 2016 Summer Olympics|Rio de Janeiro|London|Barcelona|Los Angeles
dep1|a~city hosted the 2024 Summer Olympics|Paris|London|Barcelona|Rio de Janeiro
dep2|a~city hosted the 1936 Summer Olympics|Berlin|Munich|Sydney|Beijing
dep2|a~city hosted the 1972 Summer Olympics|Munich|Athens|Moscow|Berlin
dep2|a~city hosted the 1980 Summer Olympics|Moscow|Beijing|Atlanta|Sydney
dep2|a~city hosted the 1984 Summer Olympics|Los Angeles|Berlin|Athens|Sydney
dep2|a~city hosted the 1988 Summer Olympics|Seoul|Athens|Beijing|Moscow
dep2|a~city hosted the 1996 Summer Olympics|Atlanta|Berlin|Sydney|Beijing
dep2|a~city hosted the 2000 Summer Olympics|Sydney|Athens|Berlin|Atlanta
dep2|a~city hosted the 2004 Summer Olympics|Athens|Beijing|Seoul|Moscow
dep2|a~city hosted the 2008 Summer Olympics|Beijing|Seoul|Munich|Sydney
dep2|a~city hosted the 2020 Summer Olympics|Tokyo|Seoul|Berlin|Munich
dep2|a~city hosted the 1896 Summer Olympics|Athens|Moscow|Berlin|Beijing
dep3|a~city hosted the 1900 Summer Olympics|Paris|Tokyo|Amsterdam|Helsinki
dep3|a~city hosted the 1928 Summer Olympics|Amsterdam|Paris|Montreal|Melbourne
dep3|a~city hosted the 1952 Summer Olympics|Helsinki|Montreal|Amsterdam|Tokyo
dep3|a~city hosted the 1956 Summer Olympics|Melbourne|Montreal|Tokyo|Mexico City
dep3|a~city hosted the 1960 Summer Olympics|Rome|Tokyo|Paris|Helsinki
dep3|a~city hosted the 1964 Summer Olympics|Tokyo|Montreal|Helsinki|Melbourne
dep3|a~city hosted the 1968 Summer Olympics|Mexico City|Amsterdam|Montreal|Melbourne
dep3|a~city hosted the 1976 Summer Olympics|Montreal|Paris|Melbourne|Amsterdam
dep1|a~team won the 2010 men's football World Cup|Spain|France|Italy|Uruguay
dep1|a~team won the 2022 men's football World Cup|Argentina|Spain|Italy|France
dep2|a~team won the 1982 men's football World Cup|Italy|Germany|Uruguay|France
dep2|a~team won the 1986 men's football World Cup|Argentina|France|Italy|Germany
dep2|a~team won the 1998 men's football World Cup|France|Germany|Italy|Spain
dep2|a~team won the 2002 men's football World Cup|Brazil|Italy|Germany|France
dep2|a~team won the 2006 men's football World Cup|Italy|France|Germany|Uruguay
dep2|a~team won the 2014 men's football World Cup|Germany|Uruguay|Spain|France
dep2|a~team won the 2018 men's football World Cup|France|Germany|Italy|Brazil
dep3|a~team won the 1930 men's football World Cup|Uruguay|Brazil|West Germany|Argentina
dep3|a~team won the 1950 men's football World Cup|Uruguay|Argentina|Brazil|West Germany
dep3|a~team won the 1958 men's football World Cup|Brazil|Uruguay|England|Argentina
dep3|a~team won the 1966 men's football World Cup|England|West Germany|Brazil|France
dep3|a~team won the 1970 men's football World Cup|Brazil|Argentina|Uruguay|England
dep3|a~team won the 1974 men's football World Cup|West Germany|England|Argentina|Uruguay
dep3|a~team won the 1978 men's football World Cup|Argentina|Brazil|West Germany|England
dep3|a~team won the 1990 men's football World Cup|West Germany|Uruguay|Brazil|Argentina
dep3|a~team won the 1994 men's football World Cup|Brazil|Uruguay|England|Argentina
geo1|a~sea or ocean does the River Nile reach|The Mediterranean Sea|The Black Sea|The Atlantic Ocean|The Bay of Bengal
geo1|a~sea or ocean does the River Ebro reach|The Mediterranean Sea|The Atlantic Ocean|The Black Sea|The Caspian Sea
geo2|a~sea or ocean does the River Danube reach|The Black Sea|The Caspian Sea|The Atlantic Ocean|The Arabian Sea
geo2|a~sea or ocean does the River Tagus reach|The Atlantic Ocean|The Black Sea|The Caspian Sea|The Mediterranean Sea
geo2|a~sea or ocean does the River Douro reach|The Atlantic Ocean|The Caspian Sea|The Black Sea|The Baltic Sea
geo2|a~sea or ocean does the River Volga reach|The Caspian Sea|The Black Sea|The North Sea|The Baltic Sea
geo3|a~sea or ocean does the River Rhône reach|The Mediterranean Sea|The Arabian Sea|The North Sea|The Baltic Sea
geo3|a~sea or ocean does the River Po reach|The Adriatic Sea|The Arabian Sea|The Baltic Sea|The Atlantic Ocean
geo3|a~sea or ocean does the River Ganges reach|The Bay of Bengal|The Mediterranean Sea|The Baltic Sea|The Atlantic Ocean
geo3|a~sea or ocean does the River Elbe reach|The North Sea|The Adriatic Sea|The Bay of Bengal|The Baltic Sea
geo3|a~sea or ocean does the River Congo reach|The Atlantic Ocean|The Arabian Sea|The Adriatic Sea|The Baltic Sea
dep1|a~country is the football club Bayern Munich from|Germany|Italy|Brazil|Argentina
dep1|a~country is the football club Juventus from|Italy|Portugal|Greece|Brazil
dep1|a~country is the football club Benfica from|Portugal|Italy|Argentina|France
dep2|a~country is the football club Ajax from|Netherlands|Turkey|Greece|France
dep2|a~country is the football club Boca Juniors from|Argentina|France|Brazil|Greece
dep2|a~country is the football club Porto from|Portugal|Germany|Greece|France
dep2|a~country is the football club Borussia Dortmund from|Germany|Turkey|France|Portugal
dep2|a~country is the football club Flamengo from|Brazil|Portugal|Greece|Germany
dep2|a~country is the football club Galatasaray from|Turkey|Germany|Greece|France
dep2|a~country is the football club Olympiacos from|Greece|Portugal|Argentina|France
dep3|a~country is the football club PSV Eindhoven from|Netherlands|Belgium|Egypt|Ukraine
dep3|a~country is the football club Peñarol from|Uruguay|Belgium|Netherlands|Ukraine
dep3|a~country is the football club Shakhtar Donetsk from|Ukraine|Uruguay|Netherlands|Switzerland
dep3|a~country is the football club Anderlecht from|Belgium|Uruguay|Netherlands|Switzerland
dep3|a~country is the football club Al Ahly from|Egypt|Ukraine|Switzerland|Brazil
dep3|a~country is the football club Basel from|Switzerland|Egypt|Uruguay|Turkey
cie2|Titan is a moon of which planet|Saturn|Neptune|Mars|Jupiter
cie2|Ganymede is a moon of which planet|Jupiter|Saturn|Mars|Neptune
cie2|Phobos is a moon of which planet|Mars|Uranus|Jupiter|Saturn
cie2|Io is a moon of which planet|Jupiter|Mars|Saturn|Neptune
cie3|Callisto is a moon of which planet|Jupiter|Neptune|Saturn|Mars
cie3|Enceladus is a moon of which planet|Saturn|Uranus|Jupiter|Neptune
cie3|Triton is a moon of which planet|Neptune|Saturn|Mars|Jupiter
cie3|Deimos is a moon of which planet|Mars|Uranus|Jupiter|Neptune
cas1g|c~Spanish region is the province of Barcelona|Catalonia|Asturias|Navarre|Galicia
cas1g|c~Spanish region is the province of Pontevedra|Galicia|Catalonia|Navarre|Asturias
cas1g|c~Spanish region is the province of Zaragoza|Aragon|Catalonia|Asturias|Galicia
cas1g|c~Spanish region is the province of Málaga|Andalusia|Murcia|Catalonia|Galicia
cas2g|c~Spanish region is the province of Toledo|Castilla–La Mancha|Madrid|Murcia|Basque Country
cas2g|c~Spanish region is the province of Cáceres|Extremadura|Basque Country|Murcia|Navarre
cas2g|c~Spanish region is the province of Huesca|Aragon|Navarre|Asturias|Extremadura
cas2g|c~Spanish region is the province of Cádiz|Andalusia|Navarre|Murcia|Basque Country
cas2g|c~Spanish region is the province of León|Castile and León|Murcia|Asturias|Madrid
cas2g|c~Spanish region is the province of Gipuzkoa|Basque Country|Murcia|Extremadura|Navarre
cas3g|c~Spanish region is the province of Soria|Castile and León|Murcia|Asturias|Aragon
cas3g|c~Spanish region is the province of Cuenca|Castilla–La Mancha|Castile and León|Murcia|Andalusia
cas3g|c~Spanish region is the province of Teruel|Aragon|Navarre|Murcia|Asturias
cas3g|c~Spanish region is the province of Zamora|Castile and León|Murcia|Andalusia|Navarre
cas3g|c~Spanish region is the province of Palencia|Castile and León|Madrid|Navarre|Murcia
cas3g|c~Spanish region is the province of Jaén|Andalusia|Asturias|Navarre|Castile and León
cas3g|c~Spanish region is the province of Guadalajara|Castilla–La Mancha|Murcia|Castile and León|Aragon
cas3g|c~Spanish region is the province of Albacete|Castilla–La Mancha|Murcia|Castile and León|Madrid
cas3g|c~Spanish region is the province of Segovia|Castile and León|Murcia|Andalusia|Madrid
cas1g|c~Galician province is Vigo|Pontevedra|Ourense|A Coruña|Lugo
cas1g|c~Galician province is Ferrol|A Coruña|Lugo|Ourense|Pontevedra
cas2g|c~Galician province is Cambados|Pontevedra|A Coruña|Ourense|Lugo
cas2g|c~Galician province is Sanxenxo|Pontevedra|Lugo|Ourense|A Coruña
cas2g|c~Galician province is Monforte de Lemos|Lugo|A Coruña|Pontevedra|Ourense
cas2g|c~Galician province is Ribadeo|Lugo|Pontevedra|Ourense|A Coruña
cas2g|c~Galician province is Viveiro|Lugo|Pontevedra|A Coruña|Ourense
cas2g|c~Galician province is Betanzos|A Coruña|Pontevedra|Lugo|Ourense
cas2g|c~Galician province is Verín|Ourense|A Coruña|Lugo|Pontevedra
cas2g|c~Galician province is Tui|Pontevedra|A Coruña|Lugo|Ourense
cas2g|c~Galician province is Fisterra|A Coruña|Ourense|Lugo|Pontevedra
cas2g|c~Galician province is O Grove|Pontevedra|A Coruña|Ourense|Lugo
cas2g|c~Galician province is Vilagarcía de Arousa|Pontevedra|Ourense|Lugo|A Coruña
cas3g|c~Galician province is Allariz|Ourense|A Coruña|Pontevedra|Lugo
cas3g|c~Galician province is Mondoñedo|Lugo|Ourense|Pontevedra|A Coruña
cas3g|c~Galician province is Sarria|Lugo|A Coruña|Ourense|Pontevedra
cas3g|c~Galician province is Noia|A Coruña|Pontevedra|Ourense|Lugo
cas3g|c~Galician province is Ortigueira|A Coruña|Ourense|Pontevedra|Lugo
cas3g|c~Galician province is Lalín|Pontevedra|Lugo|A Coruña|Ourense
cas3g|c~Galician province is Baiona|Pontevedra|Ourense|A Coruña|Lugo
cas3g|c~Galician province is Muxía|A Coruña|Pontevedra|Ourense|Lugo
cas3g|c~Galician province is O Carballiño|Ourense|Pontevedra|Lugo|A Coruña
cas3g|c~Galician province is Foz|Lugo|Ourense|Pontevedra|A Coruña
cas3g|c~Galician province is Burela|Lugo|Ourense|Pontevedra|A Coruña
cas3g|c~Galician province is Padrón|A Coruña|Pontevedra|Ourense|Lugo
cas3g|c~Galician province is A Estrada|Pontevedra|A Coruña|Lugo|Ourense
art1e|a~country is the band ABBA from|Sweden|Italy|France|Mexico
art1e|a~country is the band U2 from|Ireland|South Korea|Norway|Italy
art1e|a~country is the band AC/DC from|Australia|South Korea|United Kingdom|Norway
art1e|a~country is the band BTS from|South Korea|Norway|United States|Ireland
art2e|a~country is the band Rammstein from|Germany|Ireland|United Kingdom|Norway
art2e|a~country is the band Metallica from|United States|Mexico|France|Norway
art2e|a~country is the band Nirvana from|United States|United Kingdom|France|Mexico
art2e|a~country is the band Daft Punk from|France|Norway|Mexico|Sweden
art2e|a~country is the band Scorpions from|Germany|France|Ireland|Norway
art2e|a~country is the band The Cranberries from|Ireland|Norway|France|Italy
art2e|a~country is the band a-ha from|Norway|Ireland|France|Italy
art2e|a~country is the band Måneskin from|Italy|United States|France|Mexico
art2e|a~country is the band Queen from|United Kingdom|United States|Ireland|Mexico
art2e|a~country is the band Kraftwerk from|Germany|Norway|Ireland|United Kingdom
art2e|a~country is the band The Rolling Stones from|United Kingdom|United States|Mexico|Norway
art2e|a~country is the band Soda Stereo from|Argentina|Norway|United Kingdom|Italy
art2e|a~country is the band Maná from|Mexico|Norway|Italy|France
art3e|a~country is the band Roxette from|Sweden|Brazil|Australia|Canada
art3e|a~country is the band Nightwish from|Finland|Germany|Sweden|Brazil
art3e|a~country is the band INXS from|Australia|Brazil|Argentina|Finland
art3e|a~country is the band Sigur Rós from|Iceland|Argentina|Canada|Sweden
art3e|a~country is the band Sepultura from|Brazil|Sweden|Germany|Argentina
art3e|a~country is the band Die Toten Hosen from|Germany|Sweden|Finland|Canada
art3e|a~country is the band Arcade Fire from|Canada|Iceland|Germany|Brazil
art3e|a~country is the band Los Fabulosos Cadillacs from|Argentina|Canada|Australia|Finland
art1|g~Sherlock Holmes|Arthur Conan Doyle|Quino|Ian Fleming|Charles M. Schulz
art1|g~Hercule Poirot|Agatha Christie|Edgar Rice Burroughs|J. M. Barrie|Arthur Conan Doyle
art1|g~James Bond|Ian Fleming|Arthur Conan Doyle|Hergé|Jules Verne
art1|g~Tintin|Hergé|Quino|Ian Fleming|Jules Verne
art1|g~Mafalda|Quino|Hergé|Ian Fleming|J. M. Barrie
art2|g~Pinocchio|Carlo Collodi|Agatha Christie|J. M. Barrie|Jules Verne
art2|g~Peter Pan|J. M. Barrie|Agatha Christie|Edgar Rice Burroughs|Carlo Collodi
art2|g~Snoopy|Charles M. Schulz|Agatha Christie|Carlo Collodi|Johnston McCulley
art2|g~Garfield|Jim Davis|Hugo Pratt|Morris|Jules Verne
art2|g~Tarzan|Edgar Rice Burroughs|Agatha Christie|Arturo Pérez-Reverte|Jules Verne
art2|g~Captain Nemo|Jules Verne|Jim Davis|Agatha Christie|J. M. Barrie
art2|g~Miss Marple|Agatha Christie|Carlo Collodi|Jules Verne|Jim Davis
art2|g~Corto Maltese|Hugo Pratt|Carlo Collodi|Morris|Jim Davis
art2|g~Lucky Luke|Morris|Hugo Pratt|Charles M. Schulz|Edgar Rice Burroughs
art3|g~Arsène Lupin|Maurice Leblanc|Stieg Larsson|Andrea Camilleri|Georges Simenon
art3|g~Philip Marlowe|Raymond Chandler|Robert E. Howard|Andrea Camilleri|G. K. Chesterton
art3|g~Inspector Maigret|Georges Simenon|Robert E. Howard|Johnston McCulley|Arturo Pérez-Reverte
art3|g~Pepe Carvalho|Manuel Vázquez Montalbán|Johnston McCulley|Andrea Camilleri|G. K. Chesterton
art3|g~Zorro|Johnston McCulley|Dashiell Hammett|Robert E. Howard|Stieg Larsson
art3|g~Conan the Barbarian|Robert E. Howard|Stieg Larsson|Dashiell Hammett|G. K. Chesterton
art3|g~Captain Alatriste|Arturo Pérez-Reverte|Patricia Highsmith|Robert E. Howard|Dashiell Hammett
art3|g~Inspector Montalbano|Andrea Camilleri|Robert E. Howard|Maurice Leblanc|Johnston McCulley
art3|g~Father Brown|G. K. Chesterton|Raymond Chandler|Johnston McCulley|Andrea Camilleri
art3|g~Sam Spade|Dashiell Hammett|Andrea Camilleri|G. K. Chesterton|Maurice Leblanc
art3|g~Lisbeth Salander|Stieg Larsson|Robert E. Howard|Georges Simenon|Patricia Highsmith
art3|g~Tom Ripley|Patricia Highsmith|Arturo Pérez-Reverte|Georges Simenon|G. K. Chesterton
geo0|c~city is the Eiffel Tower|Paris|Rome|New York|Madrid
geo1|c~city is the Sagrada Família|Barcelona|Granada|Rome|Seville
geo1|c~city is the Statue of Liberty|New York|Rome|London|Madrid
geo1|c~city is the Louvre|Paris|New York|Granada|Rome
geo1|c~city is the Alhambra|Granada|Rome|Seville|Amsterdam
geo1|c~city is Big Ben|London|Rome|Granada|Madrid
geo2|c~city is the Brandenburg Gate|Berlin|Dubai|Athens|Brussels
geo2|c~city is the Parthenon|Athens|Dubai|A Coruña|Brussels
geo2|c~city is Hagia Sophia|Istanbul|Amsterdam|Seville|Dubai
geo2|c~city is the Atomium|Brussels|Amsterdam|Madrid|Athens
geo2|c~city is the Golden Gate Bridge|San Francisco|London|Amsterdam|Rio de Janeiro
geo2|c~city is the Rialto Bridge|Venice|Amsterdam|Seville|Athens
geo2|c~city is the Trevi Fountain|Rome|Brussels|Athens|Dubai
geo2|c~city is the Burj Khalifa|Dubai|London|Amsterdam|Milan
geo2|c~city is Christ the Redeemer|Rio de Janeiro|Saint Petersburg|A Coruña|San Francisco
geo2|c~city is the Giralda|Seville|Lisbon|London|Dubai
geo2|c~city is the Rijksmuseum|Amsterdam|A Coruña|Athens|Kuala Lumpur
geo2|c~city is the Hermitage Museum|Saint Petersburg|San Francisco|Kuala Lumpur|Rio de Janeiro
geo2|c~city is the Uffizi Gallery|Florence|Amsterdam|Seville|Lisbon
geo2|c~city is the Tower of Hercules|A Coruña|Amsterdam|London|Lisbon
geo2|c~city are the Petronas Towers|Kuala Lumpur|Brussels|Madrid|Athens
geo2|c~city is the Belém Tower|Lisbon|Athens|Madrid|Dubai
geo2|c~city is the Reina Sofía Museum|Madrid|Lisbon|Athens|Brussels
geo3|c~city is Charles Bridge|Prague|Paris|Vienna|Abu Dhabi
geo3|c~city is the Ponte Vecchio|Florence|Berlin|Paris|Kraków
geo3|c~city is the Pergamon Museum|Berlin|Venice|Milan|Kraków
geo3|c~city is the Hassan II Mosque|Casablanca|Seattle|Toronto|Prague
geo3|c~city is Schönbrunn Palace|Vienna|Paris|Berlin|Beijing
geo3|c~city is Wawel Castle|Kraków|Toronto|Milan|Istanbul
geo3|c~city is Topkapi Palace|Istanbul|Barcelona|Kraków|Abu Dhabi
geo3|c~city is the Musée d'Orsay|Paris|Istanbul|Beijing|Berlin
geo3|c~city are the Capitoline Museums|Rome|Beijing|Venice|Kraków
geo3|c~city is the Forbidden City|Beijing|Prague|Paris|Barcelona
geo3|c~city is the Doge's Palace|Venice|Paris|Toronto|Abu Dhabi
geo3|c~city is the Sheikh Zayed Mosque|Abu Dhabi|Kraków|Milan|Florence
geo3|c~city is Casa Batlló|Barcelona|Copenhagen|Berlin|Milan
geo3|c~city is the CN Tower|Toronto|Barcelona|Abu Dhabi|Beijing
geo3|c~city is the Space Needle|Seattle|Venice|Toronto|Casablanca
geo3|c~city is La Scala|Milan|Beijing|Toronto|Seattle
art2|d~Frankenstein”|Mary Shelley|Oscar Wilde|Suzanne Collins|Jane Austen
geo1|a~sea or ocean does the River Amazon reach|The Atlantic Ocean|The Caspian Sea|The Black Sea|The Baltic Sea
geo2|a~sea or ocean does the River Minho reach|The Atlantic Ocean|The Baltic Sea|The Black Sea|The Caspian Sea
geo2|a~sea or ocean does the River Rhine reach|The North Sea|The Baltic Sea|The Mediterranean Sea|The Caspian Sea
geo3|a~sea or ocean does the River Vistula reach|The Baltic Sea|The Arabian Sea|The Mediterranean Sea|The North Sea
geo3|a~sea or ocean does the River Indus reach|The Arabian Sea|The Baltic Sea|The Mediterranean Sea|The North Sea
dep2|a~country is the football club Paris Saint-Germain from|France|Greece|Portugal|Brazil
geo2|c~city is the Prado Museum|Madrid|London|Dubai|Kuala Lumpur
geo1|c~city is the Colosseum|Rome|Granada|New York|Lisbon
geo2|c~city is the British Museum|London|Athens|Seville|Madrid
geo3|c~city is the Little Mermaid statue|Copenhagen|Istanbul|Seattle|Casablanca
`;
