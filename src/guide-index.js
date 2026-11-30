import { createElement as h, Fragment, useLayoutEffect, useRef, useState } from 'react';
import { universes, filterMovies, narrativeLanes } from './catalog.js';

const guideIndexStyles = `
.guide-index {
  --ink:#201f20; --sub:#585652; --paper:#fffdf8; --rule:#d9d4c9; --accent:#ab1734;
  box-sizing:border-box; width:min(740px,calc(100vw - 36px)); height:min(85dvh,850px);
  max-width:none; max-height:none; padding:0; border:1px solid var(--rule);
  border-radius:12px; color:var(--ink); background:var(--paper); color-scheme:light;
  box-shadow:0 22px 80px #1115; font:400 16px/1.45 "DM Sans",Arial,sans-serif;
}
.guide-index *{box-sizing:border-box}
.guide-index::backdrop{background:#15151ac9;backdrop-filter:blur(5px)}
.guide-index[open]{display:flex;flex-direction:column;overflow:hidden}
.guide-index .gi-header{display:flex;align-items:center;justify-content:space-between;padding:24px 28px 12px;gap:12px}
.guide-index h2,.guide-index h3,.guide-index p{margin:0}
.guide-index h2,.guide-index h3,.guide-index .gi-title{font-family:"Barlow Condensed","Arial Narrow",Arial,sans-serif}
.guide-index h2{font-size:clamp(30px,4vw,44px);font-weight:700;line-height:1.05;letter-spacing:-.025em}
.guide-index h3{font-size:22px;font-weight:650;line-height:1.2}
.guide-index button,.guide-index input,.guide-index select{font:inherit;color:inherit}
.guide-index button{cursor:pointer;min-height:40px}
.guide-index button,.guide-index input,.guide-index select{border-radius:4px}
.guide-index :is(button,input,select):focus-visible{outline:3px solid var(--accent);outline-offset:2px}
.guide-index .gi-close{background:transparent;border:1px solid var(--rule);width:40px;font-size:26px;line-height:1}
.guide-index .gi-controls{padding:4px 28px 16px;border-bottom:1px solid var(--rule)}
.guide-index .gi-tabs{display:flex;gap:20px;border-bottom:1px solid var(--rule);margin-bottom:16px}
.guide-index .gi-tabs button{color:var(--sub);border:0;border-radius:0;border-bottom:3px solid transparent;background:none;padding:6px 0;font-weight:600}
.guide-index .gi-tabs button[aria-pressed=true]{border-color:var(--accent);color:var(--accent)}
.guide-index .gi-filters{display:grid;grid-template-columns:minmax(150px,1.5fr) minmax(132px,1fr);gap:10px}
.guide-index .gi-control{display:grid;gap:4px;font-size:13px;font-weight:650;color:var(--sub)}
.guide-index .gi-filters :is(input,select),.guide-index .gi-order select{border:1px solid var(--rule);background:white;width:100%;max-width:100%;min-height:40px;padding:6px 10px;font-size:15px;color:var(--ink);font-weight:400}
.guide-index .gi-options{display:flex;align-items:center;justify-content:space-between;gap:8px 16px;flex-wrap:wrap;margin-top:10px}
.guide-index .gi-seen,.guide-index .gi-order{display:inline-flex;align-items:center;gap:7px;font-size:13px;color:var(--sub)}
.guide-index .gi-order select{width:auto;font-size:13px;min-height:34px}
.guide-index .gi-options [hidden]{display:none}
.guide-index .gi-seen input{accent-color:var(--accent);margin:0;width:16px;height:16px}
.guide-index .gi-count{font-size:13px;color:var(--sub)}
.guide-index .gi-results{padding:12px 28px 24px;overflow:auto;min-height:0;overscroll-behavior:contain;scrollbar-gutter:stable}
.guide-index .gi-group{margin:18px 0 26px}
.guide-index .gi-group h3{padding:0 0 9px;color:var(--accent)}
.guide-index .gi-row{width:100%;text-align:left;display:grid;grid-template-columns:3.2em 1fr auto;gap:12px;align-items:center;padding:12px 4px;color:var(--ink);background:transparent;border:0;border-top:1px solid var(--rule);border-radius:0}
.guide-index .gi-row:hover,.guide-index .gi-row:focus-visible{background:#f2eee5}
.guide-index .gi-row[aria-current=true]{border-left:3px solid var(--accent);padding-left:8px;background:#f7eae6}
.guide-index .gi-row .gi-year{font-variant-numeric:tabular-nums;font-size:14px;color:var(--sub)}
.guide-index .gi-row .gi-title{display:block;font-size:22px;font-weight:650;line-height:1.18}
.guide-index .gi-row .gi-meta{display:block;font-size:13px;color:var(--sub);margin-top:4px}
.guide-index .gi-row .gi-current{font-size:12px;color:var(--accent);font-weight:700}
.guide-index .gi-blurb{font-size:14px;color:var(--sub);margin:8px 0 18px}
.guide-index .gi-timeline{padding-left:18px;border-left:1px solid var(--rule);margin-left:5px}
.guide-index .gi-timeline .gi-row{position:relative;display:block;padding:12px 6px}
.guide-index .gi-timeline .gi-row::before{content:"";position:absolute;left:-23px;top:19px;width:8px;height:8px;border-radius:50%;background:var(--accent);box-shadow:0 0 0 4px var(--paper)}
.guide-index .gi-timeline .gi-year{font-weight:650;color:var(--accent);display:block;margin-bottom:5px}
.guide-index .gi-timeline .gi-title{display:inline}
.guide-index .gi-timeline .gi-current{margin-left:9px}
.guide-index .gi-connection{display:block;margin-top:6px;font-size:14px;color:var(--sub);line-height:1.55}
.guide-index .gi-empty{padding:32px 4px;text-align:center}
.guide-index .gi-reset{margin-top:12px;padding:6px 14px;background:white;border:1px solid var(--rule)}
@media(max-width:560px){
  .guide-index{width:calc(100vw - 12px);height:92dvh}
  .guide-index .gi-header{padding:18px 16px 8px}
  .guide-index .gi-controls{padding:0 16px 12px}
  .guide-index .gi-results{padding:4px 16px 20px}
  .guide-index .gi-filters{grid-template-columns:minmax(0,1.3fr) minmax(100px,1fr)}
  .guide-index .gi-row{gap:7px;grid-template-columns:2.5em 1fr auto}
}
@media(max-height:520px){
  .guide-index[open]{height:96dvh;overflow:auto;display:block}
  .guide-index .gi-results{overflow:visible}
}
`;

