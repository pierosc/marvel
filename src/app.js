import { universes, normalize, filterMovies, narrativeLanes, getStored, saveStored, escapeHtml as esc } from './catalog.js';

const paths = {
  play: '<path d="m9 5 11 7-11 7z"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  timeline: '<path d="M5 4v16m5-12h10M10 16h7"/><circle cx="5" cy="8" r="2"/><circle cx="5" cy="16" r="2"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  bookmark: '<path d="M6 3h12v18l-6-4-6 4z"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  left: '<path d="m15 5-7 7 7 7"/>',
  right: '<path d="m9 5 7 7-7 7"/>',
  expand: '<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v1"/>',
  film: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 3v18M17 3v18M3 8h4m-4 8h4m10-8h4m-4 8h4"/>',
  sound: '<path d="m4 10 4 0 5-5v14l-5-5H4zM17 8a6 6 0 0 1 0 8"/>',
};
const icon = (name, cls = '') => `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.film}</svg>`;
const app = document.querySelector('#app');
const initialHash = location.hash.slice(1);
const savedSeen = getStored('marvel-atlas-seen', []);
const state = { view: ['timeline', 'journey'].includes(initialHash) ? initialHash : 'explore', universe: 'mcu', phase: 'all', query: '', order: 'release', timelineOrder: 'story', timelineUniverse: 'mcu', seen: new Set(Array.isArray(savedSeen) ? savedSeen : []), detail: null, presentation: false, slide: 0, movieIndex: 0, autoplay: false };
let movies = [], assets = {}, deck = [], timer, lastFocus, toastTimeout;
const posterCache = getStored('marvel-atlas-posters-v1', {});
const posterQueue = [];
const pendingPosters = new Set();
let posterActive = 0;

async function init() {
  try {
    const responses = globalThis.MARVEL_ATLAS_DATA || await Promise.all(['movies.json', 'other-movies.json', 'assets.json'].map(file => fetch(`/src/${file}`).then(r => { if (!r.ok) throw new Error(file); return r.json(); })));
    movies = [...responses[0], ...responses[1]].map((m, i) => ({ ...m, _index: i }));
    state.seen = new Set([...state.seen].filter(id => movies.some(movie => movie.id === id)));
    assets = responses[2];
    render();
    if (initialHash.startsWith('movie/')) openMovie(decodeURIComponent(initialHash.slice(6)));
    document.addEventListener('keydown', onKey);
    window.addEventListener('hashchange', () => {
      const hash = location.hash.slice(1);
      if (hash.startsWith('movie/')) { const id = decodeURIComponent(hash.slice(6)); if (state.detail !== id) openMovie(id); }
      else if (['explore', 'timeline', 'journey', ''].includes(hash)) { closeOverlay(false); state.view = hash || 'explore'; render(); }
    });
  } catch (error) {
    app.innerHTML = `<div class="initial-loading"><span class="marvel-logo">MARVEL</span><h1>No pudimos abrir el catálogo.</h1><p>Vuelve a cargar la página para intentarlo de nuevo.</p><button class="button primary" onclick="location.reload()">Volver a cargar</button></div>`;
    console.error('Catalogue loading failed:', error);
  }
}

