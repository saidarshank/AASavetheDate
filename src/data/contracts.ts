import type { Counts } from '../reactions/types';

export type ReactionBatch = { batchId: string; counts: Counts };
export type WishInput = { wishId: string; name: string; message: string };
export type Wish = { id: string; name: string; message: string; receivedAt: number };
export type Snapshot = { counts: Counts; total: number; asOf: number };
export type WishPage = { items: Wish[]; nextCursor: string | null };
export interface ExperienceRepository {
  acceptReactions(batch: ReactionBatch): Promise<void>;
  submitWish(wish: WishInput): Promise<void>;
  getSnapshot(): Promise<Snapshot>;
  getWishes(cursor?: string): Promise<WishPage>;
}
