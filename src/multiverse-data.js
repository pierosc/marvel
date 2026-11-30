const sony = 'https://www.sonypictures.com/movies/';
const fox = 'https://www.20thcenturystudios.com/movies/';
const spiderCrossover = sony + 'spidermannowayhome';
const doomsdayCast = 'https://www.disneyplus.com/explore/articles/avengers-doomsday-cast-characters';
const doomsdayDirectors = 'https://thewaltdisneycompany.com/news/russo-brothers-avengers-endgame-doomsday/';
const doomsdayGuide = 'https://www.disneyplus.com/explore/articles/countdown-to-avengers-doomsday';

export const multiverseLanes = [
  { id: 'raimi', label: 'Tobey Maguire', subtitle: 'Trilogía de Sam Raimi', color: '#ff8177', y: 92 },
  { id: 'webb', label: 'Andrew Garfield', subtitle: 'Películas de Marc Webb', color: '#71ccfa', y: 183 },
  { id: 'mcu-spider', label: 'Tom Holland', subtitle: 'Spider-Man del MCU', color: '#ffca70', y: 276 },
  { id: 'crossover', label: 'Cruce Spider-Man', color: '#f8ebc5' },
  { id: 'fox', label: 'X-Men y Deadpool', subtitle: 'Películas de Fox y Marvel', color: '#d3a7ff', y: 365 },
  { id: 'mcu', label: 'Avengers y aliados', subtitle: 'MCU principal', color: '#78dfc1', y: 448 },
  { id: 'fantastic-four', label: 'Tierra-828', color: '#8bc9fb' },
  { id: 'doomsday', label: 'Avengers: Doomsday', color: '#d9ec80' }
];

