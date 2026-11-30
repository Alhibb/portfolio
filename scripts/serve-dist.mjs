#!/usr/bin/env node
/**
 * Lightweight zero-dependency static server for dist/ during Playwright E2E tests.
 * Mirrors Apache clean-URL directory resolution, 301 legacy CV redirect, security headers, and 404 status.
 */
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';

const DIST = path.resolve('dist');
const PORT = Number(process.env.PORT || 4321);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.pdf': 'application/pdf',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

async function resolveFile(urlPathname) {
  const clean = decodeURIComponent(urlPathname.split('?')[0]);
  const safeRel = path.normalize(clean).replace(/^(\.\.(\/|\\|$))+/, '').replace(/^[/\\]+/, '');
  const candidates = clean === '/'
    ? [path.join(DIST, 'index.html')]
    : [
        path.join(DIST, safeRel),
        path.join(DIST, safeRel, 'index.html'),
        path.join(DIST, `${safeRel}.html`),
      ];
  for (const c of candidates) {
    if (!c.startsWith(DIST)) continue;
    try {
      const st = await fs.stat(c);
      if (st.isFile()) return c;
    } catch {}
  }
  return null;
}

const server = http.createServer(async (req, res) => {
  const urlPath = (req.url || '/').split('?')[0];

  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

  if (urlPath === '/Ibrahim_Rabiu_CV_v4.pdf') {
    res.writeHead(301, { Location: '/Ibrahim_Rabiu_CV_2026.pdf' });
    res.end();
    return;
  }

  const file = await resolveFile(urlPath);
  if (!file) {
    const notFoundFile = path.join(DIST, '404.html');
    try {
      const html404 = await fs.readFile(notFoundFile);
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(html404);
    } catch {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
    }
    return;
  }

  const ext = path.extname(file).toLowerCase();
  const body = await fs.readFile(file);
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  res.end(body);
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`[serve-dist] Listening on http://127.0.0.1:${PORT}`);
});
