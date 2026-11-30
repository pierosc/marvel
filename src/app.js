import { universes, normalize, escapeHtml as esc, getStored, saveStored } from './catalog.js';
import { createGuideIndex } from './guide-index.js';
import { storyVisual } from './story-visual.js';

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
let showStill = false;
const pad = number => String(number).padStart(2,'0');

function art(filename) {
  return globalThis.MARVEL_ATLAS_ART?.[filename] || './assets/art/'+filename;
}

const iron = [
  {heading:'El precio de fabricar armas',text:'Durante su cautiverio, Tony Stark descubre que sus propias armas han llegado a manos de quienes lo secuestraron. Con ayuda de Yinsen, construye una armadura para escapar. Al volver a casa, decide cerrar la división de armas de su empresa.',caption:'Tony forja las piezas de su primera armadura durante el cautiverio.'},
  {heading:'Dos armaduras, dos decisiones',caption:'Iron Man se enfrenta a Iron Monger, la armadura que construyó Obadiah Stane.'},
  {heading:'Nick Fury cambia la escala de la historia',caption:'La visita de Nick Fury introduce la Iniciativa Avengers.'}
];

function visual(movie) {
  const scenes = stills[movie.id] || [];
  const scene = scenes[chapter];
  if (movie.id === 'iron-man' && !(showStill && scene)) return {url:art('iron-man-'+(chapter+1)+'.svg'),caption:iron[chapter].caption,kind:'Ilustración',source:null};
  if (scene) return {...scene,kind:'Imagen de la película'};
  const poster = assets.posters?.[movie.id] || Object.values(assets.posters || {}).find(a => normalize(a.title) === normalize(movie.originalTitle) && (!a.year || a.year === movie.year));
  if (poster && chapter === 0) return {url:poster.url,caption:movie.originalTitle+' ('+movie.year+')',source:poster.source,kind:'Cartel'};
  return {kind:'Guía visual',caption:movie.title,url:null};
}

function readRoute() {
  const parts = location.hash.slice(1).split('/');
  const m = parts[0] === 'movie' ? films.find(f => f.id === parts[1]) : null;
  if (m) {
    if (!deck.some(f=>f.id === m.id)) deck = films;
    filmIndex = deck.findIndex(f => f.id === m.id);
    chapter = Math.min(2,Math.max(0,(Number(parts[2]) || 1)-1)) | 0;
  }
}

function navigate(index, part, focus) {
  if (!deck[index] || !chapters[part]) return;
  filmIndex = index;
  chapter = part;
  const hash = '#movie/'+deck[index].id+'/'+(part+1);
  history.replaceState(null,'',hash);
  render();
  if (focus) q('[data-action="'+focus+'"]:not(:disabled)')?.focus({preventScroll:true});
}

function advance(direction, focus) {
  const target = filmIndex*3 + chapter + direction;
  if (target < 0 || target >= deck.length*3) return;
  navigate(Math.floor(target/3), target%3, focus);
}

