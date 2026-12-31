const lista = (texto) => texto.trim().split(/\s*;\s*/);

export const TEMAS = {
  capital: {
    relacion: 'wdt:P36',
    niveles: [
      lista('France; Italy; Portugal; United Kingdom; Germany; Greece'),
      lista('Russia; Japan; Argentina; Republic of Ireland; Belgium; Austria; Egypt; Sweden; Poland; Denmark; Norway; Mexico; Cuba; Peru; Colombia; Venezuela; Netherlands; Hungary'),
      lista('Canada; Australia; Turkey; Brazil; Finland; Switzerland; Czech Republic; Croatia; Romania; Bulgaria; Morocco; Uruguay; Ecuador; Iceland; India; South Korea; Thailand; Ukraine; Serbia; Vietnam; Kenya; Philippines; New Zealand; Iran; Iraq; Algeria; Chile'),
      lista('Slovenia; Slovakia; Lithuania; Latvia; Estonia; Mongolia; Nepal; Senegal; Ethiopia; Kazakhstan; Azerbaijan; Georgia; Armenia; Jamaica; Paraguay; Honduras; Nicaragua; Angola; Mozambique; Pakistan; Afghanistan; Malta; Cyprus; Albania; North Macedonia; Namibia; Cambodia; Qatar; Jordan; Syria'),
    ],
  },
  continente: { relacion: 'wdt:P30', niveles: [lista("Egypt; Japan; Spain; Morocco; Argentina; People's Republic of China; Kenya; India; Canada; Italy; Brazil; Nigeria; Norway; Peru; Thailand; Senegal")] },
  moneda: {
    relacion: 'wdt:P38',
    niveles: [[], lista('Japan; United Kingdom; Switzerland; Russia; India'), lista("Turkey; Poland; Sweden; Morocco; Israel; People's Republic of China; Brazil; Thailand; South Korea; Peru; Czech Republic"), lista('Hungary; Vietnam; South Africa; Ukraine; Paraguay; Costa Rica; Guatemala; Honduras; Mongolia; Bangladesh')],
  },
  elemento: {
    relacion: 'wdt:P246',
    niveles: [[], lista('oxygen; hydrogen; carbon; gold; iron; silver; nitrogen; calcium; helium'), lista('sodium; potassium; copper; mercury; lead; zinc; sulfur; chlorine; iodine; uranium; magnesium; neon; aluminium; platinum; lithium; silicon'), lista('tin; phosphorus; tungsten; antimony; manganese; nickel; titanium; cobalt; arsenic; bismuth; fluorine')],
  },
  cuadro: {
    relacion: 'wdt:P170',
    niveles: [
      lista('Mona Lisa'),
      lista('Guernica; Las Meninas; The Starry Night; The Last Supper; The Scream; The Birth of Venus; The Persistence of Memory'),
      lista('Girl with a Pearl Earring; The Night Watch; The Third of May 1808; Liberty Leading the People; The Garden of Earthly Delights; Impression, Sunrise; Les Demoiselles d’Avignon; Les Demoiselles d\'Avignon; The School of Athens; The Nude Maja; La Maja Desnuda; The Surrender of Breda; The Spinners; Las Hilanderas; Las hilanderas; Primavera; The Milkmaid; Saturn Devouring His Son; The Potato Eaters; The Two Fridas; The Burial of the Count of Orgaz; The Creation of Adam'),
      lista('American Gothic; Nighthawks; Arnolfini Portrait; The Raft of the Medusa; The Anatomy Lesson of Dr. Nicolaes Tulp; A Sunday Afternoon on the Island of La Grande Jatte; The Card Players; Wanderer above the Sea of Fog; The Ambassadors; The Hay Wain; The Swing; Olympia; Bal du moulin de la Galette; The Son of Man; The Sleeping Gypsy; The Descent from the Cross; The Luncheon on the Grass; The Tower of Babel; The Hunters in the Snow; Judith Slaying Holofernes; The Treachery of Images; Christina\'s World'),
    ],
  },
  pelicula: {
    relacion: 'wdt:P57',
    niveles: [
      [],
      lista('Titanic; Jaws; E.T. the Extra-Terrestrial; Jurassic Park; Psycho; Star Wars; Star Wars: Episode IV – A New Hope; Star Wars Episode IV: A New Hope; Avatar; Modern Times; The Lord of the Rings: The Fellowship of the Ring'),
      lista('The Birds; Pulp Fiction; Schindler\'s List; The Godfather; 2001: A Space Odyssey; The Shining; Alien; Blade Runner; Gladiator; The Terminator; Inception; Interstellar; The Great Dictator; Life Is Beautiful; Taxi Driver; Forrest Gump; Back to the Future; Spirited Away; My Neighbor Totoro; Volver; The Others; Pan\'s Labyrinth; Edward Scissorhands; Raiders of the Lost Ark; All About My Mother; The Dark Knight; Kill Bill: Volume 1'),
      lista('Vertigo; Rear Window; Apocalypse Now; Citizen Kane; Casablanca; La Dolce Vita; Cinema Paradiso; Goodfellas; Fight Club; Seven; Seven Samurai; Some Like It Hot; Parasite; Amélie; The Sea Inside; Metropolis; Beetlejuice; Unforgiven; Million Dollar Baby; Annie Hall; The Silence of the Lambs; The Good, the Bad and the Ugly; Belle de Jour; The Seventh Seal; Bicycle Thieves; The Executioner; Welcome Mr. Marshall!; The Holy Innocents; The Spirit of the Beehive; The Pianist; Rocky; Lawrence of Arabia'),
    ],
  },
  libro: {
    relacion: 'wdt:P50',
    niveles: [
      lista('Harry Potter and the Philosopher\'s Stone; The Little Prince'),
      lista('Don Quixote; Romeo and Juliet; Twenty Thousand Leagues Under the Sea; Around the World in Eighty Days; Alice\'s Adventures in Wonderland; The Hobbit; Hamlet; The Jungle Book; Pippi Longstocking; Dracula'),
      lista('One Hundred Years of Solitude; Nineteen Eighty-Four; Animal Farm; Pride and Prejudice; Frankenstein; Moby-Dick; The Metamorphosis; Crime and Punishment; War and Peace; Les Misérables; The Three Musketeers; Treasure Island; The Picture of Dorian Gray; Robinson Crusoe; Gulliver\'s Travels; The Name of the Rose; The Pillars of the Earth; The Divine Comedy; The Neverending Story; A Christmas Carol; Oliver Twist; The Adventures of Tom Sawyer; Murder on the Orient Express; The House of the Spirits; The Shadow of the Wind; Macbeth; The House of Bernarda Alba; Platero and I; Odyssey; The Da Vinci Code; The Hunger Games'),
      lista('Anna Karenina; The Hunchback of Notre-Dame; Notre-Dame de Paris; The Hunchback of Notre Dame; The Count of Monte Cristo; Strange Case of Dr Jekyll and Mr Hyde; The Decameron; The Old Man and the Sea; The Great Gatsby; Lolita; Brave New World; Fahrenheit 451; The Catcher in the Rye; Madame Bovary; Wuthering Heights; Jane Eyre; The Family of Pascual Duarte; Perfume; The Stranger; The Trial; Waiting for Godot; A Doll\'s House; A Doll’s House; Candide; Blood Wedding; Life is a Dream; Life Is a Dream; Fuenteovejuna; Hopscotch; Pedro Páramo; Cantares gallegos; La Regenta; Fortunata and Jacinta; Niebla; The Time of the Doves; Les Liaisons dangereuses; Dangerous Liaisons; Momo'),
    ],
  },
  obra: {
    relacion: 'wdt:P86',
    niveles: [
      [],
      lista('The Four Seasons; Für Elise; Swan Lake; The Nutcracker; The Magic Flute'),
      lista('Carmen; Aida; La traviata; The Marriage of Figaro; Don Giovanni; The Barber of Seville; Boléro; Concierto de Aranjuez; El amor brujo; The Blue Danube; Madama Butterfly; Eine kleine Nachtmusik; Peter and the Wolf; Moonlight Sonata; Piano Sonata No. 14'),
      lista('Rigoletto; Nabucco; Tosca; Turandot; La bohème; William Tell; The Rite of Spring; Messiah; Rhapsody in Blue; The Planets; Pictures at an Exhibition; Tristan und Isolde; Tannhäuser; The Flying Dutchman; Peer Gynt; Scheherazade; The Carnival of the Animals; Fidelio; Orpheus in the Underworld; The Tales of Hoffmann; The Firebird; Lohengrin; Norma; L\'Orfeo; Dido and Aeneas; The Queen of Spades; Eugene Onegin'),
    ],
  },
  juegos: {
    relacion: 'wdt:P276',
    niveles: [[], lista('1992 Summer Olympics; 2012 Summer Olympics; 2016 Summer Olympics; 2024 Summer Olympics'), lista('1936 Summer Olympics; 1972 Summer Olympics; 1980 Summer Olympics; 1984 Summer Olympics; 1988 Summer Olympics; 1996 Summer Olympics; 2000 Summer Olympics; 2004 Summer Olympics; 2008 Summer Olympics; 2020 Summer Olympics; 1896 Summer Olympics'), lista('1900 Summer Olympics; 1928 Summer Olympics; 1952 Summer Olympics; 1956 Summer Olympics; 1960 Summer Olympics; 1964 Summer Olympics; 1968 Summer Olympics; 1976 Summer Olympics')],
  },
  mundial: {
    relacion: 'wdt:P1346',
    niveles: [[], lista('2010 FIFA World Cup; 2022 FIFA World Cup'), lista('1982 FIFA World Cup; 1986 FIFA World Cup; 1998 FIFA World Cup; 2002 FIFA World Cup; 2006 FIFA World Cup; 2014 FIFA World Cup; 2018 FIFA World Cup'), lista('1930 FIFA World Cup; 1950 FIFA World Cup; 1958 FIFA World Cup; 1966 FIFA World Cup; 1970 FIFA World Cup; 1974 FIFA World Cup; 1978 FIFA World Cup; 1990 FIFA World Cup; 1994 FIFA World Cup')],
  },
  rio: {
    relacion: 'wdt:P403',
    niveles: [[], lista('Nile; Amazon; Ebro'), lista('Danube; Tagus; Guadalquivir; Rhine; Thames; Seine; Douro; Volga; Miño; Minho'), lista('Rhône; Po; Ganges; Mekong; Dnieper; Elbe; Vistula; Congo; Orinoco; Oder; Indus; Jordan')],
  },
  club: {
    relacion: 'wdt:P17',
    niveles: [[], lista('FC Bayern Munich; Juventus FC; Liverpool F.C.; Paris Saint-Germain F.C.; S.L. Benfica'), lista('AFC Ajax; Celtic F.C.; Boca Juniors; FC Porto; Borussia Dortmund; Flamengo; Galatasaray S.K.; Olympiacos F.C.; CR Flamengo'), lista('PSV Eindhoven; Club Atlético Peñarol; Peñarol; Shakhtar Donetsk; FC Shakhtar Donetsk; Red Star Belgrade; RSC Anderlecht; R.S.C. Anderlecht; Al Ahly SC; Malmö FF; FC Basel; GNK Dinamo Zagreb')],
  },
  luna: { relacion: 'wdt:P397', niveles: [[], [], lista('Europa; Titan; Ganymede; Phobos; Io'), lista('Callisto; Enceladus; Triton; Titania; Deimos; Oberon; Miranda; Mimas')] },
  provincia: {
    relacion: 'wdt:P131',
    niveles: [[], lista('Seville Province; Valencia Province; Barcelona Province; Pontevedra Province; Zaragoza Province; Málaga Province'), lista('Toledo Province; Burgos Province; Cáceres Province; Girona Province; Huesca Province; Bizkaia; Biscay; Cádiz Province; Las Palmas Province; Salamanca Province; Badajoz Province; Alicante Province; Granada Province; León Province; Gipuzkoa; Tarragona Province'), lista('Soria Province; Cuenca Province; Teruel Province; Ávila Province; Zamora Province; Palencia Province; Jaén Province; Huelva Province; Castellón Province; Guadalajara Province; Albacete Province; Segovia Province; Lleida Province')],
  },
  concello: {
    relacion: 'wdt:P131+',
    destino: 'Province of A Coruña; A Coruña Province; Lugo Province; Province of Lugo; Ourense Province; Province of Ourense; Pontevedra Province; Province of Pontevedra',
    niveles: [[], lista('Vigo; Santiago de Compostela; Ferrol'), lista('Cambados; Sanxenxo; Monforte de Lemos; Ribadeo; Viveiro; Betanzos; Verín; Tui; Fisterra; O Grove; Vilagarcía de Arousa'), lista('Allariz; Ribadavia; Mondoñedo; Sarria; Noia; Ortigueira; Lalín; Baiona; Celanova; Muxía; O Carballiño; Foz; Burela; Marín; Padrón; A Estrada')],
  },
  grupo: {
    relacion: 'wdt:P495',
    niveles: [[], lista('ABBA; U2; AC/DC; BTS'), lista('Rammstein; Metallica; Nirvana; Daft Punk; Scorpions; The Cranberries; A-ha; a-ha; Måneskin; Queen; Kraftwerk; The Rolling Stones; Soda Stereo; Maná'), lista('Roxette; Europe; Nightwish; Aqua; INXS; Sigur Rós; Sepultura; The Cardigans; Die Toten Hosen; Air; Arcade Fire; Los Fabulosos Cadillacs; Ace of Base')],
  },
  personaje: {
    relacion: 'wdt:P170',
    niveles: [[], lista('Sherlock Holmes; Hercule Poirot; James Bond; Tintin; Mafalda'), lista('Pinocchio; Peter Pan; Winnie-the-Pooh; Snoopy; Garfield; Tarzan; Captain Nemo; Miss Marple; Corto Maltese; Lucky Luke'), lista('Arsène Lupin; Philip Marlowe; Jules Maigret; Pepe Carvalho; Zorro; Conan the Barbarian; Captain Alatriste; Salvo Montalbano; Father Brown; Sam Spade; Lisbeth Salander; Tom Ripley')],
  },
  lugar: {
    relacion: 'wdt:P131+|wdt:P276',
    destinoPorNombre: true,
    niveles: [
      ['Eiffel Tower > Paris'],
      lista('Colosseum > Rome; Sagrada Família > Barcelona; Statue of Liberty > New York City; Museo Nacional del Prado > Madrid; Louvre > Paris; Leaning Tower of Pisa > Pisa; Alhambra > Granada; Big Ben > London; British Museum > London'),
      lista('Brandenburg Gate > Berlin; Parthenon > Athens; Hagia Sophia > Istanbul; Atomium > Brussels; Golden Gate Bridge > San Francisco; Rialto Bridge > Venice; Trevi Fountain > Rome; Burj Khalifa > Dubai; Christ the Redeemer > Rio de Janeiro; Guggenheim Museum Bilbao > Bilbao; Sydney Opera House > Sydney; Giralda > Seville; Rijksmuseum > Amsterdam; Hermitage Museum > Saint Petersburg; Uffizi Gallery > Florence; Uffizi > Florence; Tower of Hercules > A Coruña; Petronas Towers > Kuala Lumpur; Belém Tower > Lisbon; Museo Nacional Centro de Arte Reina Sofía > Madrid; Museum of Modern Art > New York City'),
      lista('The Little Mermaid > Copenhagen; Charles Bridge > Prague; Ponte Vecchio > Florence; Pergamon Museum > Berlin; Hassan II Mosque > Casablanca; Schönbrunn Palace > Vienna; Wawel Castle > Kraków; Topkapı Palace > Istanbul; Topkapi Palace > Istanbul; Musée d\'Orsay > Paris; Capitoline Museums > Rome; Forbidden City > Beijing; Doge\'s Palace > Venice; Sheikh Zayed Mosque > Abu Dhabi; Museo Soumaya > Mexico City; Casa Batlló > Barcelona; CN Tower > Toronto; Space Needle > Seattle; La Scala > Milan; Teatro Colón > Buenos Aires'),
    ],
  },
};
