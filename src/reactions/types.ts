export const reactions = [
  { id: 'heart', emoji: '❤️', label: 'Love' },
  { id: 'cheers', emoji: '🥂', label: 'Cheers' },
  { id: 'heart_eyes', emoji: '😍', label: 'Adoration' },
  { id: 'party', emoji: '🥳', label: 'Celebration' },
] as const;
export type ReactionId = typeof reactions[number]['id'];
export type Counts = Record<ReactionId, number>;
export const emptyCounts = (): Counts => ({ heart: 0, cheers: 0, heart_eyes: 0, party: 0 });
export const totalCounts = (counts: Counts) => reactions.reduce((sum, r) => sum + counts[r.id], 0);

export function validateCounts(value: unknown): Counts {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Invalid reaction counts.');
  const counts = value as Counts;
  if (Object.keys(counts).length !== 4 || reactions.some(({ id }) => !Number.isSafeInteger(counts[id]) || counts[id] < 0)) {
    throw new Error('Invalid reaction counts.');
  }
  const total = totalCounts(counts);
  if (total < 1 || total > 250) throw new Error('A batch must contain 1–250 reactions.');
  return counts;
}
