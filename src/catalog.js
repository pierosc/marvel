export const universes = [
  { id: 'all', name: 'Todo Marvel', short: 'Todos', color: '#ef3340', description: 'Cada universo tiene una historia que contar.' },
  { id: 'mcu', name: 'Universo Marvel', short: 'MCU', color: '#ef3340', description: 'De una armadura en una cueva a las fronteras del multiverso.' },
  { id: 'xmen', name: 'X-Men', short: 'X-Men', color: '#e9bc51', description: 'Mutantes, futuros alternativos y la lucha por pertenecer.' },
  { id: 'spiderman', name: 'Spider-Man', short: 'Spider-Man', color: '#ed4356', description: 'Las historias de Peter Parker de Sam Raimi y Marc Webb.' },
  { id: 'spiderverse', name: 'Spider-Verse', short: 'Spider-Verse', color: '#bb79ee', description: 'Miles Morales descubre que cualquiera puede llevar la máscara.' },
  { id: 'sony', name: 'Universo Sony', short: 'Sony', color: '#b3bbc9', description: 'Simbiontes, antihéroes y otros rincones del mundo arácnido.' },
  { id: 'classics', name: 'Otros universos', short: 'Clásicos', color: '#f69b59', description: 'Blade, los Cuatro Fantásticos y las adaptaciones independientes.' }
];
const storyOrder = item => item.storyOrder ?? (item.timeKind ? Infinity : item.chronology);
export function normalize(text) { return String(text).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
export function filterMovies(movies, { universe = 'all', query = '', phase = 'all', seenOnly = false, seen = [], order = 'release' } = {}) {
  const q = normalize(query.trim());
  return movies.filter(m => (universe === 'all' || m.universe === universe) && (phase === 'all' || Number(m.phase) === Number(phase)) && (!seenOnly || seen.includes(m.id)) && (!q || normalize([m.title, m.originalTitle, m.saga, ...m.characters].join(' ')).includes(q)))
    .sort((a, b) => order === 'story' ? storyOrder(a) - storyOrder(b) || a.year - b.year : order === 'title' ? a.title.localeCompare(b.title, 'es') : a.year - b.year || a._index - b._index);
}
export function narrativeLanes(movies) {
  const lanes = new Map();
  for (const movie of movies) {
    const alternate = movie.id.includes('fantastic-four') || movie.id.includes('deadpool');
    let key = movie.saga;
    if (movie.timeKind === 'timeless') key = 'AVT · Fuera del calendario';
    else if (movie.timeKind === 'alternate') key = 'Realidades alternativas';
    else if (movie.universe === 'mcu') {
      key = alternate ? movie.saga + ' · ' + (movie.id.includes('fantastic-four') ? 'Tierra alternativa' : 'Ramificaciones') : 'MCU · Historia principal';
    }
    if (!lanes.has(key)) lanes.set(key, []);
    lanes.get(key).push(movie);
  }
  return [...lanes].map(([title, items]) => ({ title, items: items.sort((a, b) => storyOrder(a) - storyOrder(b) || a.year - b.year) }));
}
export function getStored(key, fallback) { try { const value = JSON.parse(localStorage.getItem(key)); return value ?? fallback; } catch { return fallback; } }
export function saveStored(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; } }
export const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
