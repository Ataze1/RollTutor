import { create } from 'zustand';
import { openDb, settingRepo } from '@/core/persistence/db';
import type { Source } from '@/types/domain';

type SettingsState = {
  source: Source;
  toleranceMs: number;
  volume: number;
  hydrated: boolean;
  loadFromDb: () => Promise<void>;
  update: (next: Partial<Pick<SettingsState, 'source' | 'toleranceMs' | 'volume'>>) => Promise<void>;
};

export const useSettingsStore = create<SettingsState>((set, get) => ({
  source: 'synth',
  toleranceMs: 120,
  volume: 0.8,
  hydrated: false,
  async loadFromDb() {
    try {
      const db = await openDb();
      const repo = settingRepo(db);
      const source = (await repo.get<Source>('source')) ?? 'sf';
      const toleranceMs = (await repo.get<number>('toleranceMs')) ?? 120;
      const volume = (await repo.get<number>('volume')) ?? 0.8;
      set({ source, toleranceMs, volume, hydrated: true });
    } catch {
      set({ hydrated: true });
    }
  },
  async update(next) {
    const merged = { ...get(), ...next };
    set(next);
    try {
      const db = await openDb();
      const repo = settingRepo(db);
      if (next.source !== undefined) await repo.put('source', merged.source);
      if (next.toleranceMs !== undefined) await repo.put('toleranceMs', merged.toleranceMs);
      if (next.volume !== undefined) await repo.put('volume', merged.volume);
    } catch { /* ignore persistence failures */ }
  }
}));
