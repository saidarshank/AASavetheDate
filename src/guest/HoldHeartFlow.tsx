import { useEffect, useRef } from 'react';
import { eventConfig } from '../shared/eventConfig';

// A bounded decorative layer. Coordinates come from the rendered anchors, so
// the same journey works above the circle on phones and to its left on desktop.
export function HoldHeartFlow({ active }: { active: boolean }) {
  const layer = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const surface = layer.current;
    if (!surface || !active) return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const particles = new Map<HTMLImageElement, Animation>();
    let sequence = 0;
    const remove = (image: HTMLImageElement) => {
      particles.get(image)?.cancel(); particles.delete(image); image.remove();
    };
    const clear = () => { for (const image of particles.keys()) remove(image); };
    const emit = () => {
      if (motion.matches || document.hidden || particles.size >= 10) return;
      const stage = surface.parentElement;
      const circle = stage?.querySelector('.hold-button')?.getBoundingClientRect();
      const portrait = stage?.querySelector('.portrait-art')?.getBoundingClientRect();
      if (!circle || !portrait) return;
      const bounds = surface.getBoundingClientRect();
      const x = circle.x + circle.width / 2 - bounds.x;
      const y = circle.y + circle.height / 2 - bounds.y;
      surface.style.setProperty('--source-x', `${x}px`);
      surface.style.setProperty('--source-y', `${y}px`);
      surface.style.setProperty('--source-radius', `${circle.width / 2 + 1}px`);
      const destinationX = portrait.x + portrait.width * (.18 + Math.random() * .64) - bounds.x;
      const destinationY = portrait.y + portrait.height * (.12 + Math.random() * .62) - bounds.y;
      const dx = destinationX - x, dy = destinationY - y;
      const distance = Math.hypot(dx, dy);
      const bend = (Math.random() > .5 ? 1 : -1) * Math.min(distance * .22, 70);
      const controlX = (x + destinationX) / 2 - dy / distance * bend;
      const controlY = (y + destinationY) / 2 + dx / distance * bend;
      const image = new Image();
      image.src = eventConfig.pinkHearts[sequence++ % 2];
      image.alt = ''; image.className = 'travelling-heart'; image.draggable = false;
      image.style.width = `${22 + Math.random() * 18}px`;
      surface.append(image);
      const tilt = (Math.random() - .5) * 48;
      const frames: Keyframe[] = [];
      for (let step = 0; step <= 12; step++) {
        const t = step / 12, u = 1 - t;
        const px = u * u * x + 2 * u * t * controlX + t * t * destinationX;
        const py = u * u * y + 2 * u * t * controlY + t * t * destinationY;
        frames.push({ offset: t * .82, opacity: 1, transform: `translate(${px}px, ${py}px) translate(-50%, -50%) rotate(${tilt * t}deg) scale(${.55 + t * .6})` });
      }
      frames.push({ offset: .91, opacity: 1, transform: `translate(${destinationX}px, ${destinationY}px) translate(-50%, -50%) rotate(${tilt}deg) scale(1.65)` });
      frames.push({ offset: 1, opacity: 0, transform: `translate(${destinationX}px, ${destinationY - 7}px) translate(-50%, -50%) rotate(${tilt}deg) scale(1.9)` });
      const animation = image.animate(frames, { duration: 1100 + Math.random() * 200, easing: 'linear', fill: 'forwards' });
      particles.set(image, animation);
      animation.onfinish = () => remove(image);
    };
    emit();
    const timer = setInterval(emit, 150);
    window.addEventListener('resize', clear);
    document.addEventListener('visibilitychange', clear);
    motion.addEventListener('change', clear);
    return () => {
      clearInterval(timer);
      window.removeEventListener('resize', clear);
      document.removeEventListener('visibilitychange', clear);
      motion.removeEventListener('change', clear);
      if (!surface.isConnected || document.hidden) { clear(); return; }
      // Stop emission immediately on release; fade only the already visible hearts.
      for (const [image, animation] of particles) {
        animation.pause();
        const fade = image.animate([{ opacity: 1 }, { opacity: 0 }], { duration: motion.matches ? 0 : 140, fill: 'forwards' });
        fade.onfinish = () => { animation.cancel(); fade.cancel(); image.remove(); };
      }
      particles.clear();
    };
  }, [active]);
  return <div ref={layer} className="hold-heart-flow" aria-hidden="true" />;
}
