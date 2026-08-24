import { useEffect, useState } from 'react';

export type MidiNoteEvent = { pitch: number; velocity: number; timestampMs: number };

type MidiInputLike = {
  name?: string;
  on(ev: 'noteOn', cb: (e: { data: Uint8Array; timeStamp: number }) => void): void;
};

export function useMidiInput(onNote: (e: MidiNoteEvent) => void) {
  const [devices, setDevices] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const nav = navigator as unknown as {
      requestMIDIAccess?: () => Promise<{
        inputs: { values: () => Iterable<MidiInputLike> };
      }>;
    };
    if (!nav.requestMIDIAccess) {
      setError('当前浏览器不支持 Web MIDI，请使用屏幕键盘。');
      return;
    }
    let cancelled = false;
    nav.requestMIDIAccess().then((access) => {
      if (cancelled) return;
      const inputs = Array.from(access.inputs.values());
      setDevices(inputs.map((i) => i.name ?? 'Unknown'));
      for (const input of inputs) {
        input.on('noteOn', (e) => {
          const [status, pitch, velocity] = e.data;
          if ((status & 0xf0) === 0x90 && velocity > 0) {
            onNote({ pitch, velocity, timestampMs: e.timeStamp });
          }
        });
      }
    }).catch((err) => setError(`Web MIDI 访问失败: ${String(err)}`));
    return () => { cancelled = true; };
  }, [onNote]);

  return { devices, error };
}
