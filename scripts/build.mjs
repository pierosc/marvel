import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(fileURLToPath(new URL('../', import.meta.url)));
const source = name => path.join(root, name);
const readText = name => readFile(source(name), 'utf8');
const dataFiles = ['movies.json', 'other-movies.json', 'assets.json', 'stills.json'];
const [html, css, mapCss, catalog, indexModule, crossingsModule, mapModule, app, data] = await Promise.all([
  readText('index.html'),
  readText('src/styles.css'),
  readText('src/mcu-map.css'),
  readText('src/catalog.js'),
  readText('src/guide-index.js'),
  readText('src/mcu-crossings.js'),
  readText('src/mcu-map.js'),
  readText('src/app.js'),
  Promise.all(dataFiles.map(async file => JSON.parse(await readText('src/' + file))))
]);

// Fail before replacing either distribution if a template path changed.
function replaceTag(template, expression, replacement) {
  if (!expression.test(template)) throw new Error('Missing template element: ' + expression);
  return template.replace(expression, () => replacement);
}

const inlineScript = script => '<script>' + script.replace(/<\/script/gi, '<\\/script') + '</script>';
// Keep the standalone presentation's timeline usable when opened from disk.
await Promise.all(Object.values(data[2].posters).filter(poster => poster.file).map(async poster => {
  const mimeTypes = {'.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.webp':'image/webp', '.png':'image/png'};
  const mime = mimeTypes[path.extname(poster.file)];
  if (!mime || !/^assets\/posters\/[a-z0-9-]+\.[a-z]+$/.test(poster.file)) throw new Error('Invalid poster file: '+poster.file);
  const bytes = await readFile(source('public/'+poster.file));
  poster.file = 'data:'+mime+';base64,'+bytes.toString('base64');
}));
const dataScript = inlineScript('globalThis.MARVEL_ATLAS_DATA=' + JSON.stringify(data) + ';');
function inlineModule(name, sourceText) {
  const exports = [];
  // Resolve named imports against previously initialized modules. A private
  // scope per module preserves aliases and prevents helper-name collisions.
  const transformed = sourceText
    .replace(/^import\s*\{([^}]+)\}\s*from ['"]\.\/([\w-]+)\.js['"];?\s*/gm,
      (_, names, dependency) => 'const {' + names.replace(/\s+as\s+/g, ': ') + '} = modules[' + JSON.stringify(dependency) + '];\n')
    .replace(/^export\s+((?:async\s+)?function|const|let|class)\s+(\w+)/gm, (_, kind, symbol) => {
      exports.push(symbol);
      return kind + ' ' + symbol;
    });
  return 'modules[' + JSON.stringify(name) + '] = (() => {\n' + transformed + '\nreturn {' + exports.join(', ') + '};\n})();';
}
const bundledScript = inlineScript([
  'const modules = Object.create(null);',
  inlineModule('catalog', catalog),
  inlineModule('guide-index', indexModule),
  inlineModule('mcu-crossings', crossingsModule),
  inlineModule('mcu-map', mapModule),
  inlineModule('app', app)
].join('\n'));
let portable = replaceTag(html, /<link\b[^>]*href="(?:\.\/|\/)?src\/styles\.css"[^>]*>/, '<style>' + css + '</style>');
portable = replaceTag(portable, /<link\b[^>]*href="(?:\.\/|\/)?src\/mcu-map\.css"[^>]*>/, '<style>' + mapCss + '</style>');
portable = replaceTag(portable, /<script\b[^>]*src="(?:\.\/|\/)?src\/app\.js"[^>]*><\/script>/, '');
portable = portable.replace(/<link\b[^>]*href="(?:\.\/|\/)?assets\/favicon\.svg"[^>]*>/, '');
portable = replaceTag(portable, /<\/body>/, dataScript + bundledScript + '</body>');

for (const output of ['dist', 'docs']) {
  const directory = source(output);
  if (path.dirname(directory) !== root) throw new Error('Invalid output directory');
  await rm(directory, {recursive: true, force: true});
  await mkdir(directory);
  await cp(source('src'), path.join(directory, 'src'), {recursive: true});
  await cp(source('public'), directory, {recursive: true});
  await writeFile(path.join(directory, 'index.html'), html);
  if (output === 'docs') await writeFile(path.join(directory, '.nojekyll'), '');
}
await writeFile(source('Marvel-Atlas.html'), portable);
console.log('Generated dist/, docs/ and Marvel-Atlas.html.');

