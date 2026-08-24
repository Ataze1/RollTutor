import { describe, it, expect, vi } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import { Settings } from './Settings';

describe('Settings', () => {
  it('renders at least one combobox', () => {
    const { container } = render(<Settings source="sf" toleranceMs={120} onChange={() => {}} />);
    expect(container.querySelectorAll('select').length).toBeGreaterThanOrEqual(1);
  });

  it('invokes onChange when source select changes', () => {
    const onChange = vi.fn();
    const { container } = render(<Settings source="sf" toleranceMs={120} onChange={onChange} />);
    const selects = container.querySelectorAll('select');
    const sourceSelect = selects[0] as HTMLSelectElement;
    fireEvent.change(sourceSelect, { target: { value: 'synth' } });
    expect(onChange).toHaveBeenCalledWith({ source: 'synth', toleranceMs: 120 });
  });
});
