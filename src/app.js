import { universes, narrativeLanes, escapeHtml as esc, getStored, saveStored } from './catalog.js';
import { createGuideIndex } from './guide-index.js';
import { renderMcuMap } from './mcu-map.js';

const chapters = ['La historia', 'Momentos clave', 'La conexión'];
const symbols = {
  index: '<path d="M4 6h4m3 0h9M4 12h4m3 0h9M4 18h4m3 0h9"/>',
  time: '<path d="M4 12h16"/><circle cx="7" cy="12" r="2"/><circle cx="17" cy="12" r="2"/>',
  expand: '<path d="M8 4H4v4m12-4h4v4M4 16v4h4m12-4v4h-4"/>',
  prev: '<path d="m14 6-6 6 6 6"/>', next: '<path d="m10 6 6 6-6 6"/>',
  notes: '<path d="M4 5h16v12H9l-5 4zM8 9h8M8 13h5"/>',
  tick: '<path d="m4 12 5 5L20 6"/>'
};
function glyph(name) {
  return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+symbols[name]+'</svg>';
}

const app = document.querySelector('#app');
let films = [], deck = [], assets = {}, stills = {}, filmIndex = 0, chapter = 0, notes = false, generation = 0;
const saved = getStored('marvel-atlas-seen', []);
const seen = new Set(Array.isArray(saved) ? saved : []);
const q = (id) => document.querySelector(id);
let viewingFilm = false;
let lastMapMovie = null;
let mapScroll = 0;
let timelineOffset = null;
let mapOrder = 'release';

function mapHash() {
  return mapOrder === 'story' ? '#timeline/story' : '#timeline';
}

function rememberMapPosition() {
  mapScroll = window.scrollY;
  timelineOffset = q('#mcu-rail')?.scrollLeft ?? null;
}

function syncTimelineControls(rail) {
  const maxOffset = Math.max(0,rail.scrollWidth - rail.clientWidth);
  const previous = q('[data-map-step="-1"]');
  const next = q('[data-map-step="1"]');
  if (previous) previous.disabled = rail.scrollLeft <= 2;
  if (next) next.disabled = rail.scrollLeft >= maxOffset - 2;
  const leadingEdge = rail.getBoundingClientRect().left;
  const stops = Array.from(rail.querySelectorAll('[data-station-phase]'));
  const atEnd = maxOffset > 0 && rail.scrollLeft >= maxOffset - 2;
  const visible = atEnd ? stops.at(-1) : stops.find(station => station.getBoundingClientRect().right > leadingEdge + 15);
  const phase = visible?.dataset.stationPhase;
  if (phase) {
    document.querySelectorAll('[data-map-phase]').forEach(button => {
      if (button.dataset.mapPhase === phase) button.setAttribute('aria-current','step');
      else button.removeAttribute('aria-current');
    });
  }
}

let railObserver;
function bindTimeline() {
  const rail = q('#mcu-rail');
  if (!rail) return;
  function positionLabel(stop) {
    const width = stop?.querySelector('.mmap-label')?.offsetWidth;
    if (!width) return;
    const viewport = rail.getBoundingClientRect();
    const circle = stop.getBoundingClientRect();
    if (circle.right <= viewport.left || circle.left >= viewport.right) {
      stop.style.removeProperty('--label-shift');
      return;
    }
    const center = circle.left + circle.width / 2;
    const margin = width / 2 + 4;
    const visibleCenter = Math.min(viewport.right - margin, Math.max(viewport.left + margin, center));
    stop.style.setProperty('--label-shift', Math.round(visibleCenter - center) + 'px');
  }
  function positionEventLabel(event) {
    positionLabel(event.target.closest('.mmap-stop'));
  }
  rail.addEventListener('pointerover', positionEventLabel);
  rail.addEventListener('focusin', positionEventLabel);
  let scheduled = false;
  function scheduleUpdate() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      if (!rail.isConnected) return;
      syncTimelineControls(rail);
      rail.querySelectorAll('.mmap-stop:hover, .mmap-stop:focus-visible').forEach(positionLabel);
    });
  }
  rail.addEventListener('scroll',scheduleUpdate,{passive:true});
  if (typeof ResizeObserver !== 'undefined') {
    railObserver = new ResizeObserver(scheduleUpdate);
    railObserver.observe(rail);
  }
  function recoverPoster(img) {
    if (!img.matches?.('img[data-map-poster]')) return;
    const poster = assets.posters?.[img.dataset.mapPoster];
    const sources = [...new Set([poster?.file, poster?.url, poster?.fallbackUrl].filter(Boolean))];
    const current = sources.indexOf(img.getAttribute('src'));
    if (current >= 0 && current+1 < sources.length) img.src = sources[current+1];
    else img.hidden = true;
  }
  rail.addEventListener('error',event => recoverPoster(event.target),true);
  rail.querySelectorAll('img[data-map-poster]').forEach(img => {
    if (img.complete && !img.naturalWidth) recoverPoster(img);
  });
  scheduleUpdate();
}

