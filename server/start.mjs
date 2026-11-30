import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname } from 'node:path';
import { createPrivateAuth } from './auth.mjs';
try { process.loadEnvFile(); } catch { /* Hosting can supply environment variables directly. */ }
const root = resolve('dist');
const auth = createPrivateAuth(process.env);
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.ico': 'image/x-icon' };
createServer((req, res) => void auth(req, res, async () => {
  try {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const file = pathname === '/' || pathname === '/private' ? resolve(root, 'index.html') : resolve(root, '.' + pathname);
    if (!file.startsWith(root + '/')) { res.writeHead(403).end(); return; }
    const content = await readFile(file);
    res.setHeader('Content-Type', mime[extname(file)] || 'application/octet-stream');
    res.end(content);
  } catch { res.writeHead(404).end('Not found'); }
})).listen(Number(process.env.PORT || 4173), '127.0.0.1', () => console.log('Invitation server ready'));
