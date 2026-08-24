import { describe, it, expect, vi } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import { MiniKeyboard } from './MiniKeyboard';

describe('MiniKeyboard', () => {
  it('renders 88 keys by default', () => {
    const { container } = render(<MiniKeyboard />);
    expect(container.querySelectorAll('[data-key]')).toHaveLength(88);
  });

  it('calls onPress with the MIDI pitch when a key is clicked', () => {
    const onPress = vi.fn();
    const { container } = render(<MiniKeyboard onPress={onPress} />);
    const c4 = container.querySelector('[data-key="60"]')!;
    fireEvent.click(c4);
    expect(onPress).toHaveBeenCalledWith(60);
  });

  it('applies active class to activePitches', () => {
    const { container } = render(<MiniKeyboard activePitches={new Set([60])} />);
    const c4 = container.querySelector('[data-key="60"]')!;
    expect(c4.className).toMatch(/active/);
  });
});
