import { expect, it } from 'vitest';
import { wavePhase, WAVE_PAUSE_MS } from '../src/background/waveTiming';
it('restarts at the corner after exactly two seconds of pause, without offscreen travel', () => {
  expect(WAVE_PAUSE_MS).toBe(2000);
  for (const cycle of [0, 10000, 20000]) {
    expect(wavePhase(cycle).head).toBe(0);
    expect(wavePhase(cycle + 4000).head).toBe(.5);
    expect(wavePhase(cycle + 7999).head).toBeGreaterThan(.999);
    expect(wavePhase(cycle + 8000).head).toBeNull();
    expect(wavePhase(cycle + 9999).head).toBeNull();
    expect(wavePhase(cycle + 10000).head).toBe(0);
  }
});
