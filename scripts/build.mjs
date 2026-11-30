import { cp, mkdir, rm, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const root = fileURLToPath(new URL('../', import.meta.url));
const dest = path.join(root, 'dist');
// Only the generated dist directory inside this project is replaced.
if (path.dirname(dest) !== path.resolve(root)) throw new Error('Invalid output directory');
await rm(dest, { recursive: true, force: true });
await mkdir(dest, { recursive: true });
await cp(path.join(root, 'index.html'), path.join(dest, 'index.html'));
await cp(path.join(root, 'src'), path.join(dest, 'src'), { recursive: true });
await cp(path.join(root, 'public'), dest, { recursive: true });
const [html, css, catalog, app, mcu, other, assets] = await Promise.all([
  'index.html', 'src/styles.css', 'src/catalog.js', 'src/app.js', 'src/movies.json', 'src/other-movies.json', 'src/assets.json'
].map(name => readFile(path.join(root, name), 'utf8')));
const safe = text => text.replaceAll('</script', '<\\/script');
const embeddedData = JSON.stringify([JSON.parse(mcu), JSON.parse(other), JSON.parse(assets)]);
const script = catalog.replaceAll('export ', '') + '\nconst esc=escapeHtml;\n' + app.replace(/^import .*?;\s*/s, '');
const portable = html
  .replace('<link rel="stylesheet" href="/src/styles.css" />', `<style>${css}</style>`)
  .replace('<script type="module" src="/src/app.js"></script>', '')
  .replace('<link rel="icon" type="image/svg+xml" href="/assets/favicon.svg" />', '')
  .replace('</body>', `<script>globalThis.MARVEL_ATLAS_DATA=${safe(embeddedData)};<\/script><script>${safe(script)}<\/script></body>`);
// Escaping keeps film text inside script data.
await writeFile(path.join(root, 'Marvel-Atlas.html'), portable);
console.log('Built static frontend in dist/ and portable Marvel-Atlas.html');
