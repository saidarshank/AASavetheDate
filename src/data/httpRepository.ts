import type { ExperienceRepository, ReactionBatch, WishInput, Snapshot, WishPage } from './contracts';
async function request<T>(path: string, body?: unknown): Promise<T> {
    const response = await fetch(path, { credentials: 'same-origin', cache: 'no-store', ...(body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}) });
    const result = await response.json();
    if (response.status === 401) {
        location.reload();
        throw new Error('Please sign in again.');
    }
    if (!response.ok)
        throw new Error(result.error || 'Could not save right now. Please try again.');
    return result;
}
export class HttpRepository implements ExperienceRepository {
    async acceptReactions(batch: ReactionBatch) { await request('/api/reactions', batch); }
    async submitWish(wish: WishInput) { await request('/api/wishes', wish); }
    getSnapshot() { return request<Snapshot>('/api/private/snapshot'); }
    getWishes(cursor?: string) { return request<WishPage>('/api/private/wishes' + (cursor ? '?cursor=' + encodeURIComponent(cursor) : '')); }
}
