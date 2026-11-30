import { createElement as h, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Poster } from './mcu-map.js';
import { createMultiverseGraph } from './multiverse-data.js';
import { useMapDrag } from './use-map-drag.js';
import { useMapZoom } from './use-map-zoom.js';

const crossoverId = 'no-way-home';
const doomsdayId = 'avengers-doomsday';
const mainSpiderLanes = new Set(['raimi', 'webb', 'mcu-spider']);
const statusLabels = {
  continuity: 'Continuidad',
  crossover: 'Cruce en pantalla',
  announced: 'Conexión anunciada',
  context: 'Contexto'
};
const directions = {
  left: { x: -1, y: 0, label: 'Desplazar a la izquierda' },
  up: { x: 0, y: -1, label: 'Desplazar hacia arriba' },
  down: { x: 0, y: 1, label: 'Desplazar hacia abajo' },
  right: { x: 1, y: 0, label: 'Desplazar a la derecha' }
};
const icons = {
  left: 'M19 12H5m6-6-6 6 6 6',
  up: 'M12 19V5m-6 6 6-6 6 6',
  down: 'M12 5v14m-6-6 6 6 6-6',
  right: 'M5 12h14m-6-6 6 6-6 6',
  routes: 'M4 6h4m3 0h9M4 12h11m3 0h2M4 18h7m3 0h6',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  fit: 'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
  close: 'm6 6 12 12M6 18 18 6',
  external: 'M5 19 19 5m-8 0h8v8'
};

function Icon({ name }) {
  return h('svg', {
    'aria-hidden': true, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
    strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round'
  }, h('path', { d: icons[name] }));
}

function laneColor(graph, node) {
  return graph.laneById.get(node.lane)?.color || '#f8cd7b';
}

function doomsdayArrival(graph, from, to) {
  const index = graph.doomsdaySources.indexOf(from.id);
  return (index - (graph.doomsdaySources.length - 1) / 2) * 37 +
    Math.sign(from.y - to.y) * 12;
}

function edgePath(graph, from, to) {
  if (from.y === to.y) return 'M ' + from.x + ' ' + from.y + ' H ' + to.x;
  if (Math.abs(from.x - to.x) < 50) {
    // Use the gap beside the column so a crossover never reads as a stop at an intervening poster.
    const difference = to.y - from.y;
    const bend = Math.sign(difference) * Math.min(32, Math.abs(difference) / 3);
    const stagger = Math.round(Math.abs(difference) / 112) % 3 * 12;
    const corridor = Math.max(from.x, to.x) + 58 + stagger;
    return 'M ' + from.x + ' ' + from.y + ' C ' + ((from.x + corridor) / 2) + ' ' + from.y +
      ' ' + corridor + ' ' + from.y + ' ' + corridor + ' ' + (from.y + bend) +
      ' V ' + (to.y - bend) + ' C ' + corridor + ' ' + to.y + ' ' + ((to.x + corridor) / 2) + ' ' + to.y +
      ' ' + to.x + ' ' + to.y;
  }

  // Approach the shared stations at different angles so the routes remain distinguishable.
  const arrivalOffset = to.id === doomsdayId ? doomsdayArrival(graph, from, to) :
    to.id === crossoverId ? (from.y - to.y) * 0.24 : 0;
  const distance = to.x - from.x;
  const exitX = from.x + distance * 0.54;
  const arrivalX = to.x - Math.sign(distance) * Math.min(175, Math.abs(distance) * 0.52);
  return 'M ' + from.x + ' ' + from.y + ' C ' + exitX + ' ' + from.y +
    ' ' + arrivalX + ' ' + (to.y + arrivalOffset) + ' ' + to.x + ' ' + to.y;
}

function Connections({ graph }) {
  return h('svg', {
    className: 'mv-connections', 'aria-hidden': true,
    viewBox: '0 0 ' + graph.width + ' ' + graph.height
  }, graph.edges.map(edge => {
    const from = graph.nodeById.get(edge.from);
    const to = graph.nodeById.get(edge.to);
    return h('path', {
      key: edge.from + ':' + edge.to,
      d: edgePath(graph, from, to),
      'data-from': edge.from, 'data-to': edge.to, 'data-kind': edge.kind,
      stroke: laneColor(graph, from.id === crossoverId ? to : from),
      vectorEffect: 'non-scaling-stroke'
    });
  }));
}