function showIndex(initialTab) {
  createGuideIndex({movies:films,activeId:deck[filmIndex].id,initialTab,
    onSelect(id, ordered) {
      const byId = new Map(films.map(m=>[m.id,m]));
      deck = ordered?.length ? ordered.map(key=>byId.get(key)).filter(Boolean) : films;
      navigate(Math.max(0,deck.findIndex(m=>m.id===id)),0);
    },
    onClose() { q('[data-action="'+(initialTab==='timeline'?'timeline':'index')+'"]')?.focus({preventScroll:true}); }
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

function render() {
  const movie = deck[filmIndex];
  const frame = visual(movie);
  const token = ++generation;
  const universe = universes.find(u=>u.id===movie.universe);
  const fallbackCaption = ['Los personajes de esta historia','Los momentos que cambian la historia','El lugar de la película en su universo'][chapter];
  app.innerHTML = `<header class="bar"><a class="brand" href="#movie/iron-man/1" aria-label="Marvel Atlas, primera diapositiva"><b>MARVEL</b><span>ATLAS</span></a><span class="brand-divider"></span><span class="edition">Cine en diapositivas</span><nav><button data-action="index">${glyph('index')}<span>Índice de películas</span></button><button data-action="timeline">${glyph('time')}<span>Línea del tiempo</span></button><button class="square" data-action="full" aria-label="Pantalla completa" title="Pantalla completa (F)">${glyph('expand')}</button></nav></header>
  <main id="content" class="sheet"><div class="running"><span><i></i>${esc(universe?.short)} <em>/</em> ${esc(movie.saga)}</span><span>Película <b>${pad(filmIndex+1)}</b> de ${deck.length}</span></div>
  <section class="spread" aria-labelledby="film-title"><div class="copy"><div class="film-meta"><span>${movie.year}</span>${movie.phase ? '<span>Fase '+movie.phase+'</span>' : ''}${movie.duration ? '<span>'+movie.duration+' min</span>' : ''}</div><h1 id="film-title" class="${movie.title.length>27?'long':''}">${esc(movie.title)}</h1><div class="part-label">${pad(chapter+1)} <i></i> ${chapters[chapter]}</div>${slideCopy(movie)}${movie.note?'<small class="film-note">'+esc(movie.note)+'</small>':''}</div>
  <figure class="plate"><div class="image-box ${frame.kind==='Cartel'?'is-poster':''}">${storyVisual(movie,chapter)}${frame.url?'<img id="frame-img" src="'+esc(frame.url)+'" alt="'+esc(frame.caption)+'">':''}</div><figcaption><b id="frame-kind">${esc(frame.kind)}</b><span id="frame-caption">${esc(frame.url ? frame.caption : fallbackCaption)}</span>${frame.source?'<a id="frame-source" target="_blank" rel="noopener noreferrer" href="'+esc(frame.source)+'" aria-label="Fuente de la imagen">Fuente</a>':''}${movie.id === 'iron-man' ? '<button data-action="switch-art">'+(showStill?'Ver ilustración':'Ver fotograma')+'</button>' : ''}</figcaption></figure></section>
  <section class="controls" aria-label="Controles de presentación"><div class="steps">${chapters.map((s,i)=>'<button data-part="'+i+'" aria-pressed="'+(chapter===i)+'" class="'+(chapter===i?'active':'')+'"><b>'+pad(i+1)+'</b> '+s+'</button>').join('')}</div><div class="arrows"><button class="back" data-action="prev" aria-label="Diapositiva anterior" ${filmIndex===0 && chapter===0?'disabled':''}>${glyph('prev')}</button><button class="forward" data-action="next" ${filmIndex===deck.length-1 && chapter===2?'disabled':''}>${chapter===2 ? 'Siguiente película' : 'Siguiente'} ${glyph('next')}</button></div></section>
  <div class="foot"><button data-action="notes" aria-expanded="${notes}">${glyph('notes')}Notas para exponer</button><button data-action="seen" aria-pressed="${seen.has(movie.id)}">${glyph('tick')}${seen.has(movie.id)?'Vista':'Marcar como vista'}</button><a href="${esc(movie.source)}" target="_blank" rel="noopener noreferrer">Fuente de la película</a><span class="key-hint">← → para avanzar o retroceder</span></div>${notes?speakerNotes(movie):''}</main>`;
  const image = q('#frame-img');
  if (image) {
    const recover = () => {
      if (token !== generation) return;
      image.remove(); q('#frame-kind').textContent='Guía visual'; q('#frame-caption').textContent=fallbackCaption; q('#frame-source')?.remove();
    };
    image.addEventListener('error', recover, {once:true});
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
  const control = event.target.closest('button');
  if (!control || !app.contains(control)) return;
  if (control.dataset.part !== undefined) { navigate(filmIndex,Number(control.dataset.part)); q('[data-part="'+chapter+'"]')?.focus({preventScroll:true}); return; }
  switch(control.dataset.action) {
    case 'index': showIndex('index');break;
    case 'timeline': showIndex('timeline');break;
    case 'switch-art': showStill=!showStill;render();q('[data-action="switch-art"]')?.focus({preventScroll:true});break;
    case 'full': fullscreen();break;
    case 'prev': advance(-1,'prev');break;
    case 'next': advance(1,'next');break;
    case 'notes': notes=!notes;render();q('[data-action="notes"]')?.focus({preventScroll:true});break;
    case 'seen': { const id=deck[filmIndex].id;seen.has(id)?seen.delete(id):seen.add(id);saveStored('marvel-atlas-seen',[...seen]);render();q('[data-action="seen"]')?.focus({preventScroll:true});break; }
  }
});
document.addEventListener('keydown', event => {
  if (!deck.length || document.querySelector('dialog[open]') || event.ctrlKey || event.metaKey || event.altKey || event.target.matches('input,select,textarea')) return;
  if (event.key==='ArrowRight' || event.key==='ArrowLeft') {event.preventDefault();advance(event.key==='ArrowRight'?1:-1);}
  if (event.key.toLowerCase()==='f') fullscreen();
});
async function init() {
  try {
    const data = globalThis.MARVEL_ATLAS_DATA || await Promise.all(['movies','other-movies','assets','stills'].map(async name=>{
      const res=await fetch('./src/'+name+'.json');if(!res.ok)throw Error(name);return res.json();
    }));
    films = [...data[0],...data[1]].map((m,i)=>({...m,_index:i}));
    deck=films; assets=data[2]; stills=data[3]||{}; readRoute(); render();
    if (['#timeline','#explore','#journey'].includes(location.hash)) showIndex(location.hash==='#timeline'?'timeline':'index');
    window.addEventListener('hashchange',()=>{readRoute();render();});
  } catch (error) {
    app.innerHTML='<main class="sheet"><h1>No se pudo cargar la presentación</h1><p>Recarga la página para volver a intentarlo.</p></main>';
    console.error(error);
  }
}
init();



