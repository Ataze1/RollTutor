import { useState, useMemo, useCallback } from 'react';
import { PianoRoll } from '@/components/shared/PianoRoll/PianoRoll';
import { MiniKeyboard } from '@/components/shared/MiniKeyboard/MiniKeyboard';
import { useMidiInput } from '@/hooks/useMidiInput';
import type { Lesson, InstrumentId, JudgmentStatus } from '@/types/domain';
import styles from './PracticePanel.module.css';

export function PracticePanel({
  lesson, focusInstrument, playbackHeadSec, judgments, onSeek, onNoteInput, onPlayNote, accuracy
}: {
  lesson: Lesson;
  focusInstrument: InstrumentId;
  playbackHeadSec: number;
  judgments: Map<number, JudgmentStatus>;
  onSeek: (s: number) => void;
  onNoteInput: (pitch: number, velocity: number, timestampMs: number) => void;
  onPlayNote?: (pitch: number, velocity: number) => void;
  accuracy: number;
}) {
  const focusTrack = useMemo(
    () => lesson.tracks.find((t) => t.instrument === focusInstrument),
    [lesson, focusInstrument]
  );
  const [active, setActive] = useState<Set<number>>(new Set());

  const handleNote = useCallback((e: { pitch: number; velocity: number; timestampMs: number }) => {
    onNoteInput(e.pitch, e.velocity, e.timestampMs);
    onPlayNote?.(e.pitch, e.velocity);
    setActive((prev) => {
      const n = new Set(prev);
      n.add(e.pitch);
      return n;
    });
    setTimeout(() => {
      setActive((prev) => {
        const n = new Set(prev);
        n.delete(e.pitch);
        return n;
      });
    }, 200);
  }, [onNoteInput]);

  const midi = useMidiInput(handleNote);

  return (
    <div className={styles.panel}>
      <h3 className={styles.title}>操作窗口</h3>
      <div className={styles.statRow}>
        <span>准确率：{Math.round(accuracy * 100)}%</span>
        <span>{midi.error ?? `MIDI 设备：${midi.devices.join(', ') || '无'}`}</span>
      </div>
      <PianoRoll
        notes={focusTrack?.notes ?? []}
        durationSec={lesson.durationSec}
        playbackHeadSec={playbackHeadSec}
        judgments={judgments}
        onSeek={onSeek}
      />
      <MiniKeyboard
        activePitches={active}
        onPress={(p) => { onNoteInput(p, 100, performance.now()); onPlayNote?.(p, 100); }}
      />
    </div>
  );
}