function TimeAxis({ ticks }) {
  return h('div', { className: 'mv-time-axis', 'aria-hidden': true },
    h('span', { className: 'mv-axis-heading' }, 'Tiempo de la historia'),
    ticks.map(tick => h('span', {
      key: tick.label, className: 'mv-time-tick', style: { left: tick.x },
      'data-time-kind': tick.kind, 'data-time-break': tick.breakBefore ? '' : undefined
    }, tick.label))
  );
}

function LaneLabels({ graph }) {
  return graph.lanes.map(lane =>
    h('div', { className: 'mv-lane-row', key: lane.id, style: { top: lane.y } },
      h('div', { className: 'mv-lane', 'data-lane': lane.id, style: { '--lane-color': lane.color } },
        h('strong', null, lane.label),
        lane.summary && h('span', { className: 'mv-lane-summary' }, lane.summary)
      )
    )
  );
}

function MapNode({ graph, node, movie, poster, scenes, index, onSelect }) {
  const label = node.label || movie?.title;
  const title = movie?.title || label;
  const date = node.timeLabel ?? node.year;
  const series = movie?.kind === 'series';
  const milestone = node.id === crossoverId ? 'crossover' : node.status;
  const photos = !poster && scenes?.filter(scene => scene.url && scene.source);
  const image = poster || (photos?.length ? { url: photos[0].url, fallbackUrl: photos[1]?.url } : undefined);
  return h('button', {
    type: 'button',
    className: 'mv-node',
    style: { left: node.x, top: node.y, '--lane-color': laneColor(graph, node) },
    'data-map-movie': movie?.id,
    'data-multiverse-node': node.id,
    'data-media-kind': movie ? (series ? 'series' : 'film') : undefined,
    'data-time-kind': node.timeKind,
    'data-story-time': node.timeYear,
    'data-lane': node.lane,
    'data-milestone': milestone,
    'aria-haspopup': node.id === doomsdayId ? 'dialog' : undefined,
    'aria-label': 'Abrir ' + title + (series ? ', serie' : '') + (date ? ', ' + date : ''),
    title,
    onClick: () => onSelect(node, movie)
  },
    h('span', { className: 'mv-node-circle' },
      h(Poster, { movie: movie || { id: node.id, title }, poster: image, index, imageAlt: photos?.[0]?.caption })
    ),
    h('span', { className: 'mv-node-caption' },
      h('strong', null, label),
      date && h('small', { className: 'mv-date-label' }, date, series && h('span', { className: 'mv-series-tag' }, ' · Serie'))
    )
  );
}

function Legend({ graph }) {
  const present = new Set(graph.edges.map(edge => edge.kind));
  return h('ul', { className: 'mv-legend', 'aria-label': 'Tipos de conexión' },
    Object.entries(statusLabels).filter(([kind]) => present.has(kind)).map(([kind, label]) =>
      h('li', { key: kind }, h('i', { 'data-kind': kind, 'aria-hidden': true }), label)
    )
  );
}

function ZoomControls({ zoom, minimumZoom, maximumZoom, zoomIn, zoomOut, fitToView }) {
  return h('div', { className: 'mv-zoom', role: 'group', 'aria-label': 'Zoom del mapa' },
    h('button', {
      type: 'button', 'data-zoom-action': 'out', 'aria-label': 'Alejar mapa', title: 'Alejar mapa',
      'aria-controls': 'mcu-rail', onClick: zoomOut, disabled: zoom <= minimumZoom + 0.0001
    }, h(Icon, { name: 'minus' })),
    h('span', { className: 'mv-zoom-value', title: 'Nivel de zoom' }, Math.max(1, Math.round(zoom * 100)) + '%'),
    h('button', {
      type: 'button', 'data-zoom-action': 'in', 'aria-label': 'Acercar mapa', title: 'Acercar mapa',
      'aria-controls': 'mcu-rail', onClick: zoomIn, disabled: zoom >= maximumZoom - 0.0001
    }, h(Icon, { name: 'plus' })),
    h('button', {
      type: 'button', 'data-zoom-action': 'fit', 'aria-label': 'Ver mapa completo', title: 'Ver mapa completo',
      'aria-controls': 'mcu-rail', onClick: fitToView
    }, h(Icon, { name: 'fit' }))
  );
}

