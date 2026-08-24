import type { InstrumentId } from '@/types/domain';
import styles from './TopBar.module.css';

export type Mode = 'follow' | 'bar-loop' | 'free';

export type TopBarProps = {
  lessonTitle: string;
  mode: Mode;
  instrument: InstrumentId;
  isPlaying: boolean;
  onModeChange: (m: Mode) => void;
  onInstrumentChange: (i: InstrumentId) => void;
  onPlayToggle: () => void;
  onOpenSettings: () => void;
};

export function TopBar({
  lessonTitle, mode, instrument, isPlaying,
  onModeChange, onInstrumentChange, onPlayToggle, onOpenSettings
}: TopBarProps) {
  return (
    <div className={styles.bar}>
      <div className={styles.left}>{lessonTitle || 'RollTutor'}</div>
      <div className={styles.center}>
        <select aria-label="模式" value={mode} onChange={(e) => onModeChange(e.target.value as Mode)}>
          <option value="follow">实时跟弹</option>
          <option value="bar-loop">小节循环</option>
          <option value="free">自由模式</option>
        </select>
        <select aria-label="乐器" value={instrument} onChange={(e) => onInstrumentChange(e.target.value as InstrumentId)}>
          <option value="piano">钢琴</option>
          <option value="bass">贝斯</option>
          <option value="drums">鼓</option>
        </select>
        <button onClick={onPlayToggle} aria-label="播放">{isPlaying ? '⏸' : '▶'}</button>
      </div>
      <div className={styles.right}>
        <button onClick={onOpenSettings} aria-label="设置">⚙</button>
      </div>
    </div>
  );
}
