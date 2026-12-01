import { createNarrativeAxis } from './narrative-time.js';

const sony = 'https://www.sonypictures.com/movies/';
const fox = 'https://www.20thcenturystudios.com/movies/';
const spiderCrossover = sony + 'spidermannowayhome';
const doomsdayCast = 'https://www.disneyplus.com/explore/articles/avengers-doomsday-cast-characters';
const doomsdayDirectors = 'https://thewaltdisneycompany.com/news/russo-brothers-avengers-endgame-doomsday/';
const doomsdayGuide = 'https://www.disneyplus.com/explore/articles/countdown-to-avengers-doomsday';
const futurePast = fox + 'x-men-days-of-future-past';
const deadpoolCameos = 'https://au.variety.com/2024/film/features/shawn-levy-deadpool-and-wolverine-spoilers-cameos-16778/';
const deadpoolScript = 'https://assets.debut.disney.com/documents/Deadpool_Book_Single_Pages.pdf';
const marvelTimeline = 'https://www.marvel.com/articles/movies/mcu-timeline-order-disney-plus';
const marvelSeries = 'https://www.marvel.com/tv-shows/';
const visionTrilogy = 'https://www.disneyplus.com/explore/articles/marvel-visionquest';

const routeGroups = [
  { id: 'earth-96283', label: 'Tierra-96283', color: '#c5a09c' },
  { id: 'earth-120703', label: 'Tierra-120703', color: '#99bcc9' },
  { id: 'earth-616', label: 'Tierra-616 · MCU', color: '#8db8a7' },
  { id: 'avt', label: 'AVT · Fuera del tiempo', color: '#b6b49e' },
  { id: 'earth-828', label: 'Tierra-828', color: '#9bb9cf' },
  { id: 'multiverse', label: 'Multiverso', color: '#baabca' },
  { id: 'earth-10005', label: 'Tierra-10005 y ramas de Fox', color: '#b4a1c6' },
  { id: 'earth-121698', label: 'Tierra-121698', color: '#a6b7c8' },
  { id: 'earth-26320', label: 'Tierra-26320', color: '#bfa797' },
  { id: 'earth-701306', label: 'Tierra-701306', color: '#be9fa7' },
  { id: 'other', label: 'Otras continuidades', color: '#a9b5bc' }
];

