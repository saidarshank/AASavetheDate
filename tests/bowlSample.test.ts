import { describe, expect, it } from 'vitest';
import { buildBowlSample, MAX_BOWL_EMOJIS } from '../src/private/bowlSample';
import { emptyCounts, reactions, totalCounts } from '../src/reactions/types';

describe('one bowl capacity with proportional samples', () => {
  it.each([0, MAX_BOWL_EMOJIS - 1, MAX_BOWL_EMOJIS])('shows every logical emoji at total %i', (total) => {
    const counts = { ...emptyCounts(), heart: total };
    expect(buildBowlSample(counts)).toEqual({ counts, visible: total, sampled: false });
  });

  it('allocates the entire cap proportionally, including rounding remainders', () => {
    const sample = buildBowlSample({ heart: 600, cheers: 300, heart_eyes: 90, party: 10 });
    expect(sample).toEqual({ counts: { heart: 72, cheers: 36, heart_eyes: 11, party: 1 }, visible: 120, sampled: true });
  });

  it('never invents types or changes the authoritative input', () => {
    const actual = Object.freeze({ heart: 1_000_000, cheers: 1, heart_eyes: 0, party: 0 });
    const first = buildBowlSample(actual);
    expect(first).toEqual(buildBowlSample(actual));
    expect(first.counts.heart_eyes).toBe(0);
    expect(first.counts.party).toBe(0);
    expect(totalCounts(first.counts)).toBe(MAX_BOWL_EMOJIS);
    expect(actual.heart).toBe(1_000_000);
    expect(actual.cheers).toBe(1);
  });

  it('keeps total and per-type proportions within one emoji across mixed distributions', () => {
    for (let index = 1; index <= 200; index++) {
      const actual = { heart: index * 31, cheers: index % 7 * 141, heart_eyes: index % 11 * 67, party: index % 13 * 53 };
      const total = totalCounts(actual);
      const sample = buildBowlSample(actual);
      expect(totalCounts(sample.counts)).toBe(Math.min(total, MAX_BOWL_EMOJIS));
      expect(sample.visible).toBe(Math.min(total, MAX_BOWL_EMOJIS));
      for (const { id } of reactions) {
        expect(Number.isInteger(sample.counts[id])).toBe(true);
        expect(sample.counts[id]).toBeGreaterThanOrEqual(0);
        expect(sample.counts[id]).toBeLessThanOrEqual(actual[id]);
        if (sample.sampled) expect(Math.abs(sample.counts[id] - actual[id] / total * MAX_BOWL_EMOJIS)).toBeLessThan(1.000001);
        else expect(sample.counts[id]).toBe(actual[id]);
      }
    }
  });
});