function Tools({ graph, menu, scrollable, zoomControls, onPan, onLane, onJump, onIndex, onTimeline, onFullscreen }) {
  return h('div', { className: 'mv-hud' },
    h('div', { className: 'mv-pan', role: 'group', 'aria-label': 'Mover el mapa' },
      Object.entries(directions).map(([name, direction]) =>
        h('button', {
          key: name, type: 'button', 'aria-label': direction.label, title: direction.label,
          'aria-controls': 'mcu-rail', disabled: !scrollable[name], onClick: () => onPan(direction)
        }, h(Icon, { name }))
      )
    ),
    h(ZoomControls, zoomControls),
    h('details', { className: 'mv-tools', ref: menu },
      h('summary', { 'aria-label': 'Rutas y opciones del mapa' }, h(Icon, { name: 'routes' }), 'Rutas'),
      h('div', { className: 'mv-tools-panel' },
        h('p', { className: 'mv-tools-help' },
          'Arrastra el mapa para moverte y usa la rueda o los controles de zoom. El eje indica los años de la historia.'
        ),
        h('div', { className: 'mv-milestone-jumps', role: 'group', 'aria-label': 'Encuentros' },
          h('button', { type: 'button', 'data-multiverse-jump': crossoverId, onClick: () => onJump(crossoverId) }, 'No Way Home'),
          h('button', { type: 'button', 'data-multiverse-jump': 'doomsday', onClick: () => onJump(doomsdayId) }, 'Doomsday')
        ),
        h('div', { className: 'mv-actions', role: 'group', 'aria-label': 'Más opciones' },
          h('button', { type: 'button', 'data-action': 'index', onClick: onIndex }, 'Índice'),
          h('button', { type: 'button', 'data-action': 'timeline', onClick: onTimeline }, 'Cronología del MCU'),
          h('button', { type: 'button', 'data-action': 'full', onClick: onFullscreen }, 'Pantalla completa')
        ),
        h(Legend, { graph }),
        h('ul', { className: 'mv-route-menu', 'aria-label': 'Ir a una ruta' },
          graph.lanes.map(lane =>
            h('li', { key: lane.id },
              h('button', {
                type: 'button', 'data-multiverse-lane-jump': lane.id, onClick: () => onLane(lane)
              }, h('i', { 'aria-hidden': true, style: { '--lane-color': lane.color } }), lane.label)
            )
          )
        )
      )
    )
  );
}

function DoomsdayDialog({ graph, onClose, onSelect }) {
  const dialog = useRef(null);
  const node = graph.nodeById.get(doomsdayId);
  const connections = graph.edges.filter(edge => edge.to === doomsdayId);
  useLayoutEffect(() => {
    const element = dialog.current;
    if (!element.open) {
      if (element.showModal) element.showModal();
      else element.setAttribute('open', '');
    }
  }, []);

  function close() {
    if (dialog.current.close) dialog.current.close();
    else onClose();
  }

  return h('dialog', {
    className: 'mv-doomsday-dialog', ref: dialog, onClose,
    'aria-labelledby': 'mv-doomsday-title'
  },
    h('div', { className: 'mv-doomsday-heading' },
      h('div', null,
        h('p', { className: 'mv-detail-type' }, statusLabels[node.status]),
        h('h2', { id: 'mv-doomsday-title' }, node.label)
      ),
      h('button', { className: 'mv-close', type: 'button', 'aria-label': 'Cerrar', onClick: close },
        h(Icon, { name: 'close' })
      )
    ),
    h('p', null, node.summary),
    h('ul', { className: 'mv-incoming', 'aria-label': 'Historias que preparan Doomsday' },
      connections.map(edge => {
        const from = graph.nodeById.get(edge.from);
        return h('li', { key: edge.from, style: { '--lane-color': laneColor(graph, from) } },
          h('button', {
            type: 'button',
            onClick: () => {
              close();
              onSelect(from);
            }
          }, from.label),
          h('span', null, edge.label || statusLabels[edge.kind])
        );
      })
    ),
    node.source && h('a', { href: node.source, target: '_blank', rel: 'noopener noreferrer' },
      'Fuente oficial', h(Icon, { name: 'external' })
    )
  );
}

function focusNode(rail, id) {
  const node = rail.querySelector('[data-multiverse-node="' + id + '"]');
  node?.scrollIntoView?.({ block: 'center', inline: 'center', behavior: 'instant' });
  node?.focus({ preventScroll: true });
}

