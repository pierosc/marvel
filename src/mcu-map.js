import { escapeHtml, narrativeLanes } from './catalog.js';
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
const laneHeight = 82;
const stationUnit = 100;

function posterFor(movie, posters) {
  const direct = posters[movie.id];
  if (direct?.url && (!direct.year || direct.year === movie.year)) return direct;
  return Object.values(posters).find(poster =>
    poster.title === movie.originalTitle && (!poster.year || poster.year === movie.year)
  );
}

function stationInfo(movie) {
  return stations[movie.id] || [[], movie.tagline];
}

// X coordinates are measured in whole card cells. Each route leaves the
// previous poster, follows its own lane and rises to the next matching poster.
function connectionLines(movies) {
  const paths = [];
  Object.entries(routes).forEach(([route, [, color]], laneIndex) => {
    const stops = [];
    movies.forEach((movie, index) => {
      const threads = stationInfo(movie)[0];
      const port = threads.indexOf(route);
      if (port < 0) return;
      const spread = Math.min(36, (threads.length - 1) * 6);
      const offset = threads.length > 1 ? spread * (port / (threads.length - 1) - .5) : 0;
      stops.push((index + .5) * stationUnit + offset);
    });
    if (!stops.length) return;
    const y = 13 + laneIndex * 4;
    let d = '';
    if (stops.length === 1) {
      d = 'M '+stops[0]+' 0 V '+(y - 4)+' Q '+stops[0]+' '+y+' '+(stops[0]+4)+' '+y+' h 8';
    }
    for (let i = 1; i < stops.length; i++) {
      const from = stops[i - 1];
      const to = stops[i];
      d += ' M '+from+' 0 C '+from+' '+(y*.62)+' '+(from+7)+' '+y+' '+(from+15)+' '+y+
        ' H '+(to-15)+' C '+(to-7)+' '+y+' '+to+' '+(y*.62)+' '+to+' 0';
    }
    paths.push('<path stroke="'+color+'" d="'+d+'" vector-effect="non-scaling-stroke"/>');
  });
  return '<svg class="mmap-wires" aria-hidden="true" viewBox="0 0 '+movies.length*stationUnit+' '+laneHeight+'" preserveAspectRatio="none"><g fill="none" stroke-width="2.6" stroke-linecap="round">'+paths.join('')+'</g></svg>';
}

function stationCard(movie, index, posters, lane, firstInLane, story) {
  const era = story ? movie.era : movie.year;
  const attributes = story ? '' : ' data-station-phase="'+movie.phase+'"'+(firstInLane?' id="mcu-phase-'+movie.phase+'"':'');
  const poster = posterFor(movie, posters);
  const [threads, note] = stationInfo(movie);
  const franchiseNames = threads.map(route => routes[route][0]).join(', ');
  const imageSource = poster?.file || poster?.url;
  const posterTag = imageSource ? '<img data-map-poster="'+escape(movie.id)+'" src="'+escape(imageSource)+'" referrerpolicy="no-referrer" alt="Portada de '+escape(movie.title)+'" width="160" height="240" loading="'+(index<6?'eager':'lazy')+'" decoding="async">' : '';
  const opening = '<button type="button" class="mmap-stop" data-map-movie="'+escape(movie.id)+'"'+attributes+' aria-label="Abrir resumen de '+escape(movie.title)+', '+escape(era)+(story?', '+escape(lane.title):'')+'" title="'+escape(franchiseNames)+'">';
  return opening+'<span class="mmap-poster" style="--cover-rule:'+(routes[threads[0]]?.[1] || '#555')+'"><span class="mmap-missing" aria-hidden="true">Portada no disponible</span>'+posterTag+'</span>'+
    '<span class="mmap-label"><span class="mmap-year">'+escape(era)+'</span><strong>'+escape(movie.title)+'</strong><span class="mmap-station-note">'+escape(note)+'</span></span></button>';
}

function timelineBands(lanes) {
  return '<div class="mmap-bands" aria-hidden="true">'+lanes.map(({title, phase, years, items})=>{
    const caption = phase ? '<b>Fase '+phase+'</b> '+escape(title)+' <small>'+escape(years)+'</small>' : escape(title);
    return '<div class="mmap-band" style="--films:'+items.length+'"><span>'+caption+'</span></div>';
  }).join('')+'</div>';
}

