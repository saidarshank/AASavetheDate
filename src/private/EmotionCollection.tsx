import { useEffect, useRef, useState } from 'react';
import type { Snapshot } from '../data/contracts';
import { reactions } from '../reactions/types';

const rowHeight = 42;
// A native vertical scroller with a small rendered window, rather than a giant
// DOM list or click-through pages. Every logical ordinal remains reachable.
export function EmotionCollection({ snapshot }: { snapshot: Snapshot }) {
  const viewport = useRef<HTMLDivElement>(null);
  const [view, setView] = useState({ top: 0, height: 200, columns: 6 });
  useEffect(() => {
    const element = viewport.current;
    if (!element) return;
    const measure = () => setView({ top: element.scrollTop, height: element.clientHeight, columns: Math.max(4, Math.min(10, Math.floor((element.clientWidth - 16) / 44))) });
    const observer = new ResizeObserver(measure); observer.observe(element); measure();
    return () => observer.disconnect();
  }, []);
  const rows = Math.ceil(snapshot.total / view.columns);
  const firstRow = Math.min(Math.max(0, rows - 1), Math.max(0, Math.floor(view.top / rowHeight) - 2));
  const endRow = Math.min(rows, firstRow + Math.ceil(view.height / rowHeight) + 5);
  const start = firstRow * view.columns;
  const end = Math.min(snapshot.total, endRow * view.columns);
  const reactionAt = (ordinal: number) => {
    let remaining = ordinal;
    for (const reaction of reactions) {
      if (remaining < snapshot.counts[reaction.id]) return { ...reaction, ordinal: remaining + 1 };
      remaining -= snapshot.counts[reaction.id];
    }
    return null;
  };
  return <div className="collection-view" ref={viewport} tabIndex={0} role="list" aria-label={`All ${snapshot.total} celebrations. Scroll vertically to browse.`}
    onScroll={(event) => { const top = event.currentTarget.scrollTop; setView((previous) => ({ ...previous, top })); }}>
    <div aria-hidden="true" style={{ height: firstRow * rowHeight }} />
    <div className="collection-grid" role="presentation" style={{ gridTemplateColumns: `repeat(${view.columns}, minmax(0, 1fr))` }}>
      {Array.from({ length: end - start }, (_, index) => {
        const ordinal = start + index, reaction = reactionAt(ordinal);
        return <div className="collection-item" role="listitem" key={ordinal} aria-posinset={ordinal + 1} aria-setsize={snapshot.total}>
          <span aria-hidden="true">{reaction?.emoji}</span><span className="sr-only">{reaction?.label} number {reaction?.ordinal}</span>
        </div>;
      })}
    </div>
    <div aria-hidden="true" style={{ height: (rows - endRow) * rowHeight }} />
    {snapshot.total === 0 && <p className="empty-collection">The first celebration is yet to come.</p>}
  </div>;
}
