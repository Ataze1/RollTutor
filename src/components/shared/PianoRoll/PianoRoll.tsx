import { useEffect, useRef } from 'react';
import type { Note, JudgmentStatus } from '@/types/domain';
import styles from './PianoRoll.module.css';

export type PianoRollProps = {
  notes: Note[];
  durationSec: number;
  playbackHeadSec: number;
  judgments?: Map<number, JudgmentStatus>;
  onSeek?: (sec: number) => void;
  __testRef?: React.MutableRefObject<{ drawnCount: number } | null>;
};

const COLOR_BY_STATUS: Record<JudgmentStatus, string> = {
  hit: 'rgba(80, 220, 120, 0.85)',
  early: 'rgba(255, 200, 80, 0.85)',
  late: 'rgba(255, 140, 80, 0.85)',
  miss: 'rgba(220, 80, 80, 0.85)'
};

export function PianoRoll({ notes, durationSec, playbackHeadSec, judgments, onSeek, __testRef }: PianoRollProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { width, height } = canvas;
    ctx.fillStyle = '#161616';
    ctx.fillRect(0, 0, width, height);

    const minPitch = 36;
    const maxPitch = 84;
    const pitchRange = maxPitch - minPitch;
    const pxPerSec = width / Math.max(1, durationSec);
    const rowH = height / pitchRange;

    ctx.strokeStyle = '#262626';
    ctx.lineWidth = 1;
    for (let i = 0; i < pitchRange; i++) {
      const y = i * rowH;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    let drawn = 0;
    for (const n of notes) {
      const x = n.startSec * pxPerSec;
      const w = Math.max(2, n.durationSec * pxPerSec);
      const y = (maxPitch - n.pitch) * rowH;
      const j = judgments?.get(n.pitch * 100000 + Math.round(n.startSec * 1000));
      ctx.fillStyle = j ? COLOR_BY_STATUS[j] : 'rgba(120, 180, 240, 0.85)';
      ctx.fillRect(x, y, w, Math.max(2, rowH - 1));
      drawn++;
    }

    const hx = playbackHeadSec * pxPerSec;
    ctx.strokeStyle = '#ffaa44';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(hx, 0);
    ctx.lineTo(hx, height);
    ctx.stroke();

    if (__testRef) __testRef.current = { drawnCount: drawn };
  }, [notes, durationSec, playbackHeadSec, judgments, __testRef]);

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!onSeek) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const sec = (x / rect.width) * durationSec;
    onSeek(Math.max(0, Math.min(durationSec, sec)));
  };

  return (
    <canvas
      ref={canvasRef}
      className={styles.canvas}
      onClick={handleClick}
      data-testid="piano-roll"
    />
  );
}
