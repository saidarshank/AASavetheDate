import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { getRepository } from '../data/repository';
import type { Wish } from '../data/contracts';

type BoardLayout = { desktop: boolean; rows: number; maxCardHeight: number };

function WishCard({ wish, number, active, layout }: { wish: Wish; number: number; active: boolean; layout: BoardLayout }) {
  const card = useRef<HTMLElement>(null);
  const text = useRef<HTMLParagraphElement>(null);
  const author = useRef<HTMLParagraphElement>(null);
  useLayoutEffect(() => {
    let disposed = false;
    const fit = () => {
      if (disposed || !card.current || !text.current || !author.current) return;
      const style = getComputedStyle(card.current);
      const room = layout.maxCardHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom) - author.current.scrollHeight - 12 - 2;
      let size = layout.desktop ? 18 : 20;
      text.current.style.fontSize = `${size}px`;
      while (size > 12 && text.current.scrollHeight > room) {
        size -= 1; text.current.style.fontSize = `${size}px`;
      }
    };
    const observer = new ResizeObserver(fit);
    if (card.current) observer.observe(card.current);
    fit(); void document.fonts.ready.then(fit);
    return () => { disposed = true; observer.disconnect(); };
  }, [wish.message, wish.name, layout.desktop, layout.maxCardHeight]);
  return <article ref={card} className="wish-card" style={{ height: layout.maxCardHeight }} role={layout.desktop ? 'listitem' : undefined}
    aria-roledescription={layout.desktop ? undefined : 'slide'} aria-label={`Wish ${number} from ${wish.name}`} aria-hidden={!layout.desktop && !active}>
    <div className="wish-text-space"><p className="wish-quote" ref={text}>{wish.message}</p></div>
    <p className="wish-author" ref={author}>With love, <strong>{wish.name}</strong></p>
  </article>;
}

