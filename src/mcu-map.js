import { createElement as h, useEffect, useRef, useState } from 'react';
import { narrativeLanes } from './catalog.js';
import { Crossings } from './mcu-crossings.js';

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
const laneHeight = 82;
const stationUnit = 100;

function ConnectionLines({ movies }) {
  const paths = Object.entries(routes).flatMap(([route, [, color]], laneIndex) => {
    const stops = [];
    movies.forEach((movie, index) => {
      const threads = movieRoutes[movie.id] || [];
      const port = threads.indexOf(route);
      if (port < 0) return;
      const spread = Math.min(36, (threads.length - 1) * 6);
      const offset = threads.length > 1 ? spread * (port / (threads.length - 1) - 0.5) : 0;
      stops.push((index + 0.5) * stationUnit + offset);
    });
    if (!stops.length) return [];

    const y = 13 + laneIndex * 4;
    let d = '';
    if (stops.length === 1) {
      d = 'M ' + stops[0] + ' 0 V ' + (y - 4) + ' Q ' + stops[0] + ' ' + y + ' ' + (stops[0] + 4) + ' ' + y + ' h 8';
    }
    for (let i = 1; i < stops.length; i++) {
      const from = stops[i - 1];
      const to = stops[i];
      d += ' M ' + from + ' 0 C ' + from + ' ' + (y * 0.62) + ' ' + (from + 7) + ' ' + y + ' ' + (from + 15) + ' ' + y +
        ' H ' + (to - 15) + ' C ' + (to - 7) + ' ' + y + ' ' + to + ' ' + (y * 0.62) + ' ' + to + ' 0';
    }
    return h('path', { key: route, stroke: color, d, vectorEffect: 'non-scaling-stroke' });
  });

  return h('svg', {
    className: 'mmap-wires',
    'aria-hidden': true,
    viewBox: '0 0 ' + movies.length * stationUnit + ' ' + laneHeight,
    preserveAspectRatio: 'none'
  }, h('g', { fill: 'none', strokeWidth: 2, strokeLinecap: 'round' }, paths));
}

export function Poster({ movie, poster, index, imageAlt = 'Portada de ' + movie.title }) {
  const sources = [...new Set([poster?.file, poster?.url, poster?.fallbackUrl].filter(Boolean))];
  const [sourceIndex, setSourceIndex] = useState(0);
  const image = useRef(null);
  const source = sources[sourceIndex];

  useEffect(() => {
    if (image.current?.complete && !image.current.naturalWidth) setSourceIndex(sourceIndex + 1);
  }, [source, sourceIndex]);

  return h('span', { className: 'mmap-poster' },
    h('span', { className: 'mmap-initial', 'aria-hidden': true }, movie.title.slice(0, 1)),
    source && h('img', {
      ref: image,
      'data-map-poster': movie.id,
      src: source,
      alt: imageAlt,
      draggable: false,
      width: 56,
      height: 56,
      loading: index < 15 ? 'eager' : 'lazy',
      decoding: 'async',
      referrerPolicy: 'no-referrer',
      onError: () => setSourceIndex(sourceIndex + 1)
    })
  );
}

function Station({ movie, poster, index, previous, group, story, onOpenMovie }) {
  const era = story ? movie.era : String(movie.year);
  const previousEra = previous && (story ? previous.era : String(previous.year));

  return h('div', { className: 'mmap-station' },
    h('button', {
      type: 'button',
      className: 'mmap-stop',
      'data-map-movie': movie.id,
      'data-station-phase': story ? undefined : movie.phase,
      id: !story && !previous ? 'mcu-phase-' + movie.phase : undefined,
      'aria-label': 'Abrir ' + movie.title + ', ' + era + ', ' + group,
      onClick: () => onOpenMovie(movie.id)
    },
      h(Poster, { movie, poster, index }),
      h('span', { className: 'mmap-label' },
        h('strong', null, movie.title),
        h('span', { className: 'mmap-sr' }, era)
      )
    ),
    h('span', { className: 'mmap-period', 'aria-hidden': true },
      era !== previousEra && h('span', null, era),
      !previous && h('small', null, group)
    )
  );
}

function TimelineArrow({ direction, disabled, onStep }) {
  const back = direction < 0;
  return h('button', {
    className: 'mmap-arrow',
    type: 'button',
    'data-map-step': direction,
    'aria-controls': 'mcu-rail',
    'aria-label': (back ? 'Retroceder' : 'Avanzar') + ' por la línea del tiempo',
    disabled,
    onClick: () => onStep(direction)
  }, h('svg', { 'aria-hidden': true, viewBox: '0 0 24 24' },
    h('path', { d: back ? 'M19 12H5m6-6-6 6 6 6' : 'M5 12h14m-6-6 6 6-6 6' })
  ));
}

