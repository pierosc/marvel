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

test('Portable HTML boots without a server, shows the catalogue, and can advance presentation', async () => {
  const html = await readFile(new URL('../Marvel-Atlas.html', import.meta.url), 'utf8');
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(match => match[1]);
  assert.equal(scripts.length, 2);
  const elements = new Map();
  const fakeElement = () => ({innerHTML:'',textContent:'',className:'',id:'',dataset:{},isConnected:true,classList:{add(){},remove(){},toggle(){}},addEventListener(){},querySelector(){return null},querySelectorAll(){return []},setAttribute(){},showModal(){},focus(){},remove(){elements.delete(this.id)}});
  elements.set('app', fakeElement()); elements.set('toast', fakeElement());
  const document = {
    querySelector: selector => elements.get(selector.slice(1)) || null,
    querySelectorAll: () => [], addEventListener(){}, activeElement:null,
    createElement: fakeElement,
    body: {classList:{add(){},remove(){}}, append(element){elements.set(element.id,element)}}
  };
  const errors = [];
  const context = vm.createContext({document,location:{hash:''},history:{replaceState(){},pushState(){}},window:{addEventListener(){},scrollTo(){}},localStorage:{getItem(){return null},setItem(){}},IntersectionObserver:class{observe(){}unobserve(){}},console:{error(...args){errors.push(args)}},setTimeout,clearTimeout,setInterval,clearInterval,URL,AbortSignal,CSS:{escape:s=>s}});
  scripts.forEach(script => new vm.Script(script).runInContext(context));
  await new Promise(resolve => setTimeout(resolve, 0));
  assert.deepEqual(errors, []);
  assert.match(elements.get('app').innerHTML, /UN UNIVERSO/);
  assert.match(elements.get('app').innerHTML, /96/);
  assert.match(elements.get('app').innerHTML, /Iron Man/);
  assert.match(elements.get('app').innerHTML, /MCU/);
  vm.runInContext("startPresentation('iron-man')", context);
  assert.match(elements.get('overlay').innerHTML, /Todo empieza con una armadura/);
  vm.runInContext('advance(1)', context);
  assert.match(elements.get('overlay').innerHTML, /Lo que cambia la historia/);
  vm.runInContext('advance(1)', context);
  assert.match(elements.get('overlay').innerHTML, /Nick Fury/);
  vm.runInContext('advance(1)', context);
  assert.match(elements.get('overlay').innerHTML, /Hulk/);
  vm.runInContext('closeOverlay()', context);
  assert.ok(!elements.has('overlay'));
  assert.deepEqual(errors, []);
});