const routes = [
  {
    id: 'raimi', label: 'Tobey Maguire', group: 'earth-96283',
    summary: 'El Peter de Sam Raimi afronta al Duende Verde, al Doctor Octopus y al Hombre de Arena.',
    films: ['spider-man-2002', 'spider-man-2', 'spider-man-3']
  },
  {
    id: 'webb', label: 'Andrew Garfield', group: 'earth-120703',
    summary: 'El Peter de Marc Webb investiga a Oscorp y pierde a Gwen Stacy.',
    films: ['amazing-spider-man', 'amazing-spider-man-2']
  },
  {
    id: 'mcu-spider', label: 'Tom Holland', group: 'earth-616',
    summary: 'Tony Stark recluta al Peter del MCU. Mysterio revela su identidad y los tres Spider-Man se encuentran.',
    films: ['civil-war', 'homecoming', 'far-from-home', 'no-way-home', 'brand-new-day'],
    singles: ['no-way-home', 'brand-new-day']
  },
  {
    id: 'avengers', label: 'Avengers · Saga del Infinito', group: 'earth-616',
    summary: 'Los Avengers se forman, se enfrentan a Ultrón y reúnen las Gemas para revertir la victoria de Thanos.',
    films: ['avengers', 'age-of-ultron', 'infinity-war', 'endgame']
  },
  {
    id: 'mcu-iron', label: 'Iron Man', group: 'earth-616',
    summary: 'Tony Stark construye una armadura y decide qué hacer con el poder de su tecnología.',
    films: ['iron-man', 'iron-man-2', 'iron-man-3']
  },
  {
    id: 'mcu-cap', label: 'Capitán América y aliados', group: 'earth-616',
    summary: 'Steve y Bucky afrontan el legado de Hydra. Sam toma el escudo y Yelena se une a los Nuevos Avengers.',
    films: ['first-avenger', 'winter-soldier', 'black-widow', 'falcon-winter-soldier', 'brave-new-world', 'thunderbolts']
  },
  {
    id: 'mcu-asgard', label: 'Thor y Asgard', group: 'earth-616',
    summary: 'Thor pasa de aspirar al trono a defender a los supervivientes de Asgard.',
    films: ['thor', 'dark-world', 'ragnarok', 'love-thunder']
  },
  {
    id: 'mcu-guardians', label: 'Guardianes de la Galaxia', group: 'earth-616',
    summary: 'Un grupo de fugitivos se convierte en familia a lo largo de tres aventuras cósmicas.',
    films: ['guardians', 'guardians-2', 'guardians-3']
  },
  {
    id: 'mcu-quantum', label: 'Ant-Man · Reino Cuántico', group: 'earth-616',
    summary: 'Scott y Hope exploran el Reino Cuántico hasta enfrentarse allí a Kang.',
    films: ['ant-man', 'ant-man-wasp', 'quantumania']
  },
  {
    id: 'mcu-marvels', label: 'Capitana Marvel y las Marvels', group: 'earth-616',
    summary: 'Carol recupera su pasado y después forma equipo con Monica Rambeau y Kamala Khan.',
    films: ['captain-marvel', 'ms-marvel', 'the-marvels'], singles: ['ms-marvel']
  },
  {
    id: 'mcu-wakanda', label: 'Wakanda y Talokan', group: 'earth-616',
    summary: 'T’Challa abre Wakanda al mundo. Shuri asume su legado cuando aparece Namor.',
    films: ['black-panther', 'wakanda-forever', 'ironheart']
  },
  {
    id: 'mcu-magic', label: 'Doctor Strange · Multiverso', group: 'earth-616',
    summary: 'Strange aprende las artes místicas y después atraviesa realidades con América Chávez.',
    films: ['doctor-strange', 'multiverse-madness']
  },
  {
    id: 'mcu-world', label: 'Otras historias del MCU', group: 'earth-616', connected: false,
    summary: 'Hulk, Shang-Chi y los Eternos protagonizan historias independientes. Jennifer Walters se convierte en She-Hulk.',
    films: ['incredible-hulk', 'shang-chi', 'eternals', 'she-hulk']
  },
  {
    id: 'mcu-wanda', label: 'Wanda, Agatha y Visión', group: 'earth-616', connected: false,
    summary: 'Westview reúne a Wanda, Visión y Agatha. La bruja recorre la Senda de las Brujas y Visión busca su pasado.',
    films: ['wandavision', 'agatha-all-along', 'visionquest']
  },
  {
    id: 'mcu-street', label: 'Daredevil y los héroes urbanos', group: 'earth-616', connected: false,
    summary: 'Matt Murdock y Frank Castle combaten el crimen de Nueva York. Clint Barton se alía con Kate Bishop.',
    films: ['daredevil', 'the-punisher', 'hawkeye']
  },
  {
    id: 'mcu-loki', label: 'Loki y la AVT', group: 'avt',
    summary: 'Una variante de Loki escapa en Nueva York. La Autoridad de Variación Temporal existe fuera del calendario ordinario.',
    films: ['loki-s1', 'loki-s2']
  },
  {
    id: 'mcu-variants', label: 'What If…? · Realidades alternativas', group: 'multiverse',
    summary: 'El Vigilante observa mundos donde decisiones distintas cambian el destino de los héroes.',
    films: ['what-if']
  },
  {
    id: 'fantastic-four-828', label: 'Cuatro Fantásticos · Tierra-828', group: 'earth-828',
    summary: 'Reed, Sue, Johnny y Ben protegen un mundo retrofuturista. Es la familia anunciada para Doomsday.',
    films: ['fantastic-four-first-steps']
  },
  {
    id: 'doomsday', label: 'Avengers: Doomsday', group: 'multiverse',
    summary: 'Avengers, Nuevos Avengers, X-Men, Wakanda, Talokan y los Cuatro Fantásticos están anunciados.',
    films: ['avengers-doomsday']
  },
  {
    id: 'xmen-original', label: 'X-Men · Línea original', group: 'earth-10005',
    summary: 'Xavier y Magneto se enfrentan por el futuro de los mutantes hasta la amenaza de los Centinelas.',
    films: ['x-men', 'x2', 'x-men-last-stand']
  },
  {
    id: 'xmen-revised', label: 'X-Men · Pasado reescrito', group: 'earth-10005', connected: false,
    summary: 'Primera generación presenta a los jóvenes Xavier y Magneto. El viaje de 1973 cambia su futuro.',
    films: ['x-men-first-class', 'days-of-future-past', 'x-men-apocalypse', 'dark-phoenix']
  },
  {
    id: 'logan', label: 'El futuro de Logan', group: 'earth-10005',
    summary: 'En 2029, un Logan envejecido protege a Laura. Ambos son relevantes para Deadpool & Wolverine.',
    films: ['logan']
  },
  {
    id: 'deadpool', label: 'Deadpool', group: 'earth-10005',
    summary: 'Wade se convierte en Deadpool, forma X-Force y acaba saltando entre realidades con Wolverine.',
    films: ['deadpool', 'deadpool-2', 'deadpool-wolverine']
  },
  {
    id: 'fantastic-four-fox', label: 'Cuatro Fantásticos · Fox', group: 'earth-121698',
    summary: 'El equipo de 2005 descubre sus poderes y se enfrenta a la amenaza que trae Silver Surfer.',
    films: ['fantastic-four-2005', 'silver-surfer']
  },
  {
    id: 'blade', label: 'Blade', group: 'earth-26320',
    summary: 'El cazador de Wesley Snipes defiende a los humanos y se alía con los Nightstalkers.',
    films: ['blade', 'blade-2', 'blade-trinity']
  },
  {
    id: 'daredevil', label: 'Daredevil y Elektra', group: 'earth-701306',
    summary: 'Elektra conoce a Matt Murdock y continúa su historia en una película propia.',
    films: ['daredevil-2003', 'elektra']
  }
];