function TimelineMenu({ story, menuRef, phase, onJump, onOpenMovie, onOpenIndex, onChangeOrder, onFullscreen }) {
  const phaseButtons = phases.map((name, index) =>
    h('button', {
      key: name,
      type: 'button',
      'data-map-phase': index + 1,
      'aria-label': 'Ir a la fase ' + (index + 1) + ', ' + name,
      'aria-current': phase === index + 1 ? 'step' : undefined,
      title: name,
      onClick: () => onJump(index + 1)
    }, index + 1)
  );
  const legend = Object.values(routes).map(([name, color]) =>
    h('li', { key: name }, h('i', { style: { '--route': color } }), name)
  );
  return h('details', { className: 'mmap-menu', ref: menuRef },
    h('summary', { 'aria-label': 'Opciones de la cronología', title: 'Opciones de la cronología' },
      h('svg', { 'aria-hidden': true, viewBox: '0 0 24 24' },
        h('path', { d: 'M3 7h9m4 0h5M3 17h4m4 0h10' }),
        h('circle', { cx: 14, cy: 7, r: 2 }),
        h('circle', { cx: 9, cy: 17, r: 2 })
      )
    ),
    h('div', { className: 'mmap-menu-panel', key: story ? 'story' : 'release' },
      h('button', {
        type: 'button',
        'data-map-order': story ? 'release' : 'story',
        onClick: () => onChangeOrder(story ? 'release' : 'story')
      },
        story ? 'Ver orden de estreno' : 'Ver orden de la historia'
      ),
      !story && h('div', { className: 'mmap-jumps', role: 'group', 'aria-label': 'Ir a una fase' },
        h('span', null, 'Fase'), phaseButtons
      ),
      h('button', { type: 'button', 'data-action': 'index', onClick: () => onOpenIndex() }, 'Buscar película'),
      h('button', { type: 'button', 'data-map-other': '', onClick: () => onOpenIndex('other') }, 'Otros universos'),
      h('label', { className: 'mmap-route-switch' },
        h('input', { type: 'checkbox' }), ' Ver líneas de las franquicias'
      ),
      h('ul', { className: 'mmap-route-key' }, legend),
      h(Crossings, { onOpenMovie }),
      h('button', { type: 'button', 'data-action': 'full', onClick: () => onFullscreen() }, 'Pantalla completa')
    )
  );
}

function positionLabel(rail, stop) {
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
  positionLabel(event.currentTarget, event.target.closest('.mmap-stop'));
}

function useRailControls(railRef, order) {
  const [controls, setControls] = useState({ atStart: true, atEnd: false, phase: 1 });

  useEffect(() => {
    const rail = railRef.current;
    let frame;
    function scheduleUpdate() {
      if (frame !== undefined) return;
      frame = window.requestAnimationFrame(() => {
        frame = undefined;
        const maxOffset = Math.max(0, rail.scrollWidth - rail.clientWidth);
        const atStart = rail.scrollLeft <= 2;
        const atEnd = rail.scrollLeft >= maxOffset - 2;
        const leadingEdge = rail.getBoundingClientRect().left;
        const stops = [...rail.querySelectorAll('[data-station-phase]')];
        const visible = maxOffset > 0 && atEnd ? stops.at(-1) :
          stops.find(station => station.getBoundingClientRect().right > leadingEdge + 15);
        const phase = Number(visible?.dataset.stationPhase) || 1;
        setControls(current => current.atStart === atStart && current.atEnd === atEnd && current.phase === phase
          ? current : { atStart, atEnd, phase });
        rail.querySelectorAll('.mmap-stop:hover, .mmap-stop:focus-visible').forEach(stop => positionLabel(rail, stop));
      });
    }

    rail.addEventListener('scroll', scheduleUpdate, { passive: true });
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(scheduleUpdate);
    if (observer) observer.observe(rail);
    else window.addEventListener('resize', scheduleUpdate);
    scheduleUpdate();
    return () => {
      rail.removeEventListener('scroll', scheduleUpdate);
      if (observer) observer.disconnect();
      else window.removeEventListener('resize', scheduleUpdate);
      if (frame !== undefined) window.cancelAnimationFrame(frame);
    };
  }, [railRef, order]);

  return controls;
}

function slideRail(rail, direction) {
  const stops = [...rail.querySelectorAll('.mmap-station')];
  const left = rail.getBoundingClientRect().left;
  const origins = stops.map(stop => rail.scrollLeft + stop.getBoundingClientRect().left - left);
  const destination = rail.scrollLeft + direction * rail.clientWidth * 0.85;
  const candidates = origins.filter(x => direction > 0 ? x > rail.scrollLeft + 2 : x < rail.scrollLeft - 2);
  const offset = candidates.length ? candidates.reduce((first, second) =>
    Math.abs(second - destination) < Math.abs(first - destination) ? second : first
  ) : destination;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  rail.scrollTo({ left: offset, behavior: reducedMotion ? 'instant' : 'smooth' });
}

