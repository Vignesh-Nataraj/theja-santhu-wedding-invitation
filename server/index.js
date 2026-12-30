import { createServer } from 'node:http';
import { createReadStream, statSync } from 'node:fs';
import { resolve, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash, timingSafeEqual } from 'node:crypto';
import { openDatabase, validateRsvp, saveRsvp, exportCsv } from './database.js';
import { invitation } from '../public/config.js';
import { findPhotos } from './photos.js';

const publicRoot = fileURLToPath(new URL('../public/', import.meta.url));
const types = {
  '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8',
  '.svg':'image/svg+xml', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.png':'image/png', '.webp':'image/webp',
  '.avif':'image/avif', '.mp3':'audio/mpeg', '.wav':'audio/wav', '.ogg':'audio/ogg', '.ico':'image/x-icon'
};
const hash = text => createHash('sha256').update(text).digest();
function authorized(header, token) {
  if (!token || typeof header !== 'string' || !header.startsWith('Bearer ')) return false;
  return timingSafeEqual(hash(header.slice(7)), hash(token));
}
function json(res, status, body) {
  res.writeHead(status, {'Content-Type':'application/json; charset=utf-8', 'Cache-Control':'no-store'});
  res.end(JSON.stringify(body));
}
async function readJson(req) {
  let size = 0;
  const chunks = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 8192) throw Object.assign(new Error('Request too large.'), {status:413});
    chunks.push(chunk);
  }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')); }
  catch { throw Object.assign(new Error('Invalid JSON.'), {status:400}); }
}
export function createApp({ db = openDatabase(), adminToken = process.env.RSVP_ADMIN_TOKEN || '', publicOrigin = process.env.PUBLIC_ORIGIN || '' } = {}) {
  const requests = new Map();
  const windowMs = 10 * 60 * 1000;
  const cleanup = setInterval(() => {
    for (const [key, entry] of requests) if (Date.now() - entry.start > windowMs) requests.delete(key);
  }, windowMs);
  cleanup.unref();
  const server = createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' https: data:; media-src 'self' https:; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'");
    try {
      const url = new URL(req.url, 'http://localhost');
      if (url.pathname === '/api/photos' && req.method === 'GET') {
        return json(res, 200, findPhotos(resolve(publicRoot, 'photos')));
      }
      if (url.pathname === '/api/rsvps' && req.method === 'POST') {
        if (!invitation.rsvpEnabled) return json(res, 403, {error:'RSVP is currently closed.'});
        if (!(req.headers['content-type'] || '').toLowerCase().startsWith('application/json')) return json(res, 415, {error:'JSON is required.'});
        const origin = req.headers.origin;
        if (origin) {
          let allowed = false;
          try {
            const parsed = new URL(origin);
            allowed = publicOrigin ? parsed.origin === new URL(publicOrigin).origin :
              ['http:','https:'].includes(parsed.protocol) && parsed.host === req.headers.host;
          } catch {}
          if (!allowed) return json(res, 403, {error:'This request is not allowed.'});
        }
        const key = req.socket.remoteAddress || 'unknown';
        const now = Date.now();
        let entry = requests.get(key);
        if (!entry || now - entry.start >= windowMs) {
          if (requests.size >= 10000) return json(res, 503, {error:'Please try again later.'});
          entry = {start:now, count:0}; requests.set(key, entry);
        }
        if (++entry.count > 60) return json(res, 429, {error:'Too many attempts. Please try again later.'});
        const result = validateRsvp(await readJson(req));
        if (result.error) return json(res, 400, {error:result.error});
        saveRsvp(db, result.value);
        return json(res, 201, {ok:true});
      }
      if (url.pathname === '/api/admin/rsvps.csv' && req.method === 'GET') {
        if (!authorized(req.headers.authorization, adminToken)) return json(res, 401, {error:'Unauthorized.'});
        res.writeHead(200, {'Content-Type':'text/csv; charset=utf-8', 'Content-Disposition':'attachment; filename="rsvps.csv"', 'Cache-Control':'no-store'});
        return res.end(exportCsv(db));
      }
      if (url.pathname.startsWith('/api/')) return json(res, 404, {error:'Not found.'});
      if (!['GET','HEAD'].includes(req.method)) return json(res, 405, {error:'Method not allowed.'});
      let pathname;
      try { pathname = decodeURIComponent(url.pathname); } catch { return json(res, 400, {error:'Invalid path.'}); }
      const root = resolve(publicRoot);
      const file = resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
      if (!file.startsWith(root + sep)) return json(res, 403, {error:'Forbidden.'});
      let stat;
      try { stat = statSync(file); } catch { return json(res, 404, {error:'Not found.'}); }
      const type = types[extname(file).toLowerCase()];
      if (!stat.isFile() || !type) return json(res, 404, {error:'Not found.'});
      res.writeHead(200, {'Content-Type':type, 'Content-Length':stat.size, 'Cache-Control':extname(file) === '.jpg' ? 'public, max-age=86400' : 'no-cache'});
      if (req.method === 'HEAD') return res.end();
      createReadStream(file).on('error', () => res.destroy()).pipe(res);
    } catch (error) {
      if (!res.headersSent) json(res, error.status || 500, {error:error.status ? error.message : 'Unable to save your response. Please try again.'});
      else res.destroy();
    }
  });
  server.on('close', () => { clearInterval(cleanup); db.close(); });
  return server;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || 3000);
  const server = createApp();
  server.listen(port, '0.0.0.0', () => console.log(`Theja and Santhu Wedding Invitation is listening on http://localhost:${port}`));
  for (const signal of ['SIGINT','SIGTERM']) process.on(signal, () => server.close(() => process.exit(0)));
}
