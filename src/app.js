import { createElement as h, Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { getStored, narrativeLanes, saveStored } from './catalog.js';
import { chapters, Film } from './film.js';
import { GuideIndex } from './guide-index.js';
import { McuMap } from './mcu-map.js';
import { MultiverseMap } from './multiverse-map.js';
import { storyDate } from './narrative-time.js';

const titles = {
  multiverse: 'Mapa del multiverso | Marvel Atlas',
  release: 'Cronología del MCU | Marvel Atlas',
  story: 'Cronología del MCU | Marvel Atlas'
};
const storageKey = 'marvel-atlas-seen';
const focus = element => element?.focus({ preventScroll: true });
const mapHashes = { multiverse: '#multiverse', release: '#timeline', story: '#timeline/story' };
const startPosition = { scrollY: 0, offset: null, scrollTop: 0, movieId: null, zoom: 1 };
const noSeries = [];
const isSeries = title => title.kind === 'series';

function readRoute(hash, films, current, savedMap) {
  const [section, id, part] = hash.slice(1).split('/');
  let order = current.order;
  if (section === 'timeline') order = id === 'story' ? 'story' : 'release';
  if (!section || section === 'multiverse') order = 'multiverse';
  const movie = (section === 'movie' || section === 'series') && films.find(film => film.id === id);
  if (!movie) return { ...current, order, filmIndex: -1 };
  if (savedMap === 'multiverse' || savedMap === 'release' || savedMap === 'story') order = savedMap;

  const deck = current.deck.some(film => film.id === id)
    ? current.deck
    : films.filter(film => film.universe === movie.universe && isSeries(film) === isSeries(movie));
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
  const [mcu, other, assets = {}, stills = {}, series = noSeries] = dataset;
  const films = useMemo(() => [...mcu, ...other, ...series].map((film, index) => {
    const date = storyDate(film);
    return { ...film, _index: index, era: date.timeLabel, storyOrder: date.order, timeKind: date.timeKind };
  }), [mcu, other, series]);
  const featureFilms = useMemo(() => films.filter(film => !isSeries(film)), [films]);
  const [view, setView] = useState(() => readRoute(initialHash, films, {
    order: 'multiverse', deck: featureFilms.filter(film => film.universe === 'mcu'), filmIndex: -1, chapter: 0
  }));
  const [notes, setNotes] = useState(false);
  const [seen, setSeen] = useState([]);
  const [guide, setGuide] = useState(null);
  const [selectedPriority, setSelectedPriority] = useState(null);
  const [routeView, setRouteView] = useState(() => ({ selectedLane: null, collapsedGroups: new Set() }));
  const guideTrigger = useRef(null);
  const mapPositions = useRef({});
  const pendingFocus = useRef(null);
  const { order, deck, filmIndex, chapter } = view;
  const movie = deck[filmIndex];

  useEffect(() => {
    const saved = getStored(storageKey, []);
    if (Array.isArray(saved)) setSeen(saved);
    // The server renders the multiverse map. Resolve deep links after hydration.
    const savedMap = history.state?.marvelAtlasMap;
    if (location.hash !== initialHash || savedMap) {
      setView(current => readRoute(location.hash, films, current, savedMap));
    }
  }, [films, initialHash]);

  useEffect(() => {
    function handleHashChange() {
      if (location.hash === '#content') return;
      const next = readRoute(location.hash, films, view, history.state?.marvelAtlasMap);
      if (next.filmIndex < 0) pendingFocus.current = { restoreMap: true };
      setView(next);
    }
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [films, view]);

  useLayoutEffect(() => {
    document.title = movie ? movie.title + ' · ' + chapters[chapter] + ' | Marvel Atlas' : titles[order];
    const pending = pendingFocus.current;
    pendingFocus.current = null;
    if (pending?.restoreMap) {
      const { scrollY, offset, scrollTop, movieId } = mapPositions.current[order] || startPosition;
      const rail = document.querySelector('#mcu-rail');
      const station = movieId && rail && [...rail.querySelectorAll('[data-map-movie]')]
        .find(element => element.dataset.mapMovie === movieId);
      if (rail && offset !== null) {
        rail.scrollLeft = offset;
        rail.scrollTop = scrollTop;
      } else {
        station?.scrollIntoView?.({ block: 'nearest', inline: 'center' });
      }
      window.scrollTo({ top: scrollY, behavior: 'instant' });
      focus(station || document.querySelector('#content'));
    } else if (pending?.filmTitle) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      focus(document.querySelector('#film-title'));
    } else if (pending?.selector) {
      focus(document.querySelector(pending.selector));
    } else if (pending?.trigger?.isConnected) {
      focus(pending.trigger);
    }
  }, [view, movie, chapter, guide, order]);

  function navigate(nextDeck, index, part, selector) {
    if (!nextDeck[index] || !chapters[part]) return;
    const wasMap = !movie;
    const media = nextDeck[index];
    const hash = (isSeries(media) ? '#series/' : '#movie/') + media.id + '/' + (part + 1);
    const entry = { marvelAtlasMap: order };
    if (wasMap) history.pushState(entry, '', hash);
    else history.replaceState(entry, '', hash);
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
    const rail = document.querySelector('#mcu-rail');
    const zoom = order === 'multiverse' ? Number(rail?.dataset.zoom) : startPosition.zoom;
    mapPositions.current[order] = {
      scrollY: window.scrollY,
      offset: rail?.scrollLeft ?? null,
      scrollTop: rail?.scrollTop ?? 0,
      movieId,
      zoom: Number.isFinite(zoom) && zoom > 0 ? zoom : startPosition.zoom
    };
  }

  function openMapFilm(id, routeIds) {
    const selected = films.find(film => film.id === id);
    if (!selected) return;
    rememberMapPosition(id);
    const universe = films.filter(film => film.universe === selected.universe && isSeries(film) === isSeries(selected));
    const route = routeIds?.map(movieId => films.find(film => film.id === movieId)).filter(Boolean);
    const defaultDeck = order === 'story' && selected.universe === 'mcu'
      ? narrativeLanes(universe).flatMap(lane => lane.items)
      : universe;
    const nextDeck = route?.includes(selected) ? route : defaultDeck;
    setNotes(false);
    navigate(nextDeck, nextDeck.findIndex(film => film.id === id), 0);
  }

  function returnToMap() {
    if (!mapPositions.current[order]?.movieId) {
      mapPositions.current[order] = { ...(mapPositions.current[order] || startPosition), movieId: movie.id };
    }
    history.pushState(null, '', mapHashes[order]);
    pendingFocus.current = { restoreMap: true };
    setView({ ...view, filmIndex: -1 });
  }

  function changeOrder(nextOrder) {
    history.replaceState(null, '', mapHashes[nextOrder]);
    mapPositions.current[nextOrder] = { ...startPosition, scrollY: window.scrollY, offset: 0 };
    pendingFocus.current = { selector: '.mmap-menu > summary' };
    setView({ ...view, order: nextOrder });
  }

  function switchMap(nextOrder) {
    rememberMapPosition();
    history.pushState(null, '', mapHashes[nextOrder]);
    pendingFocus.current = { restoreMap: true };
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

  const map = order === 'multiverse'
    ? h(MultiverseMap, {
      movies: films, assets, stills, hasSavedPosition: Boolean(mapPositions.current.multiverse),
      initialZoom: mapPositions.current.multiverse?.zoom ?? startPosition.zoom,
      selectedPriority, onPriorityChange: setSelectedPriority,
      routeView, onRouteViewChange: setRouteView,
      onOpenMovie: openMapFilm, onOpenIndex: openGuide,
      onOpenTimeline: () => switchMap('release'), onFullscreen: fullscreen
    })
    : h(McuMap, {
      key: order, movies: featureFilms, assets, order, onOpenMovie: openMapFilm, onOpenIndex: openGuide,
      onOpenMultiverse: () => switchMap('multiverse'), onChangeOrder: changeOrder, onFullscreen: fullscreen
    });

  const page = movie
    ? h(Film, {
      movie, filmIndex, count: deck.length, chapter, stills: stills[movie.id], mapUrl: mapHashes[order],
      poster: assets.posters?.[movie.id], nextIsSeries: Boolean(deck[filmIndex + 1] && isSeries(deck[filmIndex + 1])),
      notes, seen: seen.includes(movie.id), onTimeline: returnToMap, onIndex: openGuide,
      onFullscreen: fullscreen, onAdvance: advance, onToggleNotes: () => setNotes(current => !current),
      onToggleSeen: () => toggleSeen(movie.id),
      onChapter: part => navigate(deck, filmIndex, part, '[data-part="' + part + '"]')
    })
    : map;

  return h(Fragment, null, page, guide && h(GuideIndex, {
    movies: guide, activeId: movie?.id, seen, onSelect: selectGuideMovie, onClose: closeGuide
  }));
}
