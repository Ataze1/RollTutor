import { describe, it, expect } from 'vitest';
import { Matcher } from './matcher';
import type { Note } from '@/types/domain';

const note = (pitch: number, startSec: number): Note => ({
  pitch, startSec, durationSec: 0.5, velocity: 100, channel: 0
});

describe('Matcher', () => {
  it('returns hit when press is exactly on time', () => {
    const m = new Matcher();
    m.bind([note(60, 1.0)], 0);
    m.setToleranceMs(120);
    const ev = m.feed({ pitch: 60, velocity: 100, timestampMs: 1000 });
    expect(ev).not.toBeNull();
    expect(ev!.status).toBe('hit');
    expect(ev!.deltaMs).toBe(0);
  });

  it('returns early when press is before the note start', () => {
    const m = new Matcher();
    m.bind([note(60, 1.0)], 0);
    m.setToleranceMs(120);
    const ev = m.feed({ pitch: 60, velocity: 100, timestampMs: 950 });
    expect(ev!.status).toBe('early');
    expect(ev!.deltaMs).toBe(-50);
  });

  it('returns late when press is after the note start but within tolerance', () => {
    const m = new Matcher();
    m.bind([note(60, 1.0)], 0);
    m.setToleranceMs(120);
    const ev = m.feed({ pitch: 60, velocity: 100, timestampMs: 1080 });
    expect(ev!.status).toBe('late');
    expect(ev!.deltaMs).toBe(80);
  });

  it('returns null when pitch does not match any pending note in window', () => {
    const m = new Matcher();
    m.bind([note(60, 1.0)], 0);
    m.setToleranceMs(120);
    const ev = m.feed({ pitch: 62, velocity: 100, timestampMs: 1000 });
    expect(ev).toBeNull();
  });

  it('emits miss on tick when a note passes beyond tolerance', () => {
    const m = new Matcher();
    m.bind([note(60, 1.0)], 0);
    m.setToleranceMs(100);
    const misses = m.tick(1300);
    expect(misses).toHaveLength(1);
    expect(misses[0]!.status).toBe('miss');
  });

  it('does not double-match: matched note is removed from pending', () => {
    const m = new Matcher();
    m.bind([note(60, 1.0)], 0);
    m.setToleranceMs(120);
    m.feed({ pitch: 60, velocity: 100, timestampMs: 1000 });
    const second = m.feed({ pitch: 60, velocity: 100, timestampMs: 1050 });
    expect(second).toBeNull();
  });

  it('matches the closest note in time when multiple are pending in window', () => {
    const m = new Matcher();
    m.bind([note(60, 0.95), note(60, 1.05)], 0);
    m.setToleranceMs(120);
    const ev = m.feed({ pitch: 60, velocity: 100, timestampMs: 1040 });
    expect(ev!.note.startSec).toBe(1.05);
    expect(ev!.deltaMs).toBe(-10);
  });

  it('reset clears pending notes', () => {
    const m = new Matcher();
    m.bind([note(60, 1.0)], 0);
    m.reset();
    expect(m.tick(2000)).toHaveLength(0);
  });
});
