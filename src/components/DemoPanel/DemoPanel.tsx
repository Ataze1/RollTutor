import { useMemo } from 'react';
import { PianoRoll } from '@/components/shared/PianoRoll/PianoRoll';
import { MiniKeyboard } from '@/components/shared/MiniKeyboard/MiniKeyboard';
import type { Lesson, InstrumentId } from '@/types/domain';
import styles from './DemoPanel.module.css';

export function DemoPanel({
  lesson, focusInstrument, playbackHeadSec, onSeek
}: {
  lesson: Lesson;
  focusInstrument: InstrumentId;
  playbackHeadSec: number;
  onSeek: (s: number) => void;
}) {
  const focusTrack = useMemo(
    () => lesson.tracks.find((t) => t.instrument === focusInstrument),
    [lesson, focusInstrument]
  );
  const backing = useMemo(
    () => lesson.tracks.filter((t) => t.instrument !== focusInstrument && t.instrument !== 'other'),
    [lesson, focusInstrument]
  );
  return (
    <div className={styles.panel}>
      <h3 className={styles.title}>演示窗口</h3>
      <PianoRoll
        notes={focusTrack?.notes ?? []}
        durationSec={lesson.durationSec}
        playbackHeadSec={playbackHeadSec}
        onSeek={onSeek}
      />
      <MiniKeyboard />
      <div className={styles.backing}>
        伴奏：{backing.map((t) => t.instrument).join(' · ') || '无'}
      </div>
    </div>
  );
}
