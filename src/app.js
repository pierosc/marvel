import { createElement as h, Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { getStored, narrativeLanes, saveStored } from './catalog.js';
import { chapters, Film } from './film.js';
import { GuideIndex } from './guide-index.js';
import { McuMap } from './mcu-map.js';

const title = 'Cronología del MCU | Marvel Atlas';
const storageKey = 'marvel-atlas-seen';
const focus = element => element?.focus({ preventScroll: true });
const mapHash = order => order === 'story' ? '#timeline/story' : '#timeline';

function readRoute(hash, films, current) {
  const [section, id, part] = hash.slice(1).split('/');
  const order = section === 'timeline' ? (id === 'story' ? 'story' : 'release') : current.order;
  const movie = section === 'movie' && films.find(film => film.id === id);
  if (!movie) return { ...current, order, filmIndex: -1 };

  const deck = current.deck.some(film => film.id === id)
    ? current.deck
    : films.filter(film => film.universe === movie.universe);
  const requested = Number(part);
  const chapter = Number.isInteger(requested) && requested >= 1 && requested <= chapters.length ? requested - 1 : 0;
  return { order, deck, filmIndex: deck.findIndex(film => film.id === id), chapter };
}

async function fullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    document.querySelector('#toast').textContent = 'La pantalla completa no está disponible en esta ventana.';
  }
}