const universeNames = new Map(universes.map(universe => [universe.id, universe.name]));
const modes = [
  ['index', 'Índice de títulos'],
  ['timeline', 'Línea del tiempo']
];

function MovieRow({ movie, current, story, timeline, onSelect }) {
  const title = h('span', { className: 'gi-title' }, movie.title);
  const badge = current && h('span', { className: 'gi-current' }, 'En pantalla');

  return h('button', {
    className: 'gi-row', type: 'button', 'data-gi-movie': movie.id, 'aria-current': current || undefined,
    onClick: () => onSelect(movie.id)
  },
  h('span', { className: 'gi-year' }, story ? movie.era : movie.year),
  timeline
    ? h(Fragment, null, title, badge, h('span', { className: 'gi-connection' }, movie.connection))
    : h(Fragment, null,
      h('span', null, title, h('span', { className: 'gi-meta' },
        universeNames.get(movie.universe), movie.kind === 'series' ? ' · Serie' : '')),
      badge
    ));
}

export function GuideIndex({ movies, activeId, seen, onClose, onSelect, initialTab = 'index' }) {
  const dialog = useRef(null);
  const activeTab = useRef(null);
  const results = useRef(null);
  const [tab, setTab] = useState(initialTab === 'timeline' ? 'timeline' : 'index');
  const [universe, setUniverse] = useState(() => tab === 'timeline'
    ? movies.find(movie => movie.id === activeId)?.universe ?? 'all'
    : 'all');
  const [query, setQuery] = useState('');
  const [seenOnly, setSeenOnly] = useState(false);
  const [order, setOrder] = useState('story');

  const availableUniverses = universes.filter(entry =>
    entry.id === 'all' || movies.some(movie => movie.universe === entry.id)
  );
  const timeline = tab === 'timeline';
  const story = timeline && order === 'story';
  const filtered = filterMovies(movies, { query, universe, seenOnly, seen, order: story ? 'story' : 'release' });
  const groups = story ? narrativeLanes(filtered) : [{ title: 'Estrenos', items: filtered }];
  const orderedMovies = timeline ? groups.flatMap(group => group.items) : filtered;

  useLayoutEffect(() => {
    const element = dialog.current;
    element.showModal();
    activeTab.current.focus({ preventScroll: true });
    return () => {
      if (element.open) element.close();
    };
  }, []);

  useLayoutEffect(() => {
    results.current.scrollTop = 0;
  }, [tab, query, universe, seenOnly, order]);

  const row = movie => h(MovieRow, {
    key: movie.id, movie, current: movie.id === activeId, story, timeline,
    onSelect: id => onSelect(id, orderedMovies)
  });

  function reset() {
    setQuery('');
    setUniverse('all');
    setSeenOnly(false);
  }

  function clickBackdrop(event) {
    if (event.target !== event.currentTarget) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) onClose();
  }

  const list = filtered.length === 0
    ? h('div', { className: 'gi-empty' },
      h('p', null, 'Ningún título coincide con los filtros.'),
      h('button', { type: 'button', className: 'gi-reset', 'data-gi-reset': '', onClick: reset }, 'Limpiar filtros'))
    : timeline
      ? h(Fragment, null,
        h('p', { className: 'gi-blurb' }, story
          ? 'Cada recorrido sigue los acontecimientos principales de su continuidad. Incluye spoilers.'
          : 'Año de estreno de cada película o serie. Las conexiones incluyen spoilers.'),
        groups.map(group => h('section', { className: 'gi-group', key: group.title },
          h('h3', null, group.title),
          h('div', { className: 'gi-timeline' }, group.items.map(row)))))
      : filtered.map(row);

  return h('dialog', {
    ref: dialog, className: 'guide-index', 'aria-labelledby': 'gi-heading', onClose, onClick: clickBackdrop,
    onCancel: event => { event.preventDefault(); onClose(); },
    onKeyDown: event => event.stopPropagation()
  },
  h('style', null, guideIndexStyles),
  h('div', { className: 'gi-header' },
    h('h2', { id: 'gi-heading' }, 'Guía de la presentación'),
    h('button', {
      type: 'button', className: 'gi-close', 'aria-label': 'Cerrar índice', 'data-gi-close': '', onClick: onClose
    }, '×')
  ),
  h('div', { className: 'gi-controls' },
    h('div', { className: 'gi-tabs', role: 'group', 'aria-label': 'Vista de la guía' },
      modes.map(([mode, label]) => h('button', {
        key: mode, ref: mode === tab ? activeTab : undefined, type: 'button', 'data-gi-tab': mode,
        'aria-pressed': mode === tab, onClick: () => setTab(mode)
      }, label))
    ),
    h('div', { className: 'gi-filters' },
      h('label', { className: 'gi-control' }, 'Buscar', h('input', {
        type: 'search', 'data-gi-search': '', placeholder: 'Título o personaje', autoComplete: 'off',
        value: query, onChange: event => setQuery(event.target.value)
      })),
      h('label', { className: 'gi-control' }, 'Universo', h('select', {
        'data-gi-universe': '', value: universe, onChange: event => setUniverse(event.target.value)
      }, availableUniverses.map(entry => h('option', { key: entry.id, value: entry.id }, entry.name))))
    ),
    h('div', { className: 'gi-options' },
      h('label', { className: 'gi-seen' },
        h('input', {
          type: 'checkbox', 'data-gi-seen': '', checked: seenOnly, onChange: event => setSeenOnly(event.target.checked)
        }), 'Solo vistas'
      ),
      h('label', { className: 'gi-order', 'data-gi-order-label': '', hidden: !timeline }, 'Orden',
        h('select', { 'data-gi-order': '', value: order, onChange: event => setOrder(event.target.value) },
          h('option', { value: 'story' }, 'De la historia'),
          h('option', { value: 'release' }, 'De estreno')
        )
      ),
      h('span', { className: 'gi-count', 'data-gi-count': '', role: 'status' },
        filtered.length + (filtered.length === 1 ? ' título' : ' títulos')
      )
    )
  ),
  h('div', { ref: results, className: 'gi-results', 'data-gi-results': '' }, list));
}
