import { useEffect, useRef } from 'react';
import { wavePhase, WAVE_SWEEP_MS } from './waveTiming';

const DOT_RADIUS = 1;
const DOT_ALPHA = .065;
const HEART_ALPHA = .21;
const CELL = 14;
const STEPS = 24;
const BAND_WIDTH = .14;

/** Decorative canvas only: no React updates, hit targets, or layout dimensions. */
export function BackgroundPattern() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const element = canvas.current;
    const ctx = element?.getContext('2d');
    if (!element || !ctx) return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const base = document.createElement('canvas');
    const atlas = document.createElement('canvas');
    const baseCtx = base.getContext('2d');
    const atlasCtx = atlas.getContext('2d');
    if (!baseCtx || !atlasCtx) return;
    let width = 0, height = 0, ratio = 1, slot = CELL, ink = '';
    let dots: { x: number; y: number; diagonal: number; across: number }[] = [];
    let loading = document.documentElement.dataset.patternLoading === 'true';
    let frame = 0, previous = 0, elapsed = 0, painted = -Infinity;
    const readInk = () => getComputedStyle(document.documentElement).getPropertyValue('--color-ink').trim() || '#8B3825';
    const build = () => {
      const rect = element.getBoundingClientRect();
      width = rect.width; height = rect.height;
      if (!width || !height) return;
      // Cap bitmap memory and point count on very large/retina displays.
      ratio = Math.min(devicePixelRatio || 1, 2, Math.sqrt(4_000_000 / (width * height)));
      element.width = base.width = Math.ceil(width * ratio);
      element.height = base.height = Math.ceil(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      baseCtx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ink = readInk();
      dots = [];
      const spacing = Math.max(24, Math.ceil(Math.sqrt(width * height / 2500)));
      baseCtx.fillStyle = ink; baseCtx.globalAlpha = DOT_ALPHA;
      baseCtx.beginPath();
      for (let y = spacing / 2; y < height; y += spacing) for (let x = spacing / 2; x < width; x += spacing) {
        dots.push({ x, y, diagonal: (x + y) / (width + height), across: (x - y) / 130 });
        baseCtx.moveTo(x + DOT_RADIUS, y); baseCtx.arc(x, y, DOT_RADIUS, 0, Math.PI * 2);
      }
      baseCtx.fill();
      slot = Math.ceil(CELL * ratio);
      atlas.width = slot * (STEPS + 1); atlas.height = slot;
      atlasCtx.fillStyle = ink;
      // Pre-render the dot-to-heart morph once. Animation reuses these tiny glyphs.
      for (let step = 0; step <= STEPS; step++) {
        const blend = step / STEPS;
        atlasCtx.save(); atlasCtx.translate(slot * (step + .5), slot / 2); atlasCtx.scale(ratio, ratio);
        atlasCtx.beginPath();
        for (let point = 0; point <= 48; point++) {
          const t = point / 48 * Math.PI * 2;
          const hx = 16 * Math.sin(t) ** 3 / 32 * 7;
          const hy = (-(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) - 2.5) / 32 * 7;
          const x = Math.sin(t) * DOT_RADIUS * (1 - blend) + hx * blend;
          const y = -Math.cos(t) * DOT_RADIUS * (1 - blend) + hy * blend;
          if (point) atlasCtx.lineTo(x, y); else atlasCtx.moveTo(x, y);
        }
        atlasCtx.closePath(); atlasCtx.fill(); atlasCtx.restore();
      }
      element.classList.add('is-ready');
    };
    const draw = (time: number) => {
      if (!width || !height) return;
      ctx.globalAlpha = 1; ctx.clearRect(0, 0, width, height);
      ctx.drawImage(base, 0, 0, width, height);
      const { phase, head } = wavePhase(time);
      if (motion.matches || head === null) return;
      // Start/end at the actual corners: no extra invisible travel padding.
      const fade = Math.min(1, phase / 200, (WAVE_SWEEP_MS - phase) / 200);
      for (const dot of dots) {
        const curvedDiagonal = dot.diagonal + .045 * Math.sin(dot.across - phase / WAVE_SWEEP_MS * Math.PI * 2);
        const proximity = 1 - Math.abs(curvedDiagonal - head) / BAND_WIDTH;
        if (proximity <= .02) continue;
        const strength = proximity * proximity * (3 - 2 * proximity) * fade;
        const step = Math.round(strength * STEPS);
        ctx.clearRect(dot.x - CELL / 2, dot.y - CELL / 2, CELL, CELL);
        ctx.globalAlpha = DOT_ALPHA + (HEART_ALPHA - DOT_ALPHA) * strength;
        ctx.drawImage(atlas, step * slot, 0, slot, slot, dot.x - CELL / 2, dot.y - CELL / 2, CELL, CELL);
      }
      ctx.globalAlpha = 1;
    };
    const tick = (now: number) => {
      if (previous) elapsed += now - previous;
      previous = now;
      if (now - painted >= 1000 / 30) { draw(elapsed); painted = now; }
      frame = requestAnimationFrame(tick);
    };
    const resume = () => {
      cancelAnimationFrame(frame); previous = 0; painted = -Infinity;
      if (document.hidden || loading) return;
      draw(elapsed);
      if (!motion.matches) frame = requestAnimationFrame(tick);
    };
    const resize = () => { build(); resume(); };
    const theme = new MutationObserver(() => {
      const nextLoading = document.documentElement.dataset.patternLoading === 'true';
      if (nextLoading !== loading) { loading = nextLoading; elapsed = 0; resume(); }
      if (readInk() !== ink) resize();
    });
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['style', 'data-pattern-loading'] });
    resize();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', resume);
    motion.addEventListener('change', resume);
    return () => {
      cancelAnimationFrame(frame); theme.disconnect();
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', resume);
      motion.removeEventListener('change', resume);
    };
  }, []);
  return <canvas ref={canvas} className="background-pattern" aria-hidden="true" />;
}