function stepFocusedStation(event) {
  if (event.ctrlKey || event.metaKey || event.altKey || !['ArrowRight', 'ArrowLeft'].includes(event.key)) return;
  const station = event.target.closest('.mmap-stop');
  if (!station) return;
  const stops = [...event.currentTarget.querySelectorAll('.mmap-stop')];
  const next = stops[stops.indexOf(station) + (event.key === 'ArrowRight' ? 1 : -1)];
  event.preventDefault();
  next?.focus({ preventScroll: true });
  next?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
}

function closeMenu(menu, restoreFocus) {
  if (!menu?.open) return;
  menu.open = false;
  if (restoreFocus) menu.querySelector('summary')?.focus({ preventScroll: true });
}

export function McuMap({ movies, assets = {}, order = 'release', onOpenMovie, onOpenIndex, onOpenMultiverse, onChangeOrder, onFullscreen }) {
  const railRef = useRef(null);
  const menuRef = useRef(null);
  const { atStart, atEnd, phase } = useRailControls(railRef, order);

  useEffect(() => {
    function closeOutsideMenu(event) {
      const menu = menuRef.current;
      if (!menu?.contains(event.target)) closeMenu(menu, false);
    }
    function closeMenuOnEscape(event) {
      if (event.key === 'Escape' && !document.querySelector('dialog[open]')) closeMenu(menuRef.current, true);
    }
    document.addEventListener('click', closeOutsideMenu);
    document.addEventListener('keydown', closeMenuOnEscape);
    return () => {
      document.removeEventListener('click', closeOutsideMenu);
      document.removeEventListener('keydown', closeMenuOnEscape);
    };
  }, []);

  function menuAction(action) {
    return value => {
      closeMenu(menuRef.current, true);
      action(value);
    };
  }

  function jumpToPhase(number) {
    const station = railRef.current.querySelector('#mcu-phase-' + number);
    station?.scrollIntoView?.({ block: 'nearest', inline: 'start', behavior: 'instant' });
    station?.focus({ preventScroll: true });
  }

  function changeOrder(nextOrder) {
    railRef.current.scrollLeft = 0;
    onChangeOrder(nextOrder);
  }

  const story = order === 'story';
  const released = movies.filter(movie => movie.universe === 'mcu');
  const lanes = story ? narrativeLanes(released) : phases.map((title, index) => ({
    title, items: released.filter(movie => movie.phase === index + 1)
  }));
  const posters = assets.posters || {};
  const ordered = lanes.flatMap(lane => lane.items);
  let index = 0;
  const stations = lanes.flatMap(lane => lane.items.map((movie, indexInLane) => {
    const poster = posters[movie.id] || Object.values(posters).find(entry =>
      entry.title === movie.originalTitle && (!entry.year || entry.year === movie.year)
    );
    return h(Station, {
      key: movie.id,
      movie,
      poster,
      index: index++,
      previous: lane.items[indexInLane - 1],
      group: story ? lane.title : 'Fase ' + movie.phase,
      story,
      onOpenMovie
    });
  }));

  return h('main', { id: 'content', className: 'mmap', tabIndex: -1 },
    h('header', { className: 'mmap-head' },
      h('h1', null, 'Cronología del ', h('b', null, 'MCU')),
      h('div', { className: 'mmap-tools' },
        h('button', { type: 'button', 'data-action': 'multiverse', onClick: onOpenMultiverse }, 'Mapa del multiverso'),
        h(TimelineMenu, {
          story,
          menuRef,
          phase,
          onJump: menuAction(jumpToPhase),
          onOpenMovie: menuAction(onOpenMovie),
          onOpenIndex: menuAction(onOpenIndex),
          onChangeOrder: menuAction(changeOrder),
          onFullscreen: menuAction(onFullscreen)
        })
      )
    ),
    h('section', { className: 'mmap-stage', 'aria-label': story ? 'Orden de la historia, por continuidad' : 'Orden de estreno' },
      h(TimelineArrow, { direction: -1, disabled: atStart, onStep: direction => slideRail(railRef.current, direction) }),
      h('div', {
        ref: railRef,
        id: 'mcu-rail',
        className: 'mmap-rail',
        tabIndex: 0,
        role: 'region',
        'aria-label': 'Línea del tiempo. Selecciona una portada para abrir el resumen.',
        onPointerOver: positionEventLabel,
        onFocus: positionEventLabel,
        onKeyDown: stepFocusedStation
      }, h('div', { className: 'mmap-track' }, h(ConnectionLines, { movies: ordered }), stations)),
      h(TimelineArrow, { direction: 1, disabled: atEnd, onStep: direction => slideRail(railRef.current, direction) })
    )
  );
}
