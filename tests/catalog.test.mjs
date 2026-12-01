import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import { JSDOM, VirtualConsole } from 'jsdom';
import { filterMovies, narrativeLanes, escapeHtml, universes } from '../src/catalog.js';
import { storyDate } from '../src/narrative-time.js';
import { doomsdayLevels, getDoomsdayPriority } from '../src/doomsday-priority.js';
const mcu = JSON.parse(await readFile(new URL('../src/movies.json', import.meta.url)));
const other = JSON.parse(await readFile(new URL('../src/other-movies.json', import.meta.url)));
const series = JSON.parse(await readFile(new URL('../src/series.json', import.meta.url)));
const { posters } = JSON.parse(await readFile(new URL('../src/assets.json', import.meta.url)));
const stillsByFilm = JSON.parse(await readFile(new URL('../src/stills.json', import.meta.url)));
const films = [...mcu, ...other];
const all = [...films, ...series].map((movie, i) => ({ ...movie, _index: i }));
const removedTitles = [
  'howard-duck', 'captain-america-1990', 'hulk-2003', 'man-thing', 'ghost-rider',
  'ghost-rider-spirit', 'punisher-1989', 'punisher-2004', 'punisher-war-zone',
  'morbius', 'madame-web', 'kraven', 'venom', 'venom-carnage', 'venom-last-dance',
  'into-spider-verse', 'across-spider-verse', 'echo', 'daredevil-born-again', 'secret-invasion',
  'new-mutants', 'fantastic-four-2015', 'wolverine-origins', 'the-wolverine'
];

