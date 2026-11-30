import { useLayoutEffect, useRef, type RefObject, type ReactNode } from 'react';

// The same two surfaces interpolate actual measured circle/card geometry.
// Text is a sibling, so glyphs are never scaled by the shape animation.
export function MorphStage({ phase, children, intro }: {
  phase: 'intro' | 'revealing' | 'revealed'; children: ReactNode; intro: ReactNode;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const target = useRef<HTMLDivElement>(null);
  const surface = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const measure = () => {
      const start = stage.current?.querySelector('.hold-button');
      if (!stage.current || !start || !target.current) return;
      const parent = stage.current.getBoundingClientRect();
      const source = (phase === 'intro' ? start : target.current).getBoundingClientRect();
      const set = (ref: RefObject<HTMLDivElement | null>, inset: number) => {
        const element = ref.current;
        if (!element) return;
        element.style.left = `${source.left - parent.left + inset}px`;
        element.style.top = `${source.top - parent.top + inset}px`;
        element.style.width = `${source.width - inset * 2}px`;
        element.style.height = `${source.height - inset * 2}px`;
      };
      set(surface, 0); set(inner, phase === 'intro' ? source.width * .09 : 1);
    };
    measure();
    const observer = new ResizeObserver(measure);
    if (stage.current) observer.observe(stage.current);
    if (target.current) observer.observe(target.current);
    const hold = stage.current?.querySelector('.hold-button');
    if (hold) observer.observe(hold);
    void document.fonts.ready.then(measure);
    return () => observer.disconnect();
  }, [phase]);
  return <div ref={stage} className={`lower-stage phase-${phase}`}>
    <div className="morph-surface" ref={surface} aria-hidden="true" />
    <div className="morph-inner" ref={inner} aria-hidden="true" />
    <div className="intro-content" inert={phase !== 'intro'} aria-hidden={phase !== 'intro'}>{intro}</div>
    <div ref={target} className="announcement-target" inert={phase === 'intro'} aria-hidden={phase === 'intro'}>{children}</div>
  </div>;
}
