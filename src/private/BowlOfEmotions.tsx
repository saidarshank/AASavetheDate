import { useRef, useState } from 'react';
import { reactions } from '../reactions/types';
import type { Snapshot } from '../data/contracts';
import { BowlPhysicsCanvas } from './BowlPhysicsCanvas';
import { EmotionCollection } from './EmotionCollection';
import { buildBowlSample } from './bowlSample';

export function BowlOfEmotions({ snapshot }: { snapshot: Snapshot }) {
  const [detailsOpen, setDetailsOpen] = useState(false);
  const details = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const sample = buildBowlSample(snapshot.counts);
  const visibleCount = sample.visible;
  const time = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit' }).format(snapshot.asOf);
  return <section className="bowl-section" aria-labelledby="bowl-title">
    <p className="eyebrow">EVERY TAP, A LITTLE LOVE</p>
    <h2 id="bowl-title">A bowl full of emotions</h2>
    <div className="bowl-illustration">
      <BowlPhysicsCanvas counts={sample.counts} paused={detailsOpen} label={`${sample.sampled ? `Proportional sample: ${visibleCount} of ${snapshot.total} reactions` : `${snapshot.total} reactions`}: ${reactions.map((r) => `${sample.counts[r.id]} ${r.label}`).join(', ')}`} />
      <svg viewBox="0 0 400 270" aria-hidden="true"><path d="M22 55C27 187 83 244 200 244S373 187 378 55" /><ellipse cx="200" cy="55" rx="178" ry="18" /><path className="bowl-foot" d="M152 254h96" /></svg>
      {snapshot.total === 0 && <p className="sr-only">Waiting for the first little burst of love.</p>}
    </div>
    <button className="reaction-total" ref={trigger} onClick={() => { details.current?.showModal(); setDetailsOpen(true); }} aria-haspopup="dialog" aria-label={`${snapshot.total} little celebrations. See reaction statistics and every celebration.`}>
      <span><strong>{snapshot.total.toLocaleString('en-IN')}</strong> little {snapshot.total === 1 ? 'celebration' : 'celebrations'}</span>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6" /></svg>
    </button>
    <dialog className="reaction-details-dialog" ref={details} aria-labelledby="reaction-details-title" onClose={() => { setDetailsOpen(false); trigger.current?.focus({ preventScroll: true }); }} onClick={(event) => {
      if (event.target === event.currentTarget) { const rect = event.currentTarget.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) details.current?.close(); }
    }}>
      <div className="reaction-details-content">
      <header><h2 id="reaction-details-title">Every little celebration</h2><button className="close-button" aria-label="Close celebration details" onClick={() => details.current?.close()}>×</button></header>
      <div className="reaction-breakdown">{reactions.map((r) => <div key={r.id}><span aria-hidden="true">{r.emoji}</span><strong>{snapshot.counts[r.id].toLocaleString('en-IN')}</strong><span>{r.label}</span></div>)}</div>
      <p className="collection-summary">{snapshot.total.toLocaleString('en-IN')} in all{sample.sampled ? ` · proportional sample of ${visibleCount} in the bowl` : ''}</p>
      <EmotionCollection snapshot={snapshot} />
      <p className="snapshot-note">Last gathered at {time} IST · every 5 minutes</p>

      </div>
    </dialog>
  </section>;
}