function moveNodeFocus(event, graph) {
  if (!event.key.startsWith('Arrow') || event.altKey || event.ctrlKey || event.metaKey) return;
  const direction = directions[event.key.slice(5).toLowerCase()];
  const selected = event.target.closest('[data-multiverse-node]');
  if (!direction || !selected) return;

  const node = graph.nodeById.get(selected.dataset.multiverseNode);
  const edge = direction.x && graph.edges.find(connection =>
    direction.x > 0 ? connection.from === node.id : connection.to === node.id
  );
  let target = edge && (direction.x > 0 ? edge.to : edge.from);
  if (!target) {
    let best = Infinity;
    for (const candidate of graph.nodes) {
      const deltaX = candidate.x - node.x;
      const deltaY = candidate.y - node.y;
      const advance = deltaX * direction.x + deltaY * direction.y;
      if (advance < 12) continue;
      const transverse = deltaY * direction.x + deltaX * direction.y;
      const distance = advance + Math.abs(transverse) * 2.4;
      if (distance < best) {
        best = distance;
        target = candidate.id;
      }
    }
  }
  if (!target) return;
  event.preventDefault();
  focusNode(event.currentTarget, target);
}

function useScrollControls(railRef, stageRef) {
  const [canScroll, setCanScroll] = useState({ left: false, up: false, down: true, right: true });
  useEffect(() => {
    const rail = railRef.current;
    function update() {
      const next = {
        left: rail.scrollLeft > 2,
        up: rail.scrollTop > 2,
        right: rail.scrollLeft + rail.clientWidth < rail.scrollWidth - 2,
        down: rail.scrollTop + rail.clientHeight < rail.scrollHeight - 2
      };
      setCanScroll(current => Object.keys(next).every(key => next[key] === current[key]) ? current : next);
    }
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update);
    observer?.observe(rail);
    if (observer && stageRef.current) observer.observe(stageRef.current);
    if (!observer) window.addEventListener('resize', update);
    rail.addEventListener('scroll', update, { passive: true });
    update();
    return () => {
      observer?.disconnect();
      if (!observer) window.removeEventListener('resize', update);
      rail.removeEventListener('scroll', update);
    };
  }, [railRef, stageRef]);
  return canScroll;
}

const filmId = node => node.movieId || node.id;

function routeFilms(graph, node) {
  return graph.nodes
    .filter(stop => stop.id !== doomsdayId &&
      (stop.lane === node.lane || (stop.id === crossoverId && mainSpiderLanes.has(node.lane))))
    .sort((first, second) => first.x - second.x)
    .map(filmId);
}

function indexGraph(movies) {
  const graph = createMultiverseGraph(movies);
  const nodeById = new Map(graph.nodes.map(node => [node.id, node]));
  return {
    ...graph,
    nodeById,
    laneById: new Map(graph.lanes.map(lane => [lane.id, lane])),
    movieById: new Map(movies.map(movie => [movie.id, movie])),
    doomsdaySources: graph.edges.filter(edge => edge.to === doomsdayId).map(edge => edge.from)
      .sort((first, second) => nodeById.get(first).y - nodeById.get(second).y)
  };
}

