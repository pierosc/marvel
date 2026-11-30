import { escapeHtml, universes, filterMovies, narrativeLanes, getStored } from './catalog.js';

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

/** Open the book index and return its native dialog for programmatic closing. */
export function createGuideIndex({ movies, activeId, onSelect, onClose, initialTab = 'index' }) {
  const trigger = document.activeElement;
  const currentMovie = movies.find(movie => movie.id === activeId);
  const availableUniverses = universes.filter(u => u.id === 'all' || movies.some(m => m.universe === u.id));
  const names = new Map(universes.map(item => [item.id, item.name]));
  const seen = getStored('marvel-atlas-seen', []);
  const dialog = document.createElement('dialog');
  const styles = document.createElement('style');
  let tab = initialTab === 'timeline' ? 'timeline' : 'index';
  let orderedMovies = [];
  let closing = false;

  dialog.className = 'guide-index';
  dialog.setAttribute('aria-labelledby', 'gi-heading');
  styles.textContent = guideIndexStyles;
  dialog.innerHTML = `
    <div class="gi-header"><h2 id="gi-heading">Guía de la presentación</h2>
      <button type="button" class="gi-close" aria-label="Cerrar índice" data-gi-close>×</button></div>
    <div class="gi-controls">
      <div class="gi-tabs" role="group" aria-label="Vista de la guía">
        <button type="button" data-gi-tab="index">Índice de películas</button>
        <button type="button" data-gi-tab="timeline">Línea del tiempo</button>
      </div>
      <div class="gi-filters">
        <label class="gi-control">Buscar<input type="search" data-gi-search placeholder="Película o personaje" autocomplete="off"></label>
        <label class="gi-control">Universo<select data-gi-universe>${availableUniverses.map(u =>
          `<option value="${escapeHtml(u.id)}">${escapeHtml(u.name)}</option>`).join('')}</select></label>
      </div>
      <div class="gi-options">
        <label class="gi-seen"><input type="checkbox" data-gi-seen>Solo vistas</label>
        <label class="gi-order" data-gi-order-label>Orden
          <select data-gi-order><option value="story">De la historia</option><option value="release">De estreno</option></select>
        </label>
        <span class="gi-count" data-gi-count role="status"></span>
      </div>
    </div>
    <div class="gi-results" data-gi-results></div>`;
  dialog.prepend(styles);
  const search = dialog.querySelector('[data-gi-search]');
  const universe = dialog.querySelector('[data-gi-universe]');
  const seenOnly = dialog.querySelector('[data-gi-seen]');
  const order = dialog.querySelector('[data-gi-order]');
  const results = dialog.querySelector('[data-gi-results]');
  if (tab === 'timeline' && currentMovie) universe.value = currentMovie.universe;

  function row(movie, timeline = false, story = false) {
    const current = movie.id === activeId;
    const year = escapeHtml(story ? movie.era : movie.year);
    const detail = timeline ? movie.connection : names.get(movie.universe);
    const badge = current ? '<span class="gi-current">En pantalla</span>' : '';
    const title = `<span class="gi-title">${escapeHtml(movie.title)}</span>`;
    const copy = timeline ? title + badge + `<span class="gi-connection">${escapeHtml(detail)}</span>` :
      `<span>${title}<span class="gi-meta">${escapeHtml(detail)}</span></span>${badge}`;
    return `<button class="gi-row" type="button" data-gi-movie="${escapeHtml(movie.id)}"
      ${current ? 'aria-current="true"' : ''}><span class="gi-year">${year}</span>${copy}</button>`;
  }

  function update() {
    const timeline = tab === 'timeline';
    const story = timeline && order.value === 'story';
    dialog.querySelectorAll('[data-gi-tab]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.giTab === tab));
    });
    dialog.querySelector('[data-gi-order-label]').hidden = !timeline;
    const filtered = filterMovies(movies, {
      query: search.value, universe: universe.value, seenOnly: seenOnly.checked,
      seen: Array.isArray(seen) ? seen : [], order: story ? 'story' : 'release'
    });
    dialog.querySelector('[data-gi-count]').textContent = `${filtered.length} ${filtered.length === 1 ? 'película' : 'películas'}`;
    orderedMovies = filtered;
    if (!filtered.length) {
      results.innerHTML = '<div class="gi-empty"><p>Ninguna película coincide con los filtros.</p><button type="button" class="gi-reset" data-gi-reset>Limpiar filtros</button></div>';
    } else if (timeline) {
      const groups = story ? narrativeLanes(filtered) : [{ title: 'Estrenos', items: filtered }];
      orderedMovies = groups.flatMap(group => group.items);
      const note = story ? 'Cada recorrido sigue los acontecimientos principales de su continuidad. Incluye spoilers.' :
        'Año del estreno original de cada película. Las conexiones incluyen spoilers.';
      results.innerHTML = `<p class="gi-blurb">${note}</p>` + groups.map(group =>
        `<section class="gi-group"><h3>${escapeHtml(group.title)}</h3><div class="gi-timeline">${group.items.map(movie => row(movie, true, story)).join('')}</div></section>`).join('');
    } else {
      results.innerHTML = filtered.map(movie => row(movie)).join('');
    }
    results.scrollTop = 0;
  }

  function closeIndex(selection) {
    if (closing) return;
    closing = true;
    const movieIds = orderedMovies.map(movie => movie.id);
    if (dialog.open) dialog.close();
    dialog.remove();
    if (trigger?.isConnected) trigger.focus({ preventScroll: true });
    onClose?.();
    if (selection) onSelect(selection, movieIds);
  }

  search.addEventListener('input', update);
  [universe, seenOnly, order].forEach(control => control.addEventListener('change', update));
  dialog.addEventListener('close', () => closeIndex());
  dialog.addEventListener('cancel', event => { event.preventDefault(); closeIndex(); });
  dialog.addEventListener('keydown', event => event.stopPropagation());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) {
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) closeIndex();
      return;
    }
    const button = event.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-gi-close')) return closeIndex();
    if (button.dataset.giMovie) return closeIndex(button.dataset.giMovie);
    if (button.dataset.giTab) tab = button.dataset.giTab;
    if (button.hasAttribute('data-gi-reset')) {
      search.value = ''; universe.value = 'all'; seenOnly.checked = false;
    }
    update();
  });
  update();
  document.body.append(dialog);
  dialog.showModal();
  dialog.querySelector(`[data-gi-tab="${tab}"]`).focus({ preventScroll: true });
  return dialog;
}

