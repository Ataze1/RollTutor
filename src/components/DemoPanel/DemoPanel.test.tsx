import { describe, it, expect, vi } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import { DemoPanel } from './DemoPanel';
import type { Lesson } from '@/types/domain';

const lesson: Lesson = {
  id: 'l1', title: 'L1', bpm: 120, timeSignature: [4, 4],
  tracks: [{ id: 't1', name: 'Piano', instrument: 'piano', notes: [{ pitch: 60, startSec: 0, durationSec: 0.5, velocity: 100, channel: 0 }] }],
  durationSec: 5
};

describe('DemoPanel', () => {
  it('renders a PianoRoll with notes from the focus track', () => {
    const { container } = render(<DemoPanel lesson={lesson} focusInstrument="piano" playbackHeadSec={0} onSeek={() => {}} />);
    expect(container.querySelector('canvas')).toBeInTheDocument();
  });

  it('shows backing track section', () => {
    const { container } = render(<DemoPanel lesson={lesson} focusInstrument="piano" playbackHeadSec={0} onSeek={() => {}} />);
    expect(container.textContent).toMatch(/伴奏/);
  });

  it('invokes onSeek from the piano roll', () => {
    const onSeek = vi.fn();
    const { container } = render(<DemoPanel lesson={lesson} focusInstrument="piano" playbackHeadSec={0} onSeek={onSeek} />);
    const canvas = container.querySelector('canvas')!;
    Object.defineProperty(canvas, 'getBoundingClientRect', {
      value: () => ({ left: 0, top: 0, right: 800, bottom: 200, width: 800, height: 200, x: 0, y: 0, toJSON: () => '' })
    });
    fireEvent.click(canvas, { clientX: 200, clientY: 100 });
    expect(onSeek).toHaveBeenCalled();
  });
});