const highlights = [
  {
    id: 'spider-man-2002', label: 'Spider-Man',
    summary: 'Peter Parker adquiere sus poderes y se enfrenta a Norman Osborn, el Duende Verde que reaparece en No Way Home.',
    source: sony + 'spiderman'
  },
  {
    id: 'spider-man-2', label: 'Spider-Man 2',
    summary: 'Los experimentos del doctor Otto Octavius lo convierten en Doctor Octopus. Otto volverá a cruzarse con Peter en No Way Home.',
    source: sony + 'spiderman2'
  },
  {
    id: 'spider-man-3', label: 'Spider-Man 3',
    summary: 'Flint Marko se convierte en el Hombre de Arena y se cruza con el Peter de Tobey Maguire antes de regresar en No Way Home.',
    source: sony + 'spiderman3'
  },
  {
    id: 'amazing-spider-man', label: 'The Amazing Spider-Man',
    summary: 'El Peter de Andrew Garfield investiga el pasado de sus padres y se enfrenta al doctor Curt Connors, el Lagarto.',
    source: sony + 'theamazingspiderman'
  },
  {
    id: 'amazing-spider-man-2', label: 'The Amazing Spider-Man 2',
    summary: 'Electro amenaza a Nueva York. La muerte de Gwen Stacy marca a este Peter y da sentido a su rescate de MJ en No Way Home.',
    source: sony + 'theamazingspiderman2'
  },
  {
    id: 'civil-war', label: 'Civil War',
    summary: 'Tony Stark recluta al Peter Parker de Tom Holland cuando los Avengers se dividen. Es su debut en el MCU.',
    source: sony + 'spidermanhomecoming'
  },
  {
    id: 'homecoming', label: 'Homecoming',
    summary: 'Peter vuelve a Queens y se enfrenta al Buitre mientras descubre qué clase de héroe quiere ser.',
    source: sony + 'spidermanhomecoming'
  },
  {
    id: 'far-from-home', label: 'Far From Home',
    summary: 'Tras Endgame, Peter se enfrenta a Mysterio. La revelación pública de su identidad desencadena No Way Home.',
    source: sony + 'spidermanfarfromhome'
  },
  {
    id: 'no-way-home', label: 'No Way Home',
    summary: 'Un hechizo de Doctor Strange abre el paso a otras realidades. Los Peter Parker de Tobey Maguire, Andrew Garfield y Tom Holland se reúnen para ayudar a los villanos que llegaron de sus mundos.',
    source: spiderCrossover, status: 'crossover'
  },
  {
    id: 'brand-new-day', label: 'Brand New Day',
    summary: 'La historia de Tom Holland continúa después del hechizo. Peter protege Nueva York en un mundo que ya no lo recuerda.',
    source: sony + 'spidermanbrandnewday'
  },
  {
    id: 'x-men', label: 'X-Men',
    summary: 'La saga de Fox presenta el conflicto entre Charles Xavier y Magneto. Doomsday recupera a varios intérpretes de estos X-Men, entre ellos Patrick Stewart, Ian McKellen y James Marsden.',
    source: doomsdayCast
  },
  {
    id: 'days-of-future-past', label: 'Days of Future Past',
    summary: 'Wolverine viaja al pasado para impedir un futuro dominado por los Centinelas. La película reúne a dos generaciones de los X-Men de Fox.',
    source: futurePast, status: 'crossover'
  },
  {
    id: 'deadpool-wolverine', label: 'Deadpool & Wolverine',
    summary: 'Wade cruza realidades con ayuda de una variante de Wolverine y conoce al Gambito de Channing Tatum. Disney confirma que ese Gambito vuelve en Doomsday.',
    source: doomsdayCast, status: 'crossover'
  },
  {
    id: 'endgame', label: 'Endgame',
    summary: 'La derrota de Thanos cambia el equipo original. Los hermanos Russo explican que retomaron la historia de Doomsday desde el desenlace de Endgame.',
    source: doomsdayDirectors
  },
  {
    id: 'multiverse-madness', label: 'Multiverse of Madness',
    summary: 'Doctor Strange y América Chávez exploran realidades alternativas. Disney+ incluye esta película en su guía previa a Doomsday para repasar el multiverso.',
    source: doomsdayGuide
  },
  {
    id: 'wakanda-forever', label: 'Wakanda Forever',
    summary: 'Shuri asume el manto de Black Panther y Wakanda conoce a Namor y Talokan. Wakandianos y talokaniles figuran en el reparto oficial de Doomsday.',
    source: doomsdayCast
  },
  {
    id: 'thunderbolts', label: 'Thunderbolts*',
    summary: 'Yelena, Bucky y los demás integrantes forman los Nuevos Avengers. Doomsday reúne a ese equipo con los Avengers y otros grupos.',
    source: doomsdayCast
  },
  {
    id: 'fantastic-four-first-steps', label: 'Los Cuatro Fantásticos',
    summary: 'Reed, Sue, Johnny y Ben defienden la Tierra-828 de Galactus. Los cuatro integrantes regresan en el reparto anunciado de Doomsday.',
    source: 'https://thewaltdisneycompany.com/news/fantastic-four-first-steps-cast/'
  },
  {
    id: 'avengers-doomsday', label: 'Avengers: Doomsday', year: 2026, status: 'announced',
    summary: 'Marvel anuncia el encuentro de los Avengers, los Nuevos Avengers, los Cuatro Fantásticos, los X-Men, Wakanda y Talokan frente a Doctor Doom, interpretado por Robert Downey Jr.',
    source: doomsdayCast
  }
];

