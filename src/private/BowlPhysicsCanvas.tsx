import { makeEmojiSprite } from './emojiSprite';
import { useEffect, useRef } from 'react';
import { BowlPhysics, GLYPH_RADIUS } from './BowlPhysics';
import { reactions, type Counts, type ReactionId } from '../reactions/types';
export function bowlPoint(rect: {
    left: number;
    top: number;
    width: number;
    height: number;
}, clientX: number, clientY: number) {
    const scale = Math.min(rect.width / 400, rect.height / 270);
    return { x: (clientX - rect.left - (rect.width - 400 * scale) / 2) / scale, y: (clientY - rect.top - (rect.height - 270 * scale) / 2) / scale };
}
export function BowlPhysicsCanvas({ counts, label, paused }: {
    counts: Counts;
    label: string;
    paused: boolean;
}) {
    const canvas = useRef<HTMLCanvasElement>(null);
    const physics = useRef<BowlPhysics | null>(null);
    const update = useRef<((ids: ReactionId[]) => void) | null>(null);
    const refresh = useRef<(() => void) | null>(null);
    const pause = useRef(paused);
    pause.current = paused;
    const countsRef = useRef(counts);
    countsRef.current = counts;
    const signature = reactions.map(r => counts[r.id]).join(',');
    useEffect(() => {
        const element = canvas.current, ctx = element?.getContext('2d');
        if (!element || !ctx)
            return;
        const ids = () => reactions.flatMap(r => Array.from({ length: countsRef.current[r.id] }, () => r.id));
        const world = new BowlPhysics(ids());
        physics.current = world;
        const motion = matchMedia('(prefers-reduced-motion: reduce)');
        let frame = 0, last = 0, accumulator = 0, awakeUntil = performance.now() + 8000;
        let pointer: {
            x: number;
            y: number;
        } | null = null;
        const sprites = new Map<ReactionId, HTMLCanvasElement>();
        for (const reaction of reactions) sprites.set(reaction.id, makeEmojiSprite(reaction.emoji));
        const draw = () => {
            const ratio = Math.min(devicePixelRatio || 1, 2);
            if (element.width !== 400 * ratio || element.height !== 270 * ratio) {
                element.width = 400 * ratio;
                element.height = 270 * ratio;
            }
            ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
            ctx.clearRect(0, 0, 400, 270);
            for (const pose of world.frame()) {
                ctx.save();
                ctx.translate(pose.x, pose.y);
                ctx.rotate(pose.angle);
                ctx.drawImage(sprites.get(pose.id)!, -GLYPH_RADIUS, -GLYPH_RADIUS, GLYPH_RADIUS * 2, GLYPH_RADIUS * 2);
                ctx.restore();
            }
            element.dataset.count = String(world.frame().length);
        };
        const tick = (now: number) => {
            frame = 0;
            if (document.hidden || pause.current || motion.matches) {
                last = 0;
                return;
            }
            accumulator += last ? Math.min(now - last, 50) : 1000 / 60;
            last = now;
            while (accumulator >= 1000 / 120) {
                world.step();
                accumulator -= 1000 / 120;
            }
            draw();
            if (now > awakeUntil)
                world.settle();
            const settled = world.sleeping();
            element.dataset.motion = settled ? 'settled' : 'moving';
            if (!settled)
                frame = requestAnimationFrame(tick);
            else
                last = 0;
        };
        const start = () => {
            if (document.hidden || pause.current)
                return;
            if (motion.matches) {
                world.settle();
                draw();
                element.dataset.motion = 'reduced-motion';
                return;
            }
            if (!frame) {
                last = 0;
                accumulator = 0;
                frame = requestAnimationFrame(tick);
            }
        };
        const move = (event: PointerEvent) => {
            if (motion.matches || pause.current || document.querySelector('dialog[open]'))
                return;
            if (event.pointerType === 'touch' && !element.hasPointerCapture(event.pointerId))
                return;
            const point = bowlPoint(element.getBoundingClientRect(), event.clientX, event.clientY);
            const previous = pointer;
            const dx = previous ? point.x - previous.x : 0, dy = previous ? point.y - previous.y : 0;
            if (previous && Math.hypot(dx, dy) < .15) return;
            pointer = point;
            // Sample the path so a fast cursor/finger swipe doesn't skip the pile.
            const steps = previous ? Math.min(8, Math.max(1, Math.ceil(Math.hypot(dx, dy) / 14))) : 1;
            let affected = false;
            for (let i = 1; i <= steps; i++) {
                const x = previous ? previous.x + dx * i / steps : point.x;
                const y = previous ? previous.y + dy * i / steps : point.y;
                affected = world.stir(x, y, dx / steps, dy / steps) || affected;
            }
            if (affected) {
                awakeUntil = performance.now() + 6000;
                start();
            }
        };
        const down = (event: PointerEvent) => { if (!event.isPrimary || event.button !== 0)
            return; pointer = null; element.setPointerCapture(event.pointerId); move(event); };
        const end = (event: PointerEvent) => { pointer = null; if (element.hasPointerCapture(event.pointerId))
            element.releasePointerCapture(event.pointerId); };
        update.current = (next) => { world.reconcile(next); awakeUntil = performance.now() + 6000; draw(); start(); };
        const visibility = () => { cancelAnimationFrame(frame); frame = 0; pointer = null; last = 0; start(); };
        refresh.current = visibility;
        const resize = () => { pointer = null; draw(); };
        draw();
        start();
        element.addEventListener('pointerdown', down);
        element.addEventListener('pointermove', move);
        element.addEventListener('pointerup', end);
        element.addEventListener('pointercancel', end);
        element.addEventListener('lostpointercapture', end);
        element.addEventListener('pointerleave', end);
        document.addEventListener('visibilitychange', visibility);
        window.addEventListener('resize', resize);
        motion.addEventListener('change', visibility);
        return () => {
            cancelAnimationFrame(frame);
            world.destroy();
            physics.current = null;
            update.current = null;
            refresh.current = null;
            element.removeEventListener('pointerdown', down);
            element.removeEventListener('pointermove', move);
            element.removeEventListener('pointerup', end);
            element.removeEventListener('pointercancel', end);
            element.removeEventListener('lostpointercapture', end);
            element.removeEventListener('pointerleave', end);
            document.removeEventListener('visibilitychange', visibility);
            window.removeEventListener('resize', resize);
            motion.removeEventListener('change', visibility);
        };
    }, []);
    useEffect(() => { update.current?.(reactions.flatMap(r => Array.from({ length: counts[r.id] }, () => r.id))); }, [signature]);
    useEffect(() => { refresh.current?.(); }, [paused]);
    return <canvas ref={canvas} className="physics-bowl-canvas" role="img" aria-label={label + ' Move your pointer or slide a finger inside the bowl to gently stir the celebrations.'}/>;
}