function slideRail(direction) {
  const rail=q('#mcu-rail');
  if (!rail) return;
  const stops = [...rail.querySelectorAll('.mmap-station')];
  const left = rail.getBoundingClientRect().left;
  const origins = stops.map(stop=>rail.scrollLeft+stop.getBoundingClientRect().left-left);
  const destination = rail.scrollLeft + direction * rail.clientWidth * .85;
  const candidates = origins.filter(x=>direction > 0 ? x > rail.scrollLeft+2 : x < rail.scrollLeft-2);
  const offset = candidates.length ? candidates.reduce((a,b)=>Math.abs(b-destination)<Math.abs(a-destination)?b:a) : destination;
  rail.scrollTo({left:offset,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
}
const pad = number => String(number).padStart(2,'0');


const iron = [
  {heading:'El precio de fabricar armas',text:'Durante su cautiverio, Tony Stark descubre que sus propias armas han llegado a manos de quienes lo secuestraron. Con ayuda de Yinsen, construye una armadura para escapar. Al volver a casa, decide cerrar la división de armas de su empresa.',caption:'Tony forja las piezas de su primera armadura durante el cautiverio.'},
  {heading:'Dos armaduras, dos decisiones',caption:'Iron Man se enfrenta a Iron Monger, la armadura que construyó Obadiah Stane.'},
  {heading:'Nick Fury cambia la escala de la historia',caption:'La visita de Nick Fury introduce la Iniciativa Avengers.'}
];

function filmFrames(movie) {
  const photos = (stills[movie.id] || []).filter(scene => scene.url && scene.source);
  if (!photos.length) return [];
  const start = chapter % photos.length;
  return photos.slice(start).concat(photos.slice(0,start));
}

function readRoute() {
  const [section,id,part] = location.hash.slice(1).split('/');
  if (section === 'timeline') mapOrder = id === 'story' ? 'story' : 'release';
  const movie = section === 'movie' && films.find(f => f.id === id);
  viewingFilm = Boolean(movie);
  if (!movie) return;
  if (!deck.some(f => f.id === id)) deck = films.filter(f => f.universe === movie.universe);
  filmIndex = deck.findIndex(f => f.id === id);
  const requested = Number(part);
  chapter = Number.isInteger(requested) && requested >= 1 && requested <= 3 ? requested-1 : 0;
}

function navigate(index, part, focus) {
  if (!deck[index] || !chapters[part]) return;
  const wasMap = !viewingFilm;
  viewingFilm = true;
  filmIndex = index;
  chapter = part;
  const hash = '#movie/'+deck[index].id+'/'+(part+1);
  if (wasMap) history.pushState(null,'',hash);
  else history.replaceState(null,'',hash);
  render();
  if (wasMap) {
    window.scrollTo({top:0,behavior:'instant'});
    q('#film-title')?.focus({preventScroll:true});
  }
  if (focus) q('[data-action="'+focus+'"]:not(:disabled)')?.focus({preventScroll:true});
}

function openMapFilm(id) {
  const movie = films.find(f => f.id === id);
  if (!movie) return;
  rememberMapPosition();
  lastMapMovie = id;
  deck = films.filter(f => f.universe === movie.universe);
  if (movie.universe === 'mcu' && mapOrder === 'story') deck = narrativeLanes(deck).flatMap(lane => lane.items);
  notes = false;
  navigate(deck.findIndex(f => f.id === id),0);
}

function returnToMap() {
  if (viewingFilm && !lastMapMovie) lastMapMovie = deck[filmIndex]?.id;
  if (viewingFilm) history.pushState(null,'',mapHash());
  viewingFilm = false;
  render();
  restoreMapPosition();
}

function restoreMapPosition() {
  const station = lastMapMovie && q('#mcu-rail [data-map-movie="'+lastMapMovie+'"]');
  const rail=q('#mcu-rail');
  if (rail && timelineOffset !== null) rail.scrollLeft=timelineOffset;
  else station?.scrollIntoView?.({block:'nearest',inline:'center'});
  window.scrollTo({top:mapScroll,behavior:'instant'});
  station?.focus?.({preventScroll:true});
}

function advance(direction, focus) {
  const target = filmIndex*3 + chapter + direction;
  if (target < 0 || target >= deck.length*3) return;
  navigate(Math.floor(target/3), target%3, focus);
}

function showIndex(initialTab, scope=films) {
  const current = viewingFilm ? deck[filmIndex] : null;
  createGuideIndex({
    movies:scope, activeId:current?.id, initialTab,
    onSelect(id, ordered) {
      if (!viewingFilm) {rememberMapPosition(); lastMapMovie=id;}
      const byId = new Map(scope.map(m=>[m.id,m]));
      deck = ordered?.length ? ordered.map(key=>byId.get(key)).filter(Boolean) : scope;
      notes=false;
      navigate(Math.max(0,deck.findIndex(m=>m.id===id)),0);
    }
  });
}

function speakerNotes(movie) {
  const question = [
    '¿Qué problema obliga a actuar al personaje principal?',
    '¿Qué decisión cambia el desenlace?',
    '¿Qué cambia en este universo al terminar la película?'
  ][chapter];
  return '<aside class="speaker"><strong>Para explicar en voz alta</strong><p>'+question+'</p><p>'+esc(chapter === 0 ? movie.characters.join(' · ') : chapter === 1 ? movie.moments[movie.moments.length-1] : movie.connection)+'</p></aside>';
}

function slideCopy(movie) {
  const special = movie.id === 'iron-man' ? iron[chapter] : null;
  if (chapter === 0) return '<h2>'+esc(special?.heading || movie.tagline)+'</h2><p class="narration">'+esc(special?.text || movie.synopsis)+'</p>';
  if (chapter === 1) return '<h2>'+esc(special?.heading || 'Tres momentos para recordar')+'</h2><ol class="beats">'+movie.moments.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol>';
  return '<h2>'+esc(special?.heading || 'Lo que deja esta película')+'</h2><p class="narration">'+esc(movie.connection)+'</p><div class="era"><small>En la cronología</small><span>'+esc(movie.era)+'</span></div>';
}

function filmHeader() {
  return `<header class="bar"><a class="brand" href="${mapHash()}" aria-label="Marvel Atlas, línea del tiempo"><b>MARVEL</b><span>ATLAS</span></a><nav><button data-action="index">${glyph('index')}<span>Buscar película</span></button><button data-action="timeline">${glyph('time')}<span>Volver a la línea</span></button><button class="square" data-action="full" aria-label="Pantalla completa" title="Pantalla completa (F)">${glyph('expand')}</button></nav></header>`;
}

function render() {
  railObserver?.disconnect();
  const token = ++generation;
  if (!viewingFilm) {
    app.innerHTML = renderMcuMap(films,assets,mapOrder);
    bindTimeline();
    document.title='Cronología del MCU | Marvel Atlas';
    return;
  }
  const movie = deck[filmIndex];
  const frames = filmFrames(movie);
  const frame = frames[0];
  const universe = universes.find(u=>u.id===movie.universe);
  app.innerHTML = filmHeader()+`

  <main id="content" class="sheet"><div class="running"><span><i></i>${esc(universe?.short)} <em>/</em> ${esc(movie.saga)}</span><span>Película <b>${pad(filmIndex+1)}</b> de ${deck.length}</span></div>
  <section class="spread" aria-labelledby="film-title"><div class="copy"><div class="film-meta"><span>${movie.year}</span>${movie.phase ? '<span>Fase '+movie.phase+'</span>' : ''}${movie.duration ? '<span>'+movie.duration+' min</span>' : ''}</div><h1 id="film-title" tabindex="-1" class="${movie.title.length>27?'long':''}">${esc(movie.title)}</h1><div class="part-label">${pad(chapter+1)} <i></i> ${chapters[chapter]}</div>${slideCopy(movie)}${movie.note?'<small class="film-note">'+esc(movie.note)+'</small>':''}</div>
  <figure class="plate"><div class="image-box"><p class="photo-status">${frame?'Cargando imagen…':'Imagen no disponible.'}</p>${frame?'<img id="frame-img" referrerpolicy="no-referrer" src="'+esc(frame.url)+'" alt="'+esc(frame.caption)+'">':''}</div><figcaption><b id="frame-kind">Archivo de cine</b><span id="frame-caption">${esc(frame?.caption || movie.title)}</span>${frame?'<a id="frame-source" target="_blank" rel="noopener noreferrer" href="'+esc(frame.source)+'" aria-label="Fuente de la imagen">Fuente de la imagen</a>':''}</figcaption></figure></section>

  <section class="controls" aria-label="Controles de presentación"><div class="steps">${chapters.map((s,i)=>'<button data-part="'+i+'" aria-pressed="'+(chapter===i)+'" class="'+(chapter===i?'active':'')+'"><b>'+pad(i+1)+'</b> '+s+'</button>').join('')}</div><div class="arrows"><button class="back" data-action="prev" aria-label="Diapositiva anterior" ${filmIndex===0 && chapter===0?'disabled':''}>${glyph('prev')}</button><button class="forward" data-action="next" ${filmIndex===deck.length-1 && chapter===2?'disabled':''}>${chapter===2 ? 'Siguiente película' : 'Siguiente'} ${glyph('next')}</button></div></section>
  <div class="foot"><button data-action="notes" aria-expanded="${notes}">${glyph('notes')}Notas para exponer</button><button data-action="seen" aria-pressed="${seen.has(movie.id)}">${glyph('tick')}${seen.has(movie.id)?'Vista':'Marcar como vista'}</button><a href="${esc(movie.source)}" target="_blank" rel="noopener noreferrer">Fuente de la película</a><span class="key-hint">← → para avanzar o retroceder</span></div>${notes?speakerNotes(movie):''}</main>`;
  const image = q('#frame-img');
  if (image) {
    let attempt = 0;
    const recover = () => {
      if (token !== generation) return;
      const alternative = frames[++attempt];
      if (alternative) {
        image.alt=alternative.caption;
        q('#frame-caption').textContent=alternative.caption;
        q('#frame-source').href=alternative.source;
        image.src=alternative.url;
        return;
      }
      image.remove();
      q('.photo-status').textContent='La fuente externa no pudo cargar la imagen.';
      q('#frame-caption').textContent=movie.originalTitle;
      q('#frame-source').textContent='Abrir imagen en su fuente';
    };
    image.addEventListener('error', recover);
    if (image.complete && !image.naturalWidth) recover();
  }

  document.title = movie.title+' · '+chapters[chapter]+' | Marvel Atlas';
}

async function fullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch { q('#toast').textContent='La pantalla completa no está disponible en esta ventana.'; }
}
document.addEventListener('click', event => {
  const menu = q('.mmap-menu[open]');
  if (menu && !menu.contains(event.target)) menu.open = false;
  const control = event.target.closest('button,[data-map-movie],[data-map-phase],[data-map-other],[data-map-order]');
  if (!control || !app.contains(control)) return;
  if (menu?.contains(control)) {
    menu.open = false;
    menu.querySelector('summary')?.focus({preventScroll:true});
  }
  if (control.hasAttribute('data-map-movie')) { event.preventDefault(); openMapFilm(control.dataset.mapMovie); return; }
  if (control.hasAttribute('data-map-step')) {slideRail(Number(control.dataset.mapStep));return;}
  if (control.hasAttribute('data-map-phase')) {
    event.preventDefault();
    const target=q('#mcu-phase-'+Number(control.dataset.mapPhase));
    target?.scrollIntoView({block:'nearest',inline:'start',behavior:'instant'}); target?.focus({preventScroll:true});return;
  }
  if (control.hasAttribute('data-map-other')) {showIndex('index',films.filter(m=>m.universe!=='mcu'));return;}
  if (control.hasAttribute('data-map-order')) {
    mapOrder = control.dataset.mapOrder === 'story' ? 'story' : 'release';
    history.replaceState(null,'',mapHash());
    timelineOffset = 0;
    lastMapMovie = null;
    render();
    q('.mmap-menu > summary')?.focus({preventScroll:true});
    return;
  }
  if (control.dataset.part !== undefined) { navigate(filmIndex,Number(control.dataset.part)); q('[data-part="'+chapter+'"]')?.focus({preventScroll:true}); return; }
  switch(control.dataset.action) {
    case 'index': showIndex('index');break;
    case 'timeline': returnToMap();break;
    case 'full': fullscreen();break;
    case 'prev': advance(-1,'prev');break;
    case 'next': advance(1,'next');break;
    case 'notes': notes=!notes;render();q('[data-action="notes"]')?.focus({preventScroll:true});break;
    case 'seen': { const id=deck[filmIndex].id;seen.has(id)?seen.delete(id):seen.add(id);saveStored('marvel-atlas-seen',[...seen]);render();q('[data-action="seen"]')?.focus({preventScroll:true});break; }
  }
});
document.addEventListener('keydown', event => {
  if (!deck.length || document.querySelector('dialog[open]') || event.ctrlKey || event.metaKey || event.altKey || event.target.matches('input,select,textarea')) return;
  if (!viewingFilm && event.key === 'Escape') {
    const menu = q('.mmap-menu[open]');
    if (menu) {
      menu.open = false;
      menu.querySelector('summary')?.focus();
    }
  }
  const station = !viewingFilm && event.target.closest?.('.mmap-stop');
  if (station && (event.key === 'ArrowRight' || event.key === 'ArrowLeft')) {
    const stops = [...q('#mcu-rail').querySelectorAll('.mmap-stop')];
    const next = stops[stops.indexOf(station) + (event.key === 'ArrowRight' ? 1 : -1)];
    event.preventDefault();
    next?.focus({preventScroll:true});
    next?.scrollIntoView({block:'nearest', inline:'nearest'});
  }
  if (viewingFilm && (event.key==='ArrowRight' || event.key==='ArrowLeft')) {event.preventDefault();advance(event.key==='ArrowRight'?1:-1);}
  if (event.key.toLowerCase()==='f') fullscreen();
});
async function init() {
  try {
    const data = globalThis.MARVEL_ATLAS_DATA || await Promise.all(['movies','other-movies','assets','stills'].map(async name=>{
      const res=await fetch('./src/'+name+'.json');if(!res.ok)throw Error(name);return res.json();
    }));
    films = [...data[0],...data[1]].map((m,i)=>({...m,_index:i}));
    deck=films.filter(f=>f.universe==='mcu'); assets=data[2]||{}; stills=data[3]||{}; readRoute(); render();
    window.addEventListener('hashchange',()=>{readRoute();render();if (!viewingFilm) restoreMapPosition();});
  } catch (error) {
    app.innerHTML='<main class="sheet"><h1>No se pudo cargar la presentación</h1><p>Recarga la página para volver a intentarlo.</p></main>';
    console.error(error);
  }
}
init();