const specialEdges = [
  { from: 'spider-man-3', to: 'no-way-home', kind: 'crossover', label: 'Llega Peter de Tobey Maguire', source: spiderCrossover },
  { from: 'amazing-spider-man-2', to: 'no-way-home', kind: 'crossover', label: 'Llega Peter de Andrew Garfield', source: spiderCrossover },
  { from: 'far-from-home', to: 'no-way-home', kind: 'crossover', label: 'El hechizo de Doctor Strange abre el cruce', source: spiderCrossover },
  { from: 'no-way-home', to: 'brand-new-day', kind: 'continuity', label: 'Continúa el Peter de Tom Holland' },
  { from: 'iron-man-2', to: 'avengers', kind: 'continuity', label: 'Tony Stark se incorpora al equipo', source: doomsdayGuide },
  { from: 'thor', to: 'avengers', kind: 'continuity', label: 'Thor se une a los Avengers para detener a Loki', source: doomsdayGuide },
  { from: 'first-avenger', to: 'avengers', kind: 'continuity', label: 'Steve Rogers se incorpora al equipo', source: doomsdayGuide },
  { from: 'incredible-hulk', to: 'avengers', kind: 'continuity', label: 'Bruce Banner se incorpora al equipo', source: doomsdayGuide },
  { from: 'age-of-ultron', to: 'civil-war', kind: 'continuity', label: 'La destrucción de Sokovia divide al equipo' },
  { from: 'winter-soldier', to: 'civil-war', kind: 'continuity', label: 'La historia de Steve y Bucky continúa' },
  { from: 'ragnarok', to: 'infinity-war', kind: 'continuity', label: 'Thanos intercepta a los supervivientes de Asgard' },
  { from: 'guardians-2', to: 'infinity-war', kind: 'continuity', label: 'Los Guardianes y los Avengers luchan contra Thanos', source: doomsdayGuide },
  { from: 'black-panther', to: 'infinity-war', kind: 'continuity', label: 'Los Avengers y Wakanda defienden la Gema de la Mente' },
  { from: 'ant-man-wasp', to: 'endgame', kind: 'continuity', label: 'Scott propone recurrir al Reino Cuántico', source: doomsdayGuide },
  { from: 'captain-marvel', to: 'endgame', kind: 'continuity', label: 'Carol Danvers acude en ayuda de los Avengers', source: doomsdayGuide },
  { from: 'endgame', to: 'far-from-home', kind: 'continuity', label: 'Peter asume la pérdida de Tony Stark', source: sony + 'spidermanfarfromhome' },
  { from: 'endgame', to: 'wandavision', kind: 'continuity', label: 'Wanda regresa tras el Blip y llega a Westview', source: marvelSeries + 'wandavision/1' },
  { from: 'wandavision', to: 'multiverse-madness', kind: 'continuity', label: 'Wanda continúa tras los sucesos de Westview', source: marvelTimeline },
  { from: 'wandavision', to: 'agatha-all-along', kind: 'continuity', label: 'Agatha vuelve a despertar en Westview', source: marvelSeries + 'agatha-all-along/1' },
  { from: 'wandavision', to: 'visionquest', kind: 'continuity', label: 'Visión Blanco recupera sus recuerdos después de Westview', source: visionTrilogy },
  { from: 'agatha-all-along', to: 'visionquest', kind: 'context', label: 'Continuación de la trilogía de Westview', source: visionTrilogy },
  { from: 'endgame', to: 'loki-s1', kind: 'crossover', label: 'La variante de Loki escapa en el viaje de 2012 de Endgame', source: marvelSeries + 'loki/1' },
  { from: 'loki-s2', to: 'what-if', kind: 'context', label: 'La serie del Vigilante explora otras ramas del multiverso', source: 'https://www.marvel.com/WhatIfImmersive' },
  { from: 'endgame', to: 'falcon-winter-soldier', kind: 'continuity', label: 'Sam recibe el escudo de Steve', source: marvelSeries + 'the-falcon-and-the-winter-soldier/1' },
  { from: 'falcon-winter-soldier', to: 'thunderbolts', kind: 'continuity', label: 'Bucky y John Walker regresan con los Nuevos Avengers', source: doomsdayGuide },
  { from: 'black-widow', to: 'hawkeye', kind: 'continuity', label: 'Yelena busca a Clint por la muerte de Natasha', source: marvelSeries + 'hawkeye/1' },
  { from: 'endgame', to: 'hawkeye', kind: 'continuity', label: 'Clint queda marcado por su pasado como Ronin', source: marvelSeries + 'hawkeye/1' },
  { from: 'daredevil', to: 'the-punisher', kind: 'continuity', label: 'Frank Castle continúa la historia iniciada en Daredevil', source: marvelSeries + 'the-punisher/1' },
  { from: 'the-punisher', to: 'brand-new-day', kind: 'crossover', label: 'Frank Castle se cruza con Peter Parker', source: 'https://dev.sonypictures.com/movies/spidermanbrandnewday' },
  { from: 'daredevil', to: 'she-hulk', kind: 'crossover', label: 'Matt Murdock y Jennifer Walters se conocen', source: marvelSeries + 'she-hulk-attorney-at-law/1' },
  { from: 'incredible-hulk', to: 'she-hulk', kind: 'context', label: 'Bruce Banner ayuda a Jennifer Walters a entender sus poderes', source: marvelSeries + 'she-hulk-attorney-at-law/1' },
  { from: 'captain-marvel', to: 'the-marvels', kind: 'continuity', label: 'Carol Danvers vuelve junto a Monica Rambeau', source: 'https://www.marvel.com/movies/the-marvels' },
  { from: 'ms-marvel', to: 'the-marvels', kind: 'continuity', label: 'Kamala Khan forma equipo con Carol y Monica', source: 'https://www.marvel.com/movies/the-marvels' },
  { from: 'wakanda-forever', to: 'ironheart', kind: 'continuity', label: 'Riri Williams regresa a Chicago después de Wakanda', source: marvelSeries + 'ironheart/1' },
  { from: 'x-men-last-stand', to: 'days-of-future-past', kind: 'crossover', label: 'Los X-Men de la línea original envían a Logan a 1973', source: futurePast },
  { from: 'x-men-first-class', to: 'days-of-future-past', kind: 'crossover', label: 'Dos generaciones de X-Men coinciden por el viaje de 1973', source: futurePast },
  { from: 'days-of-future-past', to: 'x-men-apocalypse', kind: 'continuity', label: 'La saga sigue el pasado reescrito', source: futurePast },
  { from: 'x-men-apocalypse', to: 'dark-phoenix', kind: 'continuity' },
  { from: 'days-of-future-past', to: 'deadpool-wolverine', kind: 'context', label: 'Variantes y legado de los X-Men de Fox' },
  { from: 'logan', to: 'deadpool-wolverine', kind: 'crossover', label: 'Wade visita la tumba de Logan y se encuentra con Laura', source: deadpoolScript },
  { from: 'silver-surfer', to: 'deadpool-wolverine', kind: 'crossover', label: 'Chris Evans reaparece como Johnny Storm', source: deadpoolCameos },
  { from: 'blade-trinity', to: 'deadpool-wolverine', kind: 'crossover', label: 'Wesley Snipes vuelve como Blade', source: deadpoolCameos },
  { from: 'elektra', to: 'deadpool-wolverine', kind: 'crossover', label: 'Jennifer Garner vuelve como Elektra', source: deadpoolCameos },
  { from: 'days-of-future-past', to: 'avengers-doomsday', kind: 'announced', label: 'Regresan intérpretes de los X-Men de Fox', source: doomsdayCast },
  { from: 'deadpool-wolverine', to: 'avengers-doomsday', kind: 'announced', label: 'Gambito de Channing Tatum', source: doomsdayCast },
  { from: 'endgame', to: 'avengers-doomsday', kind: 'context', label: 'El desenlace de Endgame es el punto de partida', source: doomsdayDirectors },
  { from: 'multiverse-madness', to: 'avengers-doomsday', kind: 'context', label: 'Guía de Disney+ para repasar el multiverso', source: doomsdayGuide },
  { from: 'wakanda-forever', to: 'avengers-doomsday', kind: 'announced', label: 'Wakanda y Talokan', source: doomsdayCast },
  { from: 'thunderbolts', to: 'avengers-doomsday', kind: 'announced', label: 'Los Nuevos Avengers', source: doomsdayCast },
  { from: 'fantastic-four-first-steps', to: 'avengers-doomsday', kind: 'announced', label: 'Los Cuatro Fantásticos de la Tierra-828', source: doomsdayDirectors }
];

