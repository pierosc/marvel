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

const movieRoutes = {
  'iron-man': ['stark'],
  'incredible-hulk': ['banner'],
  'iron-man-2': ['stark', 'widow'],
  'thor': ['odin'],
  'first-avenger': ['cap'],
  'avengers': ['stark', 'cap', 'odin', 'banner', 'widow'],
  'iron-man-3': ['stark'],
  'dark-world': ['odin'],
  'winter-soldier': ['cap', 'widow'],
  'guardians': ['guardians'],
  'age-of-ultron': ['stark', 'banner', 'cap', 'odin', 'widow'],
  'ant-man': ['quantum'],
  'civil-war': ['stark', 'cap', 'wakanda', 'spider', 'quantum', 'widow'],
  'doctor-strange': ['mystic'],
  'guardians-2': ['guardians'],
  'homecoming': ['spider', 'stark'],
  'ragnarok': ['odin', 'banner'],
  'black-panther': ['wakanda'],
  'infinity-war': ['stark', 'cap', 'odin', 'guardians', 'mystic', 'spider', 'wakanda', 'banner', 'widow'],
  'ant-man-wasp': ['quantum'],
  'captain-marvel': ['marvel'],
  'endgame': ['stark', 'cap', 'odin', 'banner', 'widow', 'quantum', 'marvel', 'guardians', 'wakanda', 'spider', 'mystic'],
  'far-from-home': ['spider', 'stark'],
  'black-widow': ['widow'],
  'shang-chi': ['rings'],
  'eternals': ['eternals'],
  'no-way-home': ['spider', 'mystic'],
  'multiverse-madness': ['mystic'],
  'love-thunder': ['odin'],
  'wakanda-forever': ['wakanda'],
  'quantumania': ['quantum'],
  'guardians-3': ['guardians'],
  'the-marvels': ['marvel'],
  'deadpool-wolverine': ['mutant'],
  'brave-new-world': ['cap', 'banner'],
  'thunderbolts': ['widow', 'cap', 'thunder'],
  'fantastic-four-first-steps': ['four'],
  'brand-new-day': ['spider', 'banner']
};

const phases = [
  'Nace el equipo', 'El costo de ser héroes', 'La guerra por las Gemas',
  'Vivir después del Blip', 'Nuevos equipos y legados', 'Historias de otras Tierras'
];
const escape = escapeHtml;
const laneHeight = 82;
const stationUnit = 100;

