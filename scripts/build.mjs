import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { build } from 'esbuild';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { App } from '../src/app.js';
import { browserBuildOptions, browserScript, dataFiles, root, styleFiles } from './browser-build.mjs';

const source = name => path.join(root, name);
const readText = name => readFile(source(name), 'utf8');
const [html, styles, data, bundle] = await Promise.all([
  readText('index.html'),
  Promise.all(styleFiles.map(file => readText('src/' + file))),
  Promise.all(dataFiles.map(async file => JSON.parse(await readText('src/' + file)))),
  build(browserBuildOptions(true))
]);
const script = bundle.outputFiles[0].text;

function replaceTag(template, expression, replacement) {
  if (!expression.test(template)) throw new Error('Missing template element: ' + expression);
  return template.replace(expression, () => replacement);
}

function inlineScript(script) {
  return '<script>' + script.replace(/<\/script/gi, '<\\/script') + '</script>';
}

let template = html;
for (const [index, file] of styleFiles.entries()) {
  template = replaceTag(template, new RegExp('<link\\b[^>]*href="\\./src/' + file.replace('.', '\\.') + '"[^>]*>'),
    '<style>' + styles[index] + '</style>');
}
template = replaceTag(template, /^[ \t]*<script\b[^>]*src="\.\/src\/app\.js"[^>]*><\/script>\r?\n?/m, '');

function bundlePage(page, dataset) {
  const dataScript = inlineScript('globalThis.MARVEL_ATLAS_DATA=' + JSON.stringify(dataset).replace(/</g, '\\u003c') + ';');
  return replaceTag(page, /<\/body>/, dataScript + inlineScript(script) + '\n  </body>');
}

const map = renderToString(createElement(App, { dataset: data }));
const pagesTemplate = replaceTag(template, /<div id="app"><div class="initial-loading">[\s\S]*?<\/div><\/div>/,
  '<div id="app" data-prerendered>' + map + '</div>');
const pages = bundlePage(pagesTemplate, data);

// Embed the poster JPEGs so the presentation can still be opened from disk.
const portableData = structuredClone(data);
const mimeTypes = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.png': 'image/png' };
await Promise.all(Object.values(portableData[2].posters).filter(poster => poster.file).map(async poster => {
  const mime = mimeTypes[path.extname(poster.file)];
  if (!mime || !/^assets\/posters\/[a-z0-9-]+\.[a-z]+$/.test(poster.file)) {
    throw new Error('Invalid poster file: ' + poster.file);
  }
  const bytes = await readFile(source('public/' + poster.file));
  poster.file = 'data:' + mime + ';base64,' + bytes.toString('base64');
}));
const portableTemplate = template.replace(/<link\b[^>]*href="\.\/assets\/favicon\.svg"[^>]*>/, '');
const portable = bundlePage(portableTemplate, portableData);

for (const output of ['dist', 'docs']) {
  const directory = source(output);
  if (path.dirname(directory) !== path.resolve(root)) throw new Error('Invalid output directory');
  await rm(directory, { recursive: true, force: true });
  await mkdir(path.join(directory, 'src'), { recursive: true });
  await Promise.all([
    cp(source('public'), directory, { recursive: true }),
    ...[...dataFiles, ...styleFiles].map(file => cp(source('src/' + file), path.join(directory, 'src', file))),
    writeFile(path.join(directory, browserScript), script),
    writeFile(path.join(directory, 'index.html'), output === 'docs' ? pages : html)
  ]);
  if (output === 'docs') {
    await writeFile(path.join(directory, 'linea-del-tiempo.html'), pages);
    await writeFile(path.join(directory, '.nojekyll'), '');
  }
}

await writeFile(source('Marvel-Atlas.html'), portable);
console.log('Generated dist/, docs/ and Marvel-Atlas.html.');
