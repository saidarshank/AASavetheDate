import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
const digest = (value) => createHash('sha256').update(value).digest();
export function createPrivateAuth(env) {
  const sessions = new Map();
  const attempts = new Map();
  return async function auth(req, res, next) {
    const path = req.url.split('?')[0];
    if (!path.startsWith('/api/private/')) return next();
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Type', 'application/json');
    const send = (status, data) => { res.statusCode = status; res.end(JSON.stringify(data)); };
    const token = /(?:^|;\s*)aa_session=([^;]+)/.exec(req.headers.cookie || '')?.[1];
    const now = Date.now();
    for (const [key, expires] of sessions) if (expires <= now) sessions.delete(key);
    for (const [key, entry] of attempts) if (entry.until <= now) attempts.delete(key);
    if (path === '/api/private/session' && req.method === 'GET') return send(200, { authenticated: !!token && (sessions.get(token) || 0) > now });
    if (path !== '/api/private/login' || req.method !== 'POST') return send(404, {});
    if (!env.PRIVATE_USER_ID || !env.PRIVATE_PASSWORD) return send(503, { error: 'Private access is not configured on this server.' });
    if (!['same-origin', 'none', undefined].includes(req.headers['sec-fetch-site'])) return send(403, { error: 'Please sign in from this website.' });
    const key = req.socket.remoteAddress;
    const previous = attempts.get(key);
    if (previous && previous.count >= 10) return send(429, { error: 'Too many attempts. Please try again in a minute.' });
    let body = '';
    try {
      for await (const chunk of req) { body += chunk; if (body.length > 2048) return send(413, {}); }
      const input = JSON.parse(body);
      const userValid = timingSafeEqual(digest(String(input.userId || '')), digest(env.PRIVATE_USER_ID));
      const passwordValid = timingSafeEqual(digest(String(input.password || '')), digest(env.PRIVATE_PASSWORD));
      if (!userValid || !passwordValid) {
        attempts.set(key, { count: (previous?.count || 0) + 1, until: previous?.until || now + 60_000 });
        return send(401, { error: 'The user ID or password is incorrect.' });
      }
      attempts.delete(key);
      const session = randomBytes(32).toString('hex');
      sessions.set(session, now + 8 * 60 * 60 * 1000);
      const secure = req.socket.encrypted || env.NODE_ENV === 'production';
      res.setHeader('Set-Cookie', `aa_session=${session}; HttpOnly; SameSite=Strict; Path=/api/private; Max-Age=28800${secure ? '; Secure' : ''}`);
      send(200, { authenticated: true });
    } catch { send(400, { error: 'Unable to sign in. Please try again.' }); }
  };
}
