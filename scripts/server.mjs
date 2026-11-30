import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { context } from 'esbuild';
import { browserBuildOptions, browserScript, root as projectRoot } from './browser-build.mjs';

const root = path.resolve(projectRoot);
const client = await context(browserBuildOptions(false));
const port = Number(process.env.PORT || 4173);
const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };
const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname === '/health') { res.writeHead(200, { 'Content-Type': 'text/plain' }); return res.end('ok'); }
    const decoded = decodeURIComponent(url.pathname);
    const relative = decoded === '/' ? 'index.html' : decoded.replace(/^\/+/, '');
    if (relative === browserScript) {
      try {
        const build = await client.rebuild();
        res.writeHead(200, { 'Content-Type': mime['.js'], 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' });
        return res.end(req.method === 'HEAD' ? undefined : build.outputFiles[0].contents);
      } catch {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
        return res.end('No se pudo compilar Marvel Atlas. Revisa la salida del servidor.');
      }
    }
    const base = relative.startsWith('assets/') ? path.join(root, 'public') : root;
    const target = path.resolve(base, relative);
    if (!target.startsWith(base + path.sep) || !['index.html', 'src', 'assets'].includes(relative.split('/')[0])) { res.writeHead(403); return res.end('Forbidden'); }
    if (!(await stat(target)).isFile()) throw new Error('Not a file');
    const content = await readFile(target);
    res.writeHead(200, { 'Content-Type': mime[path.extname(target)] || 'application/octet-stream', 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' });
    res.end(req.method === 'HEAD' ? undefined : content);
  } catch { res.writeHead(404); res.end('Not found'); }
});
server.on('close', () => { void client.dispose(); });
server.listen(port, '127.0.0.1', () => console.log(`Local: http://localhost:${port}`));

