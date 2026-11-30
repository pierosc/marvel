import { escapeHtml } from './catalog.js';
import { renderCrossings } from './mcu-crossings.js';

const routes = {
  stark: ['Iron Man', '#b52d32'], banner: ['Hulk', '#388340'],
  odin: ['Thor', '#896015'], cap: ['Capitán América', '#2d67af'],
  guardians: ['Guardianes', '#8253a7'], quantum: ['Ant-Man', '#3b8582'],
  mystic: ['Doctor Strange', '#8c4e31'], spider: ['Spider-Man', '#cc4d68'],
  wakanda: ['Black Panther', '#5c4697'], marvel: ['Capitana Marvel', '#276c85'],
  widow: ['Black Widow', '#525666'], rings: ['Shang-Chi', '#bb6739'],
  eternals: ['Eternals', '#7a7132'], mutant: ['Deadpool y Wolverine', '#a32b44'],
  four: ['Los Cuatro Fantásticos', '#4c79a5'], thunder: ['Thunderbolts', '#6d704a']
};

// Each entry names the featured story threads that meet at this film.
const stations = {
  'iron-man': [['stark'], 'Tony Stark construye su primera armadura.'],
  'incredible-hulk': [['banner'], 'Bruce Banner huye del ejército y de su propia transformación.'],
  'iron-man-2': [['stark', 'widow'], 'Natasha Romanoff evalúa a Tony para S.H.I.E.L.D.'],
  'thor': [['odin'], 'El destierro de Thor vincula Asgard con la Tierra.'],
  'first-avenger': [['cap'], 'Steve Rogers combate a Hydra durante la Segunda Guerra Mundial.'],
  'avengers': [['stark', 'cap', 'odin', 'banner', 'widow'], 'La invasión de Loki reúne al primer equipo de Avengers en Nueva York.'],
  'iron-man-3': [['stark'], 'Tony arrastra el trauma de la batalla de Nueva York.'],
  'dark-world': [['odin'], 'El Éter saca a la luz otra Gema del Infinito.'],
  'winter-soldier': [['cap', 'widow'], 'Steve y Natasha descubren que Hydra se infiltró en S.H.I.E.L.D.'],
  'guardians': [['guardians'], 'Un orbe que contiene la Gema del Poder reúne a los Guardianes.'],
  'age-of-ultron': [['stark', 'banner', 'cap', 'odin', 'widow'], 'El proyecto de Tony y Bruce da origen a Ultrón. La batalla de Sokovia tiene consecuencias políticas.'],
  'ant-man': [['quantum'], 'Scott Lang hereda el traje de Hank Pym y entra al Reino Cuántico.'],
  'civil-war': [['stark', 'cap', 'wakanda', 'spider', 'quantum', 'widow'], 'Los Acuerdos de Sokovia dividen al equipo. T’Challa y Peter Parker entran al conflicto.'],
  'doctor-strange': [['mystic'], 'Stephen Strange aprende a proteger la Tierra de amenazas dimensionales.'],
  'guardians-2': [['guardians'], 'El encuentro con Ego pone a prueba la lealtad de Peter Quill.'],
  'homecoming': [['spider', 'stark'], 'Peter intenta demostrar a Tony que puede ser un Avenger.'],
  'ragnarok': [['odin', 'banner'], 'Thor encuentra a Hulk en Sakaar. Juntos regresan para salvar al pueblo de Asgard.'],
  'black-panther': [['wakanda'], 'Tras la muerte de su padre, T’Challa regresa a Wakanda para asumir el trono.'],
  'infinity-war': [['stark', 'cap', 'odin', 'guardians', 'mystic', 'spider', 'wakanda', 'banner', 'widow'], 'La búsqueda de las Gemas lleva a los Avengers, los Guardianes y Strange a la misma guerra.'],
  'ant-man-wasp': [['quantum'], 'Scott y Hope intentan rescatar a Janet antes de que el Blip cambie su destino.'],
  'captain-marvel': [['marvel'], 'En 1995, Carol Danvers conoce a Nick Fury y toma partido por los refugiados skrull.'],
  'endgame': [['stark', 'cap', 'odin', 'banner', 'widow', 'quantum', 'marvel', 'guardians', 'wakanda', 'spider', 'mystic'], 'El Reino Cuántico permite recuperar las Gemas. Los héroes vuelven a reunirse frente a Thanos.'],
  'far-from-home': [['spider', 'stark'], 'Peter carga con el legado de Tony mientras Mysterio se gana su confianza.'],
  'black-widow': [['widow'], 'Después de Civil War, Natasha y Yelena regresan a la Habitación Roja.'],
  'shang-chi': [['rings'], 'Shang-Chi hereda los Diez Anillos. Wong estudia la señal que emiten.'],
  'eternals': [['eternals'], 'Los Eternos se dividen al conocer el precio del nacimiento de un Celestial.'],
  'no-way-home': [['spider', 'mystic'], 'Un hechizo de Strange trae a Nueva York a visitantes de otras realidades.'],
  'multiverse-madness': [['mystic'], 'Strange protege a América Chávez mientras Wanda persigue su poder de viajar entre universos.'],
  'love-thunder': [['odin'], 'Gorr obliga a Thor y a Jane Foster a enfrentarse al destino de los dioses.'],
  'wakanda-forever': [['wakanda'], 'La disputa por el vibranio enfrenta a Wakanda y Talokan después de la muerte de T’Challa.'],
  'quantumania': [['quantum'], 'La familia de Scott queda atrapada en el Reino Cuántico con Kang.'],
  'guardians-3': [['guardians'], 'El pasado de Rocket conduce a los Guardianes hasta el Alto Evolucionador.'],
  'the-marvels': [['marvel'], 'Los poderes de Carol, Monica y Kamala quedan entrelazados.'],
  'deadpool-wolverine': [['mutant'], 'Wade busca a una variante de Logan para evitar que desaparezca su universo.'],
  'brave-new-world': [['cap', 'banner'], 'Sam Wilson hereda el escudo y se enfrenta al legado de los experimentos gamma.'],
  'thunderbolts': [['widow', 'cap', 'thunder'], 'Yelena y Bucky reúnen a un equipo marcado por las operaciones de Valentina.'],
  'fantastic-four-first-steps': [['four'], 'En la Tierra-828, la familia de Reed Richards intenta salvar su mundo de Galactus.'],
  'brand-new-day': [['spider', 'banner'], 'Años después del hechizo de Strange, Peter protege Nueva York mientras sus poderes cambian.']
};

