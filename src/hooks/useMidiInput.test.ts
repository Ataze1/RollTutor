import { describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useMidiInput } from './useMidiInput';

describe('useMidiInput', () => {
  it('reports error when Web MIDI is not available', () => {
    const original = (navigator as unknown as { requestMIDIAccess?: unknown }).requestMIDIAccess;
    delete (navigator as unknown as { requestMIDIAccess?: unknown }).requestMIDIAccess;
    const { result } = renderHook(() => useMidiInput(() => {}));
    expect(result.current.error).toMatch(/Web MIDI/);
    (navigator as unknown as { requestMIDIAccess?: unknown }).requestMIDIAccess = original;
  });

  it('forwards noteOn events to the callback', async () => {
    const onNote = vi.fn();
    const handlers: Record<string, (e: { data: Uint8Array; timeStamp: number }) => void> = {};
    (navigator as unknown as { requestMIDIAccess: () => Promise<unknown> }).requestMIDIAccess = vi.fn().mockResolvedValue({
      inputs: { values: () => [{ name: 'Fake', on: (ev: string, cb: (e: { data: Uint8Array; timeStamp: number }) => void) => { handlers[ev] = cb; } }] }
    });
    const { result } = renderHook(() => useMidiInput(onNote));
    await act(async () => {
      await new Promise((r) => setTimeout(r, 0));
    });
    expect(result.current.devices).toContain('Fake');
    handlers.noteOn?.({ data: new Uint8Array([0x90, 60, 100]), timeStamp: 1234 });
    expect(onNote).toHaveBeenCalledWith({ pitch: 60, velocity: 100, timestampMs: 1234 });
  });
});
