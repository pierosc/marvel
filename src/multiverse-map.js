import { createElement as h, useEffect, useRef, useState } from 'react';
import { Poster } from './mcu-map.js';
import { multiverseEdges, multiverseLanes, multiverseNodes } from './multiverse-data.js';

const width = 1280;
const height = 535;
const crossoverId = 'no-way-home';
const doomsdayId = 'avengers-doomsday';
const nodeById = new Map(multiverseNodes.map(node => [node.id, node]));
const laneById = new Map(multiverseLanes.map(lane => [lane.id, lane]));
const mainSpiderLanes = new Set(['raimi', 'webb', 'mcu-spider']);
const doomsdayArrivals = new Map([
  ['days-of-future-past', -90], ['multiverse-madness', -52], ['deadpool-wolverine', -14],
  ['endgame', 22], ['wakanda-forever', 60], ['thunderbolts', 101], ['fantastic-four-first-steps', 151]
]);

const icons = {
  left: 'M19 12H5m6-6-6 6 6 6',
  right: 'M5 12h14m-6-6 6 6-6 6',
  expand: 'M8 4H4v4m12-4h4v4M4 16v4h4m12-4h4v-4',
  index: 'M4 6h3m3 0h10M4 12h3m3 0h10M4 18h3m3 0h10',
  timeline: 'M3 12h18M7 9v6m5-6v6m5-6v6',
  jump: 'M5 19 19 5m-8 0h8v8'
};

function Icon({ name }) {
  return h('svg', {
    'aria-hidden': true, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
    strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round'
  }, h('path', { d: icons[name] }));
}

const statusLabels = {
  continuity: 'Continuidad',
  crossover: 'Cruce en pantalla',
  announced: 'Conexión anunciada',
  context: 'Contexto'
};

function routeColor(node) {
  return laneById.get(node.lane)?.color || '#f8cd7b';
}

function edgePath(from, to) {
  if (from.y === to.y) return 'M ' + from.x + ' ' + from.y + ' H ' + to.x;

  // Approach the shared station from distinct angles so the routes remain distinguishable.
  const arrivalOffset = to.id === doomsdayId ? doomsdayArrivals.get(from.id) || 0 :
    to.id === crossoverId ? (from.y - to.y) * 0.26 : 0;
  const distance = to.x - from.x;
  const exitX = from.x + distance * 0.53;
  const arrivalX = to.x - Math.min(156, distance * 0.53);
  const exitY = from.y - (to.id === doomsdayId && from.y > 400 ? 37 : 0);
  return 'M ' + from.x + ' ' + from.y + ' C ' + exitX + ' ' + exitY +
    ' ' + arrivalX + ' ' + (to.y + arrivalOffset) + ' ' + to.x + ' ' + to.y;
}

function Connections() {
  return h('svg', {
    className: 'mv-connections',
    'aria-hidden': true,
    viewBox: '0 0 ' + width + ' ' + height,
    preserveAspectRatio: 'none'
  }, multiverseEdges.map(edge => {
    const from = nodeById.get(edge.from);
    const to = nodeById.get(edge.to);
    return h('path', {
      key: edge.from + ':' + edge.to,
      d: edgePath(from, to),
      'data-from': edge.from,
      'data-to': edge.to,
      'data-kind': edge.kind,
      stroke: routeColor(from.id === crossoverId ? to : from),
      vectorEffect: 'non-scaling-stroke'
    });
  }));
}

function LaneLabels() {
  return multiverseLanes.filter(lane => Number.isFinite(lane.y)).map(lane =>
    h('div', {
      className: 'mv-lane',
      key: lane.id,
      'data-lane': lane.id,
      style: { top: lane.y / height * 100 + '%', '--lane-color': lane.color }
    },
      h('strong', null, lane.label),
      lane.subtitle && h('span', null, lane.subtitle)
    )
  );
}

function MapNode({ node, movie, poster, index, onSelect }) {
  const title = movie?.title || node.label;
  const label = node.label || title;
  const milestone = node.id === crossoverId ? 'crossover' : node.status;
  return h('button', {
    type: 'button',
    className: 'mv-node',
    style: {
      left: node.x / width * 100 + '%',
      top: node.y / height * 100 + '%',
      '--lane-color': routeColor(node)
    },
    'data-map-movie': movie?.id,
    'data-multiverse-node': node.id,
    'data-lane': node.lane,
    'data-milestone': milestone,
    'aria-label': 'Abrir ' + title + (node.year ? ', ' + node.year : ''),
    onClick: () => onSelect(node, movie)
  },
    h('span', { className: 'mv-node-circle' }, h(Poster, { movie: movie || { id: node.id, title }, poster, index })),
    h('span', { className: 'mv-node-caption' },
      h('strong', null, label),
      node.year && h('small', null, node.year,
        (node.lane === 'fantastic-four' || node.id === 'brand-new-day') && ' · ' + laneById.get(node.lane).label
      )
    )
  );
}