const phases = [
  ['Nace el equipo', 'Las aventuras empiezan por separado. Fury lleva a los héroes a Nueva York, donde Loki les da una razón para luchar juntos.', '2008–2012'],
  ['El costo de ser héroes', 'Hydra derriba la confianza en S.H.I.E.L.D. y Ultrón deja Sokovia en ruinas. Más allá de la Tierra, los Guardianes descubren el poder de las Gemas.', '2013–2015'],
  ['La guerra por las Gemas', 'Los Acuerdos de Sokovia separan a los Avengers. Cuando Thanos reúne las Gemas, las historias de la Tierra, Asgard y el espacio desembocan en una misma batalla.', '2016–2019'],
  ['Vivir después del Blip', 'Los supervivientes intentan reconstruir sus vidas. Mientras Wakanda afronta una sucesión, Peter Parker y Stephen Strange abren puertas hacia otros universos.', '2021–2022'],
  ['Nuevos equipos y legados', 'Las alianzas cambian en la Tierra y en el espacio. Sam asume el escudo, los Guardianes cierran una etapa y Yelena encuentra un nuevo equipo.', '2023–2025'],
  ['Historias de otras Tierras', 'Los Cuatro Fantásticos defienden una Tierra alternativa. En la realidad de Peter Parker, Nueva York sigue viviendo las consecuencias del hechizo de Strange.', '2025–2026']
];
const escape = escapeHtml;
const rowHeight = 68;
const xAt = (routesInPhase, name) => 9 + 66 * routesInPhase.indexOf(name) / Math.max(1, routesInPhase.length - 1);
const stopAt = (station, routeKeys) => station.length === 1 ? xAt(routeKeys, station[0]) : 92;

function phaseArtwork(movies, routeKeys, allMovies) {
  const height = rowHeight * movies.length;
  const firstIndex = allMovies.indexOf(movies[0]);
  const lastIndex = allMovies.indexOf(movies.at(-1));
  const drawing = routeKeys.map(route => {
    const x = xAt(routeKeys, route);
    const stops = movies.flatMap((m, i) => stations[m.id][0].includes(route) ? [i] : []);
    const previous = allMovies.slice(0, firstIndex).some(m => stations[m.id]?.[0].includes(route));
    const subsequent = allMovies.slice(lastIndex + 1).some(m => stations[m.id]?.[0].includes(route));
    const cy = i => (i + .5) * rowHeight;
    const parts = [];
    let position = previous ? 0 : cy(stops[0]) - 25;
    parts.push('M', x, position);
    for (const stop of stops) {
      const y = cy(stop);
      const target = stopAt(stations[movies[stop].id][0], routeKeys);
      if (target === x) {
        parts.push('V', y);
      } else {
        const fan = Math.min(5,routeKeys.indexOf(route)*.45);
        parts.push('V', y - 26, 'C', x, y - 13 + fan, target, y - 12 + fan, target, y);
        if (stop !== stops.at(-1) || subsequent) parts.push('C', target, y + 12 - fan, x, y + 13 - fan, x, y + 26);
      }
      position = y;
    }
    const lastStop = stops.at(-1);
    if (subsequent) parts.push('V', height);
    else if (stations[movies[lastStop].id][0].length === 1) parts.push('V', position + 18);
    return '<path d="'+parts.join(' ')+'" stroke="'+routes[route][1]+'" vector-effect="non-scaling-stroke"/>';
  }).join('');
  return '<svg class="mmap-wires" aria-hidden="true" viewBox="0 0 100 '+height+'" preserveAspectRatio="none"><g fill="none" stroke-width="2.3" stroke-linecap="round">'+drawing+'</g></svg>';
}

