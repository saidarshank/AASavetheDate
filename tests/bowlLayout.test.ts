import { describe, it, expect } from 'vitest';
import { layoutBowl, insideBowl } from '../src/private/bowlLayout';
describe('hard non-overlap rule for every bowl size', () => {
    it('places all 0–120 emojis inside the bowl with disjoint glyph boxes', () => {
        for (let count = 0; count <= 120; count++) {
            const slots = layoutBowl(count);
            expect(slots).toHaveLength(count);
            for (let i = 0; i < slots.length; i++) {
                const a = slots[i], h = a.size / 2;
                for (const dx of [-h, h])
                    for (const dy of [-h, h])
                        expect(insideBowl(a.x + dx, a.y + dy)).toBe(true);
                for (let j = 0; j < i; j++) {
                    const b = slots[j];
                    expect(Math.abs(a.x - b.x) >= (a.size + b.size) / 2 + 3.9 || Math.abs(a.y - b.y) >= (a.size + b.size) / 2 + 3.9).toBe(true);
                }
            }
        }
    });
});
