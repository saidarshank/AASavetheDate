import Matter from 'matter-js';
import { bowlPolygon } from './bowlLayout';
import type { ReactionId } from '../reactions/types';
const { Engine, Bodies, Body, Composite, Sleeping } = Matter;
export const BODY_RADIUS = 9.5;
export const GLYPH_RADIUS = 8.2;
export type BowlPose = {
    x: number;
    y: number;
    angle: number;
    id: ReactionId;
};
const vertices = bowlPolygon.filter((_, index) => index % 5 === 0 || index === bowlPolygon.length - 1);
const edges = vertices.map((a, index) => {
    const b = vertices[(index + 1) % vertices.length];
    const dx = b[0] - a[0], dy = b[1] - a[1], length = Math.hypot(dx, dy);
    let nx = -dy / length, ny = dx / length;
    const x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2;
    if (nx * (200 - x) + ny * (150 - y) < 0) {
        nx = -nx;
        ny = -ny;
    }
    return { x, y, nx, ny, length, angle: Math.atan2(dy, dx) };
}).filter(edge => edge.length > .01);
export function contained(x: number, y: number, radius = GLYPH_RADIUS) {
    return edges.every(edge => (x - edge.x) * edge.nx + (y - edge.y) * edge.ny >= radius);
}
export function validBowlFrame(poses: readonly BowlPose[]) {
    return poses.every((pose, index) => Number.isFinite(pose.x + pose.y + pose.angle) && contained(pose.x, pose.y) &&
        poses.slice(0, index).every(other => (pose.x - other.x) ** 2 + (pose.y - other.y) ** 2 >= (GLYPH_RADIUS * 2 + .3) ** 2));
}
const seeds: {
    x: number;
    y: number;
}[] = [];
for (let row = 0, y = 233; y > 65; row++, y -= Math.sqrt(3) * 9.8) {
    for (let x = 32 + (row % 2) * 9.8; x < 370; x += 19.6)
        if (contained(x, y, BODY_RADIUS + .2))
            seeds.push({ x, y });
}
seeds.sort((a, b) => b.y - a.y || Math.abs(a.x - 200) - Math.abs(b.x - 200));
const hash = (value: string) => [...value].reduce((n, c) => Math.imul(n ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
export class BowlPhysics {
    private engine = Engine.create({ enableSleeping: true, positionIterations: 10, velocityIterations: 8 });
    private bodies: Matter.Body[] = [];
    private ids: ReactionId[] = [];
    private lastGood: BowlPose[] = [];
    constructor(ids: ReactionId[]) {
        this.engine.gravity.y = 1;
        Composite.add(this.engine.world, edges.map(edge => Bodies.rectangle(edge.x - edge.nx * 10, edge.y - edge.ny * 10, edge.length + 3, 20, { isStatic: true, angle: edge.angle, friction: .5, restitution: .03 })));
        this.reconcile(ids);
        // Start with a settled pile, without a distracting rain of 120 new objects.
        for (let i = 0; i < 180; i++)
            this.step();
    }
    reconcile(ids: ReactionId[]) {
        if (ids.length > 120)
            throw new Error('Bowl capacity exceeded');
        if (this.lastGood.length === this.bodies.length)
            this.bodies.forEach((body, i) => Body.setPosition(body, this.lastGood[i]));
        while (this.bodies.length > ids.length) {
            const body = this.bodies.pop()!;
            Composite.remove(this.engine.world, body);
        }
        while (this.bodies.length < ids.length) {
            const free = seeds.find(seed => this.bodies.every(body => (body.position.x - seed.x) ** 2 + (body.position.y - seed.y) ** 2 >= (BODY_RADIUS * 2 + .1) ** 2));
            if (!free)
                throw new Error('No safe space for another emoji');
            const index = this.bodies.length;
            const body = Bodies.circle(free.x, free.y, BODY_RADIUS, { friction: .5, frictionStatic: .7, frictionAir: .04, restitution: .06, slop: .01, sleepThreshold: 45, angle: (hash(`${index}`) % 71 - 35) / 100 });
            this.bodies.push(body);
            Composite.add(this.engine.world, body);
        }
        // Stable shuffle spreads reaction types throughout the pile, preserving quotas.
        this.ids = ids.map((id, i) => ({ id, key: hash(`${id}:${i}`) })).sort((a, b) => a.key - b.key).map(item => item.id);
        this.bodies.forEach(body => Sleeping.set(body, false));
        const poses = this.poses();
        if (!validBowlFrame(poses))
            throw new Error('Invalid initial bowl frame');
        this.lastGood = poses;
    }
    private poses(): BowlPose[] { return this.bodies.map((body, i) => ({ x: body.position.x, y: body.position.y, angle: body.angle, id: this.ids[i] })); }
    step() {
        Engine.update(this.engine, 1000 / 120);
        for (const body of this.bodies) {
            if (body.speed > 4.2)
                Body.setVelocity(body, { x: body.velocity.x * 4.2 / body.speed, y: body.velocity.y * 4.2 / body.speed });
            if (Math.abs(body.angularVelocity) > .035)
                Body.setAngularVelocity(body, Math.sign(body.angularVelocity) * .035);
            this.projectInside(body);
        }
        // Resolve the exceptional dense contact beyond the engine's tolerance.
        // Buffered glyphs never rely on an approximate physics contact alone.
        for (let pass = 0; pass < 12 && !validBowlFrame(this.poses()); pass++) {
            for (let i = 0; i < this.bodies.length; i++) for (let j = 0; j < i; j++) {
                const a = this.bodies[i], b = this.bodies[j];
                const dx = a.position.x - b.position.x, dy = a.position.y - b.position.y;
                const distance = Math.hypot(dx, dy), target = GLYPH_RADIUS * 2 + 1;
                if (distance >= target) continue;
                const nx = distance > .001 ? dx / distance : 1, ny = distance > .001 ? dy / distance : 0;
                const correction = (target - distance) / 2;
                Body.setPosition(a, { x: a.position.x + nx * correction, y: a.position.y + ny * correction });
                Body.setPosition(b, { x: b.position.x - nx * correction, y: b.position.y - ny * correction });
            }
            this.bodies.forEach(body => this.projectInside(body));
        }
        const poses = this.poses();
        // Never publish a frame that violates the hard visual non-overlap rule.
        if (validBowlFrame(poses))
            this.lastGood = poses;
        return this.lastGood;
    }
    private projectInside(body: Matter.Body) {
            for (let pass = 0; pass < 3; pass++)
                for (const edge of edges) {
                    const distance = (body.position.x - edge.x) * edge.nx + (body.position.y - edge.y) * edge.ny;
                    if (distance < BODY_RADIUS + .02) {
                        Body.setPosition(body, { x: body.position.x + edge.nx * (BODY_RADIUS + .02 - distance), y: body.position.y + edge.ny * (BODY_RADIUS + .02 - distance) });
                        const outward = body.velocity.x * edge.nx + body.velocity.y * edge.ny;
                        if (outward < 0)
                            Body.setVelocity(body, { x: body.velocity.x - outward * edge.nx, y: body.velocity.y - outward * edge.ny });
                    }
                }
    }
    frame() { return this.lastGood; }
    sleeping() { return this.bodies.every(body => body.isSleeping); }
    settle() { this.bodies.forEach(body => { Body.setVelocity(body, { x: 0, y: 0 }); Body.setAngularVelocity(body, 0); Sleeping.set(body, true); }); }
    stir(x: number, y: number, dx: number, dy: number) {
        if (!contained(x, y, 0))
            return false;
        let affected = false;
        for (const body of this.bodies) {
            const ox = body.position.x - x, oy = body.position.y - y, distance = Math.hypot(ox, oy);
            if (distance >= 75)
                continue;
            const falloff = 1 - distance / 75, safe = Math.max(distance, 1);
            const speed = Math.hypot(dx, dy), travel = Math.max(speed, 1);
            const strength = Math.min(2.2, .8 + speed * .25) * falloff;
            Sleeping.set(body, false);
            // A capped impulse responds immediately, even to a slow hover sweep.
            // Give the pile a small lift so it visibly rolls back under gravity.
            const vx = body.velocity.x + (ox / safe * .65 + dx / travel * .9) * strength;
            const vy = body.velocity.y + (oy / safe * .35 + dy / travel * .6 - .95) * strength;
            const limit = Math.min(1, 4.2 / Math.max(Math.hypot(vx, vy), .001));
            Body.setVelocity(body, { x: vx * limit, y: vy * limit });
            Body.setAngularVelocity(body, body.angularVelocity + (Math.sign(dx || ox) || 1) * .008 * falloff);
            affected = true;
        }
        return affected;
    }
    destroy() { Composite.clear(this.engine.world, false); Engine.clear(this.engine); this.bodies = []; this.lastGood = []; }
}
