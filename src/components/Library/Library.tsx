import type { LessonMeta } from '@/types/domain';
import styles from './Library.module.css';

export function Library({ lessons, onSelect }: { lessons: LessonMeta[]; onSelect: (id: string) => void }) {
  if (lessons.length === 0) {
    return <div className={styles.empty}>暂无课程。请检查 lessons/manifest.json 是否可用。</div>;
  }
  return (
    <div className={styles.grid}>
      {lessons.map((l) => (
        <button key={l.id} className={styles.card} onClick={() => onSelect(l.id)} data-testid={`lesson-${l.id}`}>
          <div className={styles.title}>{l.title}</div>
          <div className={styles.meta}>
            <span>{l.focusInstrument}</span>
            <span>{l.bpm} BPM</span>
            <span>{l.difficulty}</span>
          </div>
        </button>
      ))}
    </div>
  );
}
