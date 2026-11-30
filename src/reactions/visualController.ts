import type { ReactionId } from './types';
export type VisualState = { slots: [ReactionId | null, ReactionId | null]; active: boolean };

// Only two slots exist. Events coalesce for display, independently of storage.
export class VisualController {
  private slots: VisualState['slots'] = [null, null];
  private pending: ReactionId[] = [];
  private lastTap = 0;
  private nextSlot = 0;
  private fading = false;
  private timer: ReturnType<typeof setTimeout> | undefined;
  constructor(private emit: (state: VisualState) => void) {}
  offer(type: ReactionId) {
    if (this.fading) { clearTimeout(this.timer); this.timer = undefined; this.fading = false; }
    this.lastTap = Date.now();
    const free = this.slots.indexOf(null);
    if (free >= 0) this.slots[free] = type;
    else {
      this.pending = this.pending.filter((id) => id !== type);
      this.pending.push(type);
      this.pending = this.pending.slice(-2);
    }
    this.emit({ slots: [...this.slots], active: true });
    this.timer ??= setTimeout(() => this.tick(), 280);
  }
  private tick() {
    this.timer = undefined;
    if (Date.now() - this.lastTap >= 450) {
      this.fading = true;
      this.pending = [];
      this.emit({ slots: [...this.slots], active: false });
      this.timer = setTimeout(() => this.clear(), 700);
      return;
    }
    const newest = this.pending.pop();
    if (newest && !this.slots.includes(newest)) {
      this.slots[this.nextSlot] = newest;
      this.nextSlot = 1 - this.nextSlot;
    }
    this.emit({ slots: [...this.slots], active: true });
    this.timer = setTimeout(() => this.tick(), 280);
  }
  clear() {
    clearTimeout(this.timer);
    this.timer = undefined;
    this.fading = false;
    this.slots = [null, null]; this.pending = [];
    this.emit({ slots: [null, null], active: false });
  }
}