function connectionLines(movies) {
  const paths = [];
  Object.entries(routes).forEach(([route, [, color]], laneIndex) => {
    const stops = [];
    movies.forEach((movie, index) => {
      const threads = movieRoutes[movie.id] || [];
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
  return '<svg class="mmap-wires" aria-hidden="true" viewBox="0 0 '+movies.length*stationUnit+' '+laneHeight+'" preserveAspectRatio="none"><g fill="none" stroke-width="2" stroke-linecap="round">'+paths.join('')+'</g></svg>';
}

function station(movie, posters, index, lane, indexInLane, story) {
  const era = story ? movie.era : String(movie.year);
  const previous = lane.items[indexInLane - 1];
  const previousEra = previous && (story ? previous.era : String(previous.year));
  const first = indexInLane === 0;
  const group = story ? lane.title : 'Fase '+movie.phase;
  const poster = posters[movie.id] || Object.values(posters).find(entry =>
    entry.title === movie.originalTitle && (!entry.year || entry.year === movie.year)
  );
  const imageSource = poster?.file || poster?.url;
  const image = imageSource
    ? '<img data-map-poster="'+escape(movie.id)+'" src="'+escape(imageSource)+'" alt="Portada de '+escape(movie.title)+'" width="56" height="56" loading="'+(index < 15 ? 'eager' : 'lazy')+'" decoding="async" referrerpolicy="no-referrer">'
    : '';
  const phase = story ? '' : ' data-station-phase="'+movie.phase+'"'+(first ? ' id="mcu-phase-'+movie.phase+'"' : '');
  return '<div class="mmap-station">'+
    '<button type="button" class="mmap-stop" data-map-movie="'+escape(movie.id)+'"'+phase+' aria-label="Abrir '+escape(movie.title)+', '+escape(era)+', '+escape(group)+'">'+
      '<span class="mmap-poster"><span class="mmap-initial" aria-hidden="true">'+escape(movie.title.slice(0,1))+'</span>'+image+'</span>'+
      '<span class="mmap-label"><strong>'+escape(movie.title)+'</strong><span class="mmap-sr">'+escape(era)+'</span></span>'+
    '</button>'+
    '<span class="mmap-period" aria-hidden="true">'+(era !== previousEra ? '<span>'+escape(era)+'</span>' : '')+(first ? '<small>'+escape(group)+'</small>' : '')+'</span>'+
  '</div>';
}

function arrow(direction) {
  const path = direction < 0 ? 'M19 12H5m6-6-6 6 6 6' : 'M5 12h14m-6-6 6 6-6 6';
  return '<button class="mmap-arrow" type="button" data-map-step="'+direction+'" aria-controls="mcu-rail" aria-label="'+(direction < 0 ? 'Retroceder' : 'Avanzar')+' por la línea del tiempo"'+(direction < 0 ? ' disabled' : '')+'><svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+path+'"/></svg></button>';
}

function mapMenu(story) {
  const phaseButtons = phases.map((name,i) =>
    '<button type="button" data-map-phase="'+(i+1)+'" aria-label="Ir a la fase '+(i+1)+', '+escape(name)+'" title="'+escape(name)+'">'+(i+1)+'</button>'
  ).join('');
  const legend = Object.values(routes).map(([name,color]) =>
    '<li><i style="--route:'+color+'"></i>'+escape(name)+'</li>'
  ).join('');
  return '<details class="mmap-menu"><summary aria-label="Opciones de la cronología" title="Opciones de la cronología">'+
    '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 7h9m4 0h5M3 17h4m4 0h10"/><circle cx="14" cy="7" r="2"/><circle cx="9" cy="17" r="2"/></svg></summary>'+
    '<div class="mmap-menu-panel"><button data-map-order="'+(story ? 'release' : 'story')+'" type="button">'+(story ? 'Ver orden de estreno' : 'Ver orden de la historia')+'</button>'+
    (story ? '' : '<div class="mmap-jumps" role="group" aria-label="Ir a una fase"><span>Fase</span>'+phaseButtons+'</div>')+
    '<button type="button" data-action="index">Buscar película</button><button type="button" data-map-other>Otros universos</button>'+
    '<label class="mmap-route-switch"><input type="checkbox"> Ver líneas de las franquicias</label><ul class="mmap-route-key">'+legend+'</ul>'+
    renderCrossings()+'<button type="button" data-action="full">Pantalla completa</button></div></details>';
}

export function renderMcuMap(movies, assets = {}, order = 'release') {
  const story = order === 'story';
  const released = movies.filter(m => m.universe === 'mcu');
  const lanes = story ? narrativeLanes(released) : phases.map((title,i) => ({
    title, items:released.filter(movie => movie.phase === i+1)
  }));
  const ordered = lanes.flatMap(lane => lane.items);
  let index = 0;
  const stations = lanes.map(lane => lane.items.map((movie,i) =>
    station(movie, assets.posters || {}, index++, lane, i, story)
  ).join('')).join('');
  return '<main id="content" class="mmap">'+
    '<header class="mmap-head"><h1>Cronología del <b>MCU</b></h1>'+mapMenu(story)+'</header>'+
    '<section class="mmap-stage" aria-label="'+(story ? 'Orden de la historia, por continuidad' : 'Orden de estreno')+'">'+
      arrow(-1)+'<div id="mcu-rail" class="mmap-rail" tabindex="0" role="region" aria-label="Línea del tiempo. Selecciona una portada para abrir el resumen.">'+
        '<div class="mmap-track">'+connectionLines(ordered)+stations+'</div>'+
      '</div>'+arrow(1)+
    '</section></main>';
}
