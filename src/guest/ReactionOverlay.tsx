import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { VisualController, type VisualState } from '../reactions/visualController';
import { reactions, type ReactionId } from '../reactions/types';

export type ReactionOverlayHandle = { offer: (id: ReactionId) => void };
export const ReactionOverlay = forwardRef<ReactionOverlayHandle>(function ReactionOverlay(_, ref) {
  const [state, setState] = useState<VisualState>({ slots: [null, null], active: false });
  const controller = useRef<VisualController | null>(null);
  useEffect(() => {
    const instance = new VisualController(setState);
    controller.current = instance;
    const visibility = () => { if (document.hidden) instance.clear(); };
    document.addEventListener('visibilitychange', visibility);
    return () => { instance.clear(); controller.current = null; document.removeEventListener('visibilitychange', visibility); };
  }, []);
  const sprites = useRef<(HTMLSpanElement | null)[]>([]);
  useEffect(() => {
    if (!state.active || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const animations = state.slots.flatMap((id, index) => {
      const sprite = sprites.current[index];
      if (!id || !sprite) return [];
      const tilt = (Math.random() > .5 ? 1 : -1) * (10 + Math.random() * 16);
      sprite.style.setProperty('--sprite-tilt', `${tilt}deg`);
      return [sprite.animate([
        { transform: 'translateY(10px) scale(.5)' },
        { transform: 'translateY(-10px) scale(1.4)', offset: .6 },
        { transform: 'translateY(-4px) scale(1.15)' },
      ], { duration: 420, easing: 'ease-out', fill: 'forwards' })];
    });
    return () => animations.forEach(animation => animation.cancel());
  }, [state.active, state.slots[0], state.slots[1]]);
  useImperativeHandle(ref, () => ({ offer: (id) => controller.current?.offer(id) }), []);
  return <div className={`reaction-overlay ${state.active ? 'is-active' : ''}`} aria-hidden="true">
    {state.slots.map((id, index) => <span key={index} ref={element => { sprites.current[index] = element; }} className={`reaction-sprite sprite-${index} ${id ? 'occupied' : ''}`}>
      {id ? reactions.find((r) => r.id === id)?.emoji : ''}
    </span>)}
  </div>;
});
