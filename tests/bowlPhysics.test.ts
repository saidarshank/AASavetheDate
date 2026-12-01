import { describe, it, expect } from 'vitest';
import { BowlPhysics, validBowlFrame, contained } from '../src/private/BowlPhysics';
import { bowlPoint } from '../src/private/BowlPhysicsCanvas';
import type { ReactionId } from '../src/reactions/types';
const ids = (count: number): ReactionId[] => Array.from({ length: count }, (_, i) => (['heart', 'cheers', 'heart_eyes', 'party'] as const)[i % 4]);
describe('gravity bowl hard constraints', () => {
    it.each([0, 1, 20, 60, 120])('keeps %i glyphs separated and contained after settling and repeated stirring', count => {
        const world = new BowlPhysics(ids(count));
        expect(world.frame()).toHaveLength(count);
        expect(validBowlFrame(world.frame())).toBe(true);
        let rejected = 0;
        for (let step = 0; step < 360; step++) {
            if (step % 4 === 0)
                world.stir(40 + step % 320, 100 + step % 125, step % 2 ? 12 : -12, -12);
            const before = world.frame();
            const poses = world.step();
            if (poses === before)
                rejected++;
            expect(poses).toHaveLength(count);
            expect(validBowlFrame(poses)).toBe(true);
        }
        expect(rejected).toBeLessThan(18);
        if (count === 1)
            expect(world.frame()[0].y).toBeGreaterThan(225);
        world.destroy();
    });
    it('preserves quotas and safe frames through growing, shrinking, and relabelling snapshots', () => {
        const world = new BowlPhysics(ids(20));
        for (const count of [60, 119, 120, 80, 1, 0, 120]) {
            world.reconcile(ids(count));
            for (let i = 0; i < 60; i++)
                world.step();
            expect(world.frame()).toHaveLength(count);
            expect(validBowlFrame(world.frame())).toBe(true);
            for (const id of ['heart', 'cheers', 'heart_eyes', 'party'])
                expect(world.frame().filter(p => p.id === id)).toHaveLength(ids(count).filter(x => x === id).length);
        }
        world.destroy();
    });
    it.each([60, 120])('moves nearby emoji bodies in a %i-emoji bowl and returns a valid settled state', (count) => {
        const world = new BowlPhysics(ids(count));
        world.settle();
        const old = world.frame().map(p => ({ ...p }));
        const target = old[Math.floor(old.length / 2)];
        expect(world.stir(target.x, target.y, 12, -12)).toBe(true);
        for (let i = 0; i < 90; i++) {
            if (i % 5 === 0)
                world.stir(target.x, target.y, 12, -12);
            world.step();
        }
        expect(world.frame().some((p, i) => Math.hypot(p.x - old[i].x, p.y - old[i].y) > 1)).toBe(true);
        world.settle();
        expect(world.sleeping()).toBe(true);
        expect(validBowlFrame(world.frame())).toBe(true);
        world.destroy();
    });
    it.each([60, 120])('makes a slow hover sweep visibly move a %i-emoji pile', count => {
        const world = new BowlPhysics(ids(count)); world.settle();
        const initial = world.frame().map(p => ({...p}));
        let peak = 0, moved = 0;
        for (let frame = 0; frame < 60; frame++) {
            world.stir(115 + frame * 3, 190, 3, 0);
            world.step(); const poses = world.step();
            expect(validBowlFrame(poses)).toBe(true);
            const distances = poses.map((p,i) => Math.hypot(p.x-initial[i].x,p.y-initial[i].y));
            peak = Math.max(peak,...distances);
            moved = Math.max(moved,distances.filter(d => d > 3).length);
        }
        expect(peak).toBeGreaterThan(8);
        expect(moved).toBeGreaterThanOrEqual(8);
        expect(world.frame()).toHaveLength(count); world.destroy();
    });
    it('maps touch coordinates into the actual letterboxed bowl and ignores the outside', () => {
        expect(bowlPoint({ left: 20, top: 30, width: 800, height: 800 }, 420, 430)).toEqual({ x: 200, y: 135 });
        expect(contained(-100, 100, 0)).toBe(false);
        expect(contained(200, 150, 0)).toBe(true);
    });
});
