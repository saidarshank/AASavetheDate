import { useCallback, useEffect, useRef, useState } from 'react';
import { eventConfig, displayDate, longDisplayDate } from '../shared/eventConfig';
import { reactions, emptyCounts, type ReactionId } from '../reactions/types';
import { getRepository } from '../data/repository';
import type { ReactionBatch } from '../data/contracts';
import { HoldToReveal } from './HoldToReveal';
import { MorphStage } from './MorphStage';
import { ReactionOverlay, type ReactionOverlayHandle } from './ReactionOverlay';
import { WishDialog, type WishDialogHandle } from './WishDialog';
import { ThankYouStage } from './ThankYouStage';
import { createId } from '../shared/createId';
import { ParrotLoader } from './ParrotLoader';
import { PortraitStage } from './PortraitStage';

export function ReceiverShell() {
  const [phase, setPhase] = useState<'intro' | 'revealing' | 'revealed'>('intro');
  const [thankYou, setThankYou] = useState(false);
  const [loading, setLoading] = useState(true);
  const [hasCelebrated, setHasCelebrated] = useState(false);
  const [holding, setHolding] = useState(false);
  const [storageError, setStorageError] = useState('');
  const reactionOverlay = useRef<ReactionOverlayHandle>(null);
  const composer = useRef<WishDialogHandle>(null);
  const pending = useRef(new Map<string, ReactionBatch>());
  const dateHeading = useRef<HTMLHeadingElement>(null);
  const reveal = useCallback(() => setPhase((current) => current === 'intro' ? 'revealing' : current), []);
  const ready = useCallback(() => setLoading(false), []);
  useEffect(() => {
    if (phase !== 'revealing') return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = setTimeout(() => {
      setPhase('revealed');
    }, reduce ? 30 : eventConfig.morphMs);
    return () => clearTimeout(timer);
  }, [phase]);
  useEffect(() => {
    if (phase === 'revealed') dateHeading.current?.focus({ preventScroll: true });
  }, [phase]);
  const deliver = useCallback(async (batch: ReactionBatch) => {
    try {
      await (await getRepository()).acceptReactions(batch);
      pending.current.delete(batch.batchId);
      if (!pending.current.size) setStorageError('');
    } catch {
      setStorageError('Some reactions haven’t saved in this browser. Keep this tab open and retry.');
    }
  }, []);
  const retry = useCallback(() => { for (const batch of pending.current.values()) void deliver(batch); }, [deliver]);
  useEffect(() => {
    window.addEventListener('online', retry);
    return () => window.removeEventListener('online', retry);
  }, [retry]);
  const react = (id: ReactionId, element: HTMLButtonElement) => {
    const counts = emptyCounts(); counts[id] = 1;
    const batch = { batchId: createId(), counts };
    pending.current.set(batch.batchId, batch);
    setHasCelebrated(true);
    void deliver(batch);
    reactionOverlay.current?.offer(id);
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      element.getAnimations().forEach((animation) => animation.cancel());
      element.animate([{ transform: 'scale(1)' }, { transform: 'scale(.82)' }, { transform: 'scale(1)' }], { duration: 180 });
    }
  };
  return <main className={`receiver-shell ${thankYou ? 'has-thanked' : ''} ${loading ? 'is-loading' : ''}`}>
    {loading && <ParrotLoader onReady={ready} />}
    <div className="invitation-stage" inert={thankYou || loading} aria-hidden={thankYou || loading}>
      <PortraitStage holding={holding && phase === 'intro'}>
        <ReactionOverlay ref={reactionOverlay} />
      </PortraitStage>
      <MorphStage phase={phase} intro={<>
        <h1 className="invitation-title">{eventConfig.copy.title}</h1>
        <p className="invitation-subtitle">{eventConfig.copy.subtitle}</p>
        <HoldToReveal onReveal={reveal} onHoldingChange={setHolding} disabled={phase !== 'intro'} />
      </>}>
        <div className="announcement-content">
          <p className="beginning-copy">{eventConfig.copy.beginning}</p>
          <h2 className="couple-names">{eventConfig.names}</h2>
          <p className="from-copy">{eventConfig.copy.from}</p>
          <h3 className="wedding-date" tabIndex={-1} ref={dateHeading}><time dateTime={eventConfig.date}>{displayDate(eventConfig.date)}</time></h3>
          <p className="celebrate-label">{hasCelebrated ? eventConfig.copy.celebrating : eventConfig.copy.celebrate}</p>
          <div className="reaction-tray" role="group" aria-label="Celebrate with Anjana and Aravindh">
            {reactions.map((reaction) => <button key={reaction.id} className="reaction-button" aria-label={reaction.label} disabled={phase !== 'revealed'} onClick={(e) => react(reaction.id, e.currentTarget)}>{reaction.emoji}</button>)}
            <button className="reaction-button note-button" aria-label="Write a wish" disabled={phase !== 'revealed'} onClick={() => composer.current?.open()}>📝</button>
          </div>
        </div>
      </MorphStage>
    </div>
    {thankYou && <ThankYouStage onBack={() => { setThankYou(false); setTimeout(() => dateHeading.current?.focus({ preventScroll: true }), 0); }} />}
    <WishDialog ref={composer} onSuccess={() => setThankYou(true)} />
    <div className="storage-status" role="status">{storageError && <p>{storageError} <button className="text-button" onClick={retry}>Retry</button></p>}</div>
    <p className="sr-only" aria-live="polite">{phase === 'revealed' ? `${eventConfig.names}. Wedding date: ${longDisplayDate(eventConfig.date)}.` : ''}</p>
  </main>;
}
