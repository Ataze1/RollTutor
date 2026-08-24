import { create } from 'zustand';
import { createLoader } from '@/core/library/loader';
import type { LessonMeta } from '@/types/domain';

const BASE_URL = (import.meta.env.VITE_GITHUB_RAW_BASE as string | undefined)
  ?? (typeof window !== 'undefined'
    ? `${window.location.origin}${import.meta.env.BASE_URL}`.replace(/\/$/, '')
    : '');

type LessonState = {
  lessons: LessonMeta[];
  selectedLessonId: string | null;
  loading: boolean;
  error: string | null;
  loadManifest: () => Promise<void>;
  selectLesson: (id: string | null) => void;
};

export const useLessonStore = create<LessonState>((set) => ({
  lessons: [],
  selectedLessonId: null,
  loading: false,
  error: null,
  async loadManifest() {
    set({ loading: true, error: null });
    try {
      const loader = createLoader({ baseUrl: BASE_URL });
      const m = await loader.loadLessonManifest();
      const lessons: LessonMeta[] = m.lessons.map((l) => ({
        id: l.id, title: l.title, bpm: l.bpm,
        focusInstrument: l.focusInstrument, backingTracks: l.backingTracks,
        difficulty: l.difficulty
      }));
      set({ lessons, loading: false });
    } catch (e) {
      set({ error: String(e), loading: false });
    }
  },
  selectLesson: (id) => set({ selectedLessonId: id })
}));
