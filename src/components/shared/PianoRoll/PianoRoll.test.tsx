import { describe, it, expect, vi } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import { PianoRoll } from './PianoRoll';
import type { Note } from '@/types/domain';

const note = (pitch: number, startSec: number): Note => ({ pitch, startSec, durationSec: 0.5, velocity: 100, channel: 0 });

describe('PianoRoll', () => {
  it('renders a canvas', () => {
    const { container } = render(<PianoRoll notes={[]} durationSec={10} playbackHeadSec={0} />);
    expect(container.querySelector('canvas')).toBeInTheDocument();
  });

  it('invokes onSeek when canvas is clicked', () => {
    const onSeek = vi.fn();
    const { container } = render(
      <PianoRoll notes={[note(60, 1)]} durationSec={10} playbackHeadSec={0} onSeek={onSeek} />
    );
    const canvas = container.querySelector('canvas')!;
    Object.defineProperty(canvas, 'getBoundingClientRect', {
      value: () => ({ left: 0, top: 0, right: 800, bottom: 200, width: 800, height: 200, x: 0, y: 0, toJSON: () => '' })
    });
    fireEvent.click(canvas, { clientX: 400, clientY: 100 });
    expect(onSeek).toHaveBeenCalled();
  });

  it('exposes drawn note count via test ref', () => {
    const ref: React.MutableRefObject<{ drawnCount: number } | null> = { current: null };
    const TestComp = () => <PianoRoll notes={[note(60, 0), note(62, 1), note(64, 2)]} durationSec={10} playbackHeadSec={0} __testRef={ref} />;
    render(<TestComp />);
    expect(ref.current?.drawnCount).toBe(3);
  });
});