export function MultiverseMap({ movies, assets = {}, stills = {}, hasSavedPosition, initialZoom, onOpenMovie, onOpenIndex, onOpenTimeline, onFullscreen }) {
  const rail = useRef(null);
  const stage = useRef(null);
  const content = useRef(null);
  const menu = useRef(null);
  const initialized = useRef(false);
  const dragHandlers = useMapDrag();
  const graph = useMemo(() => indexGraph(movies), [movies]);
  const zoomControls = useMapZoom({ viewportRef: rail, contentRef: content, width: graph.width, height: graph.height, initialZoom });
  const { zoom } = zoomControls;
  const canScroll = useScrollControls(rail, stage);
  const [showDoomsday, setShowDoomsday] = useState(false);
  const posters = assets.posters || {};

  useLayoutEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    if (hasSavedPosition) return;

    const viewport = rail.current;
    const narrow = viewport.clientWidth > 0 && viewport.clientWidth < 680;
    const start = narrow ? graph.initialFocusX - viewport.clientWidth * 0.52 : graph.initialX;
    viewport.scrollLeft = Math.max(0, start * zoom || 0);
  }, [graph.initialFocusX, graph.initialX, hasSavedPosition, zoom]);

  useEffect(() => {
    function closeOutside(event) {
      const tools = menu.current;
      if (tools.open && !tools.contains(event.target)) tools.open = false;
    }
    function closeWithEscape(event) {
      if (event.key !== 'Escape' || !menu.current.open || document.querySelector('dialog[open]')) return;
      menu.current.open = false;
      menu.current.querySelector('summary').focus({ preventScroll: true });
    }
    document.addEventListener('click', closeOutside);
    document.addEventListener('keydown', closeWithEscape);
    return () => {
      document.removeEventListener('click', closeOutside);
      document.removeEventListener('keydown', closeWithEscape);
    };
  }, []);

  function fromMenu(action) {
    return value => {
      menu.current.open = false;
      menu.current.querySelector('summary').focus({ preventScroll: true });
      action(value);
    };
  }

  function moveMap(direction) {
    const viewport = rail.current;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
    viewport.scrollTo({
      left: viewport.scrollLeft + direction.x * viewport.clientWidth * 0.72,
      top: viewport.scrollTop + direction.y * viewport.clientHeight * 0.72,
      behavior: motion
    });
  }

  function jumpToLane(lane) {
    const viewport = rail.current;
    const firstX = Math.min(...graph.nodes.filter(node => node.lane === lane.id).map(node => node.x));
    const lead = Math.min(360, viewport.clientWidth * 0.56);
    const viewportRect = viewport.getBoundingClientRect();
    const contentRect = content.current.getBoundingClientRect();
    viewport.scrollTo({
      left: viewport.scrollLeft + contentRect.left - viewportRect.left + firstX * zoom - lead,
      top: viewport.scrollTop + contentRect.top - viewportRect.top + lane.y * zoom - viewport.clientHeight * 0.32,
      behavior: 'instant'
    });
    viewport.focus({ preventScroll: true });
  }

  function selectNode(node, movie) {
    if (movie) onOpenMovie(movie.id, routeFilms(graph, node));
    else if (node.id === doomsdayId) setShowDoomsday(true);
  }

  return h('main', { id: 'content', className: 'multiverse-map', tabIndex: -1, 'aria-label': 'Mapa del multiverso' },
    h(Tools, {
      graph, menu, scrollable: canScroll, zoomControls, onPan: moveMap,
      onLane: fromMenu(jumpToLane), onJump: fromMenu(id => focusNode(rail.current, id)),
      onIndex: fromMenu(() => onOpenIndex()),
      onTimeline: fromMenu(() => onOpenTimeline()), onFullscreen: fromMenu(() => onFullscreen())
    }),
    h('div', {
      id: 'mcu-rail', className: 'mv-viewport', ref: rail, role: 'region', tabIndex: 0,
      ...dragHandlers,
      onKeyDown: event => moveNodeFocus(event, graph),
      style: { '--mv-zoom': zoom },
      'data-zoom': zoom,
      'data-zoom-detail': zoom < 0.4 ? 'overview' : zoom < 0.7 ? 'compact' : 'full',
      'aria-label': 'Mapa desplazable de películas y series',
      'aria-describedby': 'mv-map-hint'
    },
      h('span', { className: 'mv-screenreader', id: 'mv-map-hint' },
        'El eje horizontal muestra el tiempo de la historia. Arrastra el mapa o usa las flechas para moverte. Usa la rueda o los controles para cambiar el zoom. Pulsa Intro sobre un título para abrir su ficha.'
      ),
      h('div', { className: 'mv-stage', ref: stage },
        h('div', { className: 'mv-graph', ref: content, style: { width: graph.width, height: graph.height, zoom } },
          h(TimeAxis, { ticks: graph.ticks || [] }),
          h('div', { className: 'mv-lane-surface', 'aria-hidden': true }),
          h('div', { className: 'mv-time-grid', 'aria-hidden': true },
            (graph.ticks || []).map(tick => h('i', {
              key: tick.label, style: { left: tick.x }, 'data-time-kind': tick.kind,
              'data-decade': tick.kind === 'year' && Number(tick.label) % 10 === 0 ? '' : undefined
            }))
          ),
          h(Connections, { graph }),
          h(LaneLabels, { graph }),
          graph.nodes.map((node, index) => {
            const id = filmId(node);
            return h(MapNode, {
              key: node.id, graph, node, index, movie: graph.movieById.get(id),
              poster: posters[id], scenes: stills[id], onSelect: selectNode
            });
          })
        )
      )
    ),
    showDoomsday && h(DoomsdayDialog, {
      graph, onClose: () => setShowDoomsday(false),
      onSelect: node => {
        focusNode(rail.current, node.id);
        selectNode(node, graph.movieById.get(filmId(node)));
      }
    })
  );
}