function Legend() {
  const present = new Set(multiverseEdges.map(edge => edge.kind));
  return h('ul', { className: 'mv-legend', 'aria-label': 'Tipos de conexión' },
    Object.entries(statusLabels).filter(([kind]) => present.has(kind)).map(([kind, label]) =>
      h('li', { key: kind }, h('i', { 'data-kind': kind, 'aria-hidden': true }), label)
    )
  );
}

function Milestone({ node, detailRef, onOpenMovie, children }) {
  return h('article', {
    className: 'mv-detail',
    'data-milestone': node.status || 'crossover',
    style: { '--lane-color': routeColor(node) }
  },
    h('p', { className: 'mv-detail-type' }, statusLabels[node.status || 'crossover']),
    h('h2', { ref: detailRef, tabIndex: -1 }, node.label),
    h('p', null, node.summary),
    children,
    (onOpenMovie || node.source) && h('div', { className: 'mv-detail-actions' },
      onOpenMovie && h('button', { type: 'button', onClick: onOpenMovie },
        'Ver resumen', h(Icon, { name: 'right' })
      ),
      node.source && h('a', {
        href: node.source, target: '_blank', rel: 'noopener noreferrer', 'aria-label': 'Fuente de ' + node.label
      },
        'Ver fuente', h(Icon, { name: 'jump' })
      )
    )
  );
}

function DoomsdayConnections({ onOpenMovie }) {
  const connections = multiverseEdges.filter(edge => edge.to === doomsdayId);
  return h('ul', { className: 'mv-incoming', 'aria-label': 'Películas que preparan Doomsday' },
    connections.map(edge => {
      const node = nodeById.get(edge.from);
      return h('li', { key: edge.from, style: { '--lane-color': routeColor(node) } },
        h('button', { type: 'button', onClick: () => onOpenMovie(filmId(node)) }, node.label),
        h('span', null, edge.label)
      );
    })
  );
}

function focusNode(rail, id) {
  const node = rail.querySelector('[data-multiverse-node="' + id + '"]');
  if (!node) return;
  node.scrollIntoView?.({ block: 'nearest', inline: 'center', behavior: 'instant' });
  node.focus({ preventScroll: true });
}

function moveNodeFocus(event) {
  const direction = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
  if (!direction || event.altKey || event.ctrlKey || event.metaKey) return;
  const selected = event.target.closest('[data-multiverse-node]');
  if (!selected) return;
  const id = selected.dataset.multiverseNode;
  const related = multiverseEdges.find(edge => direction > 0 ? edge.from === id : edge.to === id);
  if (!related) return;
  event.preventDefault();
  focusNode(event.currentTarget, direction > 0 ? related.to : related.from);
}

function useScrollControls(railRef) {
  const [canScroll, setCanScroll] = useState({ left: false, right: true });
  useEffect(() => {
    const rail = railRef.current;
    function update() {
      const left = rail.scrollLeft > 2;
      const right = rail.scrollLeft + rail.clientWidth < rail.scrollWidth - 2;
      setCanScroll(current => current.left === left && current.right === right ? current : { left, right });
    }
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update);
    observer?.observe(rail);
    if (!observer) window.addEventListener('resize', update);
    rail.addEventListener('scroll', update, { passive: true });
    update();
    return () => {
      observer?.disconnect();
      if (!observer) window.removeEventListener('resize', update);
      rail.removeEventListener('scroll', update);
    };
  }, [railRef]);
  return canScroll;
}

function filmId(node) {
  return node.movieId || node.id;
}

function routeFilms(node) {
  const lane = node.id === crossoverId ? 'mcu-spider' : node.lane;
  if (!mainSpiderLanes.has(lane)) return undefined;
  return multiverseNodes.filter(stop => stop.lane === lane || stop.id === crossoverId)
    .sort((a, b) => a.x - b.x).map(filmId);
}