const firstGroupCenter = 70;
const headingToLane = 96;
const laneToHeading = 94;
const laneSpacing = 112;
const collapsedGroupSpacing = 84;
const highlightById = new Map(highlights.map(node => [node.id, node]));
const assignedFilms = new Set(routes.flatMap(route => route.films));

function layoutGroups(groups, collapsedGroups) {
  let groupCenter = firstGroupCenter;
  let lastCenter = firstGroupCenter;
  const positioned = groups.map(group => {
    const y = groupCenter;
    const lanes = collapsedGroups?.has(group.id) ? [] : group.lanes.map((lane, index) => ({
      ...lane, y: y + headingToLane + index * laneSpacing
    }));
    const lastLane = lanes.at(-1);
    lastCenter = lastLane?.y ?? y;
    groupCenter = lastCenter + (lastLane ? laneToHeading : collapsedGroupSpacing);
    return { ...group, y, lanes };
  });
  return {
    groups: positioned,
    lanes: positioned.flatMap(group => group.lanes),
    height: lastCenter + laneToHeading
  };
}

export function foldMultiverseGraph(graph, collapsedGroups) {
  if (!graph.groups.some(group => collapsedGroups.has(group.id))) return graph;

  const layout = layoutGroups(graph.groups, collapsedGroups);
  const laneById = new Map(layout.lanes.map(lane => [lane.id, lane]));
  const nodes = graph.nodes.flatMap(node => {
    const lane = laneById.get(node.lane);
    return lane ? [{ ...node, y: lane.y }] : [];
  });
  const visibleIds = new Set(nodes.map(node => node.id));
  return {
    ...graph,
    ...layout,
    nodes,
    edges: graph.edges.filter(edge => visibleIds.has(edge.from) && visibleIds.has(edge.to))
  };
}

