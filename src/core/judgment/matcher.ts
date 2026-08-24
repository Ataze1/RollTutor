import type { Note, JudgmentEvent, JudgmentStatus } from '@/types/domain';

export type MidiInput = { pitch: number; velocity: number; timestampMs: number };

export class Matcher {
  private pending: Note[] = [];
  private audioStartMs = 0;
  private toleranceMs = 120;

  bind(notes: Note[], audioStartSec: number): void {
    this.pending = notes.slice().sort((a, b) => a.startSec - b.startSec);
    this.audioStartMs = audioStartSec * 1000;
  }

  setToleranceMs(ms: number): void {
    this.toleranceMs = ms;
  }

  reset(): void {
    this.pending = [];
  }

  feed(input: MidiInput): JudgmentEvent | null {
    const t = input.timestampMs;
    let bestIdx = -1;
    let bestAbs = Infinity;
    for (let i = 0; i < this.pending.length; i++) {
      const targetMs = this.audioStartMs + this.pending[i]!.startSec * 1000;
      const d = t - targetMs;
      if (Math.abs(d) <= this.toleranceMs && this.pending[i]!.pitch === input.pitch) {
        if (Math.abs(d) < bestAbs) {
          bestAbs = Math.abs(d);
          bestIdx = i;
        }
      }
    }
    if (bestIdx === -1) return null;
    const note = this.pending[bestIdx]!;
    const targetMs = this.audioStartMs + note.startSec * 1000;
    const deltaMs = t - targetMs;
    const status: JudgmentStatus =
      Math.abs(deltaMs) <= 20 ? 'hit' : deltaMs < 0 ? 'early' : 'late';
    this.pending.splice(bestIdx, 1);
    return { note, status, deltaMs, pressedAt: t };
  }

  tick(currentTimeMs: number): JudgmentEvent[] {
    const out: JudgmentEvent[] = [];
    const cutoff = currentTimeMs - this.toleranceMs;
    this.pending = this.pending.filter((n) => {
      const targetMs = this.audioStartMs + n.startSec * 1000;
      if (targetMs < cutoff) {
        out.push({ note: n, status: 'miss', deltaMs: currentTimeMs - targetMs, pressedAt: currentTimeMs });
        return false;
      }
      return true;
    });
    return out;
  }
}
