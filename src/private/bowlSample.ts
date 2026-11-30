import { emptyCounts, reactions, totalCounts, type Counts } from '../reactions/types';

// One visual capacity on every device. Authoritative totals are never sampled.
export const MAX_BOWL_EMOJIS = 120;

export function buildBowlSample(actual: Counts) {
  const total = totalCounts(actual);
  if (total <= MAX_BOWL_EMOJIS) return { counts: { ...actual }, visible: total, sampled: false };
  const counts = emptyCounts();
  const quotas = reactions.map(({ id }, order) => {
    const exact = actual[id] / total * MAX_BOWL_EMOJIS;
    counts[id] = Math.floor(exact);
    return { id, remainder: exact - counts[id], order };
  });
  const remaining = MAX_BOWL_EMOJIS - totalCounts(counts);
  quotas.sort((a, b) => b.remainder - a.remainder || a.order - b.order);
  for (let index = 0; index < remaining; index++) counts[quotas[index].id] += 1;
  return { counts, visible: MAX_BOWL_EMOJIS, sampled: true };
}