export function MultiverseMap({ movies, assets = {}, onOpenMovie, onOpenIndex, onOpenTimeline, onFullscreen }) {
  const rail = useRef(null);
  const doomsdayDetail = useRef(null);
  const canScroll = useScrollControls(rail);
  const movieById = new Map(movies.map(movie => [movie.id, movie]));
  const posters = assets.posters || {};

  function scrollMap(direction) {
    const viewport = rail.current;
    viewport.scrollTo({
      left: viewport.scrollLeft + direction * viewport.clientWidth * 0.75,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
    });
  }

  function handleSelection(node, movie) {
    if (movie) {
      onOpenMovie(movie.id, routeFilms(node));
    } else if (node.id === doomsdayId) {
      doomsdayDetail.current?.scrollIntoView?.({ block: 'center' });
      doomsdayDetail.current?.focus({ preventScroll: true });
    }
  }

  return h('main', { id: 'content', className: 'multiverse-map', tabIndex: -1 },
    h('header', { className: 'mv-header' },
      h('div', { className: 'mv-header-inner' },
        h('div', { className: 'brand' }, h('b', null, 'MARVEL'), h('span', null, 'ATLAS')),
        h('nav', { className: 'mv-navigation', 'aria-label': 'Navegación principal' },
          h('button', { type: 'button', 'data-action': 'timeline', onClick: onOpenTimeline },
            h(Icon, { name: 'timeline' }), h('span', null, 'Cronología del MCU')
          ),
          h('button', { type: 'button', 'data-action': 'index', onClick: () => onOpenIndex() },
            h(Icon, { name: 'index' }), h('span', null, 'Índice')
          ),
          h('button', { type: 'button', 'data-action': 'full', 'aria-label': 'Pantalla completa', title: 'Pantalla completa', onClick: onFullscreen },
            h(Icon, { name: 'expand' })
          )
        )
      )
    ),
    h('div', { className: 'mv-shell' },
      h('div', { className: 'mv-intro' },
        h('div', null,
          h('h1', { id: 'mv-title' }, 'Mapa del multiverso'),
          h('p', null, 'Recorre las películas de cada universo y descubre dónde se cruzan.')
        ),
        h('div', { className: 'mv-shortcuts', role: 'group', 'aria-label': 'Ir a un punto del mapa' },
          h('button', { type: 'button', 'data-multiverse-jump': 'no-way-home', onClick: () => focusNode(rail.current, crossoverId) },
            'No Way Home', h(Icon, { name: 'jump' })
          ),
          h('button', { type: 'button', 'data-multiverse-jump': 'doomsday', onClick: () => focusNode(rail.current, doomsdayId) },
            'Doomsday', h(Icon, { name: 'jump' })
          )
        )
      ),
      h('section', { className: 'mv-panel', 'aria-label': 'Rutas de Marvel' },
        h('div', { className: 'mv-panel-bar' },
          h(Legend),
          h('div', { className: 'mv-scroll' },
            h('button', {
              type: 'button', 'aria-label': 'Desplazar mapa a la izquierda', 'aria-controls': 'mcu-rail',
              disabled: !canScroll.left, onClick: () => scrollMap(-1)
            }, h(Icon, { name: 'left' })),
            h('button', {
              type: 'button', 'aria-label': 'Desplazar mapa a la derecha', 'aria-controls': 'mcu-rail',
              disabled: !canScroll.right, onClick: () => scrollMap(1)
            }, h(Icon, { name: 'right' }))
          )
        ),
        h('div', {
          id: 'mcu-rail', className: 'mv-viewport', ref: rail, role: 'region', tabIndex: 0, onKeyDown: moveNodeFocus,
          'aria-label': 'Mapa desplazable del multiverso',
          'aria-describedby': 'mv-map-hint'
        },
          h('div', { className: 'mv-graph' },
            h(Connections),
            h(LaneLabels),
            multiverseNodes.map((node, index) => {
              const id = filmId(node);
              return h(MapNode, {
                key: node.id, node, index, movie: movieById.get(id), poster: posters[id], onSelect: handleSelection
              });
            })
          )
        ),
        h('div', { className: 'mv-panel-foot', id: 'mv-map-hint' },
          h('span', null, 'Los años indican el estreno.'),
          h('span', { className: 'mv-open-hint' }, 'Selecciona una portada para abrir su ficha.'),
          h('span', { className: 'mv-swipe-hint' }, 'Desliza para recorrer el mapa.')
        )
      ),
      h('section', { className: 'mv-details', 'aria-label': 'Cruce de Spider-Man y estreno anunciado' },
        h(Milestone, {
          node: nodeById.get(crossoverId),
          onOpenMovie: () => onOpenMovie(crossoverId, routeFilms(nodeById.get(crossoverId)))
        }),
        h(Milestone, { node: nodeById.get(doomsdayId), detailRef: doomsdayDetail },
          h(DoomsdayConnections, { onOpenMovie })
        )
      )
    )
  );
}
