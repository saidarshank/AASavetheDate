import { validateCounts, totalCounts, type Counts } from '../src/reactions/types';
import { validateWish } from '../src/shared/validation';
type Statement = {
    bind(...args: unknown[]): Statement;
    first<T>(): Promise<T | null>;
    all<T>(): Promise<{
        results: T[];
    }>;
    run(): Promise<unknown>;
};
export type Env = {
    DB: {
        prepare(sql: string): Statement;
    };
    ASSETS: {
        fetch(request: Request): Promise<Response>;
    };
    PRIVATE_USER_ID: string;
    PRIVATE_PASSWORD: string;
};
class InputError extends Error {
}
const json = (data: unknown, status = 200, headers: Record<string, string> = {}) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...headers } });
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const hash = async (text: string) => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))), n => n.toString(16).padStart(2, '0')).join('');
async function equal(a: string, b: string) { const x = await hash(a), y = await hash(b); let diff = 0; for (let i = 0; i < x.length; i++)
    diff |= x.charCodeAt(i) ^ y.charCodeAt(i); return diff === 0; }
async function body(request: Request) {
    if (!request.headers.get('content-type')?.includes('application/json'))
        throw new InputError('Expected JSON.');
    const reader = request.body?.getReader();
    if (!reader)
        throw new InputError('Missing request.');
    const chunks: Uint8Array[] = [];
    let size = 0;
    for (;;) {
        const { done, value } = await reader.read();
        if (done)
            break;
        size += value.length;
        if (size > 16384) {
            await reader.cancel();
            throw new InputError('Request too large.');
        }
        chunks.push(value);
    }
    const data = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) {
        data.set(chunk, offset);
        offset += chunk.length;
    }
    return JSON.parse(new TextDecoder().decode(data));
}
async function limited(env: Env, key: string, max: number) {
    const now = Date.now();
    const row = await env.DB.prepare('INSERT INTO rate_limits(key,count,expires) VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET count=CASE WHEN expires<=? THEN 1 ELSE count+1 END, expires=CASE WHEN expires<=? THEN excluded.expires ELSE expires END RETURNING count').bind(key, now + 60000, now, now).first<{
        count: number;
    }>();
    return (row?.count || 0) > max;
}
async function handle(request: Request, env: Env) {
    const url = new URL(request.url), path = url.pathname;
    if (!path.startsWith('/api/'))
        return env.ASSETS.fetch(request);
    if (!env.DB)
        return json({ error: 'Database binding DB is missing.' }, 503);
    if (request.method === 'POST') {
        if (request.headers.get('origin') !== url.origin)
            return json({ error: 'Invalid origin.' }, 403);
        const ip = await hash(request.headers.get('CF-Connecting-IP') || 'local');
        const group = path === '/api/private/login' ? 'login' : path === '/api/wishes' ? 'wishes' : 'reactions';
        if (await limited(env, `${group}:${ip}`, group === 'login' ? 10 : group === 'wishes' ? 10 : 300))
            return json({ error: 'Too many requests. Try again in a minute.' }, 429, { 'Retry-After': '60' });
    }
    const configured = !!env.PRIVATE_USER_ID && !!env.PRIVATE_PASSWORD;
    const version = configured ? await hash(env.PRIVATE_USER_ID + ':' + env.PRIVATE_PASSWORD) : '';
    const token = /(?:^|;\s*)aa_session=([^;]+)/.exec(request.headers.get('cookie') || '')?.[1];
    const session = token && configured ? await env.DB.prepare('SELECT expires FROM sessions WHERE token=? AND credential_version=? AND expires>?').bind(await hash(token), version, Date.now()).first<{
        expires: number;
    }>() : null;
    if (path === '/api/private/session' && request.method === 'GET')
        return json({ authenticated: !!session });
    if (path === '/api/private/login' && request.method === 'POST') {
        if (!configured)
            return json({ error: 'Private access secrets have not been configured.' }, 503);
        const input = await body(request);
        const validUser = await equal(String(input.userId || ''), env.PRIVATE_USER_ID), validPassword = await equal(String(input.password || ''), env.PRIVATE_PASSWORD);
        if (!validUser || !validPassword)
            return json({ error: 'The user ID or password is incorrect.' }, 401);
        const bytes = crypto.getRandomValues(new Uint8Array(32));
        const value = Array.from(bytes, n => n.toString(16).padStart(2, '0')).join('');
        await env.DB.prepare('INSERT INTO sessions(token,expires,credential_version) VALUES(?,?,?)').bind(await hash(value), Date.now() + 28800000, version).run();
        return json({ authenticated: true }, 200, { 'Set-Cookie': `aa_session=${value}; HttpOnly; SameSite=Strict; Path=/api/private; Max-Age=28800${url.protocol === 'https:' ? '; Secure' : ''}` });
    }
    if (path.startsWith('/api/private/') && !session)
        return json({ error: 'Please sign in.' }, 401);
    if (path === '/api/private/snapshot' && request.method === 'GET') {
        const counts = await env.DB.prepare('SELECT heart,cheers,heart_eyes,party FROM totals WHERE id=1').first<Counts>();
        if (!counts)
            throw new Error('Database not initialized');
        return json({ counts, total: totalCounts(counts), asOf: Date.now() });
    }
    if (path === '/api/private/wishes' && request.method === 'GET') {
        let cursor: [
            number,
            string
        ] | null = null;
        if (url.searchParams.has('cursor')) {
            try {
                cursor = JSON.parse(atob(url.searchParams.get('cursor')!));
            }
            catch {
                return json({ error: 'Invalid cursor.' }, 400);
            }
            if (!Array.isArray(cursor) || cursor.length !== 2 || !Number.isSafeInteger(cursor[0]) || !uuid.test(cursor[1]))
                return json({ error: 'Invalid cursor.' }, 400);
        }
        const query = cursor ? env.DB.prepare('SELECT * FROM wishes WHERE receivedAt<? OR (receivedAt=? AND id<?) ORDER BY receivedAt DESC,id DESC LIMIT 31').bind(cursor[0], cursor[0], cursor[1]) : env.DB.prepare('SELECT * FROM wishes ORDER BY receivedAt DESC,id DESC LIMIT 31');
        const rows = (await query.all<{
            id: string;
            name: string;
            message: string;
            receivedAt: number;
        }>()).results;
        const items = rows.slice(0, 30), last = items.at(-1);
        return json({ items, nextCursor: rows.length > 30 && last ? btoa(JSON.stringify([last.receivedAt, last.id])) : null });
    }
    if (path === '/api/reactions' && request.method === 'POST') {
        const input = await body(request);
        if (!uuid.test(input.batchId))
            return json({ error: 'Invalid batch ID.' }, 400);
        let counts: Counts;
        try {
            counts = validateCounts(input.counts);
        }
        catch {
            return json({ error: 'Invalid reaction counts.' }, 400);
        }
        const values = [counts.heart, counts.cheers, counts.heart_eyes, counts.party];
        await env.DB.prepare('INSERT OR IGNORE INTO reaction_batches(id,heart,cheers,heart_eyes,party,received_at) VALUES(?,?,?,?,?,?)').bind(input.batchId, ...values, Date.now()).run();
        const old = await env.DB.prepare('SELECT heart,cheers,heart_eyes,party FROM reaction_batches WHERE id=?').bind(input.batchId).first<Counts>();
        if (!old || Object.keys(counts).some(k => old[k as keyof Counts] !== counts[k as keyof Counts]))
            return json({ error: 'Batch ID already used.' }, 409);
        return json({ saved: true });
    }
    if (path === '/api/wishes' && request.method === 'POST') {
        const input = await body(request);
        if (!uuid.test(input.wishId) || typeof input.name !== 'string' || typeof input.message !== 'string')
            return json({ error: 'Invalid wish.' }, 400);
        let clean;
        try {
            clean = validateWish(input.name, input.message);
        }
        catch (error) {
            return json({ error: (error as Error).message }, 400);
        }
        await env.DB.prepare('INSERT OR IGNORE INTO wishes(id,name,message,receivedAt) VALUES(?,?,?,?)').bind(input.wishId, clean.name, clean.message, Date.now()).run();
        const old = await env.DB.prepare('SELECT name,message FROM wishes WHERE id=?').bind(input.wishId).first<{
            name: string;
            message: string;
        }>();
        if (old?.name !== clean.name || old?.message !== clean.message)
            return json({ error: 'Wish ID already used.' }, 409);
        return json({ saved: true });
    }
    return json({ error: 'Not found.' }, 404);
}
export default {
    async fetch(request: Request, env: Env) { try {
        return await handle(request, env);
    }
    catch (error) {
        if (error instanceof InputError || error instanceof SyntaxError)
            return json({ error: 'Invalid request.' }, 400);
        console.error('Request failed', { path: new URL(request.url).pathname, message: error instanceof Error ? error.message : 'Unknown error' });
        return json({ error: 'Unable to complete this request. Please try again.' }, 500);
    } },
    async scheduled(_event: unknown, env: Env) { await env.DB.prepare('DELETE FROM sessions WHERE expires<?').bind(Date.now()).run(); await env.DB.prepare('DELETE FROM rate_limits WHERE expires<?').bind(Date.now()).run(); }
};