function phaseBlock(allMovies, phase) {
  const movies = allMovies.filter(m => m.phase === phase && stations[m.id]);
  if (!movies.length) return '';
  const routeKeys = Object.keys(routes).filter(key => movies.some(m => stations[m.id][0].includes(key)));
  const phaseDescription = phases[phase - 1];
  const legend = routeKeys.map(key => '<li><i style="--route:'+routes[key][1]+'"></i>'+routes[key][0]+'</li>').join('');
  const rows = movies.map(movie => {
    const [threads, note] = stations[movie.id];
    const x = stopAt(threads, routeKeys);
    const junction = threads.length > 1;
    const names = threads.map(k=>routes[k][0]).join(', ');
    return '<button type="button" class="mmap-stop'+(junction?' junction':'')+'" data-map-movie="'+escape(movie.id)+'" aria-label="Abrir resumen de '+escape(movie.title)+', '+movie.year+'" title="'+escape(names)+'"><span class="mmap-year">'+movie.year+'</span><span class="mmap-platform" aria-hidden="true"><i style="--x:'+x+'%;--route:'+routes[threads[0]][1]+'"></i></span><span class="mmap-stop-copy"><strong>'+escape(movie.title)+'</strong><span>'+escape(note)+'</span></span><span class="mmap-open" aria-hidden="true">+</span></button>';
  }).join('');
  return '<section class="mmap-phase" id="mcu-phase-'+phase+'" aria-labelledby="mcu-phase-title-'+phase+'"><aside class="mmap-brief"><div class="mmap-phase-line"><span>Fase '+phase+'</span><span>'+phaseDescription[2]+'</span></div><h2 id="mcu-phase-title-'+phase+'">'+phaseDescription[0]+'</h2><p>'+phaseDescription[1]+'</p><h3>Franquicias y personajes</h3><ul class="mmap-legend">'+legend+'</ul></aside><div class="mmap-schedule"><div class="mmap-column-head"><span>Estreno</span><span>Conexiones</span><span>Película</span></div><div class="mmap-stations">'+phaseArtwork(movies,routeKeys,allMovies)+rows+'</div></div></section>';
}

export function renderMcuMap(movies, alternate = false) {
  const released = movies.filter(m => m.universe === 'mcu');
  const shortcuts = phases.map((phase, i) => '<button type="button" data-map-phase="'+(i+1)+'" aria-label="Ir a fase '+(i+1)+': '+phase[0]+'">Fase '+(i+1)+'</button>').join('');
  return '<main id="content" class="mmap"><header class="mmap-intro"><div><p class="mmap-kicker">Universo Cinematográfico de Marvel</p><h1>El mapa del <em>MCU</em></h1></div><div class="mmap-summary"><p>Iron Man, Thor y el Capitán América se unen en los Avengers. Los Acuerdos de Sokovia dividen al equipo antes de que Thanos haga desaparecer a la mitad de la vida del universo. Tras Endgame, otros héroes heredan sus responsabilidades y los encuentros entre realidades abren el multiverso.</p></div></header><nav class="mmap-toolbar" aria-label="Navegar por el mapa"><span class="mmap-order">Orden de estreno</span><div class="mmap-jumps">'+shortcuts+'</div><button type="button" class="mmap-alternate" data-map-order="story">Ver orden de la historia</button></nav><div class="mmap-key"><span><i></i> Película</span><span><i class="interchange"></i> Cruce de historias</span><p>Selecciona una estación para abrir su resumen. Contiene spoilers.</p></div>'+phases.map((_,i)=>phaseBlock(released,i+1)).join('')+renderCrossings()+'<div class="mmap-more"><p>¿Buscas las otras películas de Marvel?</p><button type="button" data-map-other>Explorar otros universos</button></div></main>';
}


