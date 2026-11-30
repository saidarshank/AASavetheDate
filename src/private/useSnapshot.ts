import { useEffect, useRef, useState } from 'react';
import { eventConfig } from '../shared/eventConfig';
import { getRepository } from '../data/repository';
import type { Snapshot } from '../data/contracts';
import { SnapshotClock } from '../data/snapshotClock';

export function useSnapshot(visible: boolean) {
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [error, setError] = useState('');
  const clock = useRef(new SnapshotClock(eventConfig.bowlRefreshMs));
  useEffect(() => {
    let disposed = false;
    const check = async () => {
      if (!clock.current.due(Date.now(), visible && !document.hidden)) return;
      clock.current.start();
      try {
        const result = await (await getRepository()).getSnapshot();
        if (disposed) { clock.current.failure(Date.now(), 0); return; }
        clock.current.success(Date.now()); setSnapshot(result); setError('');
      } catch {
        clock.current.failure(Date.now());
        if (!disposed) setError('Could not read local preview data. We’ll try again shortly.');
      }
    };
    void check();
    const timer = setInterval(() => { void check(); }, 1000);
    const onVisibility = () => { void check(); };
    document.addEventListener('visibilitychange', onVisibility);
    return () => { disposed = true; clearInterval(timer); document.removeEventListener('visibilitychange', onVisibility); };
  }, [visible]);
  return { snapshot, error };
}
