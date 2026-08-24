import { create } from 'zustand';
import { Matcher } from '@/core/judgment/matcher';
import type { Lesson, JudgmentStatus, Note } from '@/types/domain';

type Mode = 'follow' | 'bar-loop' | 'free';

type BarLoop = { from: number; to: number; threshold: number; requiredRuns: number; runs: number; lastAccuracy: number };

type SessionState = {
  lesson: Lesson | null;
  isPlaying: boolean;
  playbackHeadSec: number;
  mode: Mode;
  focusInstrument: 'piano' | 'bass' | 'drums';
  judgments: Map<number, JudgmentStatus>;
  hits: number;
  total: number;
  matcher: Matcher;
  barLoop: BarLoop;
  unlockedUpToBar: number;
  setLesson: (l: Lesson | null) => void;
  setMode: (m: Mode) => void;
  setInstrument: (i: SessionState['focusInstrument']) => void;
  start: () => void;
  stop: () => void;
  seek: (s: number) => void;
  tick: (currentMs: number) => void;
  feedInput: (pitch: number, velocity: number, timestampMs: number) => void;
  reset: () => void;
  setBarLoop: (next: Partial<BarLoop>) => void;
  recordBarAccuracy: (acc: number, totalBars: number) => void;
};

const keyOf = (n: Note): number => n.pitch * 100000 + Math.round(n.startSec * 1000);

const collectFocusNotes = (l: Lesson | null, inst: SessionState['focusInstrument']): Note[] =>
  l?.tracks.flatMap((t) => (t.instrument === inst ? t.notes : [])) ?? [];

export const useSessionStore = create<SessionState>((set, get) => {
  const matcher = new Matcher();
  return {
    lesson: null,
    isPlaying: false,
    playbackHeadSec: 0,
    mode: 'follow',
    focusInstrument: 'piano',
    judgments: new Map(),
    hits: 0,
    total: 0,
    matcher,
    barLoop: { from: 1, to: 1, threshold: 0.9, requiredRuns: 3, runs: 0, lastAccuracy: 0 },
    unlockedUpToBar: 1,
    setLesson: (l) => {
      const inst = get().focusInstrument;
      matcher.bind(collectFocusNotes(l, inst), 0);
      set({ lesson: l, judgments: new Map(), hits: 0, total: 0, playbackHeadSec: 0, isPlaying: false });
    },
    setMode: (m) => set({ mode: m }),
    setInstrument: (i) => {
      const l = get().lesson;
      matcher.bind(collectFocusNotes(l, i), 0);
      set({ focusInstrument: i, judgments: new Map(), hits: 0, total: 0 });
    },
    start: () => set({ isPlaying: true }),
    stop: () => set({ isPlaying: false }),
    seek: (s) => set({ playbackHeadSec: Math.max(0, s) }),
    tick: (currentMs) => {
      const misses = matcher.tick(currentMs);
      if (misses.length === 0) return;
      const j = new Map(get().judgments);
      for (const m of misses) j.set(keyOf(m.note), 'miss');
      set({ judgments: j, total: get().total + misses.length });
    },
    feedInput: (pitch, _velocity, timestampMs) => {
      const ev = matcher.feed({ pitch, velocity: 100, timestampMs });
      if (!ev) return;
      const j = new Map(get().judgments);
      j.set(keyOf(ev.note), ev.status);
      const total = get().total + 1;
      const hits = get().hits + (ev.status === 'hit' || ev.status === 'early' || ev.status === 'late' ? 1 : 0);
      set({ judgments: j, total, hits });
    },
    reset: () => {
      matcher.reset();
      set({ judgments: new Map(), hits: 0, total: 0, playbackHeadSec: 0, isPlaying: false });
    },
    setBarLoop: (next) => set({ barLoop: { ...get().barLoop, ...next } }),
    recordBarAccuracy: (acc, totalBars) => {
      const bl = get().barLoop;
      const newRuns = acc >= bl.threshold ? bl.runs + 1 : 0;
      let { from, to, runs } = { ...bl, runs: newRuns };
      let unlockedUpToBar = get().unlockedUpToBar;
      if (runs >= bl.requiredRuns) {
        runs = 0;
        if (to < totalBars) {
          from = to + 1;
          to = to + 1;
        }
        unlockedUpToBar = Math.max(unlockedUpToBar, to);
      }
      set({ barLoop: { ...bl, from, to, runs, lastAccuracy: acc }, unlockedUpToBar });
    }
  };
});
