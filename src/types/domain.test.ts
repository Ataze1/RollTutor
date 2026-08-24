import { describe, it, expect } from 'vitest';
import type { Lesson, Track, Note } from './domain';

describe('domain types compile', () => {
  it('allows constructing a minimal Lesson', () => {
    const note: Note = { pitch: 60, startSec: 0, durationSec: 0.5, velocity: 100, channel: 0 };
    const track: Track = { id: 't1', name: 'Piano', instrument: 'piano', notes: [note] };
    const lesson: Lesson = {
      id: 'l1', title: 'Test', bpm: 120, timeSignature: [4, 4], tracks: [track], durationSec: 1
    };
    expect(lesson.tracks[0]!.notes[0]!.pitch).toBe(60);
  });
});
