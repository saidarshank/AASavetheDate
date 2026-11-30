import { afterEach, describe, expect, it, vi } from 'vitest';
import { characterCount, validateWish } from '../src/shared/validation';
import { VisualController, type VisualState } from '../src/reactions/visualController';
import { SnapshotClock } from '../src/data/snapshotClock';
import { defaultTheme, roseTheme } from '../src/theme/defaultTheme';
import { validateTheme } from '../src/theme/applyTheme';
import { validateCounts } from '../src/reactions/types';

afterEach(() => { vi.useRealTimers(); });

describe('bounded visual feedback', () => {
  it('100 taps stay within two occupied slots and do not replay a backlog', () => {
    vi.useFakeTimers();
    let state: VisualState = { slots: [null, null], active: false };
    const controller = new VisualController((next) => {
      state = next;
      expect(next.slots.filter(Boolean).length).toBeLessThanOrEqual(2);
    });
    for (let tap = 0; tap < 100; tap++) { controller.offer('heart'); vi.advanceTimersByTime(100); }
    expect(state.slots).toEqual(['heart', 'heart']);
    vi.advanceTimersByTime(1600);
    expect(state).toEqual({ slots: [null, null], active: false });
    expect(vi.getTimerCount()).toBe(0);
  });
  it('mixed taps replace a slot with a recent type', () => {
    vi.useFakeTimers();
    let state: VisualState = { slots: [null, null], active: false };
    const controller = new VisualController((next) => { state = next; });
    controller.offer('heart'); controller.offer('heart'); controller.offer('cheers'); controller.offer('party');
    vi.advanceTimersByTime(280);
    expect(state.slots).toContain('party');
    controller.clear();
  });
  it('new taps during fade reactivate the slots without the old clear timer interrupting', () => {
    vi.useFakeTimers();
    let state: VisualState = { slots: [null, null], active: false };
    const controller = new VisualController((next) => { state = next; });
    controller.offer('heart'); vi.advanceTimersByTime(600);
    expect(state.active).toBe(false);
    for (let i = 0; i < 10; i++) { controller.offer('cheers'); vi.advanceTimersByTime(100); }
    expect(state.active).toBe(true);
    expect(state.slots.filter(Boolean)).toHaveLength(2);
    controller.clear();
  });
});

describe('delayed bowl snapshots', () => {
  it('loads initially, prevents overlapping reads, and waits five minutes after success', () => {
    const clock = new SnapshotClock(300_000);
    expect(clock.due(0, true)).toBe(true);
    clock.start(); expect(clock.due(50, true)).toBe(false);
    clock.success(100);
    expect(clock.due(300_099, true)).toBe(false);
    expect(clock.due(300_100, true)).toBe(true);
    expect(clock.due(400_000, false)).toBe(false);
    expect(clock.due(400_000, true)).toBe(true);
  });
  it('does not fetch on foregrounding before due, and backs off failures', () => {
    const clock = new SnapshotClock(300_000);
    clock.start(); clock.success(0);
    expect(clock.due(100, false)).toBe(false);
    expect(clock.due(1000, true)).toBe(false);
    clock.start(); clock.failure(300_001);
    expect(clock.due(310_000, true)).toBe(false);
    expect(clock.due(330_001, true)).toBe(true);
  });
});

describe('wish text and validation', () => {
  it('counts composed emoji, flags, combined accents and international text as graphemes', () => {
    expect(characterCount('👨‍👩‍👧‍👦')).toBe(1);
    expect(characterCount('🇮🇳')).toBe(1);
    expect(characterCount('e\u0301')).toBe(1);
    expect(characterCount('❤️'.repeat(150))).toBe(150);
    expect(() => validateWish('Anjana', '❤️'.repeat(150))).not.toThrow();
    expect(() => validateWish('Anjana', '❤️'.repeat(151))).toThrow(/150/);
  });
  it('trims and normalizes while preserving interior newlines and plain text', () => {
    expect(validateWish('  Jose\u0301  ', '  Much love\n<script>alert(1)</script>  ')).toEqual({ name: 'José', message: 'Much love\n<script>alert(1)</script>' });
    expect(() => validateWish(' ', 'Hello')).toThrow(/who/);
    expect(() => validateWish('Guest', '\n')).toThrow(/wish/);
    expect(() => validateWish('n'.repeat(61), 'Hello')).toThrow(/60/);
  });
});

describe('theme foundation', () => {
  it('accepts default and alternative palettes with contrast on composited surfaces', () => {
    expect(validateTheme(defaultTheme)).toBe(true);
    expect(validateTheme(roseTheme)).toBe(true);
  });
  it('rejects unknown keys, unsafe CSS, low contrast, invalid alpha and arbitrary fonts', () => {
    expect(validateTheme({ ...defaultTheme, untrusted: true })).toBe(false);
    expect(validateTheme({ ...defaultTheme, palette: { ...defaultTheme.palette, ink: 'url(https://bad.example)' } })).toBe(false);
    expect(validateTheme({ ...defaultTheme, palette: { ...defaultTheme.palette, ink: '#FFFFFF' } })).toBe(false);
    expect(validateTheme({ ...defaultTheme, palette: { ...defaultTheme.palette, panelAlpha: NaN } })).toBe(false);
    expect(validateTheme({ ...defaultTheme, typography: { ...defaultTheme.typography, bodyFontId: 'unknown' } })).toBe(false);
  });
});

describe('reaction validation', () => {
  it('rejects note, unknown, fractional, negative, empty and oversized batches', () => {
    const good = { heart: 100, cheers: 0, heart_eyes: 0, party: 0 };
    expect(validateCounts(good)).toEqual(good);
    for (const invalid of [{ ...good, note: 1 }, { ...good, heart: -.1 }, { ...good, heart: 1.5 }, { ...good, heart: 251 }, { ...good, heart: 0 }]) expect(() => validateCounts(invalid)).toThrow();
  });
});