export function WishesList() {
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [index, setIndex] = useState(0);
  const [layout, setLayout] = useState<BoardLayout>({ desktop: false, rows: 1, maxCardHeight: 280 });
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const mounted = useRef(false);
  const busy = useRef(false);
  const selected = useRef(0);
  const scrollTarget = useRef<number | null>(null);
  const slideFrame = useRef(0);
  const load = useCallback(async (next?: string) => {
    if (busy.current) return 0;
    busy.current = true; setLoading(true); setError('');
    try {
      const result = await (await getRepository()).getWishes(next);
      if (!mounted.current) return 0;
      setWishes((previous) => next ? [...previous, ...result.items.filter((item) => !previous.some((old) => old.id === item.id))] : result.items);
      setCursor(result.nextCursor); return result.items.length;
    } catch { if (mounted.current) setError('Could not read these wishes. Please try again.'); return 0; }
    finally { busy.current = false; if (mounted.current) setLoading(false); }
  }, []);
  useEffect(() => { mounted.current = true; void load(); return () => { mounted.current = false; }; }, [load]);
  useLayoutEffect(() => {
    const element = section.current;
    if (!element) return;
    const measure = () => {
      const desktop = matchMedia('(min-width: 1000px)').matches;
      const available = Math.max(80, element.clientHeight - (desktop ? 82 : 66));
      const rows = desktop ? 2 : 1;
      const maxCardHeight = Math.min(desktop ? 250 : 300, Math.floor((available - (rows - 1) * 12) / rows));
      setLayout((previous) => previous.desktop === desktop && previous.rows === rows && previous.maxCardHeight === maxCardHeight ? previous : { desktop, rows, maxCardHeight });
    };
    const observer = new ResizeObserver(measure); observer.observe(element); measure();
    window.addEventListener('resize', measure);
    return () => { observer.disconnect(); window.removeEventListener('resize', measure); };
  }, []);
  useEffect(() => {
    const visibleBudget = layout.desktop ? layout.rows * 3 : 1;
    if (cursor && !loading && !error && index >= wishes.length - visibleBudget - 1) void load(cursor);
  }, [cursor, index, wishes.length, loading, error, load, layout]);
  useEffect(() => () => cancelAnimationFrame(slideFrame.current), []);
  useLayoutEffect(() => {
    const element = track.current;
    if (!element || !wishes.length) return;
    if (layout.desktop) { element.style.removeProperty('height'); return; }
    const active = element.children[index] as HTMLElement | undefined;
    if (!active) return;
    const measure = () => { element.style.height = `${active.offsetHeight}px`; };
    const observer = new ResizeObserver(measure); observer.observe(active); measure();
    return () => observer.disconnect();
  }, [index, wishes.length, layout]);
  useEffect(() => {
    const element = track.current;
    if (!element || !wishes.length) return;
    let previousWidth = element.clientWidth;
    const align = () => {
      scrollTarget.current = null;
      const card = element.children[Math.min(selected.current, wishes.length - 1)] as HTMLElement | undefined;
      if (card) element.scrollLeft = card.offsetLeft;
    };
    const observer = new ResizeObserver(() => {
      if (element.clientWidth !== previousWidth) { previousWidth = element.clientWidth; align(); }
    }); observer.observe(element); align();
    return () => observer.disconnect();
  }, [wishes.length > 0, layout.desktop, layout.rows]);
  const goTo = (position: number) => {
    scrollTarget.current = Number.POSITIVE_INFINITY;
    selected.current = position; setIndex(position);
    cancelAnimationFrame(slideFrame.current);
    slideFrame.current = requestAnimationFrame(() => {
      const element = track.current, card = element?.children[position] as HTMLElement | undefined;
      if (element && card) {
        scrollTarget.current = Math.min(card.offsetLeft, element.scrollWidth - element.clientWidth);
        element.scrollTo({ left: scrollTarget.current, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
      }
    });
  };
  const next = async () => {
    const step = layout.desktop ? layout.rows * 3 : 1;
    if (index + step < wishes.length) goTo(index + step);
    else if (cursor && !busy.current) {
      const added = await load(cursor);
      if (added) goTo(Math.min(index + step, wishes.length + added - 1));
    } else goTo(Math.max(0, wishes.length - 1));
  };
  return <section ref={section} className={`wishes-section ${layout.desktop ? 'is-desktop' : ''}`} style={{ '--wish-rows': layout.rows } as React.CSSProperties}
    aria-labelledby="wishes-title" aria-roledescription={layout.desktop ? 'scrollable wish board' : 'carousel'}>
    <h2 className="sr-only" id="wishes-title">Little wishes, big love</h2>
    {loading && !wishes.length && <p className="private-state-copy" role="status">Gathering your wishes…</p>}
    {!loading && !wishes.length && !error && <div className="empty-wishes"><span aria-hidden="true">📝</span><p>Your story is just beginning.<br />The wishes will find their way here.</p></div>}
    {wishes.length > 0 && <>
      <div className="wishes-track" ref={track} role={layout.desktop ? 'list' : undefined} tabIndex={0}
        onPointerDown={() => { scrollTarget.current = null; }} onWheel={() => { scrollTarget.current = null; }}
        aria-label={layout.desktop ? 'All wishes. Scroll horizontally to see more cards.' : 'Swipe through the wishes'}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight') { event.preventDefault(); void next(); }
          if (event.key === 'ArrowLeft') { event.preventDefault(); goTo(Math.max(0, index - (layout.desktop ? layout.rows * 3 : 1))); }
        }} onScroll={(event) => {
          const element = event.currentTarget;
          if (scrollTarget.current !== null && Math.abs(element.scrollLeft - scrollTarget.current) > 2) return;
          scrollTarget.current = null;
          let current = 0;
          for (let position = 0; position < element.children.length; position += layout.desktop ? layout.rows : 1) {
            const card = element.children[position] as HTMLElement;
            if (card.offsetLeft <= element.scrollLeft + (layout.desktop ? 2 : element.clientWidth / 2)) current = position;
            else break;
          }
          selected.current = current; setIndex(current);
        }}>
        {wishes.map((wish, position) => <WishCard key={wish.id} wish={wish} number={position + 1} active={position === index} layout={layout} />)}
      </div>
      <div className="wish-carousel-controls">
        <button aria-label={layout.desktop ? 'Previous wishes' : 'Previous wish'} onClick={() => goTo(Math.max(0, index - (layout.desktop ? layout.rows * 3 : 1)))} disabled={index === 0}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 6-6 6 6 6" /></svg></button>
        <span aria-live="polite">{layout.desktop ? `${wishes.length}${cursor ? '+' : ''} ${wishes.length === 1 && !cursor ? 'wish' : 'wishes'}` : `${index + 1} / ${wishes.length}${cursor ? '+' : ''}`}</span>
        <button aria-label={layout.desktop ? 'Next wishes' : 'Next wish'} onClick={() => void next()} disabled={loading || (!cursor && index >= wishes.length - (layout.desktop ? layout.rows * 3 : 1))}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m10 6 6 6-6 6" /></svg></button>
      </div>
    </>}
    {error && <p className="form-error" role="status">{error} <button className="text-button" onClick={() => void load(cursor ?? undefined)}>Retry</button></p>}
  </section>;
}