export function App({ dataset, initialHash = '' }) {
  const [mcu, other, assets = {}, stills = {}] = dataset;
  const films = useMemo(() => [...mcu, ...other].map((film, index) => ({ ...film, _index: index })), [mcu, other]);
  const [view, setView] = useState(() => readRoute(initialHash, films, {
    order: 'release', deck: films.filter(film => film.universe === 'mcu'), filmIndex: -1, chapter: 0
  }));
  const [notes, setNotes] = useState(false);
  const [seen, setSeen] = useState([]);
  const [guide, setGuide] = useState(null);
  const guideTrigger = useRef(null);
  const mapPosition = useRef({ scrollY: 0, offset: null, movieId: null });
  const pendingFocus = useRef(null);
  const { order, deck, filmIndex, chapter } = view;
  const movie = deck[filmIndex];

  useEffect(() => {
    const saved = getStored(storageKey, []);
    if (Array.isArray(saved)) setSeen(saved);
    // The server renders the release map. Resolve deep links after hydration.
    if (location.hash !== initialHash) setView(current => readRoute(location.hash, films, current));
  }, [films, initialHash]);

  useEffect(() => {
    function handleHashChange() {
      const next = readRoute(location.hash, films, view);
      if (next.filmIndex < 0) pendingFocus.current = { restoreMap: true };
      setView(next);
    }
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [films, view]);

  useLayoutEffect(() => {
    document.title = movie ? movie.title + ' · ' + chapters[chapter] + ' | Marvel Atlas' : title;
    const pending = pendingFocus.current;
    pendingFocus.current = null;
    if (pending?.restoreMap) {
      const { scrollY, offset, movieId } = mapPosition.current;
      const rail = document.querySelector('#mcu-rail');
      const station = movieId && rail && [...rail.querySelectorAll('[data-map-movie]')]
        .find(element => element.dataset.mapMovie === movieId);
      if (rail && offset !== null) rail.scrollLeft = offset;
      else station?.scrollIntoView?.({ block: 'nearest', inline: 'center' });
      window.scrollTo({ top: scrollY, behavior: 'instant' });
      focus(station);
    } else if (pending?.filmTitle) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      focus(document.querySelector('#film-title'));
    } else if (pending?.selector) {
      focus(document.querySelector(pending.selector));
    } else if (pending?.trigger?.isConnected) {
      focus(pending.trigger);
    }
  }, [view, movie, chapter, guide]);

  function navigate(nextDeck, index, part, selector) {
    if (!nextDeck[index] || !chapters[part]) return;
    const wasMap = !movie;
    const hash = '#movie/' + nextDeck[index].id + '/' + (part + 1);
    if (wasMap) history.pushState(null, '', hash);
    else history.replaceState(null, '', hash);
    if (wasMap) pendingFocus.current = { filmTitle: true };
    else if (selector) pendingFocus.current = { selector };
    setView({ order, deck: nextDeck, filmIndex: index, chapter: part });
  }

  function advance(direction, control) {
    const target = filmIndex * chapters.length + chapter + direction;
    if (target < 0 || target >= deck.length * chapters.length) return;
    const selector = control ? '[data-action="' + control + '"]:not(:disabled)' : undefined;
    navigate(deck, Math.floor(target / chapters.length), target % chapters.length, selector);
  }

  useEffect(() => {
    function handleKeyDown(event) {
      if (guide || event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey ||
          event.target.matches?.('input,select,textarea')) return;
      if (movie && (event.key === 'ArrowRight' || event.key === 'ArrowLeft')) {
        event.preventDefault();
        advance(event.key === 'ArrowRight' ? 1 : -1);
      }
      if (event.key.toLowerCase() === 'f') fullscreen();
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  });

  function rememberMapPosition(movieId) {
    mapPosition.current = {
      scrollY: window.scrollY,
      offset: document.querySelector('#mcu-rail')?.scrollLeft ?? null,
      movieId
    };
  }

  function openMapFilm(id) {
    const selected = films.find(film => film.id === id);
    if (!selected) return;
    rememberMapPosition(id);
    const universe = films.filter(film => film.universe === selected.universe);
    const nextDeck = order === 'story' && selected.universe === 'mcu'
      ? narrativeLanes(universe).flatMap(lane => lane.items)
      : universe;
    setNotes(false);
    navigate(nextDeck, nextDeck.findIndex(film => film.id === id), 0);
  }

  function returnToMap() {
    if (!mapPosition.current.movieId) mapPosition.current.movieId = movie.id;
    history.pushState(null, '', mapHash(order));
    pendingFocus.current = { restoreMap: true };
    setView({ ...view, filmIndex: -1 });
  }

  function changeOrder(nextOrder) {
    history.replaceState(null, '', mapHash(nextOrder));
    mapPosition.current = { ...mapPosition.current, offset: 0, movieId: null };
    pendingFocus.current = { selector: '.mmap-menu > summary' };
    setView({ ...view, order: nextOrder });
  }

  function openGuide(scope) {
    guideTrigger.current = document.activeElement;
    setGuide(scope === 'other' ? films.filter(film => film.universe !== 'mcu') : films);
  }

  function closeGuide() {
    pendingFocus.current = { trigger: guideTrigger.current };
    guideTrigger.current = null;
    setGuide(null);
  }

  function selectGuideMovie(id, orderedMovies) {
    closeGuide();
    if (!movie) rememberMapPosition(id);
    setNotes(false);
    navigate(orderedMovies, orderedMovies.findIndex(film => film.id === id), 0);
  }

  function toggleSeen(id) {
    const next = seen.includes(id) ? seen.filter(existing => existing !== id) : [...seen, id];
    setSeen(next);
    saveStored(storageKey, next);
  }

  const page = movie
    ? h(Film, {
      movie, filmIndex, count: deck.length, chapter, stills: stills[movie.id], mapUrl: mapHash(order),
      notes, seen: seen.includes(movie.id), onTimeline: returnToMap, onIndex: openGuide,
      onFullscreen: fullscreen, onAdvance: advance, onToggleNotes: () => setNotes(current => !current),
      onToggleSeen: () => toggleSeen(movie.id),
      onChapter: part => navigate(deck, filmIndex, part, '[data-part="' + part + '"]')
    })
    : h(McuMap, {
      key: order, movies: films, assets, order, onOpenMovie: openMapFilm,
      onOpenIndex: openGuide, onChangeOrder: changeOrder, onFullscreen: fullscreen
    });

  return h(Fragment, null, page, guide && h(GuideIndex, {
    movies: guide, activeId: movie?.id, seen, onSelect: selectGuideMovie, onClose: closeGuide
  }));
}