function header() {
  return `<header class="site-header"><a class="brand" href="#explore" aria-label="Marvel Atlas, inicio"><span class="marvel-logo">MARVEL</span><span class="atlas">ATLAS<span>EL UNIVERSO, EN ORDEN.</span></span></a><nav class="main-nav" aria-label="Navegación principal">${[['explore','Explorar'],['timeline','Línea del tiempo'],['journey','Mi recorrido']].map(([id,label]) => `<button data-view="${id}" class="nav-link ${state.view === id ? 'active' : ''}" ${state.view === id ? 'aria-current="page"' : ''}>${label}${id === 'journey' ? '<span class="tiny-count">'+state.seen.size+'</span>' : ''}</button>`).join('')}</nav><button class="button presentation-trigger" data-action="present">${icon('play')}<span>Modo presentación</span></button></header>`;
}
function hero() {
  const featured = movies.find(m => m.originalTitle === 'Avengers: Infinity War') || movies[0];
  return `<section class="hero" aria-labelledby="hero-title"><div class="hero-art" style="background-image:url('${esc(assets.hero?.url || '')}')"></div><div class="hero-vignette"></div><div class="hero-content"><div class="eyebrow"><span class="red-line"></span> EL MULTIVERSO, A TU ALCANCE</div><h1 id="hero-title">UN UNIVERSO.<br>INFINITAS<br><span>HISTORIAS.</span></h1><p>Todo está conectado. Descubre las películas,<br class="desktop-break"> entiende sus historias y encuentra tu propio orden.</p><div class="hero-actions"><button class="button primary large" data-action="start">${icon('play')}Comenzar el viaje</button><button class="button glass large" data-view="timeline">${icon('timeline')}Ver línea del tiempo</button></div><div class="hero-stats"><div><strong>${movies.length}</strong><span>PELÍCULAS</span></div><div><strong>${universes.length - 1}</strong><span>UNIVERSOS</span></div><div><strong>6</strong><span>FASES DEL MCU</span></div><div class="stat-caption">Un viaje.<br>Muchas formas de vivirlo.</div></div></div><button class="hero-caption" data-movie="${featured.id}"><span class="caption-line"></span><span>HISTORIAS QUE LO CAMBIARON TODO<strong>Avengers: Infinity War <span>2018</span></strong></span>${icon('play')}</button><span class="hero-side-label">EXPLORA. CONECTA. DESCUBRE.</span></section>`;
}
function universeTabs(selected, dataKey = 'universe') {
  return `<div class="universe-tabs" role="group" aria-label="Filtrar por universo">${universes.map(u => `<button class="universe-tab ${selected === u.id ? 'selected' : ''}" data-${dataKey}="${u.id}" aria-pressed="${selected === u.id}">${u.id === 'all' ? icon('globe') : ''}${u.short}${u.id === 'mcu' ? '<span class="pill-small">38</span>' : ''}</button>`).join('')}</div>`;
}
function explorer(journey = false) {
  const list = filterMovies(movies, { ...state, seenOnly: journey, seen: [...state.seen] });
  return `<main id="content" class="catalog-section"><div class="section-heading"><div><div class="eyebrow subtle">${journey ? 'CADA PELÍCULA CUENTA' : 'EL MAPA DE TUS HISTORIAS'}</div><h2>${journey ? 'Tu recorrido por Marvel' : 'Elige tu próximo capítulo'}<span class="red-period">.</span></h2></div>${journey ? `<div class="journey-stat"><strong>${state.seen.size}</strong> / ${movies.length} películas vistas</div>` : `<span class="section-caption">Héroes. Antihéroes. Todo un multiverso.</span>`}</div>${journey ? `<div class="journey-progress"><span style="width:${state.seen.size / movies.length * 100}%"></span></div>` : ''}${universeTabs(state.universe)}<div class="catalog-toolbar"><div class="searchbox">${icon('search')}<input id="movie-search" type="search" placeholder="Busca una película o personaje…" aria-label="Buscar películas o personajes" value="${esc(state.query)}" autocomplete="off"/></div><div class="filter-group">${state.universe === 'mcu' ? `<label class="select-wrap"><span class="sr-only">Fase del MCU</span><select id="phase-select"><option value="all">Todas las fases</option>${[1,2,3,4,5,6].map(n => `<option value="${n}" ${Number(state.phase) === n ? 'selected' : ''}>Fase ${n}</option>`).join('')}</select></label>` : ''}<label class="select-wrap"><span class="sr-only">Ordenar películas</span><select id="sort-select"><option value="release" ${state.order === 'release' ? 'selected' : ''}>Orden de estreno</option><option value="title" ${state.order === 'title' ? 'selected' : ''}>Título: A–Z</option></select></label><span class="result-count" id="result-count">${list.length} películas</span></div></div><div id="movie-grid" class="movie-grid">${grid(list, journey)}</div><div class="catalog-bottom"><span>${icon('info')}Los resúmenes pueden contener spoilers. Tú eliges cuándo ver los detalles.</span><button class="text-button" data-action="sources">Acerca del catálogo</button></div></main>`;
}
function poster(movie, cls = '', eager = false) {
  const asset = findPoster(movie);
  return `<div class="poster ${cls}" style="--poster-color:${esc(movie.color || '#bd3448')}"><div class="poster-fallback"><span>MARVEL ATLAS</span><strong>${esc(movie.title)}</strong><small>${movie.year} · ${esc(universeName(movie.universe))}</small></div><img data-poster="${esc(movie.id)}" ${asset ? `src="${esc(asset)}"` : ''} alt="Póster de ${esc(movie.title)}" loading="${eager ? 'eager' : 'lazy'}" decoding="async" class="${asset ? '' : 'awaiting'}"/></div>`;
}
function findPoster(movie) {
  const map = assets.posters || {};
  return map[movie.id]?.url || Object.values(map).find(a => normalize(a.title || '') === normalize(movie.originalTitle) && (!a.year || a.year === movie.year))?.url || posterCache[movie.id] || '';
}
function universeName(id) { return universes.find(u => u.id === id)?.short || id; }
function grid(list, journey) {
  if (!list.length) return `<div class="empty-state">${icon(journey ? 'bookmark' : 'search')}<h3>${journey && !state.seen.size ? 'Tu historia empieza aquí' : 'No hay películas con estos filtros'}</h3><p>${journey && !state.seen.size ? 'Marca las películas que ya viste. Tu recorrido se guardará en este navegador.' : 'Prueba con otro título, personaje o universo.'}</p><button class="button primary" data-action="${journey && !state.seen.size ? 'explore' : 'clear'}">${journey && !state.seen.size ? 'Explorar películas' : 'Limpiar filtros'}</button></div>`;
  return list.map(m => `<article class="movie-card"><div class="card-visual"><button class="poster-open" data-movie="${esc(m.id)}" aria-label="Ver resumen de ${esc(m.title)}">${poster(m)}<span class="card-overlay"><span class="round-play">${icon('play')}</span><span>Explorar película</span></span></button><span class="universe-badge">${esc(universeName(m.universe))}${m.phase ? ' · F'+m.phase : ''}</span><button class="seen-button ${state.seen.has(m.id) ? 'is-seen' : ''}" data-seen="${esc(m.id)}" aria-label="${state.seen.has(m.id) ? 'Marcar como no vista' : 'Marcar como vista'}: ${esc(m.title)}" aria-pressed="${state.seen.has(m.id)}" title="${state.seen.has(m.id) ? 'Ya la viste' : 'Marcar como vista'}">${icon(state.seen.has(m.id) ? 'check' : 'bookmark')}</button></div><button class="movie-title" data-movie="${esc(m.id)}">${esc(m.title)}</button><div class="movie-meta"><span>${m.year}</span><span class="meta-dot">·</span><span>${m.duration ? m.duration+' min' : esc(m.saga)}</span></div></article>`).join('');
}
function timeline() {
  const selected = universes.find(u => u.id === state.timelineUniverse);
  const list = filterMovies(movies, { universe: state.timelineUniverse, order: state.timelineOrder });
  const groups = state.timelineOrder === 'story' ? narrativeLanes(list) : [{title: 'Las películas, tal como llegaron al cine', items: list}];
  return `<main id="content" class="timeline-page"><div class="page-intro"><div class="eyebrow"><span class="red-line"></span>CADA HISTORIA DEJA UNA HUELLA</div><h1>Todo tiene un <em>comienzo.</em></h1><p>Recorre los acontecimientos que transformaron cada universo.<br>El estreno y el momento de la historia no siempre coinciden.</p></div>${universeTabs(state.timelineUniverse, 'timeline-universe')}<div class="timeline-toolbar"><div class="segmented" role="group" aria-label="Orden de la línea del tiempo"><button data-timeline-order="story" class="${state.timelineOrder === 'story' ? 'active' : ''}" aria-pressed="${state.timelineOrder === 'story'}">${icon('timeline')}Orden de la historia</button><button data-timeline-order="release" class="${state.timelineOrder === 'release' ? 'active' : ''}" aria-pressed="${state.timelineOrder === 'release'}">${icon('film')}Orden de estreno</button></div><span>${list.length} películas · ${esc(selected.name)}</span></div><div class="timeline-note">${icon('info')}<p>${state.timelineOrder === 'story' ? 'Orden narrativo orientativo: seguimos los acontecimientos principales, no cada flashback. Las continuidades alternativas se presentan por separado; no existe una sola cronología para todo Marvel.' : 'Los años corresponden al estreno original. Las películas de un mismo año conservan el orden editorial del catálogo.'}</p></div>${groups.map(group => `<section class="timeline-lane"><h2>${esc(group.title)}</h2><div class="timeline-track">${group.items.map(m => `<article class="timeline-entry"><div class="timeline-year"><span>${state.timelineOrder === 'story' ? esc(m.era) : m.year}</span><i></i></div><button class="timeline-card" data-movie="${esc(m.id)}">${poster(m, 'timeline-poster')}<div><span class="timeline-category">${esc(universeName(m.universe))}${m.phase ? ' / Fase '+m.phase : ''} · Estreno ${m.year}</span><h3>${esc(m.title)}</h3><p>${esc(m.tagline)}</p><span class="timeline-connection">${esc(m.connection)}</span>${m.chronologyNote || m.timelineNote ? `<small>${esc(m.chronologyNote || m.timelineNote)}</small>` : ''}</div><span class="timeline-open">${icon('play')}</span></button></article>`).join('')}</div></section>`).join('')}</main>`;
}
function footer() {
  return `<footer class="site-footer"><a class="footer-brand" href="#explore"><span class="marvel-logo">MARVEL</span><span>ATLAS</span></a><p>Un universo para descubrir. Una historia para conectar.</p><div><button class="text-button" data-action="sources">Fuentes y créditos</button><span>Proyecto fan · Sin afiliación oficial</span></div></footer>`;
}
function render() {
  app.innerHTML = header() + (state.view === 'explore' ? hero() + explorer() : state.view === 'timeline' ? timeline() : explorer(true)) + footer();
  bindPage();
  loadPosters();
}
function bindPage() {
  app.querySelector('#movie-search')?.addEventListener('input', e => { state.query = e.target.value; updateGrid(); });
  app.querySelector('#sort-select')?.addEventListener('change', e => { state.order = e.target.value; updateGrid(); });
  app.querySelector('#phase-select')?.addEventListener('change', e => { state.phase = e.target.value; updateGrid(); });
}
function updateGrid() {
  const list = filterMovies(movies, {...state, seenOnly: state.view === 'journey', seen: [...state.seen]});
  document.querySelector('#movie-grid').innerHTML = grid(list, state.view === 'journey');
  document.querySelector('#result-count').textContent = `${list.length} películas`;
  loadPosters();
}
function navigate(view) {
  state.view = view;
  history.pushState(null, '', '#'+view);
  render();
  window.scrollTo({ top: 0, behavior: 'instant' });
}
document.addEventListener('click', event => {
  const button = event.target.closest('button, a.brand, a.footer-brand');
  if (!button) return;
  if (button.matches('a.brand, a.footer-brand')) { event.preventDefault(); navigate('explore'); }
  if (button.dataset.view) { if (button.dataset.view === 'journey') { state.universe = 'all'; state.phase = 'all'; state.query = ''; } navigate(button.dataset.view); }
  if (button.dataset.universe) { state.universe = button.dataset.universe; state.phase = 'all'; const y = window.scrollY; render(); window.scrollTo({top:y, behavior:'instant'}); }
  if (button.dataset.timelineUniverse) { state.timelineUniverse = button.dataset.timelineUniverse; render(); }
  if (button.dataset.timelineOrder) { state.timelineOrder = button.dataset.timelineOrder; render(); }
  if (button.dataset.movie) openMovie(button.dataset.movie);
  if (button.dataset.seen) toggleSeen(button.dataset.seen);
  if (button.dataset.chapter) { state.slide = Number(button.dataset.chapter); renderPresentation(); resetTimer(); }
  switch(button.dataset.action) {
    case 'start': startPresentation(movies.find(m => m.originalTitle === 'Iron Man')?.id); break;
    case 'present': startPresentation(); break;
    case 'present-film': startPresentation(state.detail); break;
    case 'close': closeOverlay(); break;
    case 'next': advance(1); break;
    case 'prev': advance(-1); break;
    case 'next-film': changeFilm(1); break;
    case 'prev-film': changeFilm(-1); break;
    case 'autoplay': state.autoplay = !state.autoplay; renderPresentation(); resetTimer(); break;
    case 'fullscreen': toggleFullscreen(); break;
    case 'explore': navigate('explore'); break;
    case 'clear': state.query = ''; state.universe = 'all'; state.phase = 'all'; render(); break;
    case 'sources': openSources(); break;
  }
});
function toggleSeen(id) {
  state.seen.has(id) ? state.seen.delete(id) : state.seen.add(id);
  const saved = saveStored('marvel-atlas-seen', [...state.seen]);
  toast(saved ? state.seen.has(id) ? 'Película añadida a tu recorrido' : 'Película retirada de tu recorrido' : 'Cambio aplicado. El navegador no permite guardar el recorrido.');
  const scroll = window.scrollY;
  render(); window.scrollTo({top:scroll, behavior:'instant'});
  document.querySelectorAll(`[data-seen="${CSS.escape(id)}"]`).forEach(button => { button.classList.toggle('is-seen', state.seen.has(id)); button.setAttribute('aria-pressed', state.seen.has(id)); button.innerHTML = icon(state.seen.has(id) ? 'check' : 'bookmark') + (button.classList.contains('detail-seen') ? (state.seen.has(id) ? 'Vista' : 'Marcar como vista') : ''); });
}
function toast(message) {
  const el = document.querySelector('#toast'); el.textContent = message; el.classList.add('visible'); clearTimeout(toastTimeout); toastTimeout = setTimeout(() => el.classList.remove('visible'), 2600);
}
function makeDialog(className) {
  if (!document.querySelector('#overlay')) lastFocus = document.activeElement;
  document.querySelector('#overlay')?.remove();
  const dialog = document.createElement('dialog'); dialog.id = 'overlay'; dialog.className = className;
  dialog.addEventListener('cancel', e => { e.preventDefault(); closeOverlay(); });
  dialog.addEventListener('click', e => { if (e.target === dialog) closeOverlay(); });
  document.body.append(dialog); document.body.classList.add('modal-open'); return dialog;
}
function openMovie(id) {
  const movie = movies.find(m => m.id === id); if (!movie) return;
  clearInterval(timer); state.presentation = false; state.autoplay = false; state.detail = id;
  history.replaceState(null, '', '#movie/'+encodeURIComponent(id));
  const dialog = makeDialog('movie-dialog');
  dialog.innerHTML = `<button class="icon-button close-dialog" data-action="close" aria-label="Cerrar resumen">${icon('close')}</button><div class="detail-art">${poster(movie, '', true)}<div class="detail-poster-footer"><span>${esc(universeName(movie.universe))}</span><span>${movie.year}</span></div></div><div class="detail-content"><div class="eyebrow">${esc(movie.saga)}${movie.phase ? ' · FASE '+movie.phase : ''}</div><h2 id="dialog-title">${esc(movie.title)}</h2><div class="detail-meta"><span>${movie.year}</span>${movie.duration ? '<span>'+movie.duration+' min</span>' : ''}<span>${esc(movie.era)}</span></div><p class="detail-tagline">${esc(movie.tagline)}</p><h3>La historia</h3><p class="synopsis">${esc(movie.synopsis)}</p>${movie.note ? `<p class="content-note">${esc(movie.note)}</p>` : ''}<div class="character-tags">${movie.characters.map(c => '<span>'+esc(c)+'</span>').join('')}</div><details class="spoiler-details"><summary>${icon('info')}Ver momentos clave y conexiones <span>Contiene spoilers</span></summary><h3>Lo que necesitas recordar</h3><ul class="moment-list">${movie.moments.map(m => `<li>${esc(m)}</li>`).join('')}</ul><div class="connection-box"><span>${icon('timeline')} TODO ESTÁ CONECTADO</span><p>${esc(movie.connection)}</p></div></details><div class="detail-actions"><button class="button primary" data-action="present-film">${icon('play')}Ver presentación</button><button class="button secondary detail-seen ${state.seen.has(id) ? 'is-seen' : ''}" data-seen="${esc(id)}" aria-pressed="${state.seen.has(id)}">${icon(state.seen.has(id) ? 'check' : 'bookmark')}${state.seen.has(id) ? 'Vista' : 'Marcar como vista'}</button></div></div>`;
  dialog.setAttribute('aria-labelledby', 'dialog-title'); dialog.showModal(); loadPosters(dialog);
}
function startPresentation(startId) {
  const list = state.view === 'timeline' ? filterMovies(movies, {universe:state.timelineUniverse, order:state.timelineOrder}) : filterMovies(movies, {...state, seenOnly:state.view === 'journey', seen:[...state.seen]});
  deck = list.length ? list : movies;
  if (startId && !deck.some(m => m.id === startId)) deck = movies;
  state.movieIndex = Math.max(0, deck.findIndex(m => m.id === startId));
  state.presentation = true; state.detail = null; state.slide = 0; state.autoplay = false;
  history.replaceState(null, '', '#'+state.view);
  makeDialog('presentation-dialog').showModal(); renderPresentation();
}
function renderPresentation() {
  const movie = deck[state.movieIndex]; if (!movie) return;
  const dialog = document.querySelector('#overlay'); if (!dialog) return;
  const focusedAction = document.activeElement?.dataset?.action;
  const titles = ['La historia', 'Momentos clave', 'La conexión'];
  const picture = findPoster(movie);
  dialog.innerHTML = `<div class="presentation-backdrop" style="background-image:url('${esc(picture)}')"></div><header class="presentation-header"><div class="presentation-brand"><span class="marvel-logo">MARVEL</span><span>ATLAS <small>EN MODO PRESENTACIÓN</small></span></div><div class="presentation-top-actions"><span class="spoiler-badge">Incluye spoilers</span><button class="icon-button" data-action="fullscreen" aria-label="Alternar pantalla completa">${icon('expand')}</button><button class="icon-button" data-action="close" aria-label="Cerrar presentación">${icon('close')}</button></div></header><div class="presentation-body"><div class="presentation-poster">${poster(movie, '', true)}<div class="presentation-poster-meta"><span>${movie.year}</span><span>${esc(universeName(movie.universe))}</span>${movie.duration ? `<span>${movie.duration} min</span>` : ''}</div></div><div class="presentation-copy" aria-live="polite"><div class="eyebrow"><span class="red-line"></span>${esc(movie.saga)}${movie.phase ? ' / FASE '+movie.phase : ''}</div><h1 id="slide-title">${esc(movie.title)}</h1><div class="chapter-tabs">${titles.map((t,i) => `<button data-chapter="${i}" class="${state.slide === i ? 'active' : ''}" aria-pressed="${state.slide === i}">${t}</button>`).join('')}</div><div class="slide-content">${state.slide === 0 ? `<h2>${esc(movie.tagline)}</h2><p>${esc(movie.synopsis)}</p><div class="character-tags">${movie.characters.map(c => '<span>'+esc(c)+'</span>').join('')}</div>` : state.slide === 1 ? `<h2>Lo que cambia la historia.</h2><ul class="presentation-moments">${movie.moments.map(m => `<li>${icon('check')}<span>${esc(m)}</span></li>`).join('')}</ul>` : `<div class="connection-label">${icon('timeline')} LA HISTORIA CONTINÚA</div><h2>Cada final abre un camino.</h2><p>${esc(movie.connection)}</p><div class="era-label"><span>EN LA HISTORIA</span><strong>${esc(movie.era)}</strong></div>`}${movie.note ? '<small class="content-note">'+esc(movie.note)+'</small>' : ''}</div></div></div><footer class="presentation-controls"><div class="film-navigation"><button class="icon-button" data-action="prev-film" aria-label="Película anterior" ${state.movieIndex === 0 ? 'disabled' : ''}>${icon('left')}</button><span>PELÍCULA <strong>${String(state.movieIndex+1).padStart(2,'0')}</strong><span> / ${deck.length}</span></span><button class="icon-button" data-action="next-film" aria-label="Siguiente película" ${state.movieIndex === deck.length-1 ? 'disabled' : ''}>${icon('right')}</button></div><div class="slide-navigation"><button class="icon-button" data-action="prev" aria-label="Diapositiva anterior" ${state.movieIndex === 0 && state.slide === 0 ? 'disabled' : ''}>${icon('left')}</button><span>${state.slide+1} <span>/ 3</span></span><button class="icon-button" data-action="next" aria-label="Siguiente diapositiva" ${state.movieIndex === deck.length-1 && state.slide === 2 ? 'disabled' : ''}>${icon('right')}</button></div><div class="playback"><span class="keyboard-hint">← → Navegar <span>·</span> Esc Salir</span><button class="icon-button ${state.autoplay ? 'playing' : ''}" data-action="autoplay" aria-label="${state.autoplay ? 'Pausar' : 'Reproducir'} automáticamente" aria-pressed="${state.autoplay}">${icon(state.autoplay ? 'pause' : 'play')}</button><span class="autoplay-label">${state.autoplay ? 'AUTO · 15 s' : 'AUTO'}</span></div></footer><div class="slide-progress"><span style="width:${((state.movieIndex*3+state.slide+1)/(deck.length*3))*100}%"></span></div>`;
  dialog.setAttribute('aria-labelledby','slide-title'); loadPosters(dialog);
  if (focusedAction) dialog.querySelector(`[data-action="${CSS.escape(focusedAction)}"]:not(:disabled)`)?.focus();
}
function advance(direction) {
  const next = state.movieIndex*3+state.slide+direction;
  if (next < 0 || next >= deck.length*3) { if (state.autoplay) { state.autoplay=false; clearInterval(timer); renderPresentation(); } return; }
  state.movieIndex = Math.floor(next/3); state.slide = next%3; renderPresentation(); resetTimer();
}
function changeFilm(direction) { const next = state.movieIndex+direction; if (next < 0 || next >= deck.length) return; state.movieIndex = next; state.slide = 0; renderPresentation(); resetTimer(); }
function resetTimer() { clearInterval(timer); if (state.autoplay) timer = setInterval(() => advance(1), 15000); }
async function toggleFullscreen() { try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.querySelector('#overlay').requestFullscreen(); } catch { toast('La pantalla completa no está disponible en este navegador.'); } }
function closeOverlay(updateHash = true) {
  const focusMovie = state.detail;
  clearInterval(timer); state.autoplay = false; state.presentation = false; state.detail = null;
  if (document.fullscreenElement) document.exitFullscreen().catch(()=>{});
  document.querySelector('#overlay')?.remove(); document.body.classList.remove('modal-open');
  if (updateHash) history.replaceState(null, '', '#'+state.view);
  if (lastFocus?.isConnected) lastFocus.focus();
  else if (focusMovie) document.querySelector(`[data-movie="${CSS.escape(focusMovie)}"]`)?.focus();
}
function onKey(event) {
  if (!state.presentation || event.target.matches('input,select,textarea')) return;
  if (event.key === 'ArrowRight') { event.preventDefault(); advance(1); }
  if (event.key === 'ArrowLeft') { event.preventDefault(); advance(-1); }
  if (event.key === ' ') { event.preventDefault(); state.autoplay=!state.autoplay; renderPresentation(); resetTimer(); }
  if (event.key.toLowerCase() === 'f') { event.preventDefault(); toggleFullscreen(); }
}
function openSources() {
  const dialog = makeDialog('sources-dialog');
  const links = [...new Set(movies.flatMap(m => Array.isArray(m.source) ? m.source : [m.source]).filter(v => typeof v === 'string' && v.startsWith('http')))];
  const imageSources = [...new Set([assets.hero?.source,...Object.values(assets.posters||{}).map(a=>a.source)].filter(Boolean))];
  dialog.innerHTML = `<button class="icon-button close-dialog" data-action="close" aria-label="Cerrar créditos">${icon('close')}</button><div class="eyebrow">SOBRE MARVEL ATLAS</div><h2>Historias con contexto.</h2><p>Una guía fan de ${movies.length} largometrajes de Marvel, organizada en ${universes.length-1} grupos editoriales. MCU, X-Men, Spider-Man, Spider-Verse, Sony, otros universos y animación. Los grupos pueden contener varias continuidades independientes.</p><p>El catálogo incluye cine y una selección amplia de largometrajes para vídeo o televisión. No incluye series, cortos, seriales, películas inéditas ni todas las producciones televisivas antiguas. Corte editorial: 30 de noviembre de 2026. Los estrenos futuros no tienen resúmenes inventados.</p><p>La cronología es orientativa. Algunas películas abarcan varios años, futuros alternativos o viajes temporales. Los resúmenes están redactados para esta guía; los detalles argumentales contienen spoilers.</p><h3>Fuentes de las películas</h3><div class="source-links">${links.map(url => `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(decodeURIComponent(url.split('/').filter(Boolean).pop()).replaceAll('_',' '))}</a>`).join('')}</div><h3>Créditos de imágenes</h3><p>Pósteres y fotografías promocionales pertenecen a sus respectivos titulares. Se cargan desde las fuentes enlazadas y Wikimedia; necesitan conexión a Internet. Este sitio no está afiliado a Marvel, Disney, Sony ni sus distribuidores.</p><div class="source-links">${imageSources.map(url=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(new URL(url).hostname)}</a>`).join('')}</div><p>Tu lista de películas vistas se guarda únicamente en este navegador.</p>`;
  dialog.showModal();
}

const observer = new IntersectionObserver(entries => {
  for (const entry of entries) if (entry.isIntersecting) { observer.unobserve(entry.target); resolvePoster(entry.target); }
}, { rootMargin: '350px' });
function loadPosters(root = document) {
  root.querySelectorAll('img[data-poster]').forEach(img => {
    img.addEventListener('error', () => { img.classList.add('awaiting'); if (!img.dataset.retried) { img.dataset.retried='true'; resolvePoster(img, true); } });
    img.addEventListener('load', () => img.classList.remove('awaiting'));
    if (!img.getAttribute('src')) observer.observe(img);
  });
}
function resolvePoster(img, force = false) {
  const movie = movies.find(m => m.id === img.dataset.poster);
  if (!movie || pendingPosters.has(movie.id)) return;
  const url = findPoster(movie);
  if (url && !force) { img.src=url; return; }
  pendingPosters.add(movie.id); posterQueue.push(movie); drainPosters();
}
function drainPosters() {
  while (posterActive < 3 && posterQueue.length) {
    posterActive++;
    const movie = posterQueue.shift();
    fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(movie.wikiTitle || movie.originalTitle)}`, {signal: AbortSignal.timeout(8000)})
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        const url = data?.thumbnail?.source;
        if (!url || !/^https:\/\/upload\.wikimedia\.org\//.test(url)) return;
        posterCache[movie.id] = url; saveStored('marvel-atlas-posters-v1', posterCache);
        document.querySelectorAll(`img[data-poster="${CSS.escape(movie.id)}"]`).forEach(img => { img.src=url; });
      }).catch(()=>{}).finally(() => { posterActive--; drainPosters(); });
  }
}
init();
