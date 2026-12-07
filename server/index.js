import http from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createAiHandler } from './ai-handler.js';

const serverDir = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(serverDir, '..');
const distDir = path.join(projectRoot, 'dist');

try {
  if (typeof process.loadEnvFile === 'function') {
    process.loadEnvFile(path.join(projectRoot, '.env'));
  }
} catch {
  // .env is optional; the app still serves without AI features.
}

const apiKey = (process.env.GROQ_API_KEY || '').trim();
const aiHandler = createAiHandler({ apiKey });

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
};

function serveFile(req, res, filePath, statusCode = 200) {
  const ext = path.extname(filePath).toLowerCase();
  const type = MIME_TYPES[ext] || 'application/octet-stream';
  const isHashedAsset = /\/assets\//.test(filePath);

  res.statusCode = statusCode;
  res.setHeader('Content-Type', type);
  res.setHeader(
    'Cache-Control',
    isHashedAsset ? 'public, max-age=31536000, immutable' : 'no-cache'
  );

  if (req.method === 'HEAD') {
    res.end();
    return;
  }

  const stream = createReadStream(filePath);
  stream.on('error', () => {
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    }
    res.end('Failed to read file.');
  });
  stream.pipe(res);
}

const server = http.createServer(async (req, res) => {
  let url;
  try {
    url = new URL(req.url || '/', `http://${req.headers.host || '127.0.0.1'}`);
  } catch {
    res.statusCode = 400;
    res.end('Bad request');
    return;
  }

  if (url.pathname.startsWith('/api/')) {
    await aiHandler(req, res);
    return;
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.statusCode = 405;
    res.setHeader('Allow', 'GET, HEAD');
    res.end('Method Not Allowed');
    return;
  }

  if (!existsSync(distDir)) {
    res.statusCode = 500;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end('Build output not found. Run `npm run build` before `npm start`.');
    return;
  }

  const indexFile = path.join(distDir, 'index.html');
  let requestedPath;
  try {
    requestedPath = path.normalize(
      path.join(distDir, decodeURIComponent(url.pathname))
    );
  } catch {
    res.statusCode = 400;
    res.end('Bad request');
    return;
  }

  if (!requestedPath.startsWith(distDir + path.sep) && requestedPath !== distDir) {
    res.statusCode = 403;
    res.end('Forbidden');
    return;
  }

  const hasExtension = path.extname(requestedPath) !== '';

  if (existsSync(requestedPath) && statSync(requestedPath).isFile()) {
    serveFile(req, res, requestedPath);
    return;
  }

  if (hasExtension) {
    res.statusCode = 404;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end('Not found');
    return;
  }

  serveFile(req, res, indexFile);
});

const port = Number(process.env.PORT) || 4173;
// Hosting platforms (Render, containers) route to the service over the network,
// so the production server must accept connections on all interfaces.
const host = process.env.HOST || '0.0.0.0';

server.listen(port, host, () => {
  console.log(`PromptForge is running at http://${host}:${port}`);
  if (!apiKey) {
    console.log(
      'AI features are disabled: no GROQ_API_KEY found in .env. Add a key and restart to enable them.'
    );
  }
});