test('Every film and series is unique, complete, assigned to a supported universe and has a source', () => {
  assert.equal(new Set(all.map(m => m.id)).size, all.length);
  assert.equal(mcu.length, 38);
  for (const m of all) {
    assert.match(m.id, /^[a-z0-9-]+$/);
    for (const field of ['title', 'originalTitle', 'synopsis', 'connection', 'era']) assert.ok(m[field]?.length, `${m.id}: ${field}`);
    if (m.kind !== 'series') assert.ok(m.wikiTitle, m.id);
    assert.ok(universes.some(u => u.id === m.universe), m.id);
    assert.ok(m.characters.length >= 2, m.id);
    assert.equal(m.moments.length, 3, m.id);
    assert.ok(Number.isFinite(m.chronology), m.id);
    assert.ok(m.year <= 2026 && m.year >= 1986, m.id);
    assert.match(m.source, /^https:\/\//, m.id);
    assert.match(m.color, /^#[a-fA-F0-9]{6}$/, m.id);
    assert.ok(!JSON.stringify(m).includes('\uFFFD'), m.id);
  }
  assert.deepEqual([1,2,3,4,5,6].map(phase => mcu.filter(m => m.phase === phase).length), [6,6,11,7,6,2]);
  assert.deepEqual(all.filter(item => item.animated).map(item => item.id), ['what-if']);
  for (const id of removedTitles) {
    assert.ok(!all.some(title => title.id === id) && !stillsByFilm[id] && !posters[id], id);
    assert.equal(getDoomsdayPriority(id), undefined, id);
  }
  for (const id of ['daredevil', 'the-punisher', 'logan', 'deadpool-wolverine', 'fantastic-four-first-steps']) {
    assert.ok(all.some(item => item.id === id), id);
  }
});

test('Doomsday viewing priorities cover every film and give a specific reason', () => {
  const reasons = new Set();
  for (const { id } of films) {
    const priority = getDoomsdayPriority(id);
    assert.ok(priority && Object.hasOwn(doomsdayLevels, priority.level), id);
    assert.ok(priority.reason.trim().length > 20, id);
    reasons.add(priority.reason);
  }
  assert.equal(reasons.size, films.length);
  for (const id of [...series.map(item => item.id), 'avengers-doomsday']) {
    assert.equal(getDoomsdayPriority(id), undefined, id);
  }
});

test('Search handles accents, case, whitespace and character names', () => {
  assert.ok(filterMovies(all, { query: '  TONY STARK ' }).some(m => m.id === 'iron-man'));
  assert.ok(filterMovies(all, { query: 'capitan' }).length >= 3);
  assert.ok(filterMovies(all, { query: 'Peter Parker', universe: 'spiderman' }).length === 5);
  assert.deepEqual(filterMovies(all, { query: 'no existe esta pelicula 991' }), []);
});

test('Universe, phase and watched filters combine without mutating the catalogue', () => {
  const before = all.map(m => m.id);
  const selected = filterMovies(all, { universe: 'mcu', phase: '1', seenOnly: true, seen: ['iron-man', 'avengers', 'x-men'] });
  assert.equal(selected.length, 2);
  assert.ok(selected.every(m => m.phase === 1));
  assert.equal(filterMovies(all, {seenOnly:true,seen:[]}).length,0);
  assert.deepEqual(all.map(m => m.id), before);
});

test('Narrative and release order differ; alternate MCU worlds stay separate', () => {
  const release = filterMovies(all.filter(item => item.kind !== 'series'), {universe:'mcu',order:'release'});
  const narrative = filterMovies(mcu, {universe:'mcu',order:'story'});
  assert.equal(release[0].id, 'iron-man');
  assert.notEqual(narrative[0].id, 'iron-man');
  const lanes = narrativeLanes(narrative);
  const main = lanes.find(l => l.title === 'MCU · Historia principal');
  assert.ok(main);
  assert.ok(!main.items.some(m => m.id.includes('fantastic-four') || m.id.includes('deadpool')));
  assert.equal(lanes.flatMap(l => l.items).length, 38);
});

test('User-visible text is escaped for safe HTML insertion', () => {
  assert.equal(escapeHtml('<img src=x onerror="alert(1)"> &'), '&lt;img src=x onerror=&quot;alert(1)&quot;&gt; &amp;');
});

test('Both Pages URLs hydrate the prerendered multiverse and open No Way Home', async t => {
  const published = new URL('../docs/', import.meta.url);
  const site = new URL('https://pierosc.github.io/marvel/');
  const styles = await Promise.all(['styles.css','mcu-map.css','multiverse-map.css'].map(name =>
    readFile(new URL('../src/' + name, import.meta.url), 'utf8')));
  async function checkPosters(app, entry) {
    const images = [...app.querySelectorAll('#mcu-rail img[data-map-poster]')]
      .filter(image => posters[image.dataset.mapPoster]?.file);
    const sources = new Set();
    for (const image of images) {
      const id = image.dataset.mapPoster;
      const source = image.getAttribute('src');
      const expected = posters[id].file;
      assert.equal(new URL(source, new URL(entry, site)).href, new URL(expected, site).href, id);
      assert.match(expected, /^assets\/posters\/[a-z0-9-]+\.jpg$/, id);
      assert.ok((await readFile(new URL(expected, published))).length, id);
      sources.add(source);
    }
    assert.equal(sources.size, images.length);
    return images.length;
  }

  for (const entry of ['index.html', 'linea-del-tiempo.html']) {
    const page = new URL(entry, published);
    const {html, app, location, clickControl, prerenderedRail} = await openPresentation(t, '', page);
    assert.ok(!/<script\b[^>]*\bsrc\s*=/i.test(html), entry + ' must load the app inline');
    assert.ok(!/<link\b[^>]*rel=["']stylesheet["']/i.test(html), entry + ' must load styles inline');
    for (const css of styles) assert.ok(html.includes(css), entry + ' must include the current source styles');
    assert.ok(prerenderedRail, entry + ' must have timeline markup before scripts load');
    assert.equal(app.querySelector('#mcu-rail'), prerenderedRail, entry + ' must keep the prerendered DOM on hydration');
    assert.equal(app.querySelectorAll('#mcu-rail').length, 1, entry);
    assert.equal(app.querySelector('.mv-header, .mv-intro, .mv-details'), null);
    const movieNodes = [...app.querySelectorAll('#mcu-rail button[data-map-movie]')];
    assert.deepEqual(movieNodes.map(node => node.dataset.mapMovie).sort(), all.map(movie => movie.id).sort());
    const priorityControls = [...app.querySelectorAll('.mv-priority-legend button[data-priority-control]')];
    assert.deepEqual(priorityControls.map(item => [item.dataset.priorityControl, item.textContent.trim()]),
      Object.entries(doomsdayLevels));
    assert.ok(priorityControls.every(button => button.getAttribute('aria-pressed') === 'false'));
    for (const node of movieNodes) {
      const id = node.dataset.mapMovie;
      const priority = getDoomsdayPriority(id);
      assert.equal(node.dataset.priority, priority?.level, id);
      if (priority) {
        const description = app.ownerDocument.getElementById(node.getAttribute('aria-describedby'));
        assert.equal(description?.textContent, doomsdayLevels[priority.level] + '. ' + priority.reason, id);
      }
    }
    assert.equal(app.querySelector('[data-multiverse-node="avengers-doomsday"]').dataset.priority, undefined);
    const lanes = [...app.querySelectorAll('#mcu-rail .mv-lane[data-lane]')];
    const headings = [...app.querySelectorAll('#mcu-rail .mv-earth-group[data-earth-group]')];
    assert.deepEqual([...new Set(lanes.map(lane => lane.dataset.earthGroup))],
      headings.map(heading => heading.dataset.earthGroup));
    assert.ok(lanes.every(lane => lane.querySelector('.mv-lane-summary')?.textContent.trim()));
    for (const lane of lanes) {
      const button = lane.querySelector('.mv-lane-earth-trigger');
      assert.equal(button?.dataset.earthLane, lane.dataset.lane);
      const description = app.ownerDocument.getElementById(button.getAttribute('aria-describedby'));
      assert.ok(description?.textContent.trim(), lane.dataset.lane + ' has an accessible Earth label');
      const heading = headings.find(item => item.dataset.earthGroup === lane.dataset.earthGroup);
      assert.equal(lane.closest('section')?.getAttribute('aria-labelledby'), heading?.id);
    }
    const mcuLanes = lanes.filter(lane => lane.dataset.earthGroup === 'earth-616');
    assert.ok(['mcu-spider', 'avengers', 'mcu-magic'].every(id => mcuLanes.some(lane => lane.dataset.lane === id)));
    assert.equal(new Set(mcuLanes.map(lane => lane.style.getPropertyValue('--lane-color'))).size, 1);
    const removedLanes = ['sony-others', 'ghost-rider', 'punisher', 'standalones', 'sony-venom',
      'spiderverse', 'mcu-fury', 'wolverine', 'new-mutants', 'fantastic-four-2015'];
    assert.ok(!lanes.some(lane => removedLanes.includes(lane.dataset.lane)));
    for (const id of ['raimi', 'webb', 'mcu-spider', 'xmen-original', 'xmen-revised', 'logan',
      'fantastic-four-fox', 'blade']) {
      assert.ok(lanes.some(lane => lane.dataset.lane === id), id + ' has a labeled route with an explanation');
    }
    const noWayHome = '#mcu-rail button[data-map-movie="no-way-home"]';
    assert.equal(app.querySelectorAll(noWayHome).length, 1, 'the crossover has one shared poster');
    assert.equal(app.querySelector(noWayHome).style.top,
      app.querySelector('.mv-lane[data-lane="mcu-spider"]').parentElement.style.top);
    const paths = [...app.querySelectorAll('#mcu-rail path[data-to="no-way-home"][data-kind="crossover"]')];
    for (const id of ['amazing-spider-man-2', 'far-from-home', 'spider-man-3']) {
      assert.ok(paths.some(path => path.dataset.from === id), id + ' reaches the same No Way Home stop');
    }
    const continuation = [...app.querySelectorAll('#mcu-rail path[data-from="no-way-home"]')];
    assert.deepEqual(continuation.map(path => path.dataset.to), ['brand-new-day']);
    assert.ok(app.querySelector('#mcu-rail path[data-to="avengers-doomsday"][data-kind="announced"][data-from="fantastic-four-first-steps"]'));
    assert.ok(app.querySelector('#mcu-rail path[data-to="avengers-doomsday"][data-kind="announced"][data-from="deadpool-wolverine"]'));
    assert.equal(await checkPosters(app, entry), Object.values(posters).filter(poster => poster.file).length);
    const raimiRoute = 'button[data-earth-lane="raimi"]';
    const raimiGroup = 'button[data-earth-group-toggle="earth-96283"]';
    const webbRoute = 'button[data-earth-lane="webb"]';
    const webbGroupRow = app.querySelector('.mv-earth-group[data-earth-group="earth-120703"]').parentElement;
    const webbY = Number.parseFloat(webbGroupRow.style.top);
    await clickControl(raimiRoute);
    assert.equal(app.querySelector(raimiRoute).getAttribute('aria-pressed'), 'true');
    assert.equal(app.querySelector('.multiverse-map').dataset.highlightLane, 'raimi');
    assert.equal(app.querySelector(noWayHome).dataset.laneEmphasis, 'highlighted');
    assert.ok(app.querySelector('path[data-from="spider-man-3"][data-lane-emphasis="highlighted"]'));
    assert.ok(app.querySelector('.mv-node[data-lane="webb"][data-lane-emphasis="muted"]'));
    await clickControl(raimiGroup);
    assert.equal(app.querySelector(raimiGroup).getAttribute('aria-expanded'), 'false');
    assert.equal(app.querySelector('.multiverse-map').dataset.highlightLane, undefined);
    assert.equal(app.querySelector(raimiRoute), null);
    assert.equal(app.querySelector('.mv-node[data-lane="raimi"], path[data-from="spider-man-3"]'), null);
    assert.ok(Number.parseFloat(webbGroupRow.style.top) < webbY);
    await clickControl(webbRoute);
    const optional = 'button[data-priority-control="optional"]';
    await clickControl(optional);
    assert.equal(app.querySelector(optional).getAttribute('aria-pressed'), 'true');
    assert.equal(app.querySelector('.multiverse-map').dataset.highlightPriority, 'optional');
    assert.equal(app.querySelector(noWayHome).dataset.priorityEmphasis, 'muted');
    assert.ok(app.querySelector('.mv-node[data-priority="optional"][data-priority-emphasis="highlighted"]'));
    await clickControl(noWayHome);
    assert.equal(location.hash, '#movie/no-way-home/1');
    assert.equal(app.querySelector('#film-title').textContent, mcu.find(film => film.id === 'no-way-home').title);
    const priorityPanel = app.querySelector('[data-doomsday-priority]');
    assert.equal(priorityPanel?.dataset.priority, getDoomsdayPriority('no-way-home').level);
    assert.ok(priorityPanel.textContent.includes(getDoomsdayPriority('no-way-home').reason));
    assert.ok([...app.querySelectorAll('img')].some(img => img.src === stillsByFilm['no-way-home'][0].url), entry);
    await clickControl('[data-action="timeline"]');
    assert.equal(location.hash, '#multiverse');
    assert.equal(app.ownerDocument.activeElement, app.querySelector(noWayHome));
    assert.equal(app.querySelector('.multiverse-map').dataset.highlightPriority, 'optional');
    assert.equal(app.querySelector('.multiverse-map').dataset.highlightLane, 'webb');
    assert.equal(app.querySelector(raimiGroup).getAttribute('aria-expanded'), 'false');
    await clickControl(raimiGroup);
    assert.equal(app.querySelector(raimiGroup).getAttribute('aria-expanded'), 'true');
    assert.ok(app.querySelector('.mv-node[data-lane="raimi"]'));
    await clickControl(webbRoute);
    assert.equal(app.querySelector('.multiverse-map').dataset.highlightLane, undefined);
    await clickControl(optional);
    assert.equal(app.querySelector(optional).getAttribute('aria-pressed'), 'false');
    assert.equal(app.querySelector('.multiverse-map').dataset.highlightPriority, undefined);

    await clickControl('[data-action="timeline"]');
    assert.equal(location.hash, '#timeline');
    const stops = timelineStops(app);
    assert.deepEqual(stops.map(stop => stop.dataset.mapMovie), mcu.map(movie => movie.id));
    assert.equal(await checkPosters(app, entry), 38);
    await clickControl('#mcu-rail [data-map-movie="endgame"]');
    assert.equal(location.hash, '#movie/endgame/1');
    assert.equal(app.querySelector('#film-title').textContent, 'Avengers: Endgame');
    assert.ok([...app.querySelectorAll('img')].some(img => img.src === stillsByFilm.endgame[0].url), entry);
  }
  for (const file of ['movies.json','other-movies.json','assets.json','stills.json','series.json','mcu-map.css','multiverse-map.css','styles.css']) {
    assert.equal(await readFile(new URL('src/' + file, published), 'utf8'), await readFile(new URL('../src/' + file, import.meta.url), 'utf8'), file);
  }
  const builtScript = await readFile(new URL('src/app.js', published), 'utf8');
  assert.ok((await readFile(new URL('index.html', published), 'utf8')).includes(builtScript.replace(/<\/script/gi, '<\\/script')));
});

test('The story axis places Age of Ultron before Civil War and keeps calendar-free stories distinct', async t => {
  const {app} = await openPresentation(t);
  const node = id => app.querySelector('#mcu-rail [data-multiverse-node="' + id + '"]');
  const x = id => Number.parseFloat(node(id).style.left);
  const ticks = [...app.querySelectorAll('.mv-time-tick')];
  const yearX = year => Number.parseFloat(ticks.find(tick => tick.textContent === String(year)).style.left);

  assert.ok(yearX(2015) <= x('age-of-ultron') && x('age-of-ultron') < yearX(2016));
  assert.ok(yearX(2016) <= x('civil-war') && x('civil-war') < yearX(2017));
  assert.ok(x('civil-war') < x('black-widow'));
  assert.ok(x('endgame') < x('wandavision') && x('wandavision') < x('multiverse-madness'));
  assert.match(node('endgame').querySelector('.mv-date-label').textContent, /2023/);
  assert.equal(node('loki-s1').dataset.timeKind, 'timeless');
  assert.equal(node('what-if').dataset.timeKind, 'alternate');
  assert.equal(node('avengers-doomsday').dataset.timeKind, 'announced');
});

test('A series opens its own linked slides and returns to the same station', async t => {
  const {app, location, clickControl} = await openPresentation(t);
  const station = '#mcu-rail button[data-map-movie="wandavision"][data-media-kind="series"]';
  await clickControl(station);
  assert.equal(location.hash, '#series/wandavision/1');
  assert.match(app.querySelector('.film-meta').textContent, /Serie/);
  assert.equal(app.querySelector('#film-title').textContent, 'WandaVision');
  await clickControl('[data-part="2"]');
  assert.equal(location.hash, '#series/wandavision/3');
  assert.match(app.querySelector('.era').textContent, /Endgame|2023/);
  await clickControl('[data-action="timeline"]');
  assert.equal(location.hash, '#multiverse');
  assert.equal(app.ownerDocument.activeElement, app.querySelector(station));
});

test('Dragging a poster pans both axes without opening the film, and the next click still opens it', async t => {
  const {app, window, location, flush} = await openPresentation(t);
  const rail = app.querySelector('#mcu-rail');
  const poster = rail.querySelector('[data-map-movie="no-way-home"]');
  Object.defineProperties(rail, { clientWidth: { value: 800 }, clientHeight: { value: 600 } });
  rail.scrollLeft = 130;
  rail.scrollTop = 110;

  function pointer(target, type, x, y, buttons) {
    const event = new window.MouseEvent(type, { bubbles: true, button: 0, buttons, clientX: x, clientY: y });
    Object.defineProperties(event, { pointerType: { value: 'mouse' }, pointerId: { value: 1 } });
    target.dispatchEvent(event);
  }
  const click = () => poster.dispatchEvent(new window.MouseEvent('click', { bubbles: true, detail: 1 }));

  pointer(poster, 'pointerdown', 300, 220, 1);
  pointer(window, 'pointermove', 270, 180, 1);
  assert.equal(rail.scrollLeft, 160);
  assert.equal(rail.scrollTop, 150);
  assert.ok(rail.hasAttribute('data-dragging'));
  pointer(window, 'pointerup', 270, 180, 0);
  click();
  await flush();
  assert.equal(location.hash, '');
  assert.equal(rail.hasAttribute('data-dragging'), false);

  pointer(poster, 'pointerdown', 300, 220, 1);
  pointer(window, 'pointermove', 298, 219, 1);
  pointer(window, 'pointerup', 298, 219, 0);
  click();
  await flush();
  assert.equal(location.hash, '#movie/no-way-home/1');
});

test('Wheel zoom anchors the point under the pointer and survives a visit to a film', async t => {
  const {app, window, clickControl, flush} = await openPresentation(t);
  const rail = app.querySelector('#mcu-rail');
  const graph = rail.querySelector('.mv-graph');
  Object.defineProperties(rail, { clientWidth: { value: 1200 }, clientHeight: { value: 800 } });
  rail.scrollLeft = 1300;
  rail.scrollTop = 340;
  graph.getBoundingClientRect = () => {
    const scale = Number(graph.style.zoom || rail.dataset.zoom);
    return {
      left: -rail.scrollLeft, top: -rail.scrollTop,
      width: Number.parseFloat(graph.style.width) * scale,
      height: Number.parseFloat(graph.style.height) * scale
    };
  };
  window.dispatchEvent(new window.Event('resize'));
  const clientX = 600;
  const clientY = 360;
  const anchorX = rail.scrollLeft + clientX;
  const anchorY = rail.scrollTop + clientY;
  const wheel = new window.WheelEvent('wheel', { clientX, clientY, deltaY: -200, cancelable: true });
  rail.dispatchEvent(wheel);
  await flush();

  const scale = Number(rail.dataset.zoom);
  const left = rail.scrollLeft;
  const top = rail.scrollTop;
  assert.ok(wheel.defaultPrevented && scale > 1 && scale <= 2);
  assert.ok(Math.abs((left + clientX) / scale - anchorX) < 2);
  assert.ok(Math.abs((top + clientY) / scale - anchorY) < 2);

  await clickControl('#mcu-rail button[data-map-movie="no-way-home"]');
  await clickControl('[data-action="timeline"]');
  const restored = app.querySelector('#mcu-rail');
  assert.equal(Number(restored.dataset.zoom), scale);
  assert.equal(restored.scrollLeft, left);
  assert.equal(restored.scrollTop, top);
});

test('The Raimi route advances from Spider-Man 3 into the shared crossover and restores its origin', async t => {
  const {app, location, clickControl} = await openPresentation(t);
  const origin = '#mcu-rail button[data-map-movie="spider-man-3"]';
  await clickControl(origin);
  assert.equal(location.hash, '#movie/spider-man-3/1');
  await clickControl('[data-part="2"]');
  await clickControl('[data-action="next"]');
  assert.equal(location.hash, '#movie/no-way-home/1');
  await clickControl('[data-action="timeline"]');
  assert.equal(location.hash, '#multiverse');
  assert.equal(app.ownerDocument.activeElement, app.querySelector(origin));
});

test('Portable presentation includes photographic scene references for every movie', async () => {
  const html = await readFile(new URL('../Marvel-Atlas.html', import.meta.url), 'utf8');
  const context = vm.createContext({});
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(match => match[1]);
  assert.equal(scripts.length, 2);
  new vm.Script(scripts[0]).runInContext(context);
  new vm.Script(scripts[1]);
  const [mcuData, otherData, , stills, seriesData] = context.MARVEL_ATLAS_DATA;
  assert.equal(mcuData.length + otherData.length, films.length);
  assert.equal(seriesData.length, series.length);
  for (const movie of films) {
    const scenes = stills[movie.id];
    assert.ok(scenes?.length, movie.id);
    for (const scene of scenes) {
      assert.match(scene.url, /^https:\/\//, movie.id);
      assert.doesNotMatch(scene.url, /\.svg(?:\?|$)/i, movie.id);
      assert.match(scene.source, /^https?:\/\//, movie.id);
      assert.ok(scene.caption, movie.id);
    }
  }
  assert.doesNotMatch(html, /MARVEL_ATLAS_ART|assets\/art\/iron-man|src\/story-visual\.js/);
  assert.doesNotMatch(html, /<script[^>]+src=["'][^"']*src\/app\.js/);
});

async function openPresentation(t, hash = '', page = new URL('../Marvel-Atlas.html', import.meta.url)) {
  const html = await readFile(page, 'utf8');
  const errors = [];
  const virtualConsole = new VirtualConsole();
  virtualConsole.on('error', error => errors.push(error));
  virtualConsole.on('jsdomError', error => errors.push(error));
  const dom = new JSDOM(html, {
    url: 'https://example.test/marvel/' + page.pathname.split('/').at(-1) + hash,
    pretendToBeVisual: true,
    runScripts: 'outside-only',
    virtualConsole,
    beforeParse(window) {
      window.scrollTo = () => {};
      window.Element.prototype.scrollIntoView = () => {};
      window.Element.prototype.scrollTo = function ({ left }) { this.scrollLeft = left; };
      window.matchMedia = () => ({ matches: true });
    }
  });
  t.after(() => dom.window.close());
  const { window } = dom;
  const { document, location } = window;
  const app = document.querySelector('#app');
  const prerenderedRail = app.querySelector('#mcu-rail');
  for (const script of document.scripts) {
    if (!script.src) new vm.Script(script.textContent).runInContext(dom.getInternalVMContext());
  }
  async function flush() {
    await new Promise(resolve => window.requestAnimationFrame(() => window.requestAnimationFrame(resolve)));
    assert.deepEqual(errors, []);
  }
  await flush();
  async function clickControl(selector) {
    const button = app.querySelector(selector);
    assert.ok(button, selector);
    button.click();
    await flush();
  }
  return {html, app, prerenderedRail, location, document, window, clickControl, flush};
}

test('The release timeline has an addressable point for every MCU film', async t => {
  const {app, location, clickControl} = await openPresentation(t, '#timeline');
  const links = new Set([...app.innerHTML.matchAll(/data-map-movie="([^"]+)"/g)].map(m => m[1]));
  assert.deepEqual([...links].sort(), mcu.map(m => m.id).sort());
  assert.match(app.innerHTML, /Avengers/i);
  assert.doesNotMatch(app.innerHTML, /Notas para exponer/);
  await clickControl('#mcu-rail [data-map-movie="endgame"]');
  assert.equal(location.hash, '#movie/endgame/1');
  assert.match(app.innerHTML, /id="film-title"[^>]*>Avengers: Endgame</);
  assert.match(app.innerHTML, /<img[^>]+src="https:\/\//);
  assert.ok(app.innerHTML.includes(escapeHtml(stillsByFilm.endgame[0].url)),
    'Opening Endgame should show a still from the film');
});

function timelineStops(app) {
  return [...app.querySelectorAll('#mcu-rail button[data-map-movie]')];
}

test('Each circular poster is one accessible action that opens its own film', async t => {
  const page = new URL('../docs/linea-del-tiempo.html', import.meta.url);
  const {app, location, clickControl} = await openPresentation(t, '#timeline', page);
  const map = app.innerHTML;
  const stops = timelineStops(app);
  assert.equal(stops.length, mcu.length);
  assert.doesNotMatch(map, /<header class="bar"|class="mmap-(?:summary|station-note)"/,
    'The map opens without the old site header or card summaries');
  const menu = map.match(/<details\b[^>]*class="mmap-menu"[^>]*>/);
  assert.ok(menu && !/\bopen\b/.test(menu[0]), 'Secondary navigation starts closed');
  const css = await readFile(new URL('../src/mcu-map.css', import.meta.url), 'utf8');
  assert.match(css, /\.mmap-poster\s*\{[^}]*border-radius\s*:\s*50%/, 'Poster crops are circular');
  assert.match(css, /\.mmap-label\s*\{[^}]*visibility\s*:\s*hidden/, 'Titles start hidden');
  for (const state of ['hover', 'focus-visible']) {
    const selector = '\\.mmap-stop:' + state + '\\s+';
    assert.match(css, new RegExp(selector + '\\.mmap-label\\s*\\{[^}]*visibility:\\s*visible'), state);
    const scale = css.match(new RegExp(selector + '\\.mmap-poster\\s*\\{[^}]*scale\\(([\\d.]+)\\)'));
    assert.ok(Number(scale?.[1]) > 1, 'Poster enlarges on ' + state);
  }
  for (const [index, stop] of stops.entries()) {
    const id = stop.dataset.mapMovie;
    const title = mcu[index].title;
    assert.equal(stop.type, 'button', id);
    assert.equal(stop.disabled, false, id);
    assert.notEqual(stop.tabIndex, -1, id);
    assert.ok(stop.getAttribute('aria-label')?.includes(title), id + ': accessible name');
    assert.equal(stop.querySelector('.mmap-label strong').textContent, title, id + ': visible title when focused');
    assert.equal(stop.querySelector('.mmap-poster img').dataset.mapPoster, id);
    await clickControl('#mcu-rail [data-map-movie="' + id + '"]');
    assert.equal(location.hash, '#movie/' + id + '/1');
    assert.equal(app.querySelector('#film-title').textContent, title, id + ': matching slide');
    await clickControl('[data-action="timeline"]');
  }
});

test('All six phases share one timeline with a distinct matching poster in each clickable stop', async t => {
  const { app } = await openPresentation(t, '#timeline');
  const html = app.innerHTML;
  assert.equal([...html.matchAll(/id="mcu-rail"/g)].length, 1);
  assert.match(html, /data-map-step="-1"/);
  assert.match(html, /data-map-step="1"/);
  const phaseJumps = new Set([...html.matchAll(/data-map-phase="(\d+)"/g)].map(match => Number(match[1])));
  assert.deepEqual([...phaseJumps], [1,2,3,4,5,6]);
  const stops = timelineStops(app);
  assert.deepEqual(stops.map(stop => stop.dataset.mapMovie), mcu.map(movie => movie.id), 'Every movie appears in release order');
  const unique = new Set();
  for (const [i, stop] of stops.entries()) {
    const id = stop.dataset.mapMovie;
    const movie = mcu[i];
    const poster = posters[id] || Object.values(posters).find(entry =>
      entry.title === movie.originalTitle && (!entry.year || entry.year === movie.year));
    assert.ok(poster?.url && poster.source, id + ': expected an attributed movie poster');
    assert.equal(stop.dataset.stationPhase, String(movie.phase), id);
    assert.ok(stop.textContent.includes(String(movie.year)) && stop.textContent.includes(movie.title), id);
    const image = stop.querySelector('img');
    assert.equal(image.dataset.mapPoster, id);
    const source = image.getAttribute('src');
    if (poster.file) {
      const encoded = source?.match(/^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/)?.[1];
      assert.ok(encoded, id + ': expected an embedded JPEG poster');
      const original = await readFile(new URL('../public/' + poster.file, import.meta.url));
      assert.ok(Buffer.from(encoded, 'base64').equals(original), id + ': embedded poster bytes');
      assert.ok((await readFile(new URL('../docs/' + poster.file, import.meta.url))).equals(original),
        id + ': published poster bytes');
    } else {
      assert.equal(source, poster.url, id + ': poster URL');
    }
    assert.ok(!stillsByFilm[id].some(frame => frame.url === poster.url), id + ': the map uses the poster');
    unique.add(source);
  }
  assert.equal(unique.size, mcu.length, 'Each movie has its own poster');
});

test('Story timeline starts with Steve Rogers and keeps the alternate worlds separate', async t => {
  const { app, location, clickControl } = await openPresentation(t, '#timeline/story');
  const html = app.innerHTML;
  assert.match(html, /id="mcu-rail"/);
  assert.match(html, /data-map-step="-1"/);
  assert.match(html, /data-map-step="1"/);
  assert.doesNotMatch(html, /data-map-phase="/);
  const stops = timelineStops(app);
  const ids = stops.map(stop => stop.dataset.mapMovie);
  assert.equal(ids[0], 'first-avenger');
  assert.deepEqual([...ids].sort(), mcu.map(m => m.id).sort());
  const alternates = ['deadpool-wolverine', 'fantastic-four-first-steps'];
  const main = mcu.filter(m => !alternates.includes(m.id)).sort((a, b) => storyDate(a).order - storyDate(b).order);
  assert.deepEqual(ids.slice(0, main.length), main.map(m => m.id));
  assert.deepEqual(ids.slice(main.length).sort(), alternates);
  for (const stop of stops) {
    const id = stop.dataset.mapMovie;
    const movie = mcu.find(m => m.id === id);
    assert.equal(stop.querySelector('img').dataset.mapPoster, id, id + ': matching poster');
    assert.ok(stop.textContent.includes(storyDate(movie).timeLabel), id + ': narrative date');
  }
  await clickControl('#mcu-rail [data-map-movie="' + ids[0] + '"]');
  assert.equal(location.hash, '#movie/first-avenger/1');
  assert.ok(app.innerHTML.includes(escapeHtml(stillsByFilm['first-avenger'][0].url)));
  await clickControl('[data-action="timeline"]');
  assert.equal(location.hash, '#timeline/story');
  assert.equal(timelineStops(app)[0].dataset.mapMovie, 'first-avenger');
  await clickControl('[data-map-order="release"]');
  assert.equal(location.hash, '#timeline');
  assert.equal(timelineStops(app)[0].dataset.mapMovie, 'iron-man');
});

test('A direct link starts inside Iron Man with a real frame and returns to the main map', async t => {
  const {app, document, location, window, flush} = await openPresentation(t, '#movie/iron-man/1');
  assert.match(document.title, /Iron Man/);
  assert.match(app.innerHTML, /<img[^>]+src="https:\/\//);
  assert.match(app.innerHTML, /Yinsen/);
  document.body.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
  await flush();
  assert.equal(location.hash, '#movie/iron-man/2');
  assert.match(app.innerHTML, /Iron Monger/);
  location.hash = '#timeline';
  await flush();
  assert.match(app.innerHTML, /data-map-movie="iron-man"/);
  assert.match(app.innerHTML, /data-map-movie="endgame"/);
});