export const multiverseNodes = [
  {
    id: 'spider-man-2002', movieId: 'spider-man-2002', label: 'Spider-Man', year: 2002, lane: 'raimi', x: 190, y: 92,
    summary: 'Peter Parker adquiere sus poderes y se enfrenta a Norman Osborn, el Duende Verde que reaparece en No Way Home.',
    source: sony + 'spiderman'
  },
  {
    id: 'spider-man-2', movieId: 'spider-man-2', label: 'Spider-Man 2', year: 2004, lane: 'raimi', x: 305, y: 92,
    summary: 'Los experimentos del doctor Otto Octavius lo convierten en Doctor Octopus. Otto volverá a cruzarse con Peter en No Way Home.',
    source: sony + 'spiderman2'
  },
  {
    id: 'spider-man-3', movieId: 'spider-man-3', label: 'Spider-Man 3', year: 2007, lane: 'raimi', x: 420, y: 92,
    summary: 'Flint Marko se convierte en el Hombre de Arena y se cruza con el Peter de Tobey Maguire antes de regresar en No Way Home.',
    source: sony + 'spiderman3'
  },
  {
    id: 'amazing-spider-man', movieId: 'amazing-spider-man', label: 'The Amazing Spider-Man', year: 2012, lane: 'webb', x: 255, y: 183,
    summary: 'El Peter de Andrew Garfield investiga el pasado de sus padres y se enfrenta al doctor Curt Connors, el Lagarto.',
    source: sony + 'theamazingspiderman'
  },
  {
    id: 'amazing-spider-man-2', movieId: 'amazing-spider-man-2', label: 'The Amazing Spider-Man 2', year: 2014, lane: 'webb', x: 420, y: 183,
    summary: 'Electro amenaza a Nueva York. La muerte de Gwen Stacy marca a este Peter y da sentido a su rescate de MJ en No Way Home.',
    source: sony + 'theamazingspiderman2'
  },
  {
    id: 'civil-war', movieId: 'civil-war', label: 'Civil War', year: 2016, lane: 'mcu-spider', x: 190, y: 276,
    summary: 'Tony Stark recluta al Peter Parker de Tom Holland cuando los Avengers se dividen. Es su debut en el MCU.',
    source: sony + 'spidermanhomecoming'
  },
  {
    id: 'homecoming', movieId: 'homecoming', label: 'Homecoming', year: 2017, lane: 'mcu-spider', x: 305, y: 276,
    summary: 'Peter vuelve a Queens y se enfrenta al Buitre mientras descubre qué clase de héroe quiere ser.',
    source: sony + 'spidermanhomecoming'
  },
  {
    id: 'far-from-home', movieId: 'far-from-home', label: 'Far From Home', year: 2019, lane: 'mcu-spider', x: 420, y: 276,
    summary: 'Tras Endgame, Peter se enfrenta a Mysterio. La revelación pública de su identidad desencadena No Way Home.',
    source: sony + 'spidermanfarfromhome'
  },
  {
    id: 'no-way-home', movieId: 'no-way-home', label: 'No Way Home', year: 2021, lane: 'crossover', x: 565, y: 185,
    summary: 'Un hechizo de Doctor Strange abre el paso a otras realidades. Los Peter Parker de Tobey Maguire, Andrew Garfield y Tom Holland se reúnen para ayudar a los villanos que llegaron de sus mundos.',
    source: spiderCrossover, status: 'crossover'
  },
  {
    id: 'brand-new-day', movieId: 'brand-new-day', label: 'Brand New Day', year: 2026, lane: 'mcu-spider', x: 805, y: 92,
    summary: 'La historia de Tom Holland continúa después del hechizo. Peter protege Nueva York en un mundo que ya no lo recuerda.',
    source: sony + 'spidermanbrandnewday'
  },
  {
    id: 'x-men', movieId: 'x-men', label: 'X-Men', year: 2000, lane: 'fox', x: 190, y: 365,
    summary: 'La saga de Fox presenta el conflicto entre Charles Xavier y Magneto. Doomsday recupera a varios intérpretes de estos X-Men, entre ellos Patrick Stewart, Ian McKellen y James Marsden.',
    source: doomsdayCast
  },
  {
    id: 'days-of-future-past', movieId: 'days-of-future-past', label: 'Days of Future Past', year: 2014, lane: 'fox', x: 380, y: 365,
    summary: 'Wolverine viaja al pasado para impedir un futuro dominado por los Centinelas. La película reúne a dos generaciones de los X-Men de Fox.',
    source: fox + 'x-men-days-of-future-past'
  },
  {
    id: 'deadpool-wolverine', movieId: 'deadpool-wolverine', label: 'Deadpool & Wolverine', year: 2024, lane: 'fox', x: 685, y: 365,
    summary: 'Wade cruza realidades con ayuda de una variante de Wolverine y conoce al Gambito de Channing Tatum. Disney confirma que ese Gambito vuelve en Doomsday.',
    source: doomsdayCast
  },
  {
    id: 'endgame', movieId: 'endgame', label: 'Endgame', year: 2019, lane: 'mcu', x: 430, y: 448,
    summary: 'La derrota de Thanos cambia el equipo original. Los hermanos Russo explican que retomaron la historia de Doomsday desde el desenlace de Endgame.',
    source: doomsdayDirectors
  },
  {
    id: 'multiverse-madness', movieId: 'multiverse-madness', label: 'Multiverse of Madness', year: 2022, lane: 'mcu', x: 815, y: 242,
    summary: 'Doctor Strange y América Chávez exploran realidades alternativas. Disney+ incluye esta película en su guía previa a Doomsday para repasar el multiverso.',
    source: doomsdayGuide
  },
  {
    id: 'wakanda-forever', movieId: 'wakanda-forever', label: 'Wakanda Forever', year: 2022, lane: 'mcu', x: 605, y: 448,
    summary: 'Shuri asume el manto de Black Panther y Wakanda conoce a Namor y Talokan. Wakandianos y talokaniles figuran en el reparto oficial de Doomsday.',
    source: doomsdayCast
  },
  {
    id: 'thunderbolts', movieId: 'thunderbolts', label: 'Thunderbolts*', year: 2025, lane: 'mcu', x: 785, y: 448,
    summary: 'Yelena, Bucky y los demás integrantes forman los Nuevos Avengers. Doomsday reúne a ese equipo con los Avengers y otros grupos.',
    source: doomsdayCast
  },
  {
    id: 'fantastic-four-first-steps', movieId: 'fantastic-four-first-steps', label: 'Los Cuatro Fantásticos', year: 2025, lane: 'fantastic-four', x: 980, y: 448,
    summary: 'Reed, Sue, Johnny y Ben defienden la Tierra-828 de Galactus. Los cuatro integrantes regresan en el reparto anunciado de Doomsday.',
    source: 'https://thewaltdisneycompany.com/news/fantastic-four-first-steps-cast/'
  },
  {
    id: 'avengers-doomsday', label: 'Avengers: Doomsday', year: 2026, lane: 'doomsday', x: 1170, y: 250, status: 'announced',
    summary: 'Marvel anuncia el encuentro de los Avengers, los Nuevos Avengers, los Cuatro Fantásticos, los X-Men, Wakanda y Talokan frente a Doctor Doom, interpretado por Robert Downey Jr.',
    source: doomsdayCast
  }
];

