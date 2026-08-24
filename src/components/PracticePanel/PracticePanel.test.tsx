import { describe, it, expect, vi } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import { PracticePanel } from './PracticePanel';
import type { Lesson } from '@/types/domain';

const lesson: Lesson = {
  id: 'l1', title: 'L1', bpm: 120, timeSignature: [4, 4],
  tracks: [{ id: 't1', name: 'Piano', instrument: 'piano', notes: [{ pitch: 60, startSec: 0, durationSec: 0.5, velocity: 100, channel: 0 }] }],
  durationSec: 5
};

describe('PracticePanel', () => {
  it('renders a piano roll and a mini keyboard', () => {
    const { container } = render(
      <PracticePanel lesson={lesson} focusInstrument="piano" playbackHeadSec={0}
        judgments={new Map()} onSeek={() => {}} onNoteInput={() => {}} accuracy={1} />
    );
    expect(container.querySelector('canvas')).toBeInTheDocument();
    expect(container.querySelector('[data-key]')).toBeInTheDocument();
  });

  it('shows accuracy percentage', () => {
    const { container } = render(
      <PracticePanel lesson={lesson} focusInstrument="piano" playbackHeadSec={0}
        judgments={new Map()} onSeek={() => {}} onNoteInput={() => {}} accuracy={0.85} />
    );
    expect(container.textContent).toMatch(/85%/);
  });

  it('forwards key press to onNoteInput', () => {
    const onNoteInput = vi.fn();
    const { container } = render(
      <PracticePanel lesson={lesson} focusInstrument="piano" playbackHeadSec={0}
        judgments={new Map()} onSeek={() => {}} onNoteInput={onNoteInput} accuracy={1} />
    );
    fireEvent.click(container.querySelector('[data-key="60"]')!);
    expect(onNoteInput).toHaveBeenCalledWith(60, 100, expect.any(Number));
  });
});