function arrow(direction) {
  return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="'+(direction<0?'M19 12H5m6-6-6 6 6 6':'M5 12h14m-6-6 6 6-6 6')+'"/></svg>';
}

export function renderMcuMap(movies, assets = {}, order = 'release') {
  const story = order === 'story';
  const released = movies.filter(m => m.universe === 'mcu');
  const posters = assets.posters || {};
  const lanes = story ? narrativeLanes(released) : phases.map(([title,,years], i) => ({
    title, years, phase:i+1, items:released.filter(movie => movie.phase === i+1)
  })).filter(lane => lane.items.length);
  const ordered = lanes.flatMap(lane => lane.items);
  let index = 0;
  const cards = lanes.map(lane => lane.items.map((movie, i) =>
    stationCard(movie, index++, posters, lane, i === 0, story)
  ).join('')).join('');
  const heading = story ? 'Películas en orden de la historia' : 'Películas en orden de estreno';
  const hint = story ? 'Sigue primero la historia principal y después las realidades alternativas. Abre una portada para ver el resumen.' : 'Abre una portada para ver el resumen. Las líneas de color conectan sus franquicias.';
  const shortcuts = phases.map(([name],i)=>'<button type="button" data-map-phase="'+(i+1)+'" aria-label="Ir a la fase '+(i+1)+': '+escape(name)+'">Fase '+(i+1)+'</button>').join('');
  const legend = Object.values(routes).map(([name,color])=>'<li><i style="--route:'+color+'"></i>'+escape(name)+'</li>').join('');
  const phaseNotes = phases.map(([name,description,years],i)=>'<div><small>Fase '+(i+1)+' &middot; '+escape(years)+'</small><h3>'+escape(name)+'</h3><p>'+escape(description)+'</p></div>').join('');
  return `<main id="content" class="mmap">
    <header class="mmap-intro"><div><p class="mmap-kicker">Universo Cinematográfico de Marvel</p><h1>Línea del <em>tiempo</em></h1></div><p class="mmap-summary">Los primeros héroes se unen en los Avengers. Los Acuerdos de Sokovia los dividen antes de la llegada de Thanos. Tras <i>Endgame</i>, otros héroes heredan su legado y las historias se extienden a realidades paralelas.</p></header>
    <section aria-label="${heading}" class="mmap-cinema${story?' mmap-story':''}">
      <nav class="mmap-toolbar" aria-label="Navegación de la línea del tiempo">${story?'<span class="mmap-story-caption">Cronología por continuidad</span>':'<div class="mmap-jumps">'+shortcuts+'</div>'}<button class="mmap-alternate" type="button" data-map-order="${story?'release':'story'}">${story?'Ver orden de estreno':'Ver orden de la historia'}</button></nav>
      <div class="mmap-instructions"><div><h2>${heading}</h2><p>${hint}</p></div><div class="mmap-arrows"><button type="button" data-map-step="-1" aria-label="Desplazar la línea del tiempo a la izquierda" aria-controls="mcu-rail" disabled>${arrow(-1)}</button><button type="button" data-map-step="1" aria-label="Desplazar la línea del tiempo a la derecha" aria-controls="mcu-rail">${arrow(1)}</button></div></div>
      <div id="mcu-rail" class="mmap-rail" tabindex="0" role="region" aria-label="Línea del tiempo horizontal. Selecciona una portada para abrir la película.">
        <div class="mmap-filmstrip">${timelineBands(lanes)}<div class="mmap-track">${cards}${connectionLines(ordered)}</div></div>
      </div>
      <details class="mmap-legend-box"><summary>Colores de las franquicias</summary><ul class="mmap-legend">${legend}</ul></details>
    </section>
    ${story?'':'<details class="mmap-phase-guide"><summary>Qué ocurre en cada fase</summary><div class="mmap-phase-notes">'+phaseNotes+'</div></details>'}
    ${renderCrossings()}
    <div class="mmap-more"><p>Otras películas de Marvel</p><button type="button" data-map-other>Explorar otros universos</button></div>
  </main>`;
}
