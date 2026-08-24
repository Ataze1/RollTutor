type SamplerInstance = {
  triggerAttackRelease: (notes: string[], duration: number, time?: number, velocity?: number) => void;
  toDestination: () => SamplerInstance;
  releaseAll: () => void;
  dispose: () => void;
};

type SynthInstance = SamplerInstance;

type Transport = {
  start: () => void;
  stop: () => void;
  pause: () => void;
  bpm: { value: number };
  seconds: number;
  loop: boolean;
  loopStart: number;
  loopEnd: number;
  schedule: (cb: (time: number) => void, time: number) => number;
  clear: (id: number) => void;
};

type Destination = { volume: { value: number } };

const calls: { name: string; args: unknown[] }[] = [];

export const __getCalls = () => calls;
export const __reset = () => { calls.length = 0; };

const transport: Transport = {
  start() { calls.push({ name: 'transport.start', args: [] }); },
  stop() { calls.push({ name: 'transport.stop', args: [] }); },
  pause() { calls.push({ name: 'transport.pause', args: [] }); },
  bpm: { value: 120 },
  seconds: 0,
  loop: false,
  loopStart: 0,
  loopEnd: 0,
  schedule: () => 1,
  clear: () => {}
};

const destination: Destination = { volume: { value: 0 } };

const makeInstrument = (kind: string): SynthInstance => {
  const inst: SynthInstance = {
    triggerAttackRelease(notes, duration, time, velocity) {
      calls.push({ name: `${kind}.triggerAttackRelease`, args: [notes, duration, time, velocity] });
    },
    toDestination() { return inst; },
    releaseAll() { calls.push({ name: `${kind}.releaseAll`, args: [] }); },
    dispose() { calls.push({ name: `${kind}.dispose`, args: [] }); }
  };
  return inst;
};

export const start = async () => { calls.push({ name: 'start', args: [] }); };
export const getTransport = () => transport;
export const getDestination = () => destination;
export const getContext = () => ({ decodeAudioData: async (_b: ArrayBuffer) => ({ duration: 1 }) });
export const now = () => 0;

export const Sampler = function () {
  return makeInstrument('Sampler');
} as unknown as { new (opts: unknown): SamplerInstance };

export const PolySynth = function () {
  return makeInstrument('PolySynth');
} as unknown as { new (Voice: unknown): SynthInstance };

export const Synth = function () {
  return makeInstrument('Synth');
} as unknown as { new (): SynthInstance };

export const MembraneSynth = function () {
  return makeInstrument('MembraneSynth');
} as unknown as { new (): SynthInstance };

export const NoiseSynth = function () {
  return makeInstrument('NoiseSynth');
} as unknown as { new (): SynthInstance };
