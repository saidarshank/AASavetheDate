import { useEffect, useLayoutEffect, useState } from 'react';
import { eventConfig } from '../shared/eventConfig';

function preload(src: string) {
  return new Promise<void>((resolve) => {
    const image = new Image();
    image.onload = image.onerror = () => resolve();
    image.src = src;
    if (image.complete) resolve();
  });
}

export function ParrotLoader({ onReady }: { onReady: () => void }) {
  const [failed, setFailed] = useState(false);
  useLayoutEffect(() => {
    document.documentElement.dataset.patternLoading = 'true';
    return () => { delete document.documentElement.dataset.patternLoading; };
  }, []);
  useEffect(() => {
    let cancelled = false;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const delay = (ms: number) => new Promise<void>((resolve) => timers.push(setTimeout(resolve, ms)));
    // The requested mandatory intro plays one authored parrot cycle even on a warm cache.
    // Asset/font failures are bounded, so the invitation can never get stuck here.
    const assets = Promise.allSettled([
      preload(eventConfig.portrait), preload(eventConfig.monogram), preload(eventConfig.parrot), ...eventConfig.pinkHearts.map(preload), document.fonts.ready,
    ]);
    void Promise.all([delay(eventConfig.loaderMs), Promise.race([assets, delay(8000)])])
      .then(() => { if (!cancelled) onReady(); });
    return () => { cancelled = true; timers.forEach(clearTimeout); };
  }, [onReady]);
  return <section className="parrot-loader" role="status" aria-label="Loading your invitation">
    {!failed && <img src={eventConfig.parrot} width="670" height="830" alt="" onError={() => setFailed(true)} />}
    <p>{eventConfig.copy.loading}</p>
  </section>;
}
