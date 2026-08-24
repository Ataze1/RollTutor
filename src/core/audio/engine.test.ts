import { describe, it, expect, beforeEach } from 'vitest';
import { createEngine } from './engine';
import { __getCalls, __reset } from './__mocks__/tone';
import type { Track, Note } from '@/types/domain';

const note = (pitch: number, startSec: number): Note => ({
  pitch, startSec, durationSec: 0.5, velocity: 100, channel: 0
});
const track = (): Track => ({ id: 't1', name: 'Piano', instrument: 'piano', notes: [note(60, 0), note(64, 0.5)] });

beforeEach(() => __reset());

describe('AudioEngine', () => {
  it('createEngine does NOT auto-start Tone (browser autoplay policy)', async () => {
    await createEngine();
    expect(__getCalls().some((c) => c.name === 'start')).toBe(false);
  });

  it('ensureStarted calls Tone.start (must be invoked from user gesture)', async () => {
    const eng = await createEngine();
    await eng.ensureStarted();
    expect(__getCalls().some((c) => c.name === 'start')).toBe(true);
  });

  it('ensureStarted is idempotent', async () => {
    const eng = await createEngine();
    await eng.ensureStarted();
    await eng.ensureStarted();
    expect(__getCalls().filter((c) => c.name === 'start')).toHaveLength(1);
  });

  it('loads a synth instrument without errors', async () => {
    const eng = await createEngine();
    await eng.loadInstrument('piano', 'synth');
    // No error means success; mock makes all instruments identical.
  });

  it('scheduleTrack + start triggers transport.start', async () => {
    const eng = await createEngine();
    await eng.loadInstrument('piano', 'synth');
    eng.scheduleTrack(track(), 0);
    eng.start();
    expect(__getCalls().some((c) => c.name === 'transport.start')).toBe(true);
  });

  it('triggerNote schedules a single note via PolySynth (synth mode)', async () => {
    const eng = await createEngine();
    await eng.loadInstrument('piano', 'synth');
    eng.triggerNote('t1', 60, 100, 0, 0.5);
    expect(__getCalls().some((c) => c.name === 'PolySynth.triggerAttackRelease')).toBe(true);
  });

  it('stop calls transport.stop', async () => {
    const eng = await createEngine();
    await eng.loadInstrument('piano', 'synth');
    eng.stop();
    expect(__getCalls().some((c) => c.name === 'transport.stop')).toBe(true);
  });

  it('setBpm updates transport bpm', async () => {
    const eng = await createEngine();
    eng.setBpm(140);
    const t = (await import('./__mocks__/tone')).getTransport();
    expect(t.bpm.value).toBe(140);
  });
});