export function createMultiverseGraph(movies) {
  const screened = movies.filter(movie => movie.universe !== 'animation' || movie.id === 'what-if');
  const movieById = new Map(screened.map(movie => [movie.id, movie]));
  const axis = createNarrativeAxis([...screened, { id: 'avengers-doomsday' }]);
  const available = routes.map(route => ({
    ...route, films: route.films.filter(id => movieById.has(id) || id === 'avengers-doomsday')
  })).filter(route => route.films.length);
  const unassigned = [...movieById.keys()].filter(id => !assignedFilms.has(id));
  if (unassigned.length) available.push({
    id: 'more-films', label: 'Otras películas del catálogo', group: 'other', connected: false,
    summary: 'Películas del catálogo que aún no tienen una conexión asignada.',
    films: unassigned
  });

  const groups = routeGroups.map(group => ({
    ...group,
    lanes: available.filter(route => route.group === group.id).map(route => ({
      ...route, color: group.color, connected: route.connected ?? true
    }))
  })).filter(group => group.lanes.length);
  const layout = layoutGroups(groups);
  const { lanes } = layout;
  const nodes = lanes.flatMap(lane => lane.films.map(id => {
    const movie = movieById.get(id);
    return {
      id, movieId: movie?.id, label: movie?.title, year: movie?.year,
      source: movie?.source,
      ...highlightById.get(id),
      lane: lane.id,
      ...axis.position(id),
      y: lane.y
    };
  }));

  const connectedIds = new Set(nodes.map(node => node.id));
  const laneEdges = lanes.filter(lane => lane.connected).flatMap(lane =>
    lane.films.slice(1).flatMap((to, index) => (
      lane.singles?.includes(to) ? [] : [{ from: lane.films[index], to, kind: 'continuity' }]
    ))
  );
  const edgesByEndpoints = new Map(laneEdges.map(edge => [edge.from + ':' + edge.to, edge]));
  for (const edge of specialEdges) {
    if (connectedIds.has(edge.from) && connectedIds.has(edge.to)) edgesByEndpoints.set(edge.from + ':' + edge.to, edge);
  }

  return {
    ...layout,
    width: axis.width,
    ticks: axis.ticks,
    initialX: axis.initialX,
    initialFocusX: axis.initialFocusX,
    nodes,
    edges: [...edgesByEndpoints.values()]
  };
}
