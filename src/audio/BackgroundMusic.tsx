import { useEffect, useRef } from 'react';
import { eventConfig } from '../shared/eventConfig';
import { startMusicLoop } from './musicLoop';
export function BackgroundMusic() {
  const audio = useRef<HTMLAudioElement>(null);
  const enabled = location.pathname === '/' || location.pathname === '/private';
  useEffect(() => {
    if (!enabled || !audio.current) return;
    const element = audio.current;
    return startMusicLoop(element, window, state => { element.dataset.playback = state; });
  }, [enabled]);
  return enabled ? <audio ref={audio} src={eventConfig.music} preload="auto" hidden aria-hidden="true" controls={false} data-source-gain="0.7" data-loop-gap-ms="1000" /> : null;
}
