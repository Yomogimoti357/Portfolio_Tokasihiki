import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.ttf': 'font/ttf' };
const allowed = new Set(['/index.html', '/styles.css', '/content.js', '/script.js', '/assets/reference-logo.svg', '/assets/controller.svg', '/assets/hodacat.png', '/assets/bg_patt.png', '/assets/capriola.ttf']);
const port = Number(process.env.PORT || 3000);
for (const skill of ['c', 'csharp', 'java', 'xaml', 'python', 'javascript', 'unity', 'wpf']) {
  allowed.add(`/assets/skills/${skill}.svg`);
}
createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    const relative = pathname === '/' ? '/index.html' : pathname;
    const file = resolve(root, `.${relative}`);
    if (!allowed.has(relative) || !file.startsWith(root.endsWith(sep) ? root : root + sep)) {
      response.writeHead(404).end('Not found');
      return;
    }
    const content = await readFile(file);
    response.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    response.end(content);
  } catch {
    response.writeHead(400).end('Bad request');
  }
}).listen(port, '127.0.0.1', () => console.log(`Local: http://localhost:${port}`));
