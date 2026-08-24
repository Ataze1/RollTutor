import { parseMidi } from '@/core/midi/parser';
import {
  openDb,
  lessonRepo,
  sampleRepo,
  type LessonRecord,
  type SampleRecord
} from '@/core/persistence/db';
import type {
  Lesson,
  LessonManifest,
  SampleBlob,
  SampleManifest,
  InstrumentId,
  Difficulty
} from '@/types/domain';

export type LessonMetaInput = {
  id: string;
  title: string;
  bpm: number;
  focusInstrument: InstrumentId;
  backingTracks: InstrumentId[];
  difficulty: Difficulty;
};

export type LoaderDeps = {
  baseUrl: string;
  fetchImpl?: typeof fetch;
};

export type Loader = {
  loadLessonManifest(): Promise<LessonManifest>;
  loadSampleManifest(): Promise<SampleManifest>;
  ensureLesson(meta: LessonMetaInput): Promise<Lesson>;
  ensureSample(entry: SampleManifest['instruments'][number]): Promise<SampleBlob>;
};

const trimSlash = (s: string) => s.replace(/\/+$/, '');

export function createLoader(deps: LoaderDeps): Loader {
  const f = deps.fetchImpl ?? fetch;
  const base = trimSlash(deps.baseUrl);

  const lessonPath = (name: string) => `${base}/lessons/${name}`;
  const samplePath = (name: string) => `${base}/samples/${name}`;

  return {
    async loadLessonManifest() {
      const r = await f(lessonPath('manifest.json'));
      if (!r.ok) throw new Error(`Failed to load lesson manifest: ${r.status}`);
      return (await r.json()) as LessonManifest;
    },
    async loadSampleManifest() {
      const r = await f(samplePath('manifest.json'));
      if (!r.ok) throw new Error(`Failed to load sample manifest: ${r.status}`);
      return (await r.json()) as SampleManifest;
    },
    async ensureLesson(meta) {
      const db = await openDb();
      const repo = lessonRepo(db);
      const cached = await repo.get(meta.id);
      if (cached) {
        return parseMidi(cached.midiBlob, { id: cached.id, title: cached.title });
      }
      const manifest = await this.loadLessonManifest();
      const entry = manifest.lessons.find((l) => l.id === meta.id);
      if (!entry) throw new Error(`Lesson ${meta.id} not found in manifest`);
      const r = await f(lessonPath(entry.midi));
      if (!r.ok) throw new Error(`Failed to fetch midi ${entry.midi}: ${r.status}`);
      const buf = await r.arrayBuffer();
      const record: LessonRecord = {
        id: meta.id,
        title: meta.title,
        bpm: meta.bpm,
        timeSignature: [4, 4],
        durationSec: 0,
        focusInstrument: meta.focusInstrument,
        backingTracks: meta.backingTracks,
        difficulty: meta.difficulty,
        midiBlob: buf,
        addedAt: Date.now()
      };
      await repo.put(record);
      return parseMidi(buf, { id: meta.id, title: meta.title });
    },
    async ensureSample(entry) {
      const db = await openDb();
      const repo = sampleRepo(db);
      const cached = await repo.get(entry.id);
      if (cached) {
        return { id: cached.id, name: cached.name, type: cached.type, data: cached.data };
      }
      const r = await f(samplePath(entry.file));
      if (!r.ok) throw new Error(`Failed to fetch sample ${entry.file}: ${r.status}`);
      const buf = await r.arrayBuffer();
      const record: SampleRecord = {
        id: entry.id, name: entry.name, type: entry.type, data: buf, addedAt: Date.now()
      };
      await repo.put(record);
      return { id: entry.id, name: entry.name, type: entry.type, data: buf };
    }
  };
}
