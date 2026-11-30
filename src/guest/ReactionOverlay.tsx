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
  useImperativeHandle(ref, () => ({ offer: (id) => controller.current?.offer(id) }), []);
  return <div className={`reaction-overlay ${state.active ? 'is-active' : ''}`} aria-hidden="true">
    {state.slots.map((id, index) => <span key={index} className={`reaction-sprite sprite-${index} ${id ? 'occupied' : ''}`}>
      {id ? reactions.find((r) => r.id === id)?.emoji : ''}
    </span>)}
  </div>;
});
