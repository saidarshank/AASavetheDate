import { eventConfig } from '../shared/eventConfig';
import { validateWish } from '../shared/validation';
import { emptyCounts, totalCounts, validateCounts, reactions, type Counts } from '../reactions/types';
import type { ExperienceRepository, ReactionBatch, Snapshot, Wish, WishInput, WishPage } from './contracts';

// Development adapter only. IndexedDB transactions acknowledge local persistence,
// never delivery to the couple. A production build cannot instantiate this adapter.
const DB_NAME = `aa-save-the-date-local-preview-v1${import.meta.env.MODE === 'qa' ? '-qa' : ''}`;
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const request = <T>(req: IDBRequest<T>) => new Promise<T>((resolve, reject) => {
  req.onsuccess = () => resolve(req.result);
  req.onerror = () => reject(new Error('Local preview storage is unavailable. Please enable browser storage and retry.'));
});
const committed = (tx: IDBTransaction) => new Promise<void>((resolve, reject) => {
  tx.oncomplete = () => resolve();
  tx.onerror = tx.onabort = () => reject(new Error('Could not save to this browser. Please retry.'));
});

export class LocalPreviewRepository implements ExperienceRepository {
  private database: Promise<IDBDatabase>;
  constructor(name = DB_NAME) {
    this.database = new Promise((resolve, reject) => {
      if (!import.meta.env.DEV && import.meta.env.MODE !== 'test') {
        reject(new Error('The local preview adapter is disabled in production.')); return;
      }
      if (typeof indexedDB === 'undefined') { reject(new Error('Browser storage is unavailable.')); return; }
      const open = indexedDB.open(name, 1);
      open.onupgradeneeded = () => {
        open.result.createObjectStore('batches', { keyPath: 'batchId' });
        open.result.createObjectStore('totals');
        open.result.createObjectStore('wishes', { keyPath: 'id' });
      };
      open.onsuccess = () => resolve(open.result);
      open.onerror = () => reject(new Error('Local preview storage is unavailable.'));
      open.onblocked = () => reject(new Error('Close older preview tabs and retry.'));
    });
    // Avoid an unhandled rejection before the first user action.
    void this.database.catch(() => {});
  }

  async acceptReactions(batch: ReactionBatch) {
    if (!uuid.test(batch.batchId)) throw new Error('Invalid batch ID.');
    validateCounts(batch.counts);
    const db = await this.database;
    const tx = db.transaction(['batches', 'totals'], 'readwrite');
    const done = committed(tx);
    const batches = tx.objectStore('batches');
    const totals = tx.objectStore('totals');
    const existing = await request(batches.get(batch.batchId)) as ReactionBatch | undefined;
    if (existing) {
      await done;
      if (reactions.some(({ id }) => existing.counts[id] !== batch.counts[id])) throw new Error('This batch ID is already in use.');
      return;
    }
    const current = (await request(totals.get(eventConfig.id)) as Counts | undefined) ?? emptyCounts();
    for (const { id } of reactions) current[id] += batch.counts[id];
    batches.add({ ...batch, eventId: eventConfig.id });
    totals.put(current, eventConfig.id);
    await done;
  }

  async submitWish(input: WishInput) {
    if (!navigator.onLine) throw new Error('You’re offline. Your wish is still here; reconnect and try again.');
    if (!uuid.test(input.wishId)) throw new Error('Invalid wish ID.');
    const clean = validateWish(input.name, input.message);
    const db = await this.database;
    const tx = db.transaction('wishes', 'readwrite');
    const done = committed(tx);
    const store = tx.objectStore('wishes');
    const existing = await request(store.get(input.wishId)) as Wish | undefined;
    if (existing) {
      await done;
      if (existing.name !== clean.name || existing.message !== clean.message) throw new Error('This wish ID is already in use.');
      return;
    }
    store.add({ id: input.wishId, ...clean, receivedAt: Date.now() } satisfies Wish);
    await done;
  }

  async getSnapshot(): Promise<Snapshot> {
    const db = await this.database;
    const tx = db.transaction('totals');
    const counts = (await request(tx.objectStore('totals').get(eventConfig.id)) as Counts | undefined) ?? emptyCounts();
    return { counts, total: totalCounts(counts), asOf: Date.now() };
  }

  async getWishes(cursor?: string): Promise<WishPage> {
    const db = await this.database;
    const all = await request(db.transaction('wishes').objectStore('wishes').getAll()) as Wish[];
    all.sort((a, b) => b.receivedAt - a.receivedAt || b.id.localeCompare(a.id));
    let filtered = all;
    if (cursor) {
      const [timestamp, id] = JSON.parse(atob(cursor)) as [number, string];
      filtered = all.filter((wish) => wish.receivedAt < timestamp || (wish.receivedAt === timestamp && wish.id.localeCompare(id) < 0));
    }
    const items = filtered.slice(0, 30);
    const last = items.at(-1);
    return { items, nextCursor: filtered.length > 30 && last ? btoa(JSON.stringify([last.receivedAt, last.id])) : null };
  }
}
