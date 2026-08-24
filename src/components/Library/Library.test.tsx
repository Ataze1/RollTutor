import { describe, it, expect, vi } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import { Library } from './Library';

const meta = (id: string, title: string) => ({ id, title, bpm: 120, focusInstrument: 'piano' as const, backingTracks: [] as ('piano' | 'bass' | 'drums')[], difficulty: 'beginner' as const });

describe('Library', () => {
  it('renders a card per lesson', () => {
    const { container } = render(<Library lessons={[meta('l1', 'L1'), meta('l2', 'L2')]} onSelect={() => {}} />);
    expect(container.querySelectorAll('[data-testid^="lesson-"]')).toHaveLength(2);
  });

  it('invokes onSelect with the lesson id', () => {
    const onSelect = vi.fn();
    const { container } = render(<Library lessons={[meta('l1', 'L1')]} onSelect={onSelect} />);
    const btn = container.querySelector('[data-testid="lesson-l1"]') as HTMLElement;
    fireEvent.click(btn);
    expect(onSelect).toHaveBeenCalledWith('l1');
  });
});
