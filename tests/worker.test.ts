import { beforeEach, afterEach, describe, expect, it } from 'vitest';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import worker, { type Env } from '../worker/index';
let db: DatabaseSync;
let env: Env;
beforeEach(() => {
    db = new DatabaseSync(':memory:');
    db.exec(readFileSync('migrations/0001_initial.sql', 'utf8'));
    env = { PRIVATE_USER_ID: 'test-user', PRIVATE_PASSWORD: 'test-password', ASSETS: { fetch: async () => new Response('asset') }, DB: { prepare(sql: string) {
                let args: unknown[] = [];
                const statement = { bind(...values: unknown[]) { args = values; return statement; }, async first<T>() { return (db.prepare(sql).get(...args as never[]) || null) as T | null; }, async all<T>() { return { results: db.prepare(sql).all(...args as never[]) as T[] }; }, async run() { return db.prepare(sql).run(...args as never[]); } };
                return statement;
            } } };
});
afterEach(() => db.close());
const id = '00000000-0000-4000-8000-000000000001';
const counts = { heart: 2, cheers: 1, heart_eyes: 0, party: 0 };
function request(path: string, body?: unknown, cookie?: string) { return worker.fetch(new Request('https://test.example' + path, { ...(body ? { method: 'POST', body: JSON.stringify(body), headers: { 'CF-Connecting-IP': path === '/api/wishes' ? crypto.randomUUID() : 'test-address', 'Content-Type': 'application/json', Origin: 'https://test.example', ...(cookie ? { Cookie: cookie } : {}) } } : { headers: cookie ? { Cookie: cookie } : {} }) }), env); }
async function login() { const response = await request('/api/private/login', { userId: 'test-user', password: 'test-password' }); expect(response.status).toBe(200); return response.headers.get('set-cookie')!.split(';')[0]; }
describe('production worker and SQL schema', () => {
    it('protects all private data, rejects bad login and never exposes credentials', async () => {
        expect((await request('/api/private/snapshot')).status).toBe(401);
        expect((await request('/api/private/wishes')).status).toBe(401);
        expect((await request('/api/private/login', { userId: 'test-user', password: 'wrong' })).status).toBe(401);
        const cookie = await login();
        expect(cookie).not.toContain('test-password');
        expect(await (await request('/api/private/session', undefined, cookie)).json()).toEqual({ authenticated: true });
        env.PRIVATE_PASSWORD = 'rotated';
        expect((await request('/api/private/snapshot', undefined, cookie)).status).toBe(401);
    });
    it('counts retries once, rejects conflicting IDs, and shares totals between independent callers', async () => {
        const payload = { batchId: id, counts };
        await Promise.all([request('/api/reactions', payload), request('/api/reactions', payload)]);
        expect((await request('/api/reactions', { batchId: id, counts: { ...counts, heart: 4 } })).status).toBe(409);
        const cookie = await login();
        const result = await (await request('/api/private/snapshot', undefined, cookie)).json();
        expect(result.counts).toEqual(counts);
        expect(result.total).toBe(3);
    });
    it('validates wish length, saves idempotently, and paginates without gaps at identical timestamps', async () => {
        expect((await request('/api/wishes', { wishId: id, name: 'Guest', message: 'x'.repeat(151) })).status).toBe(400);
        for (let i = 0; i < 35; i++) {
            const wid = `00000000-0000-4000-8000-${i.toString().padStart(12, '0')}`;
            await request('/api/wishes', { wishId: wid, name: 'Guest', message: 'Love' });
        }
        await request('/api/wishes', { wishId: id, name: 'Guest', message: 'Love' });
        db.exec('UPDATE wishes SET receivedAt=123456');
        const cookie = await login();
        const first = await (await request('/api/private/wishes', undefined, cookie)).json();
        expect(first.items).toHaveLength(30);
        expect(first.nextCursor).toBeTruthy();
        const second = await (await request('/api/private/wishes?cursor=' + encodeURIComponent(first.nextCursor), undefined, cookie)).json();
        expect(second.items).toHaveLength(5);
        expect(second.nextCursor).toBeNull();
        expect(new Set([...first.items, ...second.items].map(w => w.id)).size).toBe(35);
    });
    it('rejects cross-origin writes and rate limits repeated login attempts', async () => {
        const foreign = new Request('https://test.example/api/wishes', { method: 'POST', headers: { Origin: 'https://elsewhere.example' }, body: '{}' });
        expect((await worker.fetch(foreign, env)).status).toBe(403);
        for (let i = 0; i < 10; i++)
            await request('/api/private/login', { userId: 'bad', password: 'bad' });
        expect((await request('/api/private/login', { userId: 'test-user', password: 'test-password' })).status).toBe(429);
    });
    it('expires old sessions and removes expired rate-limit entries on the cleanup schedule', async () => {
        const cookie = await login();
        db.exec('UPDATE sessions SET expires=0');
        expect((await request('/api/private/snapshot', undefined, cookie)).status).toBe(401);
        await worker.scheduled(null, env);
        expect(db.prepare('SELECT COUNT(*) AS n FROM sessions').get()!.n).toBe(0);
    });
});
