import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import { filterMovies, narrativeLanes, escapeHtml, universes } from '../src/catalog.js';
const mcu = JSON.parse(await readFile(new URL('../src/movies.json', import.meta.url)));
const other = JSON.parse(await readFile(new URL('../src/other-movies.json', import.meta.url)));
const all = [...mcu, ...other].map((movie, i) => ({ ...movie, _index: i }));

test('Every film is unique, complete, assigned to a supported universe and has a source', () => {
  assert.equal(new Set(all.map(m => m.id)).size, all.length);
  assert.equal(mcu.length, 38);
  for (const m of all) {
    assert.match(m.id, /^[a-z0-9-]+$/);
    for (const field of ['title', 'originalTitle', 'synopsis', 'connection', 'era', 'wikiTitle']) assert.ok(m[field]?.length, `${m.id}: ${field}`);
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
  const release = filterMovies(all, {universe:'mcu',order:'release'});
  const narrative = filterMovies(all, {universe:'mcu',order:'story'});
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

test('GitHub Pages contains the same presentation and resolves static files under /marvel/', async () => {
  const published = new URL('../docs/', import.meta.url);
  const html = await readFile(new URL('index.html', published), 'utf8');
  assert.equal(html, await readFile(new URL('../index.html', import.meta.url), 'utf8'));
  const local = [...html.matchAll(/(?:href|src)="([^"#]+)"/g)]
    .map(match => match[1]).filter(url => !/^https?:/.test(url));
  assert.ok(local.some(url => url.endsWith('app.js')));
  for (const url of local) {
    const absolute = new URL(url, 'https://example.org/marvel/');
    assert.ok(absolute.pathname.startsWith('/marvel/'), url);
    assert.ok((await readFile(new URL(url, published))).length, url);
  }
  for (const file of ['movies.json','other-movies.json','assets.json','stills.json','mcu-map.css','mcu-map.js','mcu-crossings.js','guide-index.js','app.js','styles.css']) {
    assert.equal(await readFile(new URL('src/' + file, published), 'utf8'), await readFile(new URL('../src/' + file, import.meta.url), 'utf8'), file);
  }
});

test('Portable presentation includes photographic scene references for every movie', async () => {
  const html = await readFile(new URL('../Marvel-Atlas.html', import.meta.url), 'utf8');
  const context = vm.createContext({});
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(match => match[1]);
  assert.equal(scripts.length, 2);
  new vm.Script(scripts[0]).runInContext(context);
  new vm.Script(scripts[1]);
  const [mcuData, otherData, , stills] = context.MARVEL_ATLAS_DATA;
  assert.equal(mcuData.length + otherData.length, all.length);
  for (const movie of all) {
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

async function openPortable(hash = '') {
  const html = await readFile(new URL('../Marvel-Atlas.html', import.meta.url), 'utf8');
  const app = {innerHTML: '', contains: () => true};
  const documentListeners = new Map();
  const windowListeners = new Map();
  const location = { hash };
  const errors = [];
  const document = {
    title: '', querySelector: selector => selector === '#app' ? app : null,
    addEventListener: (name, handler) => documentListeners.set(name, handler),
    getElementById: id => id === 'app' ? app : null
  };
  function updateUrl(_state, _title, url) { location.hash = url; }
  const context = vm.createContext({
    document, location,
    history: {replaceState: updateUrl, pushState: updateUrl},
    localStorage: {getItem() {return null;}},
    window: {addEventListener(name, fn) {windowListeners.set(name, fn);}, scrollTo() {}},
    console: {error: (...args) => errors.push(args)}
  });
  for (const match of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
    new vm.Script(match[1]).runInContext(context);
  }
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(errors, []);
  return {app, location, document, documentListeners, windowListeners};
}

test('Home is a menu with an addressable point for every released MCU film', async () => {
  const {app, location, documentListeners} = await openPortable();
  const links = new Set([...app.innerHTML.matchAll(/data-map-movie="([^"]+)"/g)].map(m => m[1]));
  assert.deepEqual([...links].sort(), mcu.map(m => m.id).sort());
  assert.match(app.innerHTML, /Avengers/i);
  assert.doesNotMatch(app.innerHTML, /Notas para exponer/);
  const button = {
    dataset: {mapMovie:'endgame'},
    hasAttribute: name => name === 'data-map-movie'
  };
  documentListeners.get('click')({target: {closest: () => button}, preventDefault() {}});
  assert.equal(location.hash, '#movie/endgame/1');
  assert.match(app.innerHTML, /id="film-title"[^>]*>Avengers: Endgame</);
  assert.match(app.innerHTML, /<img[^>]+src="https:\/\//);
});

test('A direct link starts inside Iron Man with a real frame and returns to the main map', async () => {
  const {app, document, location, documentListeners, windowListeners} = await openPortable('#movie/iron-man/1');
  assert.match(document.title, /Iron Man/);
  assert.match(app.innerHTML, /<img[^>]+src="https:\/\//);
  assert.match(app.innerHTML, /Yinsen/);
  const advance = () => documentListeners.get('keydown')({
    key: 'ArrowRight', target: {matches: () => false}, preventDefault() {}
  });
  advance();
  assert.equal(location.hash, '#movie/iron-man/2');
  assert.match(app.innerHTML, /Iron Monger/);
  location.hash = '#timeline';
  windowListeners.get('hashchange')?.();
  assert.match(app.innerHTML, /data-map-movie="iron-man"/);
  assert.match(app.innerHTML, /data-map-movie="endgame"/);
});
