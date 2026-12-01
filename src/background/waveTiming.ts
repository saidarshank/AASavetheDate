export const WAVE_SWEEP_MS = 8000;
export const WAVE_PAUSE_MS = 2000;
export const WAVE_CYCLE_MS = WAVE_SWEEP_MS + WAVE_PAUSE_MS;
export function wavePhase(elapsed: number) {
  const phase = Math.max(0, elapsed) % WAVE_CYCLE_MS;
  return { phase, head: phase < WAVE_SWEEP_MS ? phase / WAVE_SWEEP_MS : null };
}
