import type { Source } from '@/types/domain';
import styles from './Settings.module.css';

export type SettingsValue = { source: Source; toleranceMs: number };

export function Settings({
  source,
  toleranceMs,
  onChange
}: {
  source: Source;
  toleranceMs: number;
  onChange: (next: SettingsValue) => void;
}) {
  return (
    <div className={styles.form}>
      <label className={styles.row}>
        <span>音源</span>
        <select
          aria-label="音源"
          value={source}
          onChange={(e) => onChange({ source: e.target.value as Source, toleranceMs })}
        >
          <option value="sf">SoundFont（待用户提供）</option>
          <option value="synth">合成器</option>
        </select>
      </label>
      <label className={styles.row}>
        <span>时值容差</span>
        <select
          aria-label="容差"
          value={toleranceMs}
          onChange={(e) => onChange({ source, toleranceMs: Number(e.target.value) })}
        >
          <option value={50}>±50ms</option>
          <option value={120}>±120ms</option>
          <option value={200}>±200ms</option>
        </select>
      </label>
    </div>
  );
}
