import { openDB, type IDBPDatabase, type DBSchema } from 'idb';
import type { InstrumentId, Difficulty, Progress } from '@/types/domain';

export type LessonRecord = {
  id: string;
  title: string;
  bpm: number;
  timeSignature: [number, number];
  durationSec: number;
  focusInstrument: InstrumentId;
  backingTracks: InstrumentId[];
  difficulty: Difficulty;
  midiBlob: ArrayBuffer;
  addedAt: number;
};

export type SampleRecord = {
  id: InstrumentId;
  name: string;
  type: 'sf' | 'synth';
  data: ArrayBuffer;
  addedAt: number;
};

interface RollTutorSchema extends DBSchema {
  lessons: { key: string; value: LessonRecord; indexes: { byAddedAt: number } };
  samples: { key: string; value: SampleRecord };
  progress: { key: string; value: Progress; indexes: { byLastPlayed: number } };
  settings: { key: string; value: { key: string; value: unknown } };
}

const DB_NAME = 'rolltutor';
const DB_VERSION = 1;

export async function openDb(): Promise<IDBPDatabase<RollTutorSchema>> {
  return openDB<RollTutorSchema>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      const l = db.createObjectStore('lessons', { keyPath: 'id' });
      l.createIndex('byAddedAt', 'addedAt');
      db.createObjectStore('samples', { keyPath: 'id' });
      const p = db.createObjectStore('progress', { keyPath: 'lessonId' });
      p.createIndex('byLastPlayed', 'lastPlayedAt');
      db.createObjectStore('settings', { keyPath: 'key' });
    }
  });
}

export const lessonRepo = (db: IDBPDatabase<RollTutorSchema>) => ({
  async get(id: string): Promise<LessonRecord | null> {
    return (await db.get('lessons', id)) ?? null;
  },
  async put(record: LessonRecord): Promise<void> {
    await db.put('lessons', record);
  },
  async list(): Promise<LessonRecord[]> {
    const all = await db.getAllFromIndex("lessons", "byAddedAt");
    return all.reverse();
  }
});

export const sampleRepo = (db: IDBPDatabase<RollTutorSchema>) => ({
  async get(id: InstrumentId): Promise<SampleRecord | null> {
    return (await db.get('samples', id)) ?? null;
  },
  async put(record: SampleRecord): Promise<void> {
    await db.put('samples', record);
  }
});

export const progressRepo = (db: IDBPDatabase<RollTutorSchema>) => ({
  async get(lessonId: string): Promise<Progress | null> {
    return (await db.get('progress', lessonId)) ?? null;
  },
  async put(record: Progress): Promise<void> {
    await db.put('progress', record);
  }
});

export const settingRepo = (db: IDBPDatabase<RollTutorSchema>) => ({
  async get<T>(key: string): Promise<T | null> {
    const r = await db.get('settings', key);
    return r ? (r.value as T) : null;
  },
  async put(key: string, value: unknown): Promise<void> {
    await db.put('settings', { key, value });
  }
});
