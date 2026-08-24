export type InstrumentId = 'piano' | 'bass' | 'drums';
export type Difficulty = 'beginner' | 'intermediate' | 'advanced';
export type Source = 'sf' | 'synth';

export type Note = {
  pitch: number;
  startSec: number;
  durationSec: number;
  velocity: number;
  channel: number;
};

export type Track = {
  id: string;
  name: string;
  instrument: InstrumentId | 'other';
  notes: Note[];
};

export type Lesson = {
  id: string;
  title: string;
  bpm: number;
  timeSignature: [number, number];
  tracks: Track[];
  durationSec: number;
};

export type LessonMeta = {
  id: string;
  title: string;
  bpm: number;
  focusInstrument: InstrumentId;
  backingTracks: InstrumentId[];
  difficulty: Difficulty;
};

export type LessonManifest = {
  version: number;
  lessons: Array<LessonMeta & { midi: string }>;
};

export type SampleBlob = {
  id: InstrumentId;
  name: string;
  type: Source;
  data: ArrayBuffer;
};

export type SampleManifestEntry = {
  id: InstrumentId;
  name: string;
  file: string;
  type: Source;
};

export type SampleManifest = {
  version: number;
  instruments: SampleManifestEntry[];
};

export type JudgmentStatus = 'hit' | 'miss' | 'early' | 'late';

export type JudgmentEvent = {
  note: Note;
  status: JudgmentStatus;
  deltaMs: number;
  pressedAt: number;
};

export type Progress = {
  lessonId: string;
  bestAccuracy: number;
  attempts: number;
  barScores: Record<number, number>;
  lastPlayedAt: number;
};
