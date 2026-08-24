import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseMidi } from './parser';

const fixture = () => {
  const buf = readFileSync(resolve(__dirname, '__fixtures__/single-note.mid'));
  const u8 = new Uint8Array(buf.byteLength);
  u8.set(buf);
  return u8.buffer;
};

describe('parseMidi', () => {
  it('parses bpm, time signature, and notes', () => {
    const lesson = parseMidi(fixture(), { id: 'fx', title: 'Fixture' });
    expect(lesson.bpm).toBe(120);
    expect(lesson.timeSignature).toEqual([4, 4]);
    expect(lesson.id).toBe('fx');
    expect(lesson.title).toBe('Fixture');
    expect(lesson.tracks).toHaveLength(1);
    const notes = lesson.tracks[0]!.notes;
    expect(notes).toHaveLength(3);
    expect(notes[0]!.pitch).toBe(60);
    expect(notes[0]!.startSec).toBeCloseTo(0, 5);
    expect(notes[0]!.durationSec).toBeCloseTo(0.5, 5);
  });

  it('assigns default id and title when omitted', () => {
    const lesson = parseMidi(fixture());
    expect(lesson.id).toBe('untitled');
    expect(lesson.title).toBe('Untitled');
  });

  it('computes durationSec as last note end', () => {
    const lesson = parseMidi(fixture());
    expect(lesson.durationSec).toBeGreaterThanOrEqual(2.0);
  });
});
