import { afterAll, describe, expect, it } from 'vitest';
import { createServer } from 'node:http';
import { createPrivateAuth } from '../server/auth.mjs';
const server = createServer((req, res) => void createHandler(req, res, () => { res.writeHead(404).end(); }));
const createHandler = createPrivateAuth({ PRIVATE_USER_ID: 'test-user', PRIVATE_PASSWORD: 'test-password' });
await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
const address = server.address();
const url = `http://127.0.0.1:${typeof address === 'object' && address ? address.port : 0}/api/private`;
afterAll(() => new Promise<void>((resolve) => server.close(() => resolve())));
describe('server-only private login', () => {
  it('denies anonymous access and rejects incorrect credentials', async () => {
    expect(await (await fetch(`${url}/session`)).json()).toEqual({ authenticated: false });
    const response = await fetch(`${url}/login`, { method: 'POST', body: JSON.stringify({ userId: 'test-user', password: 'wrong' }) });
    expect(response.status).toBe(401);
    expect(response.headers.get('set-cookie')).toBeNull();
  });
  it('creates an HttpOnly session only for the correct pair', async () => {
    const response = await fetch(`${url}/login`, { method: 'POST', body: JSON.stringify({ userId: 'test-user', password: 'test-password' }) });
    expect(response.status).toBe(200);
    const cookie = response.headers.get('set-cookie')!;
    expect(cookie).toContain('HttpOnly'); expect(cookie).toContain('SameSite=Strict');
    const session = await fetch(`${url}/session`, { headers: { Cookie: cookie.split(';')[0] } });
    expect(await session.json()).toEqual({ authenticated: true });
    expect(session.headers.get('cache-control')).toBe('no-store');
  });
  it('rejects cross-site login posts', async () => {
    const response = await fetch(`${url}/login`, { method: 'POST', headers: { 'sec-fetch-site': 'cross-site' }, body: '{}' });
    expect(response.status).toBe(403);
  });
});
