import { useEffect, useRef } from 'react';
import { reactions } from '../reactions/types';
import type { Snapshot } from '../data/contracts';
import { eventConfig } from '../shared/eventConfig';
import { EmotionCollection } from './EmotionCollection';
import { buildBowlSample } from './bowlSample';

function random(seed: string) {
  let state = 2166136261;
  for (const char of seed) state = Math.imul(state ^ char.charCodeAt(0), 16777619);
  return () => { state ^= state << 13; state ^= state >>> 17; state ^= state << 5; return (state >>> 0) / 4294967296; };
}
function bowlPath() {
  const path = new Path2D();
  path.moveTo(22, 55); path.bezierCurveTo(27, 187, 83, 244, 200, 244);
  path.bezierCurveTo(317, 244, 373, 187, 378, 55); path.closePath(); return path;
}
export function BowlOfEmotions({ snapshot }: { snapshot: Snapshot }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const details = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const sample = buildBowlSample(snapshot.counts);
  const visibleCount = sample.visible;
  useEffect(() => {
    const element = canvas.current;
    const ctx = element?.getContext('2d');
    if (!element || !ctx) return;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    element.width = 400 * ratio; element.height = 270 * ratio;
    ctx.scale(ratio, ratio); ctx.clearRect(0, 0, 400, 270);
    ctx.save(); ctx.clip(bowlPath());
    ctx.font = '26px "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const reaction of reactions) for (let ordinal = 0; ordinal < sample.counts[reaction.id]; ordinal++) {
      const logicalOrdinal = sample.sampled ? Math.floor((ordinal + .5) * snapshot.counts[reaction.id] / sample.counts[reaction.id]) + 1 : ordinal + 1;
      const seeded = random(`${eventConfig.id}:${reaction.id}:${logicalOrdinal}`);
      let x = 0, y = 0;
      for (let attempt = 0; attempt < 100; attempt++) {
        x = 39 + seeded() * 322;
        y = Math.max(68, 218 - Math.min(155, visibleCount * 2.1)) + seeded() * Math.min(155, visibleCount * 2.1);
        if (ctx.isPointInPath(bowlPath(), x, y) && ctx.isPointInPath(bowlPath(), x, y + 16)) break;
      }
      ctx.save(); ctx.translate(x, y); ctx.rotate((seeded() - .5) * .5); ctx.fillText(reaction.emoji, 0, 0); ctx.restore();
    }
    ctx.restore();
  }, [snapshot, visibleCount]);
  const time = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit' }).format(snapshot.asOf);
  return <section className="bowl-section" aria-labelledby="bowl-title">
    <p className="eyebrow">EVERY TAP, A LITTLE LOVE</p>
    <h2 id="bowl-title">A bowl full of emotions</h2>
    <div className="bowl-illustration">
      <canvas ref={canvas} role="img" aria-label={`${sample.sampled ? `Proportional sample: ${visibleCount} of ${snapshot.total} reactions` : `${snapshot.total} reactions`}: ${reactions.map((r) => `${sample.counts[r.id]} ${r.label}`).join(', ')}`} />
      <svg viewBox="0 0 400 270" aria-hidden="true"><path d="M22 55C27 187 83 244 200 244S373 187 378 55" /><ellipse cx="200" cy="55" rx="178" ry="18" /><path className="bowl-foot" d="M152 254h96" /></svg>
      {snapshot.total === 0 && <p className="sr-only">Waiting for the first little burst of love.</p>}
    </div>
    <button className="reaction-total" ref={trigger} onClick={() => details.current?.showModal()} aria-haspopup="dialog" aria-label={`${snapshot.total} little celebrations. See reaction statistics and every celebration.`}>
      <span><strong>{snapshot.total.toLocaleString('en-IN')}</strong> little {snapshot.total === 1 ? 'celebration' : 'celebrations'}</span>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6" /></svg>
    </button>
    <dialog className="reaction-details-dialog" ref={details} aria-labelledby="reaction-details-title" onClose={() => trigger.current?.focus({ preventScroll: true })} onClick={(event) => {
      if (event.target === event.currentTarget) { const rect = event.currentTarget.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) details.current?.close(); }
    }}>
      <div className="reaction-details-content">
      <header><h2 id="reaction-details-title">Every little celebration</h2><button className="close-button" aria-label="Close celebration details" onClick={() => details.current?.close()}>×</button></header>
      <div className="reaction-breakdown">{reactions.map((r) => <div key={r.id}><span aria-hidden="true">{r.emoji}</span><strong>{snapshot.counts[r.id].toLocaleString('en-IN')}</strong><span>{r.label}</span></div>)}</div>
      <p className="collection-summary">{snapshot.total.toLocaleString('en-IN')} in all{sample.sampled ? ` · proportional sample of ${visibleCount} in the bowl` : ''}</p>
      <EmotionCollection snapshot={snapshot} />
      <p className="snapshot-note">Last gathered at {time} IST · every 5 minutes</p>
      <p className="local-detail-note">Local preview · data stays in this browser.</p>
      </div>
    </dialog>
  </section>;
}
