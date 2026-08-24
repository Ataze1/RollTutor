import { describe, it, expect, beforeEach, vi } from 'vitest';
import 'fake-indexeddb/auto';
import { createRequire } from 'node:module';
import { openDb } from '@/core/persistence/db';
import { createLoader } from './loader';

const require = createRequire(import.meta.url);
const { Midi } = require('@tonejs/midi');

beforeEach(async () => {
  const db = await openDb();
  await Promise.all([db.clear('lessons'), db.clear('samples'), db.clear('progress'), db.clear('settings')]);
  db.close();
});

const lessonManifest = {
  version: 1,
  lessons: [{ id: 'l1', title: 'L1', midi: 'l1.mid', focusInstrument: 'piano', backingTracks: [], difficulty: 'beginner', bpm: 120 }]
};

const midiBytes = () => {
  const m = new Midi();
  m.header.setTempo(120);
  const t = m.addTrack();
  t.name = 'Piano';
  t.addNote({ midi: 60, time: 0, duration: 0.5, velocity: 0.8 });
  return m.toArray();
};

const jsonResp = (body: unknown) => ({ ok: true, json: async () => body });
const midiResp = () => ({ ok: true, arrayBuffer: async () => midiBytes() });
const bytesResp = (b: ArrayBuffer) => ({ ok: true, arrayBuffer: async () => b });

describe('loader', () => {
  it('returns manifest from network', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResp(lessonManifest));
    const loader = createLoader({ baseUrl: 'https://x/y', fetchImpl: fetchMock as unknown as typeof fetch });
    const m = await loader.loadLessonManifest();
    expect(m.lessons[0]!.id).toBe('l1');
  });

  it('ensureLesson fetches midi, parses, caches, returns Lesson', async () => {
    const fetchMock = vi.fn().mockImplementation(async (url: string) => {
      if (url.endsWith('manifest.json')) return jsonResp(lessonManifest);
      if (url.endsWith('l1.mid')) return midiResp();
      throw new Error('unexpected url ' + url);
    });
    const loader = createLoader({ baseUrl: 'https://x/y', fetchImpl: fetchMock as unknown as typeof fetch });
    const lesson = await loader.ensureLesson({ id: 'l1', title: 'L1', bpm: 120, focusInstrument: 'piano', backingTracks: [], difficulty: 'beginner' });
    expect(lesson.tracks[0]!.notes[0]!.pitch).toBe(60);
  });

  it('ensureLesson returns from cache on second call without refetch', async () => {
    let manifestCalls = 0;
    let midiCalls = 0;
    const fetchMock = vi.fn().mockImplementation(async (url: string) => {
      if (url.endsWith('manifest.json')) { manifestCalls++; return jsonResp(lessonManifest); }
      if (url.endsWith('l1.mid')) { midiCalls++; return midiResp(); }
      throw new Error('unexpected url ' + url);
    });
    const loader = createLoader({ baseUrl: 'https://x/y', fetchImpl: fetchMock as unknown as typeof fetch });
    const meta = { id: 'l1', title: 'L1', bpm: 120, focusInstrument: 'piano' as const, backingTracks: [] as ('piano' | 'bass' | 'drums')[], difficulty: 'beginner' as const };
    await loader.ensureLesson(meta);
    await loader.ensureLesson(meta);
    expect(midiCalls).toBe(1);
  });

  it('ensureSample downloads and caches sf2 blob', async () => {
    const data = new Uint8Array([1, 2, 3, 4]).buffer;
    const fetchMock = vi.fn().mockResolvedValue(bytesResp(data));
    const loader = createLoader({ baseUrl: 'https://x/y', fetchImpl: fetchMock as unknown as typeof fetch });
    const blob = await loader.ensureSample({ id: 'piano', name: 'Piano', file: 'piano.sf2', type: 'sf' });
    expect(new Uint8Array(blob.data)).toEqual(new Uint8Array([1, 2, 3, 4]));
  });
});
