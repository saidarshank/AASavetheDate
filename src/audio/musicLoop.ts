export const MUSIC_GAP_MS = 1000;
export type MusicState = 'playing' | 'blocked' | 'gap';
export interface MusicAudio extends EventTarget {
  paused: boolean; currentTime: number; volume: number; loop: boolean;
  play(): Promise<void>; pause(): void;
}
// The distributed asset is already encoded at 0.7 source gain. Unity here
// avoids double attenuation and works on iOS, which can ignore element.volume.
export function startMusicLoop(audio: MusicAudio, gestures: EventTarget, onState: (state: MusicState) => void = () => {}) {
  let disposed = false, gap = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  audio.volume = 1; audio.loop = false;
  const play = () => {
    if (disposed || gap) return;
    if (!audio.paused) { onState('playing'); return; }
    try {
      void Promise.resolve(audio.play()).then(() => { if (!disposed && !audio.paused) onState('playing'); })
        .catch(() => { if (!disposed && audio.paused) onState('blocked'); });
    } catch { if (!disposed) onState('blocked'); }
  };
  const ended = () => {
    if (disposed) return;
    clearTimeout(timer); gap = true; audio.currentTime = 0; onState('gap');
    timer = setTimeout(() => { gap = false; play(); }, MUSIC_GAP_MS);
  };
  const interaction = (event: Event) => {
    if (typeof KeyboardEvent !== 'undefined' && event instanceof KeyboardEvent && (event.ctrlKey || event.metaKey || event.altKey)) return;
    play();
  };
  const events = ['pointerdown', 'pointerup', 'touchend', 'keydown'];
  events.forEach(type => gestures.addEventListener(type, interaction, { capture: true, passive: true }));
  audio.addEventListener('ended', ended);
  // Make the first attempt immediately, including during the mandatory loader.
  play();
  return () => {
    disposed = true; clearTimeout(timer);
    events.forEach(type => gestures.removeEventListener(type, interaction, true));
    audio.removeEventListener('ended', ended); audio.pause();
  };
}
