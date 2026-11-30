// UI-independent cadence: only successful reads advance the snapshot clock.
export class SnapshotClock {
  private lastSuccess: number | null = null;
  private retryAfter = 0;
  private inFlight = false;
  constructor(private intervalMs: number) {}
  due(now: number, visible: boolean) {
    return visible && !this.inFlight && now >= this.retryAfter &&
      (this.lastSuccess === null || now - this.lastSuccess >= this.intervalMs);
  }
  start() { this.inFlight = true; }
  success(now: number) { this.lastSuccess = now; this.retryAfter = 0; this.inFlight = false; }
  failure(now: number, delayMs = 30_000) { this.inFlight = false; this.retryAfter = now + delayMs; }
}
