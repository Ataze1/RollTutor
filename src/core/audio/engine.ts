import * as Tone from 'tone';
import type { Track, InstrumentId, Source } from '@/types/domain';

type Instrument = {
  triggerAt(timeSec: number, pitch: number, durationSec: number, velocity: number): void;
  releaseAll(): void;
  dispose(): void;
};

export type AudioEngine = {
  loadInstrument(id: InstrumentId, source: Source, sfBuffer?: ArrayBuffer): Promise<void>;
  scheduleTrack(track: Track, startOffsetSec: number): void;
  triggerNote(trackId: string, pitch: number, velocity: number, startSec: number, durationSec: number): void;
  ensureStarted: () => Promise<void>;
  start: () => void;
  stop: () => void;
  pause: () => void;
  setBpm: (bpm: number) => void;
  setVolume: (v: number) => number;
  getCurrentSeconds: () => number;
  setLoop: (startSec: number, endSec: number) => void;
  disableLoop: () => void;
  dispose: () => void;
};

const midiToNoteName = (midi: number): string => {
  const names = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const oct = Math.floor(midi / 12) - 1;
  const n = names[midi % 12]!;
  return `${n}${oct}`;
};

const velocityToTone = (v: number) => Math.max(0.05, Math.min(1, v / 127));

const createSfInstrument = async (buf: ArrayBuffer): Promise<Instrument> => {
  await Tone.getContext().decodeAudioData(buf.slice(0));
  const sampler = new Tone.Sampler({ urls: { A4: 'A4' } });
  sampler.toDestination();
  return {
    triggerAt(timeSec, pitch, durationSec, velocity) {
      sampler.triggerAttackRelease(midiToNoteName(pitch), durationSec, timeSec, velocityToTone(velocity));
    },
    releaseAll() { sampler.releaseAll(); },
    dispose() { sampler.dispose(); }
  };
};

const createSynthInstrument = (id: InstrumentId): Instrument => {
  if (id === 'drums') {
    const mem = new Tone.MembraneSynth().toDestination();
    const noise = new Tone.NoiseSynth().toDestination();
    return {
      triggerAt(timeSec, pitch, durationSec, velocity) {
        const v = velocityToTone(velocity);
        if (pitch === 36 || pitch === 35) mem.triggerAttackRelease('C2', durationSec, timeSec, v);
        else if (pitch === 38 || pitch === 40) noise.triggerAttackRelease(durationSec, timeSec, v);
        else if (pitch === 42 || pitch === 44) noise.triggerAttackRelease(durationSec * 0.3, timeSec, v);
        else mem.triggerAttackRelease('C2', durationSec, timeSec, v);
      },
      releaseAll() { (mem as unknown as { releaseAll: () => void }).releaseAll(); (noise as unknown as { releaseAll: () => void }).releaseAll(); },
      dispose() { mem.dispose(); noise.dispose(); }
    };
  }
  const poly = new Tone.PolySynth(Tone.Synth).toDestination();
  return {
    triggerAt(timeSec, pitch, durationSec, velocity) {
      poly.triggerAttackRelease(midiToNoteName(pitch), durationSec, timeSec, velocityToTone(velocity));
    },
    releaseAll() { poly.releaseAll(); },
    dispose() { poly.dispose(); }
  };
};

export async function createEngine(): Promise<AudioEngine> {
  // NOTE: do NOT call Tone.start() here — must be called from a user gesture.
  // Call engine.ensureStarted() from the play button click instead.
  const instruments = new Map<InstrumentId, Instrument>();
  const scheduledIds = new Map<string, number>();
  let started = false;

  const loadInstrument = async (id: InstrumentId, source: Source, sfBuffer?: ArrayBuffer) => {
    instruments.get(id)?.dispose();
    let inst: Instrument;
    if (source === 'sf' && sfBuffer) {
      inst = await createSfInstrument(sfBuffer);
    } else {
      inst = createSynthInstrument(id);
    }
    instruments.set(id, inst);
  };

  const scheduleTrack = (track: Track, startOffsetSec: number) => {
    if (track.notes.length === 0) return;
    const inst = instruments.get(track.instrument as InstrumentId);
    if (!inst) return;
    const id = Tone.getTransport().schedule((time) => {
      for (const n of track.notes) {
        inst.triggerAt(time + n.startSec - startOffsetSec, n.pitch, n.durationSec, n.velocity);
      }
    }, startOffsetSec);
    scheduledIds.set(track.id, id);
  };

  const triggerNote = (_trackId: string, pitch: number, velocity: number, startSec: number, durationSec: number) => {
    const inst = instruments.get('piano') ?? Array.from(instruments.values())[0];
    if (!inst) return;
    inst.triggerAt(Tone.now() + Math.max(0, startSec), pitch, durationSec, velocity);
  };

  return {
    loadInstrument,
    scheduleTrack,
    triggerNote,
    async ensureStarted() {
      if (!started) {
        await Tone.start();
        started = true;
      }
    },
    start: () => Tone.getTransport().start(),
    stop: () => { Tone.getTransport().stop(); instruments.forEach((i) => i.releaseAll()); },
    pause: () => Tone.getTransport().pause(),
    setBpm: (b) => { Tone.getTransport().bpm.value = b; },
    setVolume: (v) => { Tone.getDestination().volume.value = 20 * Math.log10(Math.max(0.0001, v)); return v; },
    getCurrentSeconds: () => Tone.getTransport().seconds,
    setLoop: (s, e) => {
      const t = Tone.getTransport();
      t.loop = true;
      t.loopStart = s;
      t.loopEnd = e;
    },
    disableLoop: () => { Tone.getTransport().loop = false; },
    dispose: () => { instruments.forEach((i) => i.dispose()); scheduledIds.clear(); }
  };
}
