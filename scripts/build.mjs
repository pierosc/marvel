import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(fileURLToPath(new URL('../', import.meta.url)));
const source = name => path.join(root, name);
const readText = name => readFile(source(name), 'utf8');
const dataFiles = ['movies.json', 'other-movies.json', 'assets.json', 'stills.json'];
const [html, css, catalog, indexModule, visualModule, app, data] = await Promise.all([
  readText('index.html'),
  readText('src/styles.css'),
  readText('src/catalog.js'),
  readText('src/guide-index.js'),
  readText('src/story-visual.js'),
  readText('src/app.js'),
  Promise.all(dataFiles.map(async file => JSON.parse(await readText('src/' + file))))
]);

// Fail before replacing either distribution if a template path changed.
function replaceTag(template, expression, replacement) {
  if (!expression.test(template)) throw new Error('Missing template element: ' + expression);
  return template.replace(expression, () => replacement);
}

const art = {};
const artDirectory = source('public/assets/art');
for (const name of await readdir(artDirectory)) {
  if (!name.endsWith('.svg')) continue;
  const bytes = await readFile(path.join(artDirectory, name));
  art[name] = 'data:image/svg+xml;base64,' + bytes.toString('base64');
}
for (const name of ['iron-man-1.svg', 'iron-man-2.svg', 'iron-man-3.svg']) {
  if (!art[name]) throw new Error('Missing slide illustration: ' + name);
}
const inlineScript = script => '<script>' + script.replace(/<\/script/gi, '<\\/script') + '</script>';
const dataScript = inlineScript(
  'globalThis.MARVEL_ATLAS_DATA=' + JSON.stringify(data) +
  ';globalThis.MARVEL_ATLAS_ART=' + JSON.stringify(art) + ';'
);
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
  inlineModule('story-visual', visualModule),
  inlineModule('app', app)
].join('\n'));
let portable = replaceTag(html, /<link\b[^>]*href="(?:\.\/|\/)?src\/styles\.css"[^>]*>/, '<style>' + css + '</style>');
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