export const multiverseEdges = [
  { from: 'spider-man-2002', to: 'spider-man-2', kind: 'continuity' },
  { from: 'spider-man-2', to: 'spider-man-3', kind: 'continuity' },
  { from: 'amazing-spider-man', to: 'amazing-spider-man-2', kind: 'continuity' },
  { from: 'civil-war', to: 'homecoming', kind: 'continuity' },
  { from: 'homecoming', to: 'far-from-home', kind: 'continuity' },
  { from: 'spider-man-3', to: 'no-way-home', kind: 'crossover', label: 'Llega Peter de Tobey Maguire', source: spiderCrossover },
  { from: 'amazing-spider-man-2', to: 'no-way-home', kind: 'crossover', label: 'Llega Peter de Andrew Garfield', source: spiderCrossover },
  { from: 'far-from-home', to: 'no-way-home', kind: 'crossover', label: 'El hechizo de Doctor Strange abre el cruce', source: spiderCrossover },
  { from: 'no-way-home', to: 'brand-new-day', kind: 'continuity', label: 'Continúa el Peter de Tom Holland' },
  { from: 'x-men', to: 'days-of-future-past', kind: 'continuity' },
  { from: 'days-of-future-past', to: 'deadpool-wolverine', kind: 'context', label: 'Variantes y legado de los X-Men de Fox' },
  { from: 'endgame', to: 'wakanda-forever', kind: 'continuity' },
  { from: 'wakanda-forever', to: 'thunderbolts', kind: 'continuity' },
  { from: 'days-of-future-past', to: 'avengers-doomsday', kind: 'announced', label: 'Regresan intérpretes de los X-Men de Fox', source: doomsdayCast },
  { from: 'deadpool-wolverine', to: 'avengers-doomsday', kind: 'announced', label: 'Gambito de Channing Tatum', source: doomsdayCast },
  { from: 'endgame', to: 'avengers-doomsday', kind: 'context', label: 'El desenlace de Endgame es el punto de partida', source: doomsdayDirectors },
  { from: 'multiverse-madness', to: 'avengers-doomsday', kind: 'context', label: 'Guía de Disney+ para repasar el multiverso', source: doomsdayGuide },
  { from: 'wakanda-forever', to: 'avengers-doomsday', kind: 'announced', label: 'Wakanda y Talokan', source: doomsdayCast },
  { from: 'thunderbolts', to: 'avengers-doomsday', kind: 'announced', label: 'Los Nuevos Avengers', source: doomsdayCast },
  { from: 'fantastic-four-first-steps', to: 'avengers-doomsday', kind: 'announced', label: 'Los Cuatro Fantásticos de la Tierra-828', source: doomsdayDirectors }
];
