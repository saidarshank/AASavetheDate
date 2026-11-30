import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LocalPreviewRepository } from '../src/data/localPreviewRepository';
import { emptyCounts } from '../src/reactions/types';

beforeEach(() => { vi.stubGlobal('navigator', { onLine: true }); });
const repository = () => new LocalPreviewRepository(crypto.randomUUID());

describe('development adapter persistence', () => {
  it('captures exactly 100 independent heart taps under concurrent writes', async () => {
    const repo = repository();
    await Promise.all(Array.from({ length: 100 }, () => repo.acceptReactions({ batchId: crypto.randomUUID(), counts: { ...emptyCounts(), heart: 1 } })));
    const snapshot = await repo.getSnapshot();
    expect(snapshot.total).toBe(100);
    expect(snapshot.counts.heart).toBe(100);
  });
  it('identical retries count once and changed payloads using the same ID fail', async () => {
    const repo = repository();
    const batch = { batchId: crypto.randomUUID(), counts: { heart: 100, cheers: 25, heart_eyes: 3, party: 2 } };
    await Promise.all(Array.from({ length: 4 }, () => repo.acceptReactions(batch)));
    expect((await repo.getSnapshot()).total).toBe(130);
    await expect(repo.acceptReactions({ ...batch, counts: { ...batch.counts, heart: 101 } })).rejects.toThrow(/already/);
    expect((await repo.getSnapshot()).total).toBe(130);
  });
  it('transactions from two repository instances do not overwrite counts', async () => {
    const database = crypto.randomUUID();
    const tabA = new LocalPreviewRepository(database), tabB = new LocalPreviewRepository(database);
    await Promise.all(Array.from({ length: 40 }, (_, index) => (index % 2 ? tabA : tabB).acceptReactions({ batchId: crypto.randomUUID(), counts: { ...emptyCounts(), cheers: 1 } })));
    expect((await tabA.getSnapshot()).counts.cheers).toBe(40);
    expect((await tabB.getSnapshot()).total).toBe(40);
  });
  it('saved totals survive a new repository instance', async () => {
    const database = crypto.randomUUID();
    await new LocalPreviewRepository(database).acceptReactions({ batchId: crypto.randomUUID(), counts: { ...emptyCounts(), party: 7 } });
    expect((await new LocalPreviewRepository(database).getSnapshot()).counts.party).toBe(7);
  });
  it('wish retries create one record; content is plain text and normalized', async () => {
    const repo = repository();
    const wish = { wishId: crypto.randomUUID(), name: '  Jose\u0301 ', message: '<b>Much love!</b>' };
    await repo.submitWish(wish); await repo.submitWish(wish);
    const page = await repo.getWishes();
    expect(page.items).toHaveLength(1);
    expect(page.items[0]).toMatchObject({ name: 'José', message: '<b>Much love!</b>' });
    await expect(repo.submitWish({ ...wish, message: 'Changed' })).rejects.toThrow(/already/);
  });
  it('rejects offline wishes without fake success and enforces the same length limit', async () => {
    const repo = repository();
    vi.stubGlobal('navigator', { onLine: false });
    await expect(repo.submitWish({ wishId: crypto.randomUUID(), name: 'Guest', message: 'Love' })).rejects.toThrow(/offline/);
    expect((await repo.getWishes()).items).toHaveLength(0);
    vi.stubGlobal('navigator', { onLine: true });
    await expect(repo.submitWish({ wishId: crypto.randomUUID(), name: 'Guest', message: 'a'.repeat(151) })).rejects.toThrow(/150/);
  });
  it('cursor pagination has no duplicates or gaps, including tied timestamps', async () => {
    const repo = repository();
    await Promise.all(Array.from({ length: 65 }, (_, i) => repo.submitWish({ wishId: crypto.randomUUID(), name: `Guest ${i}`, message: `Wish ${i}` })));
    const first = await repo.getWishes();
    const second = await repo.getWishes(first.nextCursor!);
    const third = await repo.getWishes(second.nextCursor!);
    expect(first.items).toHaveLength(30); expect(second.items).toHaveLength(30); expect(third.items).toHaveLength(5);
    expect(new Set([...first.items, ...second.items, ...third.items].map((item) => item.id)).size).toBe(65);
    expect(third.nextCursor).toBe(null);
  });
});
