import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { eventConfig } from '../shared/eventConfig';

export function HoldToReveal({ onReveal, onHoldingChange, disabled }: { onReveal: () => void; onHoldingChange: (holding: boolean) => void; disabled: boolean }) {
  const button = useRef<HTMLButtonElement>(null);
  const frame = useRef(0);
  const started = useRef<number | null>(null);
  const done = useRef(false);
  const pointer = useRef<number | null>(null);
  const [holding, setHolding] = useState(false);
  const [diameter, setDiameter] = useState(196);
  useLayoutEffect(() => {
    const measure = () => { if (button.current) setDiameter(button.current.getBoundingClientRect().width); };
    const observer = new ResizeObserver(measure);
    if (button.current) observer.observe(button.current);
    measure();
    return () => observer.disconnect();
  }, []);
  const cancel = useCallback(() => {
    cancelAnimationFrame(frame.current);
    started.current = null;
    setHolding(false);
    onHoldingChange(false);
    button.current?.style.setProperty('--hold-progress', '0');
    const id = pointer.current; pointer.current = null;
    if (id !== null && button.current?.hasPointerCapture(id)) button.current.releasePointerCapture(id);
  }, [onHoldingChange]);
  const complete = useCallback(() => {
    if (done.current || disabled) return;
    done.current = true;
    cancel();
    onReveal();
  }, [cancel, disabled, onReveal]);
  useEffect(() => {
    window.addEventListener('blur', cancel);
    const hidden = () => { if (document.hidden) cancel(); };
    document.addEventListener('visibilitychange', hidden);
    return () => { cancelAnimationFrame(frame.current); window.removeEventListener('blur', cancel); document.removeEventListener('visibilitychange', hidden); };
  }, [cancel]);
  const start = (event: PointerEvent<HTMLButtonElement>) => {
    if (disabled || done.current || pointer.current !== null || event.button !== 0 || !event.isPrimary) return;
    event.preventDefault();
    event.currentTarget.focus({ preventScroll: true });
    pointer.current = event.pointerId;
    event.currentTarget.setPointerCapture(event.pointerId);
    started.current = performance.now(); setHolding(true); onHoldingChange(true);
    const tick = (now: number) => {
      if (started.current === null) return;
      const progress = Math.min((now - started.current) / eventConfig.holdMs, 1);
      button.current?.style.setProperty('--hold-progress', String(progress));
      if (progress >= 1) complete();
      else frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  };
  return <>
    <div className={`hold-anchor ${holding ? 'is-holding' : ''}`}>
      <span className="hold-ripples" aria-hidden="true"><span /><span /></span>
      <svg className="hold-curve" viewBox={`0 0 ${diameter + 72} ${diameter + 72}`} aria-hidden="true">
        <defs><path id="hold-label-arc" d={`M 10 ${diameter / 2 + 36} A ${diameter / 2 + 26} ${diameter / 2 + 26} 0 0 0 ${diameter + 62} ${diameter / 2 + 36}`} /></defs>
        <text fontSize={diameter < 130 ? 12 : 14}><textPath href="#hold-label-arc" startOffset="50%" textAnchor="middle">{holding ? 'A LITTLE MORE LOVE' : 'HOLD FOR 3 SECONDS'}</textPath></text>
      </svg>
      <span className="sr-only" id="hold-instruction" aria-live="polite">{holding ? 'A LITTLE MORE LOVE' : 'Hold for 3 seconds to reveal'}</span>
      <button ref={button} className={`hold-button ${holding ? 'is-holding' : ''}`} aria-label="Hold to reveal the wedding date. Or press Enter or Space to reveal immediately."
        aria-describedby="hold-instruction"
        disabled={disabled} style={{ '--hold-progress': 0 } as CSSProperties}
        onPointerDown={start} onPointerUp={cancel} onPointerCancel={cancel} onLostPointerCapture={cancel}
        onContextMenu={(e) => e.preventDefault()}
        onClick={(e) => { if (e.detail === 0) complete(); }}>
        <span className="hold-disc"><img src={eventConfig.monogram} alt="Anjana and Aravindh monogram" draggable="false" width="368" height="338" /></span>
        <svg className="hold-progress" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="91" pathLength="1" /></svg>
      </button>
    </div>
  </>;
}
