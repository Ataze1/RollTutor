import { Midi } from '@tonejs/midi';
import type { Lesson, Track, Note, InstrumentId } from '@/types/domain';

export type ParseOptions = { id?: string; title?: string };

const instrumentByName = (name: string): InstrumentId | 'other' => {
  const lower = name.toLowerCase();
  if (lower.includes('piano')) return 'piano';
  if (lower.includes('bass')) return 'bass';
  if (lower.includes('drum') || lower.includes('kit')) return 'drums';
  return 'other';
};

const firstOr = <T>(arr: T[] | undefined, fallback: T): T =>
  arr && arr.length > 0 ? arr[0] as T : fallback;

export function parseMidi(buffer: ArrayBuffer, opts: ParseOptions = {}): Lesson {
  const midi = new Midi(buffer);
  const tracks: Track[] = midi.tracks.map((t, i) => {
    const notes: Note[] = t.notes.map((n) => ({
      pitch: n.midi,
      startSec: n.time,
      durationSec: n.duration,
      velocity: Math.round(n.velocity * 127),
      channel: t.channel
    }));
    return {
      id: `track-${i}`,
      name: t.name || `Track ${i + 1}`,
      instrument: instrumentByName(t.name),
      notes
    };
  });

  const lastEnd = tracks
    .flatMap((t) => t.notes)
    .reduce((m, n) => Math.max(m, n.startSec + n.durationSec), 0);

  const tempoEvent = firstOr(midi.header.tempos, undefined as unknown as { bpm: number });
  const tsEvent = firstOr(midi.header.timeSignatures, undefined as unknown as { timeSignature: [number, number] });

  return {
    id: opts.id ?? 'untitled',
    title: opts.title ?? 'Untitled',
    bpm: tempoEvent?.bpm ?? 120,
    timeSignature: tsEvent?.timeSignature ?? [4, 4],
    tracks,
    durationSec: lastEnd
  };
}
