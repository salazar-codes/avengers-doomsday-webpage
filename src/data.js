/* Datos de la web. Edítalos aquí sin tocar la lógica. */
import tronoImg from './assets/img/trono.webp';
import doom2Img from './assets/img/doom2.webp';

export const DOOM = {
  // Estreno en Latinoamérica (Perú): jueves 17 dic 2026. Hora de Lima (UTC-5).
  releaseISO: '2026-12-17T00:00:00-05:00',

  sides: {
    doom:        { name: 'Doom',              color: '#3ddc84', deep: '#0f3d22', short: 'DOOM',  motto: 'Latveria te reconoce.', desc: 'Orden, poder y un trono en Latveria.' },
    vengadores:  { name: 'Vengadores',        color: '#ff4d4d', deep: '#420c0c', short: 'AVG',   motto: '¡Vengadores, unidos!', desc: 'Los héroes de la Tierra-616, otra vez juntos.' },
    xmen:        { name: 'X-Men',             color: '#f2c94c', deep: '#3a2c06', short: 'XMN',   motto: '¡A mí, mis X-Men!', desc: 'Los mutantes del universo original de Fox.' },
    fantasticos: { name: '4 Fantásticos',     color: '#59d3ff', deep: '#06303f', short: 'FF4',   motto: 'Juntos, como familia.', desc: 'La primera familia, recién llegada al multiverso.' }
  },

  stats: [
    { n: 33,  suf: '',   label: 'personajes confirmados', sub: 'Héroes, mutantes y villanos de varios universos' },
    { n: 26,  suf: '',   label: 'sillas en el anuncio del reparto', sub: 'Una cada 12 minutos durante el live de marzo de 2025' },
    { n: 5.5, suf: ' h', label: 'de transmisión en vivo', sub: 'El anuncio más largo de la historia de Marvel' },
    { n: 275, suf: ' M', label: 'vistas en 24 horas', sub: 'Del live con las sillas de los actores' },
    { n: 2,   suf: '',   label: 'aplazamientos', sub: 'De mayo 2025 a mayo 2026, y luego a diciembre 2026' },
    { n: 5,   suf: '',   label: 'meses de rodaje', sub: 'De abril a septiembre de 2025 en Pinewood, Inglaterra' }
  ],

  facts: [
    { ic: 'mask',  t: 'Robert Downey Jr. vuelve, pero como villano', d: 'Tras años como Tony Stark, ahora interpreta a Victor von Doom. Se anunció en la Comic-Con de San Diego de 2024.' },
    { ic: 'chair', t: 'Regresan los hermanos Russo', d: 'Anthony y Joe Russo dirigen su primera película del MCU desde Endgame (2019). También harán Secret Wars.' },
    { ic: 'shield',t: 'Steve Rogers regresa', d: 'Chris Evans vuelve como Steve, que en el tráiler final vive en el pasado con Peggy Carter y su hijo.' },
    { ic: 'x',     t: 'Los X-Men de Fox entran al MCU', d: 'Patrick Stewart, Ian McKellen, James Marsden, Rebecca Romijn, Alan Cumming y Kelsey Grammer retoman sus papeles.' },
    { ic: 'note',  t: 'Música de Alan Silvestri', d: 'El compositor de Avengers, Infinity War y Endgame regresa para Doomsday y Secret Wars.' },
    { ic: 'apple', t: 'Nombre en clave: "Apple Pie 1"', d: 'Así se llamó el rodaje para guardar el secreto. Empezó el 28 de abril de 2025 en Pinewood Studios.' },
    { ic: 'portal',t: 'Lo que viene después', d: 'Avengers: Secret Wars cierra la Saga del Multiverso el 17 de diciembre de 2027.' }
  ],

  // Ruta recomendada (orden de visionado, no de estreno)
  movies: [
    { t: 'Avengers: Endgame', y: 2019, k: 1, d: 'Steve Rogers decide quedarse en el pasado. Es la base del regreso de Chris Evans.' },
    { t: 'Loki (temporadas 1 y 2)', y: '2021–23', k: 1, d: 'Nace el multiverso y Loki termina sosteniendo el árbol del tiempo.' },
    { t: 'Spider-Man: Sin camino a casa', y: 2021, k: 0, d: 'Las grietas entre universos dejan de ser teoría.' },
    { t: 'Doctor Strange en el multiverso de la locura', y: 2022, k: 1, d: 'Explica las incursiones y muestra a un Charles Xavier de otro universo.' },
    { t: 'Black Panther: Wakanda Forever', y: 2022, k: 1, d: 'Shuri se vuelve la nueva Pantera Negra y conocemos a Namor.' },
    { t: 'Thor: Amor y trueno', y: 2022, k: 0, d: 'Thor termina adoptando a Love: ahora es un dios padre.' },
    { t: 'The Marvels', y: 2023, k: 0, d: 'Su escena post créditos trae a Beast de Kelsey Grammer.' },
    { t: 'Deadpool & Wolverine', y: 2024, k: 1, d: 'Se despide el universo de Fox y se abre la puerta a sus mutantes.' },
    { t: 'Capitán América: Un nuevo mundo', y: 2025, k: 0, d: 'Sam Wilson se asienta como el nuevo Capitán América.' },
    { t: 'Thunderbolts*', y: 2025, k: 1, d: 'Yelena, Bucky y compañía se convierten en los "Nuevos Vengadores".' },
    { t: 'Los 4 Fantásticos: Primeros pasos', y: 2025, k: 1, d: 'Presenta a la primera familia y su escena post créditos muestra a Doom.' },
    { t: 'Avengers: Doomsday', y: 2026, k: 1, d: 'El 17 de diciembre en Latinoamérica. Llega a la cita habiendo visto todo lo anterior.' }
  ],

  chars: [
    { n: 'Doctor Doom',         a: 'Robert Downey Jr.', s: 'doom', img: 'doom',        pw: 'Armadura, magia negra y ciencia', last: 'Debut como Doom. Antes fue Iron Man de 2008 a 2019', d: 'Gobernante de Latveria, genio y hechicero. Rival de Reed Richards desde la juventud, ahora es la mayor amenaza del multiverso.' },
    { n: 'Steve Rogers',        a: 'Chris Evans',       s: 'vengadores', img: 'steve',  pw: 'Escudo de vibranium y fue digno del Mjolnir', last: 'Avengers: Endgame (2019)', d: 'El Capitán América original se quedó a vivir en el pasado con Peggy Carter. Ahora sale de su retiro para una última misión.' },
    { n: 'Thor',                a: 'Chris Hemsworth',   s: 'vengadores', img: 'thor',  pw: 'Dios del trueno, con Stormbreaker', last: 'Thor: Amor y trueno (2022)', d: 'Ahora es padre de Love, la niña que adoptó. En el tráiler pide a todos que dejen de lado sus diferencias para enfrentar a Doom.' },
    { n: 'Sam Wilson',          a: 'Anthony Mackie',    s: 'vengadores', img: 'sam',  pw: 'Alas y escudo de vibranium', last: 'Capitán América: Un nuevo mundo (2025)', d: 'El Capitán América actual de la Tierra-616. Le toca reunir a unos Vengadores que llevan años separados.' },
    { n: 'Shuri',               a: 'Letitia Wright',    s: 'vengadores', img: 'shuri',  pw: 'Traje de Pantera Negra y genio tecnológico', last: 'Black Panther: Wakanda Forever (2022)', d: 'La nueva Pantera Negra y la mente científica de Wakanda, el primer lugar que pisan los 4 Fantásticos en este universo.' },
    { n: 'Loki',                a: 'Tom Hiddleston',    s: 'vengadores', img: 'loki',  pw: 'Magia, ilusiones y control del tiempo', last: 'Loki, temporada 2 (2023)', d: 'El dios de las historias. Sostiene el árbol del tiempo que mantiene unido al multiverso, y Doom amenaza con romperlo.' },
    { n: 'Reed Richards',       a: 'Pedro Pascal',      s: 'fantasticos', img: 'reed', pw: 'Cuerpo elástico y la mente más brillante', last: 'Los 4 Fantásticos: Primeros pasos (2025)', d: 'Mister Fantástico, líder de la primera familia. Conoce a Victor desde mucho antes de que se pusiera la máscara.' },
    { n: 'Sue Storm',           a: 'Vanessa Kirby',     s: 'fantasticos', img: 'sue', pw: 'Invisibilidad y campos de fuerza', last: 'Los 4 Fantásticos: Primeros pasos (2025)', d: 'La Mujer Invisible, corazón del equipo. Describe a Doom como un viejo amigo que se convirtió en amenaza.' },
    { n: 'Charles Xavier',      a: 'Patrick Stewart',   s: 'xmen', img: 'xavier',        pw: 'El telépata más poderoso del mundo', last: 'Doctor Strange en el multiverso de la locura (2022), como variante', d: 'El Profesor X del universo original de los X-Men, que vuelve a liderar a sus alumnos frente a un enemigo nuevo.' },
    { n: 'Magneto',             a: 'Ian McKellen',      s: 'xmen', img: 'magneto',        pw: 'Control total del magnetismo', last: 'X-Men: Días del futuro pasado (2014)', d: 'El amo del magnetismo vuelve tras más de una década, otra vez del mismo lado que su viejo amigo Charles.' },
    { n: 'Cíclope',             a: 'James Marsden',     s: 'xmen', img: 'cyclops',        pw: 'Rayos ópticos que controla con su visor', last: 'X-Men: Días del futuro pasado (2014)', d: 'Scott Summers, líder de campo de los X-Men, regresa con un traje inspirado en la serie animada de los 90.' },
    { n: 'Gambito',             a: 'Channing Tatum',    s: 'xmen', img: 'gambit', pw: 'Carga objetos con energía cinética', last: 'Deadpool & Wolverine (2024)', d: 'Remy LeBeau, el mutante que carga cartas con energía, vuelve tras su aparición en Deadpool & Wolverine.' }
  ],

  quiz: [
    { q: '¿Quién interpreta a Doctor Doom?', o: ['Pedro Pascal', 'Robert Downey Jr.', 'Tom Hiddleston', 'Chris Evans'], a: 1, w: 'Robert Downey Jr. pasa de Iron Man a villano.' },
    { q: '¿Qué país gobierna Doom en los cómics?', o: ['Sokovia', 'Wakanda', 'Latveria', 'Madripoor'], a: 2, w: 'Latveria, un pequeño reino de Europa del Este.' },
    { q: '¿Quiénes dirigen Avengers: Doomsday?', o: ['James Gunn', 'Los hermanos Russo', 'Sam Raimi', 'Taika Waititi'], a: 1, w: 'Anthony y Joe Russo, los mismos de Infinity War y Endgame.' },
    { q: '¿En qué película aparece Doom por primera vez en el MCU?', o: ['Thunderbolts*', 'Deadpool & Wolverine', 'Los 4 Fantásticos: Primeros pasos', 'The Marvels'], a: 2, w: 'En la escena post créditos de Los 4 Fantásticos: Primeros pasos.' },
    { q: '¿Qué película sigue después de Doomsday?', o: ['Avengers: Secret Wars', 'Avengers: Kang Dynasty', 'X-Men \'97', 'Infinity Saga'], a: 0, w: 'Secret Wars, programada para el 17 de diciembre de 2027.' }
  ],

  trailers: [
    { id: 'Wb8Tq_HD4E8', t: 'Tráiler final', d: 'Publicado en noviembre de 2026', poster: tronoImg },
    { id: 'irVNGjRFZGk', t: 'Tráiler oficial', d: 'Publicado el 20 de julio de 2026', poster: doom2Img }
  ]
};
