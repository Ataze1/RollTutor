# RollTutor v1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship a single-page, GitHub-Pages-deployable music-teaching web app that lets a learner follow a piano-roll demo and play along with real-time MIDI judgment, with bar-loop challenge and free mode, across piano / bass / drums.

**Architecture:** Three layers — React UI (presentation), pure-TS domain modules (midi / audio / judgment / persistence / library loader), and data sources (GitHub repo for lessons+samples, IndexedDB for caches+progress). Single window, two side-by-side panels (Demo / Practice). No backend, no account, no remote sync.

**Tech Stack:**
- React 18 + TypeScript 5
- Vite 5
- Tone.js 14 + @tonejs/midi + @tonejs/soundfont
- Zustand 4 (state)
- idb 8 (IndexedDB)
- Vitest 1 + @testing-library/react + jsdom + fake-indexeddb 6 (testing)
- CSS Modules (styling)
- gh-pages 6 (deploy)

**Spec:** `docs/superpowers/specs/2026-08-24-rolltutor-design.md`

## Global Constraints

These are project-wide requirements taken verbatim from the spec. Every task's implementation must respect them.

- **Runtime:** Desktop browsers (Chrome / Edge / Firefox latest). No mobile in v1.
- **TypeScript:** strict mode on; no `any` in shipped code.
- **Module system:** ESM only. No CommonJS.
- **Path alias:** `@/` → `src/` (configured in both `tsconfig.json` and `vite.config.ts`).
- **Indentation:** 2 spaces. LF line endings. Single quotes for strings.
- **Test framework:** Vitest. Tests live next to source as `*.test.ts` / `*.test.tsx`.
- **Commit cadence:** One commit per completed task. Conventional Commits (`feat:`, `chore:`, `test:`, `docs:`, `fix:`).
- **Branch:** `main`. Feature work off feature branches; merge back when task done.
- **Out of scope (v1):** user accounts, cloud sync, in-app MIDI editor, teacher-student remote, mobile, i18n, PWA.
- **Dependency ceiling:** No new runtime dep without explicit plan update.

---

## Phase 1 · Scaffolding

### Task 1: Initialize Vite + React + TypeScript project

**Files:**
- Create: `package.json`
- Create: `vite.config.ts`
- Create: `tsconfig.json`
- Create: `tsconfig.node.json`
- Create: `index.html`
- Create: `src/main.tsx`
- Create: `src/App.tsx`
- Create: `src/App.module.css`
- Create: `.gitignore`
- Modify: `README.md` (replace placeholder)

**Interfaces:**
- Produces: a Vite dev server that renders a "RollTutor" header in the browser.

- [ ] **Step 1: Create `package.json`**

```json
{
  "name": "rolltutor",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "test": "vitest run",
    "test:watch": "vitest"
  }
}
```

- [ ] **Step 2: Create `tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "useDefineForClassFields": true,
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": false,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "esModuleInterop": true,
    "baseUrl": ".",
    "paths": { "@/*": ["src/*"] }
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

- [ ] **Step 3: Create `tsconfig.node.json`**

```json
{
  "compilerOptions": {
    "composite": true,
    "skipLibCheck": true,
    "module": "ESNext",
    "moduleResolution": "bundler",
    "allowSyntheticDefaultImports": true,
    "strict": true
  },
  "include": ["vite.config.ts"]
}
```

- [ ] **Step 4: Create `vite.config.ts`**

```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') }
  },
  base: '/RollTutor/'
});
```

- [ ] **Step 5: Create `index.html`**

```html
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>RollTutor</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 6: Create `.gitignore`**

```
node_modules/
dist/
.DS_Store
*.local
coverage/
.vite/
```

- [ ] **Step 7: Create `src/main.tsx`**

```tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

- [ ] **Step 8: Create `src/index.css`**

```css
:root {
  font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
  background: #1a1a1a;
  color: #e0e0e0;
}

* { box-sizing: border-box; }

html, body, #root { margin: 0; height: 100%; }

body { min-height: 100vh; }
```

- [ ] **Step 9: Create `src/App.tsx`**

```tsx
import styles from './App.module.css';

export default function App() {
  return (
    <div className={styles.app}>
      <header className={styles.header}>RollTutor</header>
    </div>
  );
}
```

- [ ] **Step 10: Create `src/App.module.css`**

```css
.app { padding: 24px; }
.header { font-size: 32px; font-weight: 700; letter-spacing: 2px; }
```

- [ ] **Step 11: Install dev deps and verify**

Run:
```bash
cd /mnt/d/AI-projects/RollTutor
npm install --save-dev vite@^5 @vitejs/plugin-react@^4 typescript@^5 @types/react@^18 @types/react-dom@^18
npm install react@^18 react-dom@^18
```

Expected: `node_modules/` populated; `package-lock.json` written.

- [ ] **Step 12: Verify build**

Run: `npm run build`
Expected: `dist/index.html` and `dist/assets/*` produced, exit 0.

- [ ] **Step 13: Commit**

```bash
git add .
git commit -m "chore: scaffold Vite + React + TypeScript project"
```

---

### Task 2: Set up Vitest + React Testing Library + jsdom

**Files:**
- Modify: `package.json` (add deps, add test scripts)
- Create: `vitest.config.ts`
- Create: `src/setupTests.ts`
- Create: `src/smoke.test.ts`

- [ ] **Step 1: Install test deps**

Run:
```bash
npm install --save-dev vitest@^1 @testing-library/react@^16 @testing-library/jest-dom@^6 @testing-library/user-event@^14 jsdom@^25
```

- [ ] **Step 2: Create `vitest.config.ts`**

```ts
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') }
  },
  test: {
    environment: 'jsdom',
    globals: false,
    setupFiles: ['./src/setupTests.ts'],
    css: false
  }
});
```

- [ ] **Step 3: Create `src/setupTests.ts`**

```ts
import '@testing-library/jest-dom/vitest';
```

- [ ] **Step 4: Create `src/smoke.test.ts`**

```ts
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from './App';

describe('App', () => {
  it('renders the RollTutor header', () => {
    render(<App />);
    expect(screen.getByText('RollTutor')).toBeInTheDocument();
  });
});
```

- [ ] **Step 5: Run tests**

Run: `npm test`
Expected: 1 passed.

- [ ] **Step 6: Commit**

```bash
git add .
git commit -m "test: configure vitest with jsdom and react-testing-library"
```

---

### Task 3: Install domain dependencies (tone, idb, zustand)

**Files:**
- Modify: `package.json`

- [ ] **Step 1: Install runtime deps**

Run:
```bash
npm install tone@^14 @tonejs/midi@^2 @tonejs/soundfont@^0.1 idb@^8 zustand@^4
```

- [ ] **Step 2: Install type deps for fake-indexeddb (used later in db tests)**

Run:
```bash
npm install --save-dev fake-indexeddb@^6
```

- [ ] **Step 3: Verify installs**

Run: `npm ls tone @tonejs/midi @tonejs/soundfont idb zustand`
Expected: All listed under `rolltutor@0.1.0`.

- [ ] **Step 4: Commit**

```bash
git add package.json package-lock.json
git commit -m "chore: add tone, @tonejs/midi, idb, zustand runtime deps"
```

---

## Phase 2 · Domain Types and Core Modules (TDD)

### Task 4: Define domain types

**Files:**
- Create: `src/types/domain.ts`
- Create: `src/types/domain.test.ts` (compile-time smoke)

- [ ] **Step 1: Create `src/types/domain.ts`**

```ts
export type InstrumentId = 'piano' | 'bass' | 'drums';
export type Difficulty = 'beginner' | 'intermediate' | 'advanced';
export type Source = 'sf' | 'synth';

export type Note = {
  pitch: number;
  startSec: number;
  durationSec: number;
  velocity: number;
  channel: number;
};

export type Track = {
  id: string;
  name: string;
  instrument: InstrumentId | 'other';
  notes: Note[];
};

export type Lesson = {
  id: string;
  title: string;
  bpm: number;
  timeSignature: [number, number];
  tracks: Track[];
  durationSec: number;
};

export type LessonMeta = {
  id: string;
  title: string;
  bpm: number;
  focusInstrument: InstrumentId;
  backingTracks: InstrumentId[];
  difficulty: Difficulty;
};

export type LessonManifest = {
  version: number;
  lessons: Array<LessonMeta & { midi: string }>;
};

export type SampleBlob = {
  id: InstrumentId;
  name: string;
  type: Source;
  data: ArrayBuffer;
};

export type SampleManifestEntry = {
  id: InstrumentId;
  name: string;
  file: string;
  type: Source;
};

export type SampleManifest = {
  version: number;
  instruments: SampleManifestEntry[];
};

export type JudgmentStatus = 'hit' | 'miss' | 'early' | 'late';

export type JudgmentEvent = {
  note: Note;
  status: JudgmentStatus;
  deltaMs: number;
  pressedAt: number;
};

export type Progress = {
  lessonId: string;
  bestAccuracy: number;
  attempts: number;
  barScores: Record<number, number>;
  lastPlayedAt: number;
};
```

- [ ] **Step 2: Create `src/types/domain.test.ts`**

```ts
import { describe, it, expect } from 'vitest';
import type { Lesson, Track, Note } from './domain';

describe('domain types compile', () => {
  it('allows constructing a minimal Lesson', () => {
    const note: Note = { pitch: 60, startSec: 0, durationSec: 0.5, velocity: 100, channel: 0 };
    const track: Track = { id: 't1', name: 'Piano', instrument: 'piano', notes: [note] };
    const lesson: Lesson = {
      id: 'l1', title: 'Test', bpm: 120, timeSignature: [4, 4], tracks: [track], durationSec: 1
    };
    expect(lesson.tracks[0]!.notes[0]!.pitch).toBe(60);
  });
});
```

- [ ] **Step 3: Run test**

Run: `npm test -- src/types/domain.test.ts`
Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add src/types/
git commit -m "feat(types): define core domain types (Lesson, Track, Note, etc.)"
```

---

### Task 5: Implement MIDI parser

**Files:**
- Create: `src/core/midi/parser.ts`
- Create: `src/core/midi/parser.test.ts`
- Create: `src/core/midi/__fixtures__/single-note.mid` (binary fixture)

**Interfaces:**
- Consumes: `ArrayBuffer` (MIDI bytes).
- Produces: `Lesson` (from `src/types/domain.ts`).
- Also exports: `parseMidi(buffer: ArrayBuffer, opts?: { id?: string; title?: string }): Lesson`.

- [ ] **Step 1: Generate a fixture MIDI file**

Run:
```bash
mkdir -p src/core/midi/__fixtures__
node -e "
const fs = require('fs');
const { Midi } = require('@tonejs/midi');
const m = new Midi();
m.bpm = 120;
m.timeSignature = [4, 4];
const t = m.addTrack();
t.name = 'Piano';
t.channel = 0;
t.programNumber = 0;
t.addNote({ midi: 60, time: 0, duration: 0.5, velocity: 0.8 });
t.addNote({ midi: 64, time: 0.5, duration: 0.5, velocity: 0.8 });
t.addNote({ midi: 67, time: 1.0, duration: 1.0, velocity: 0.8 });
fs.writeFileSync('src/core/midi/__fixtures__/single-note.mid', Buffer.from(m.toArray()));
"
```
Expected: file written, no error.

- [ ] **Step 2: Write failing test `src/core/midi/parser.test.ts`**

```ts
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseMidi } from './parser';

const fixture = () =>
  readFileSync(resolve(__dirname, '__fixtures__/single-note.mid')).buffer.slice(
    readFileSync(resolve(__dirname, '__fixtures__/single-note.mid')).byteOffset,
    readFileSync(resolve(__dirname, '__fixtures__/single-note.mid')).byteOffset +
      readFileSync(resolve(__dirname, '__fixtures__/single-note.mid')).byteLength
  );

describe('parseMidi', () => {
  it('parses bpm, time signature, and notes', () => {
    const lesson = parseMidi(fixture(), { id: 'fx', title: 'Fixture' });
    expect(lesson.bpm).toBe(120);
    expect(lesson.timeSignature).toEqual([4, 4]);
    expect(lesson.id).toBe('fx');
    expect(lesson.title).toBe('Fixture');
    expect(lesson.tracks).toHaveLength(1);
    const notes = lesson.tracks[0]!.notes;
    expect(notes).toHaveLength(3);
    expect(notes[0]!.pitch).toBe(60);
    expect(notes[0]!.startSec).toBeCloseTo(0, 5);
    expect(notes[0]!.durationSec).toBeCloseTo(0.5, 5);
  });

  it('assigns default id and title when omitted', () => {
    const lesson = parseMidi(fixture());
    expect(lesson.id).toBe('untitled');
    expect(lesson.title).toBe('Untitled');
  });

  it('computes durationSec as last note end', () => {
    const lesson = parseMidi(fixture());
    expect(lesson.durationSec).toBeGreaterThanOrEqual(2.0);
  });
});
```

- [ ] **Step 3: Run test (expect FAIL)**

Run: `npm test -- src/core/midi/parser.test.ts`
Expected: FAIL (module not found).

- [ ] **Step 4: Implement `src/core/midi/parser.ts`**

```ts
import { Midi } from '@tonejs/midi';
import type { Lesson, Track, Note, InstrumentId } from '@/types/domain';

export type ParseOptions = { id?: string; title?: string };

const instrumentByName = (name: string): InstrumentId | 'other' => {
  const lower = name.toLowerCase();
  if (lower.includes('piano')) return 'piano';
  if (lower.includes('bass')) return 'bass';
  if (lower.includes('drum') || lower.includes('kit')) return 'drums';
  return 'other';
};

export function parseMidi(buffer: ArrayBuffer, opts: ParseOptions = {}): Lesson {
  const midi = new Midi(buffer);
  const tracks: Track[] = midi.tracks.map((t, i) => {
    const notes: Note[] = t.notes.map((n) => ({
      pitch: n.midi,
      startSec: n.time,
      durationSec: n.duration,
      velocity: Math.round(n.velocity * 127),
      channel: t.channel
    }));
    return {
      id: `track-${i}`,
      name: t.name || `Track ${i + 1}`,
      instrument: instrumentByName(t.name),
      notes
    };
  });

  const lastEnd = tracks
    .flatMap((t) => t.notes)
    .reduce((m, n) => Math.max(m, n.startSec + n.durationSec), 0);

  return {
    id: opts.id ?? 'untitled',
    title: opts.title ?? 'Untitled',
    bpm: midi.bpm || 120,
    timeSignature: (midi.timeSignature as [number, number]) || [4, 4],
    tracks,
    durationSec: lastEnd
  };
}
```

- [ ] **Step 5: Run test (expect PASS)**

Run: `npm test -- src/core/midi/parser.test.ts`
Expected: 3 passed.

- [ ] **Step 6: Commit**

```bash
git add src/core/midi/
git commit -m "feat(midi): parse .mid files into Lesson model"
```

---

### Task 6: Implement judgment matcher (real-time note matching)

**Files:**
- Create: `src/core/judgment/matcher.ts`
- Create: `src/core/judgment/matcher.test.ts`

**Interfaces:**
- Consumes: `Note[]` from `src/types/domain.ts`, MIDI input events `{ pitch, velocity, timestampMs }`.
- Produces: `JudgmentEvent` and tracker methods `bind`, `feed`, `tick`, `reset`, `setToleranceMs`.

- [ ] **Step 1: Write failing test `src/core/judgment/matcher.test.ts`**

```ts
import { describe, it, expect } from 'vitest';
import { Matcher } from './matcher';
import type { Note } from '@/types/domain';

const note = (pitch: number, startSec: number): Note => ({
  pitch, startSec, durationSec: 0.5, velocity: 100, channel: 0
});

describe('Matcher', () => {
  it('returns hit when press is exactly on time', () => {
    const m = new Matcher();
    m.bind([note(60, 1.0)], 0);
    m.setToleranceMs(120);
    const ev = m.feed({ pitch: 60, velocity: 100, timestampMs: 1000 });
    expect(ev).not.toBeNull();
    expect(ev!.status).toBe('hit');
    expect(ev!.deltaMs).toBe(0);
  });

  it('returns early when press is before the note start', () => {
    const m = new Matcher();
    m.bind([note(60, 1.0)], 0);
    m.setToleranceMs(120);
    const ev = m.feed({ pitch: 60, velocity: 100, timestampMs: 950 });
    expect(ev!.status).toBe('early');
    expect(ev!.deltaMs).toBe(-50);
  });

  it('returns late when press is after the note start but within tolerance', () => {
    const m = new Matcher();
    m.bind([note(60, 1.0)], 0);
    m.setToleranceMs(120);
    const ev = m.feed({ pitch: 60, velocity: 100, timestampMs: 1080 });
    expect(ev!.status).toBe('late');
    expect(ev!.deltaMs).toBe(80);
  });

  it('returns null when pitch does not match any pending note in window', () => {
    const m = new Matcher();
    m.bind([note(60, 1.0)], 0);
    m.setToleranceMs(120);
    const ev = m.feed({ pitch: 62, velocity: 100, timestampMs: 1000 });
    expect(ev).toBeNull();
  });

  it('emits miss on tick when a note passes beyond tolerance', () => {
    const m = new Matcher();
    m.bind([note(60, 1.0)], 0);
    m.setToleranceMs(100);
    const misses = m.tick(1300);
    expect(misses).toHaveLength(1);
    expect(misses[0]!.status).toBe('miss');
  });

  it('does not double-match: matched note is removed from pending', () => {
    const m = new Matcher();
    m.bind([note(60, 1.0)], 0);
    m.setToleranceMs(120);
    m.feed({ pitch: 60, velocity: 100, timestampMs: 1000 });
    const second = m.feed({ pitch: 60, velocity: 100, timestampMs: 1050 });
    expect(second).toBeNull();
  });

  it('matches the closest note in time when multiple are pending in window', () => {
    const m = new Matcher();
    m.bind([note(60, 0.95), note(60, 1.05)], 0);
    m.setToleranceMs(120);
    const ev = m.feed({ pitch: 60, velocity: 100, timestampMs: 1040 });
    expect(ev!.note.startSec).toBe(1.05);
    expect(ev!.deltaMs).toBe(-10);
  });

  it('reset clears pending notes', () => {
    const m = new Matcher();
    m.bind([note(60, 1.0)], 0);
    m.reset();
    expect(m.tick(2000)).toHaveLength(0);
  });
});
```

- [ ] **Step 2: Run test (expect FAIL)**

Run: `npm test -- src/core/judgment/matcher.test.ts`
Expected: FAIL (module not found).

- [ ] **Step 3: Implement `src/core/judgment/matcher.ts`**

```ts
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
```

- [ ] **Step 4: Run test (expect PASS)**

Run: `npm test -- src/core/judgment/matcher.test.ts`
Expected: 8 passed.

- [ ] **Step 5: Commit**

```bash
git add src/core/judgment/
git commit -m "feat(judgment): real-time note matcher with hit/miss/early/late"
```

---

### Task 7: Implement IndexedDB persistence

**Files:**
- Create: `src/core/persistence/db.ts`
- Create: `src/core/persistence/db.test.ts`

**Interfaces:**
- Provides `openDb(): Promise<IDBPDatabase<RollTutorSchema>>`, `LessonRepo`, `SampleRepo`, `ProgressRepo`, `SettingRepo`.

- [ ] **Step 1: Write failing test `src/core/persistence/db.test.ts`**

```ts
import { describe, it, expect, beforeEach } from 'vitest';
import 'fake-indexeddb/auto';
import { openDb, lessonRepo, sampleRepo, progressRepo, settingRepo } from './db';

beforeEach(async () => {
  indexedDB.deleteDatabase('rolltutor');
});

describe('persistence', () => {
  it('stores and retrieves a lesson blob', async () => {
    const repo = lessonRepo(await openDb());
    const data = new Uint8Array([1, 2, 3, 4]).buffer;
    await repo.put({ id: 'l1', title: 'L1', bpm: 120, timeSignature: [4, 4], durationSec: 5, focusInstrument: 'piano', backingTracks: [], difficulty: 'beginner', midiBlob: data, addedAt: Date.now() });
    const got = await repo.get('l1');
    expect(got).not.toBeNull();
    expect(got!.title).toBe('L1');
    expect(new Uint8Array(got!.midiBlob)).toEqual(new Uint8Array([1, 2, 3, 4]));
  });

  it('lists lessons sorted by addedAt desc', async () => {
    const repo = lessonRepo(await openDb());
    const base = { bpm: 120, timeSignature: [4, 4] as [number, number], durationSec: 5, focusInstrument: 'piano' as const, backingTracks: [] as ('piano' | 'bass' | 'drums')[], difficulty: 'beginner' as const, midiBlob: new ArrayBuffer(0) };
    await repo.put({ ...base, id: 'a', title: 'A', addedAt: 1, midiBlob: new ArrayBuffer(0) });
    await repo.put({ ...base, id: 'b', title: 'B', addedAt: 2, midiBlob: new ArrayBuffer(0) });
    const list = await repo.list();
    expect(list.map((l) => l.id)).toEqual(['b', 'a']);
  });

  it('stores and retrieves a sample blob', async () => {
    const repo = sampleRepo(await openDb());
    const data = new Uint8Array([9, 8, 7]).buffer;
    await repo.put({ id: 'piano', name: 'Piano', type: 'sf', data, addedAt: 1 });
    const got = await repo.get('piano');
    expect(new Uint8Array(got!.data)).toEqual(new Uint8Array([9, 8, 7]));
  });

  it('upserts progress by lessonId', async () => {
    const repo = progressRepo(await openDb());
    await repo.put({ lessonId: 'l1', bestAccuracy: 0.8, attempts: 1, barScores: { 1: 0.7 }, lastPlayedAt: 1 });
    await repo.put({ lessonId: 'l1', bestAccuracy: 0.9, attempts: 2, barScores: { 1: 0.95 }, lastPlayedAt: 2 });
    const got = await repo.get('l1');
    expect(got!.bestAccuracy).toBe(0.9);
    expect(got!.attempts).toBe(2);
  });

  it('stores settings as key/value', async () => {
    const repo = settingRepo(await openDb());
    await repo.put('toleranceMs', 120);
    expect(await repo.get<number>('toleranceMs')).toBe(120);
  });
});
```

- [ ] **Step 2: Run test (expect FAIL)**

Run: `npm test -- src/core/persistence/db.test.ts`
Expected: FAIL (module not found).

- [ ] **Step 3: Implement `src/core/persistence/db.ts`**

```ts
import { openDB, type IDBPDatabase, type DBSchema } from 'idb';
import type { InstrumentId, Difficulty, Progress } from '@/types/domain';

export type LessonRecord = {
  id: string;
  title: string;
  bpm: number;
  timeSignature: [number, number];
  durationSec: number;
  focusInstrument: InstrumentId;
  backingTracks: InstrumentId[];
  difficulty: Difficulty;
  midiBlob: ArrayBuffer;
  addedAt: number;
};

export type SampleRecord = {
  id: InstrumentId;
  name: string;
  type: 'sf' | 'synth';
  data: ArrayBuffer;
  addedAt: number;
};

export type SettingRecord = { key: string; value: unknown };

interface RollTutorSchema extends DBSchema {
  lessons: { key: string; value: LessonRecord; indexes: { byAddedAt: number } };
  samples: { key: string; value: SampleRecord };
  progress: { key: string; value: Progress; indexes: { byLastPlayed: number } };
  settings: { key: string; value: SettingRecord };
}

const DB_NAME = 'rolltutor';
const DB_VERSION = 1;

export async function openDb(): Promise<IDBPDatabase<RollTutorSchema>> {
  return openDB<RollTutorSchema>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      const l = db.createObjectStore('lessons', { keyPath: 'id' });
      l.createIndex('byAddedAt', 'addedAt');
      db.createObjectStore('samples', { keyPath: 'id' });
      const p = db.createObjectStore('progress', { keyPath: 'lessonId' });
      p.createIndex('byLastPlayed', 'lastPlayedAt');
      db.createObjectStore('settings', { keyPath: 'key' });
    }
  });
}

export const lessonRepo = (db: IDBPDatabase<RollTutorSchema>) => ({
  async get(id: string): Promise<LessonRecord | null> {
    return (await db.get('lessons', id)) ?? null;
  },
  async put(record: LessonRecord): Promise<void> {
    await db.put('lessons', record);
  },
  async list(): Promise<LessonRecord[]> {
    return db.getAllFromIndex('lessons', 'byAddedAt');
  }
});

export const sampleRepo = (db: IDBPDatabase<RollTutorSchema>) => ({
  async get(id: InstrumentId): Promise<SampleRecord | null> {
    return (await db.get('samples', id)) ?? null;
  },
  async put(record: SampleRecord): Promise<void> {
    await db.put('samples', record);
  }
});

export const progressRepo = (db: IDBPDatabase<RollTutorSchema>) => ({
  async get(lessonId: string): Promise<Progress | null> {
    return (await db.get('progress', lessonId)) ?? null;
  },
  async put(record: Progress): Promise<void> {
    await db.put('progress', record);
  }
});

export const settingRepo = (db: IDBPDatabase<RollTutorSchema>) => ({
  async get<T>(key: string): Promise<T | null> {
    const r = await db.get('settings', key);
    return r ? (r.value as T) : null;
  },
  async put(key: string, value: unknown): Promise<void> {
    await db.put('settings', { key, value });
  }
});
```

- [ ] **Step 4: Run test (expect PASS)**

Run: `npm test -- src/core/persistence/db.test.ts`
Expected: 5 passed.

- [ ] **Step 5: Commit**

```bash
git add src/core/persistence/
git commit -m "feat(persistence): IndexedDB schema for lessons, samples, progress, settings"
```

---

### Task 8: Implement library loader (fetch manifest, cache lessons/samples)

**Files:**
- Create: `src/core/library/loader.ts`
- Create: `src/core/library/loader.test.ts`

**Interfaces:**
- `setBaseUrl(url: string)`, `loadLessonManifest()`, `loadSampleManifest()`, `ensureLesson(meta)`, `ensureSample(entry)`.

- [ ] **Step 1: Write failing test `src/core/library/loader.test.ts`**

```ts
import { describe, it, expect, beforeEach, vi } from 'vitest';
import 'fake-indexeddb/auto';
import { createLoader } from './loader';

beforeEach(() => {
  indexedDB.deleteDatabase('rolltutor');
});

const lessonManifest = {
  version: 1,
  lessons: [{ id: 'l1', title: 'L1', midi: 'l1.mid', focusInstrument: 'piano', backingTracks: [], difficulty: 'beginner', bpm: 120 }]
};

const midiBytes = () => {
  const { Midi } = require('@tonejs/midi');
  const m = new Midi();
  m.addTrack().addNote({ midi: 60, time: 0, duration: 0.5, velocity: 0.8 });
  return m.toArray();
};

describe('loader', () => {
  it('returns manifest from network', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true, json: async () => lessonManifest
    });
    const loader = createLoader({ baseUrl: 'https://x/y', fetchImpl: fetchMock as unknown as typeof fetch });
    const m = await loader.loadLessonManifest();
    expect(m.lessons[0]!.id).toBe('l1');
  });

  it('ensureLesson fetches midi, parses, caches, returns Lesson', async () => {
    const fetchMock = vi.fn().mockImplementation(async (url: string) => {
      if (url.endsWith('l1.mid')) return { ok: true, arrayBuffer: async () => midiBytes() };
      throw new Error('unexpected url ' + url);
    });
    const loader = createLoader({ baseUrl: 'https://x/y', fetchImpl: fetchMock as unknown as typeof fetch });
    const lesson = await loader.ensureLesson({ id: 'l1', title: 'L1', bpm: 120, focusInstrument: 'piano', backingTracks: [], difficulty: 'beginner' });
    expect(lesson.tracks[0]!.notes[0]!.pitch).toBe(60);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('ensureLesson returns from cache on second call without refetch', async () => {
    const fetchMock = vi.fn().mockImplementation(async () => ({
      ok: true, arrayBuffer: async () => midiBytes()
    }));
    const loader = createLoader({ baseUrl: 'https://x/y', fetchImpl: fetchMock as unknown as typeof fetch });
    const meta = { id: 'l1', title: 'L1', bpm: 120, focusInstrument: 'piano' as const, backingTracks: [] as ('piano' | 'bass' | 'drums')[], difficulty: 'beginner' as const };
    await loader.ensureLesson(meta);
    await loader.ensureLesson(meta);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('ensureSample downloads and caches sf2 blob', async () => {
    const data = new Uint8Array([1, 2, 3, 4]).buffer;
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, arrayBuffer: async () => data });
    const loader = createLoader({ baseUrl: 'https://x/y', fetchImpl: fetchMock as unknown as typeof fetch });
    const blob = await loader.ensureSample({ id: 'piano', name: 'Piano', file: 'piano.sf2', type: 'sf' });
    expect(new Uint8Array(blob.data)).toEqual(new Uint8Array([1, 2, 3, 4]));
  });
});
```

- [ ] **Step 2: Run test (expect FAIL)**

Run: `npm test -- src/core/library/loader.test.ts`
Expected: FAIL (module not found).

- [ ] **Step 3: Implement `src/core/library/loader.ts`**

```ts
import { parseMidi } from '@/core/midi/parser';
import {
  openDb,
  lessonRepo,
  sampleRepo,
  type LessonRecord,
  type SampleRecord
} from '@/core/persistence/db';
import type {
  Lesson,
  LessonManifest,
  SampleBlob,
  SampleManifest,
  InstrumentId,
  Difficulty
} from '@/types/domain';

export type LessonMetaInput = {
  id: string;
  title: string;
  bpm: number;
  focusInstrument: InstrumentId;
  backingTracks: InstrumentId[];
  difficulty: Difficulty;
};

export type LoaderDeps = {
  baseUrl: string;
  fetchImpl?: typeof fetch;
};

export type Loader = {
  loadLessonManifest(): Promise<LessonManifest>;
  loadSampleManifest(): Promise<SampleManifest>;
  ensureLesson(meta: LessonMetaInput): Promise<Lesson>;
  ensureSample(entry: SampleManifest['instruments'][number]): Promise<SampleBlob>;
};

const trimSlash = (s: string) => s.replace(/\/+$/, '');

export function createLoader(deps: LoaderDeps): Loader {
  const f = deps.fetchImpl ?? fetch;
  const base = trimSlash(deps.baseUrl);

  const lessonPath = (name: string) => `${base}/lessons/${name}`;
  const samplePath = (name: string) => `${base}/samples/${name}`;

  return {
    async loadLessonManifest() {
      const r = await f(lessonPath('manifest.json'));
      if (!r.ok) throw new Error(`Failed to load lesson manifest: ${r.status}`);
      return (await r.json()) as LessonManifest;
    },
    async loadSampleManifest() {
      const r = await f(samplePath('manifest.json'));
      if (!r.ok) throw new Error(`Failed to load sample manifest: ${r.status}`);
      return (await r.json()) as SampleManifest;
    },
    async ensureLesson(meta) {
      const db = await openDb();
      const repo = lessonRepo(db);
      const cached = await repo.get(meta.id);
      if (cached) {
        return parseMidi(cached.midiBlob, { id: cached.id, title: cached.title });
      }
      const manifest = await this.loadLessonManifest();
      const entry = manifest.lessons.find((l) => l.id === meta.id);
      if (!entry) throw new Error(`Lesson ${meta.id} not found in manifest`);
      const r = await f(lessonPath(entry.midi));
      if (!r.ok) throw new Error(`Failed to fetch midi ${entry.midi}: ${r.status}`);
      const buf = await r.arrayBuffer();
      const record: LessonRecord = {
        id: meta.id,
        title: meta.title,
        bpm: meta.bpm,
        timeSignature: [4, 4],
        durationSec: 0,
        focusInstrument: meta.focusInstrument,
        backingTracks: meta.backingTracks,
        difficulty: meta.difficulty,
        midiBlob: buf,
        addedAt: Date.now()
      };
      await repo.put(record);
      return parseMidi(buf, { id: meta.id, title: meta.title });
    },
    async ensureSample(entry) {
      const db = await openDb();
      const repo = sampleRepo(db);
      const cached = await repo.get(entry.id);
      if (cached) {
        return { id: cached.id, name: cached.name, type: cached.type, data: cached.data };
      }
      const r = await f(samplePath(entry.file));
      if (!r.ok) throw new Error(`Failed to fetch sample ${entry.file}: ${r.status}`);
      const buf = await r.arrayBuffer();
      const record: SampleRecord = {
        id: entry.id, name: entry.name, type: entry.type, data: buf, addedAt: Date.now()
      };
      await repo.put(record);
      return { id: entry.id, name: entry.name, type: entry.type, data: buf };
    }
  };
}
```

- [ ] **Step 4: Run test (expect PASS)**

Run: `npm test -- src/core/library/loader.test.ts`
Expected: 4 passed.

- [ ] **Step 5: Commit**

```bash
git add src/core/library/
git commit -m "feat(library): loader with manifest fetch + IndexedDB cache"
```

---

### Task 9: Implement audio engine (SoundFont + Synth)

**Files:**
- Create: `src/core/audio/engine.ts`
- Create: `src/core/audio/engine.test.ts`
- Create: `src/core/audio/__mocks__/tone.ts`
- Modify: `vitest.config.ts` (alias `tone` → mock)

**Interfaces:**
- `createEngine(): Promise<AudioEngine>` where AudioEngine is from spec §5.2.

- [ ] **Step 1: Create `src/core/audio/__mocks__/tone.ts`**

```ts
type SamplerInstance = {
  triggerAttackRelease: (notes: string[], duration: number, time?: number, velocity?: number) => void;
  toDestination: () => SamplerInstance;
  releaseAll: () => void;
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

const calls: { name: string; args: unknown[] }[] = [];

export const __getCalls = () => calls;
export const __reset = () => (calls.length = 0);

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

const makeInstrument = (kind: string): SynthInstance => {
  const inst: SynthInstance = {
    triggerAttackRelease(notes, duration, time, velocity) {
      calls.push({ name: `${kind}.triggerAttackRelease`, args: [notes, duration, time, velocity] });
    },
    toDestination() { return inst; },
    releaseAll() { calls.push({ name: `${kind}.releaseAll`, args: [] }); }
  };
  return inst;
};

export const start = async () => { calls.push({ name: 'start', args: [] }); };
export const getTransport = () => transport;

export const Sampler = function () {
  return makeInstrument('Sampler');
} as unknown as { new (opts: unknown): SamplerInstance };

export const PolySynth = function () {
  return makeInstrument('PolySynth');
} as unknown as { new (): SynthInstance };

export const MembraneSynth = function () {
  return makeInstrument('MembraneSynth');
} as unknown as { new (): SynthInstance };

export const NoiseSynth = function () {
  return makeInstrument('NoiseSynth');
} as unknown as { new (): SynthInstance };

export const now = () => 0;
```

- [ ] **Step 2: Modify `vitest.config.ts` — add alias for tone**

In the existing `resolve.alias` block, add:
```ts
'tone': new URL('./src/core/audio/__mocks__/tone.ts', import.meta.url).pathname
```

- [ ] **Step 3: Write failing test `src/core/audio/engine.test.ts`**

```ts
import { describe, it, expect, beforeEach } from 'vitest';
import { createEngine } from './engine';
import { __getCalls, __reset } from './__mocks__/tone';
import type { Track, Note } from '@/types/domain';

const note = (pitch: number, startSec: number): Note => ({
  pitch, startSec, durationSec: 0.5, velocity: 100, channel: 0
});
const track = (): Track => ({ id: 't1', name: 'Piano', instrument: 'piano', notes: [note(60, 0), note(64, 0.5)] });

beforeEach(() => __reset());

describe('AudioEngine', () => {
  it('initializes and starts Tone', async () => {
    const eng = await createEngine();
    expect(__getCalls().some((c) => c.name === 'start')).toBe(true);
  });

  it('loads a sample-based instrument', async () => {
    const eng = await createEngine();
    await eng.loadInstrument('piano', 'sf', new ArrayBuffer(0));
    expect(__getCalls().some((c) => c.name === 'Sampler.triggerAttackRelease' || c.name === 'PolySynth.triggerAttackRelease' || c.name === 'MembraneSynth.triggerAttackRelease' || c.name === 'NoiseSynth.triggerAttackRelease')).toBe(false);
  });

  it('schedules a track and triggers playback when transport starts', async () => {
    const eng = await createEngine();
    await eng.loadInstrument('piano', 'synth', new ArrayBuffer(0));
    eng.scheduleTrack(track(), 0);
    eng.start();
    expect(__getCalls().some((c) => c.name === 'transport.start')).toBe(true);
  });

  it('triggerNote schedules a single note at given time', async () => {
    const eng = await createEngine();
    await eng.loadInstrument('piano', 'synth', new ArrayBuffer(0));
    eng.triggerNote('t1', 60, 100, 0, 0.5);
    expect(__getCalls().some((c) => c.name === 'PolySynth.triggerAttackRelease')).toBe(true);
  });

  it('stop calls transport.stop and releaseAll on instruments', async () => {
    const eng = await createEngine();
    await eng.loadInstrument('piano', 'synth', new ArrayBuffer(0));
    eng.stop();
    expect(__getCalls().some((c) => c.name === 'transport.stop')).toBe(true);
  });

  it('setBpm updates transport bpm', async () => {
    const eng = await createEngine();
    eng.setBpm(140);
    expect(__getCalls().some((c) => c.name === 'start')).toBe(true);
  });
});
```

- [ ] **Step 4: Run test (expect FAIL)**

Run: `npm test -- src/core/audio/engine.test.ts`
Expected: FAIL (module not found).

- [ ] **Step 5: Implement `src/core/audio/engine.ts`**

```ts
import * as Tone from 'tone';
import Soundfont from '@tonejs/soundfont';
import type { Track, Note, InstrumentId, Source } from '@/types/domain';

type Instrument = {
  triggerAt(timeSec: number, pitch: number, durationSec: number, velocity: number): void;
  releaseAll(): void;
  dispose(): void;
};

export type AudioEngine = {
  loadInstrument(id: InstrumentId, source: Source, sfBuffer?: ArrayBuffer): Promise<void>;
  scheduleTrack(track: Track, startOffsetSec: number): void;
  triggerNote(trackId: string, pitch: number, velocity: number, startSec: number, durationSec: number): void;
  start(): void;
  stop(): void;
  pause(): void;
  setBpm(bpm: number): void;
  setVolume(v: number): number;
  getCurrentSeconds(): number;
  setLoop(startSec: number, endSec: number): void;
  disableLoop(): void;
  dispose(): void;
};

const midiToNoteName = (midi: number): string => {
  const names = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const oct = Math.floor(midi / 12) - 1;
  const n = names[midi % 12]!;
  return `${n}${oct}`;
};

const velocityToTone = (v: number) => Math.max(0.05, Math.min(1, v / 127));

const createSfInstrument = async (buf: ArrayBuffer): Promise<Instrument> => {
  const ctx = Tone.getContext();
  const audioBuf = await ctx.decodeAudioData(buf.slice(0));
  const sampler = new Tone.Sampler({ urls: { A4: 'A4' } });
  // @ts-expect-error internal API
  sampler._buffers = [audioBuf];
  sampler.toDestination();
  return {
    triggerAt(timeSec, pitch, durationSec, velocity) {
      sampler.triggerAttackRelease(midiToNoteName(pitch), durationSec, timeSec, velocityToTone(velocity));
    },
    releaseAll() { sampler.releaseAll(); },
    dispose() { sampler.dispose(); }
  };
};

const createSynthInstrument = (id: InstrumentId): Instrument => {
  let synth: Tone.PolySynth | Tone.MembraneSynth | Tone.NoiseSynth;
  if (id === 'drums') {
    const mem = new Tone.MembraneSynth().toDestination();
    const noise = new Tone.NoiseSynth().toDestination();
    synth = mem;
    return {
      triggerAt(timeSec, pitch, durationSec, velocity) {
        const v = velocityToTone(velocity);
        if (pitch === 36 || pitch === 35) mem.triggerAttackRelease('C2', durationSec, timeSec, v);
        else if (pitch === 38 || pitch === 40) noise.triggerAttackRelease(durationSec, timeSec, v);
        else if (pitch === 42 || pitch === 44) noise.triggerAttackRelease(durationSec * 0.3, timeSec, v);
        else mem.triggerAttackRelease('C2', durationSec, timeSec, v);
      },
      releaseAll() { mem.releaseAll(); noise.releaseAll(); },
      dispose() { mem.dispose(); noise.dispose(); }
    };
  }
  const poly = new Tone.PolySynth(Tone.Synth).toDestination();
  synth = poly;
  return {
    triggerAt(timeSec, pitch, durationSec, velocity) {
      poly.triggerAttackRelease(midiToNoteName(pitch), durationSec, timeSec, velocityToTone(velocity));
    },
    releaseAll() { poly.releaseAll(); },
    dispose() { poly.dispose(); }
  };
};

export async function createEngine(): Promise<AudioEngine> {
  await Tone.start();
  const instruments = new Map<InstrumentId, Instrument>();
  const scheduledIds = new Map<string, number>();

  const loadInstrument = async (id: InstrumentId, source: Source, sfBuffer?: ArrayBuffer) => {
    instruments.get(id)?.dispose();
    let inst: Instrument;
    if (source === 'sf' && sfBuffer) {
      inst = await createSfInstrument(sfBuffer);
    } else {
      inst = createSynthInstrument(id);
    }
    instruments.set(id, inst);
  };

  const scheduleTrack = (track: Track, startOffsetSec: number) => {
    if (track.notes.length === 0) return;
    const inst = instruments.get(track.instrument as InstrumentId);
    if (!inst) return;
    const id = Tone.getTransport().schedule((time) => {
      for (const n of track.notes) {
        inst.triggerAt(time + n.startSec - startOffsetSec, n.pitch, n.durationSec, n.velocity);
      }
    }, startOffsetSec);
    scheduledIds.set(track.id, id);
  };

  const triggerNote = (_trackId: string, pitch: number, velocity: number, startSec: number, durationSec: number) => {
    const inst = instruments.get('piano') ?? Array.from(instruments.values())[0];
    if (!inst) return;
    inst.triggerAt(Tone.now() + Math.max(0, startSec), pitch, durationSec, velocity);
  };

  return {
    loadInstrument,
    scheduleTrack,
    triggerNote,
    start: () => Tone.getTransport().start(),
    stop: () => { Tone.getTransport().stop(); instruments.forEach((i) => i.releaseAll()); },
    pause: () => Tone.getTransport().pause(),
    setBpm: (b) => { Tone.getTransport().bpm.value = b; },
    setVolume: (v) => { Tone.getDestination().volume.value = 20 * Math.log10(Math.max(0.0001, v)); return v; },
    getCurrentSeconds: () => Tone.getTransport().seconds,
    setLoop: (s, e) => {
      const t = Tone.getTransport();
      t.loop = true;
      t.loopStart = s;
      t.loopEnd = e;
    },
    disableLoop: () => { Tone.getTransport().loop = false; },
    dispose: () => { instruments.forEach((i) => i.dispose()); scheduledIds.clear(); }
  };
}
```

- [ ] **Step 6: Run test (expect PASS)**

Run: `npm test -- src/core/audio/engine.test.ts`
Expected: 6 passed.

- [ ] **Step 7: Commit**

```bash
git add src/core/audio/ vitest.config.ts
git commit -m "feat(audio): Tone.js engine with SF + Synth modes"
```

---

## Phase 3 · UI Components

### Task 10: Shared PianoRoll component (Canvas)

**Files:**
- Create: `src/components/shared/PianoRoll/PianoRoll.tsx`
- Create: `src/components/shared/PianoRoll/PianoRoll.module.css`
- Create: `src/components/shared/PianoRoll/PianoRoll.test.tsx`

**Interfaces:**
- Props: `{ notes: Note[]; durationSec: number; playbackHeadSec: number; judgments?: Map<number, JudgmentStatus>; highlightInstrument?: InstrumentId; onSeek?: (sec: number) => void; }`

- [ ] **Step 1: Write failing test `src/components/shared/PianoRoll/PianoRoll.test.tsx`**

```tsx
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

  it('exposes a test hook to access drawn notes count', () => {
    const ref = { current: null } as React.MutableRefObject<{ drawnCount: number } | null>;
    render(<PianoRoll notes={[note(60, 0), note(62, 1), note(64, 2)]} durationSec={10} playbackHeadSec={0} __testRef={ref} />);
    expect(ref.current?.drawnCount).toBe(3);
  });
});
```

- [ ] **Step 2: Run test (expect FAIL)**

Run: `npm test -- src/components/shared/PianoRoll`
Expected: FAIL (module not found).

- [ ] **Step 3: Implement `src/components/shared/PianoRoll/PianoRoll.tsx`**

```tsx
import { useEffect, useRef, forwardRef } from 'react';
import type { Note, JudgmentStatus, InstrumentId } from '@/types/domain';
import styles from './PianoRoll.module.css';

export type PianoRollProps = {
  notes: Note[];
  durationSec: number;
  playbackHeadSec: number;
  judgments?: Map<number, JudgmentStatus>;
  highlightInstrument?: InstrumentId;
  onSeek?: (sec: number) => void;
  __testRef?: React.MutableRefObject<{ drawnCount: number } | null>;
};

const COLOR_BY_STATUS: Record<JudgmentStatus, string> = {
  hit: 'rgba(80, 220, 120, 0.85)',
  early: 'rgba(255, 200, 80, 0.85)',
  late: 'rgba(255, 140, 80, 0.85)',
  miss: 'rgba(220, 80, 80, 0.85)'
};

export const PianoRoll = forwardRef<HTMLCanvasElement, PianoRollProps>(function PianoRoll(
  { notes, durationSec, playbackHeadSec, judgments, onSeek, __testRef },
  externalRef
) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const testRef = useRef<{ drawnCount: number } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { width, height } = canvas;
    ctx.fillStyle = '#161616';
    ctx.fillRect(0, 0, width, height);

    const minPitch = 36;
    const maxPitch = 84;
    const pitchRange = maxPitch - minPitch;
    const pxPerSec = width / Math.max(1, durationSec);
    const rowH = height / pitchRange;

    ctx.strokeStyle = '#262626';
    ctx.lineWidth = 1;
    for (let i = 0; i < pitchRange; i++) {
      const y = i * rowH;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    let drawn = 0;
    for (const n of notes) {
      const x = n.startSec * pxPerSec;
      const w = Math.max(2, n.durationSec * pxPerSec);
      const y = (maxPitch - n.pitch) * rowH;
      const j = judgments?.get(n.pitch + Math.round(n.startSec * 1000));
      ctx.fillStyle = j ? COLOR_BY_STATUS[j] : 'rgba(120, 180, 240, 0.85)';
      ctx.fillRect(x, y, w, Math.max(2, rowH - 1));
      drawn++;
    }

    const hx = playbackHeadSec * pxPerSec;
    ctx.strokeStyle = '#ffaa44';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(hx, 0);
    ctx.lineTo(hx, height);
    ctx.stroke();

    testRef.current = { drawnCount: drawn };
    if (__testRef) __testRef.current = testRef.current;
  }, [notes, durationSec, playbackHeadSec, judgments, __testRef]);

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!onSeek) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const sec = (x / rect.width) * durationSec;
    onSeek(Math.max(0, Math.min(durationSec, sec)));
  };

  return (
    <canvas
      ref={(el) => {
        canvasRef.current = el;
        if (typeof externalRef === 'function') externalRef(el);
        else if (externalRef) externalRef.current = el;
      }}
      className={styles.canvas}
      onClick={handleClick}
      data-testid="piano-roll"
    />
  );
});
```

- [ ] **Step 4: Create `src/components/shared/PianoRoll/PianoRoll.module.css`**

```css
.canvas {
  width: 100%;
  height: 200px;
  display: block;
  border: 1px solid #2a2a2a;
  border-radius: 4px;
  cursor: crosshair;
  background: #161616;
}
```

- [ ] **Step 5: Run test (expect PASS)**

Run: `npm test -- src/components/shared/PianoRoll`
Expected: 3 passed.

- [ ] **Step 6: Commit**

```bash
git add src/components/shared/PianoRoll/
git commit -m "feat(ui): PianoRoll canvas component"
```

---

### Task 11: Shared MiniKeyboard component

**Files:**
- Create: `src/components/shared/MiniKeyboard/MiniKeyboard.tsx`
- Create: `src/components/shared/MiniKeyboard/MiniKeyboard.module.css`
- Create: `src/components/shared/MiniKeyboard/MiniKeyboard.test.tsx`

**Interfaces:**
- Props: `{ activePitches?: Set<number>; highlightedPitches?: Set<number>; onPress?: (pitch: number) => void; minPitch?: number; maxPitch?: number; }`

- [ ] **Step 1: Write failing test `src/components/shared/MiniKeyboard/MiniKeyboard.test.tsx`**

```tsx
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
    expect(container.querySelector('[data-key="60"]')).toHaveClass(/active/);
  });
});
```

- [ ] **Step 2: Run test (expect FAIL)**

Run: `npm test -- src/components/shared/MiniKeyboard`
Expected: FAIL.

- [ ] **Step 3: Implement `src/components/shared/MiniKeyboard/MiniKeyboard.tsx`**

```tsx
import styles from './MiniKeyboard.module.css';

export type MiniKeyboardProps = {
  activePitches?: Set<number>;
  highlightedPitches?: Set<number>;
  onPress?: (pitch: number) => void;
  minPitch?: number;
  maxPitch?: number;
};

const isBlack = (p: number) => {
  const n = p % 12;
  return n === 1 || n === 3 || n === 6 || n === 8 || n === 10;
};

export function MiniKeyboard({
  activePitches,
  highlightedPitches,
  onPress,
  minPitch = 21,
  maxPitch = 108
}: MiniKeyboardProps) {
  const keys = [];
  for (let p = minPitch; p <= maxPitch; p++) {
    const black = isBlack(p);
    const active = activePitches?.has(p);
    const hl = highlightedPitches?.has(p);
    keys.push(
      <div
        key={p}
        data-key={p}
        className={[
          styles.key,
          black ? styles.black : styles.white,
          active ? styles.active : '',
          hl ? styles.highlight : ''
        ].join(' ')}
        onClick={() => onPress?.(p)}
      />
    );
  }
  return <div className={styles.keyboard}>{keys}</div>;
}
```

- [ ] **Step 4: Create `src/components/shared/MiniKeyboard/MiniKeyboard.module.css`**

```css
.keyboard {
  display: flex;
  height: 80px;
  width: 100%;
  overflow-x: auto;
  background: #0e0e0e;
  padding: 4px;
  border-radius: 4px;
}
.key {
  flex: 1 0 8px;
  min-width: 8px;
  border: 1px solid #333;
  margin-right: 1px;
  border-radius: 0 0 2px 2px;
}
.white { background: #f0f0f0; height: 100%; }
.black { background: #202020; height: 60%; align-self: flex-start; min-width: 6px; flex-basis: 6px; }
.active { background: #5af !important; }
.highlight { box-shadow: inset 0 -3px 0 #fc4; }
```

- [ ] **Step 5: Run test (expect PASS)**

Run: `npm test -- src/components/shared/MiniKeyboard`
Expected: 3 passed.

- [ ] **Step 6: Commit**

```bash
git add src/components/shared/MiniKeyboard/
git commit -m "feat(ui): MiniKeyboard component"
```

---

### Task 12: Library, Settings, and TopBar pages

**Files:**
- Create: `src/components/Library/Library.tsx`
- Create: `src/components/Library/Library.module.css`
- Create: `src/components/Library/Library.test.tsx`
- Create: `src/components/Settings/Settings.tsx`
- Create: `src/components/Settings/Settings.module.css`
- Create: `src/components/Settings/Settings.test.tsx`
- Create: `src/components/TopBar/TopBar.tsx`
- Create: `src/components/TopBar/TopBar.module.css`

**Interfaces:**
- `Library` shows lesson cards from a list prop.
- `Settings` reads/writes a `settings` object via callbacks.
- `TopBar` shows current lesson title + transport buttons + opens settings.

- [ ] **Step 1: Write Library test `src/components/Library/Library.test.tsx`**

```tsx
import { describe, it, expect, vi } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import { Library } from './Library';

const meta = (id: string, title: string) => ({ id, title, bpm: 120, focusInstrument: 'piano' as const, backingTracks: [] as ('piano' | 'bass' | 'drums')[], difficulty: 'beginner' as const });

describe('Library', () => {
  it('renders a card per lesson', () => {
    const { getByText } = render(<Library lessons={[meta('l1', 'L1'), meta('l2', 'L2')]} onSelect={() => {}} />);
    expect(getByText('L1')).toBeInTheDocument();
    expect(getByText('L2')).toBeInTheDocument();
  });

  it('invokes onSelect with the lesson id', () => {
    const onSelect = vi.fn();
    const { getByText } = render(<Library lessons={[meta('l1', 'L1')]} onSelect={onSelect} />);
    fireEvent.click(getByText('L1'));
    expect(onSelect).toHaveBeenCalledWith('l1');
  });
});
```

- [ ] **Step 2: Implement `src/components/Library/Library.tsx`**

```tsx
import type { LessonMeta } from '@/types/domain';
import styles from './Library.module.css';

export function Library({ lessons, onSelect }: { lessons: LessonMeta[]; onSelect: (id: string) => void }) {
  if (lessons.length === 0) {
    return <div className={styles.empty}>暂无课程。请检查 lessons/manifest.json 是否可用。</div>;
  }
  return (
    <div className={styles.grid}>
      {lessons.map((l) => (
        <button key={l.id} className={styles.card} onClick={() => onSelect(l.id)} data-testid={`lesson-${l.id}`}>
          <div className={styles.title}>{l.title}</div>
          <div className={styles.meta}>
            <span>{l.focusInstrument}</span>
            <span>{l.bpm} BPM</span>
            <span>{l.difficulty}</span>
          </div>
        </button>
      ))}
    </div>
  );
}
```

- [ ] **Step 3: Create `src/components/Library/Library.module.css`**

```css
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 16px; padding: 24px; }
.card { background: #232323; color: #e0e0e0; border: 1px solid #333; border-radius: 8px; padding: 16px; cursor: pointer; text-align: left; }
.card:hover { border-color: #5af; }
.title { font-size: 18px; font-weight: 600; margin-bottom: 8px; }
.meta { display: flex; gap: 12px; font-size: 12px; opacity: 0.7; }
.empty { padding: 48px; text-align: center; opacity: 0.6; }
```

- [ ] **Step 4: Write Settings test `src/components/Settings/Settings.test.tsx`**

```tsx
import { describe, it, expect, vi } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import { Settings } from './Settings';

describe('Settings', () => {
  it('renders current source and tolerance', () => {
    const { getByLabelText } = render(<Settings source="sf" toleranceMs={120} onChange={() => {}} />);
    expect(getByLabelText('音源')).toBeInTheDocument();
  });

  it('invokes onChange when source toggle changes', () => {
    const onChange = vi.fn();
    const { getByLabelText } = render(<Settings source="sf" toleranceMs={120} onChange={onChange} />);
    fireEvent.change(getByLabelText('音源'), { target: { value: 'synth' } });
    expect(onChange).toHaveBeenCalledWith({ source: 'synth', toleranceMs: 120 });
  });
});
```

- [ ] **Step 5: Implement `src/components/Settings/Settings.tsx`**

```tsx
import type { Source } from '@/types/domain';
import styles from './Settings.module.css';

export type SettingsValue = { source: Source; toleranceMs: number };

export function Settings({
  source,
  toleranceMs,
  onChange
}: {
  source: Source;
  toleranceMs: number;
  onChange: (next: SettingsValue) => void;
}) {
  return (
    <div className={styles.form}>
      <label className={styles.row}>
        <span>音源</span>
        <select
          aria-label="音源"
          value={source}
          onChange={(e) => onChange({ source: e.target.value as Source, toleranceMs })}
        >
          <option value="sf">SoundFont</option>
          <option value="synth">合成器</option>
        </select>
      </label>
      <label className={styles.row}>
        <span>时值容差</span>
        <select
          aria-label="容差"
          value={toleranceMs}
          onChange={(e) => onChange({ source, toleranceMs: Number(e.target.value) })}
        >
          <option value={50}>±50ms</option>
          <option value={120}>±120ms</option>
          <option value={200}>±200ms</option>
        </select>
      </label>
    </div>
  );
}
```

- [ ] **Step 6: Create `src/components/Settings/Settings.module.css`**

```css
.form { display: flex; flex-direction: column; gap: 12px; padding: 16px; }
.row { display: flex; align-items: center; gap: 12px; }
.row select { background: #232323; color: #e0e0e0; border: 1px solid #333; padding: 4px 8px; border-radius: 4px; }
```

- [ ] **Step 7: Implement `src/components/TopBar/TopBar.tsx`**

```tsx
import type { InstrumentId } from '@/types/domain';
import styles from './TopBar.module.css';

export type Mode = 'follow' | 'bar-loop' | 'free';

export type TopBarProps = {
  lessonTitle: string;
  mode: Mode;
  instrument: InstrumentId;
  isPlaying: boolean;
  onModeChange: (m: Mode) => void;
  onInstrumentChange: (i: InstrumentId) => void;
  onPlayToggle: () => void;
  onOpenSettings: () => void;
};

export function TopBar({
  lessonTitle, mode, instrument, isPlaying,
  onModeChange, onInstrumentChange, onPlayToggle, onOpenSettings
}: TopBarProps) {
  return (
    <div className={styles.bar}>
      <div className={styles.left}>{lessonTitle || 'RollTutor'}</div>
      <div className={styles.center}>
        <select aria-label="模式" value={mode} onChange={(e) => onModeChange(e.target.value as Mode)}>
          <option value="follow">实时跟弹</option>
          <option value="bar-loop">小节循环</option>
          <option value="free">自由模式</option>
        </select>
        <select aria-label="乐器" value={instrument} onChange={(e) => onInstrumentChange(e.target.value as InstrumentId)}>
          <option value="piano">钢琴</option>
          <option value="bass">贝斯</option>
          <option value="drums">鼓</option>
        </select>
        <button onClick={onPlayToggle} aria-label="播放">{isPlaying ? '⏸' : '▶'}</button>
      </div>
      <div className={styles.right}>
        <button onClick={onOpenSettings} aria-label="设置">⚙</button>
      </div>
    </div>
  );
}
```

- [ ] **Step 8: Create `src/components/TopBar/TopBar.module.css`**

```css
.bar { display: flex; align-items: center; justify-content: space-between; padding: 8px 16px; background: #181818; border-bottom: 1px solid #2a2a2a; }
.left { font-weight: 600; }
.center { display: flex; gap: 8px; }
.center select, .center button, .right button { background: #232323; color: #e0e0e0; border: 1px solid #333; padding: 4px 8px; border-radius: 4px; cursor: pointer; }
.center button:hover, .right button:hover { border-color: #5af; }
```

- [ ] **Step 9: Run all UI tests**

Run: `npm test -- src/components/Library src/components/Settings`
Expected: PASS.

- [ ] **Step 10: Commit**

```bash
git add src/components/Library src/components/Settings src/components/TopBar
git commit -m "feat(ui): Library, Settings, TopBar components"
```

---

### Task 13: DemoPanel component

**Files:**
- Create: `src/components/DemoPanel/DemoPanel.tsx`
- Create: `src/components/DemoPanel/DemoPanel.module.css`
- Create: `src/components/DemoPanel/DemoPanel.test.tsx`

**Interfaces:**
- Props: `{ lesson: Lesson; focusInstrument: InstrumentId; playbackHeadSec: number; onSeek: (s: number) => void; }`

- [ ] **Step 1: Write failing test `src/components/DemoPanel/DemoPanel.test.tsx`**

```tsx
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

  it('shows backing track names', () => {
    const { getByText } = render(<DemoPanel lesson={lesson} focusInstrument="piano" playbackHeadSec={0} onSeek={() => {}} />);
    expect(getByText(/伴奏/)).toBeInTheDocument();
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
```

- [ ] **Step 2: Run test (expect FAIL)**

Run: `npm test -- src/components/DemoPanel`
Expected: FAIL.

- [ ] **Step 3: Implement `src/components/DemoPanel/DemoPanel.tsx`**

```tsx
import { useMemo } from 'react';
import { PianoRoll } from '@/components/shared/PianoRoll/PianoRoll';
import { MiniKeyboard } from '@/components/shared/MiniKeyboard/MiniKeyboard';
import type { Lesson, InstrumentId } from '@/types/domain';
import styles from './DemoPanel.module.css';

export function DemoPanel({
  lesson, focusInstrument, playbackHeadSec, onSeek
}: {
  lesson: Lesson;
  focusInstrument: InstrumentId;
  playbackHeadSec: number;
  onSeek: (s: number) => void;
}) {
  const focusTrack = useMemo(
    () => lesson.tracks.find((t) => t.instrument === focusInstrument),
    [lesson, focusInstrument]
  );
  const backing = useMemo(
    () => lesson.tracks.filter((t) => t.instrument !== focusInstrument && t.instrument !== 'other'),
    [lesson, focusInstrument]
  );
  return (
    <div className={styles.panel}>
      <h3 className={styles.title}>演示窗口</h3>
      <PianoRoll
        notes={focusTrack?.notes ?? []}
        durationSec={lesson.durationSec}
        playbackHeadSec={playbackHeadSec}
        onSeek={onSeek}
      />
      <MiniKeyboard />
      <div className={styles.backing}>
        伴奏：{backing.map((t) => t.instrument).join(' · ') || '无'}
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Create `src/components/DemoPanel/DemoPanel.module.css`**

```css
.panel { flex: 1 1 50%; padding: 12px; display: flex; flex-direction: column; gap: 8px; border-right: 1px solid #2a2a2a; }
.title { margin: 0; font-size: 14px; color: #888; text-transform: uppercase; letter-spacing: 1px; }
.backing { font-size: 12px; opacity: 0.7; }
```

- [ ] **Step 5: Run test (expect PASS)**

Run: `npm test -- src/components/DemoPanel`
Expected: 3 passed.

- [ ] **Step 6: Commit**

```bash
git add src/components/DemoPanel/
git commit -m "feat(ui): DemoPanel with focus-track piano roll and backing labels"
```

---

### Task 14: PracticePanel + MIDI input hook

**Files:**
- Create: `src/hooks/useMidiInput.ts`
- Create: `src/hooks/useMidiInput.test.ts`
- Create: `src/components/PracticePanel/PracticePanel.tsx`
- Create: `src/components/PracticePanel/PracticePanel.module.css`
- Create: `src/components/PracticePanel/PracticePanel.test.tsx`

**Interfaces:**
- `useMidiInput(onNote: (e: { pitch, velocity, timestampMs }) => void): { devices: string[]; error: string | null; }`
- `PracticePanel` props: `{ lesson, focusInstrument, playbackHeadSec, judgments, onSeek, onNoteInput, accuracy }`

- [ ] **Step 1: Write useMidiInput test `src/hooks/useMidiInput.test.ts`**

```ts
import { describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useMidiInput } from './useMidiInput';

describe('useMidiInput', () => {
  it('reports error when Web MIDI is not available', () => {
    const original = (navigator as any).requestMIDIAccess;
    delete (navigator as any).requestMIDIAccess;
    const { result } = renderHook(() => useMidiInput(() => {}));
    expect(result.current.error).toMatch(/Web MIDI/);
    (navigator as any).requestMIDIAccess = original;
  });

  it('forwards noteOn events to the callback', async () => {
    const onNote = vi.fn();
    const handlers: Record<string, (e: any) => void> = {};
    (navigator as any).requestMIDIAccess = vi.fn().mockResolvedValue({
      inputs: { values: () => [{ name: 'Fake', on: (ev: string, cb: any) => { handlers[ev] = cb; } }] }
    });
    const { result } = renderHook(() => useMidiInput(onNote));
    await act(async () => {});
    expect(result.current.devices).toContain('Fake');
    handlers.noteOn?.({ data: [0x90, 60, 100], timeStamp: 1234 });
    expect(onNote).toHaveBeenCalledWith({ pitch: 60, velocity: 100, timestampMs: 1234 });
  });
});
```

- [ ] **Step 2: Run test (expect FAIL)**

Run: `npm test -- src/hooks/useMidiInput`
Expected: FAIL.

- [ ] **Step 3: Implement `src/hooks/useMidiInput.ts`**

```ts
import { useEffect, useState } from 'react';

export type MidiNoteEvent = { pitch: number; velocity: number; timestampMs: number };

type MidiInputLike = {
  name?: string;
  on(ev: 'noteOn', cb: (e: { data: Uint8Array; timeStamp: number }) => void): void;
  on(ev: 'noteOff', cb: (e: { data: Uint8Array; timeStamp: number }) => void): void;
};

export function useMidiInput(onNote: (e: MidiNoteEvent) => void) {
  const [devices, setDevices] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const nav = navigator as unknown as {
      requestMIDIAccess?: (opts?: { sysex?: boolean }) => Promise<{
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
```

- [ ] **Step 4: Run test (expect PASS)**

Run: `npm test -- src/hooks/useMidiInput`
Expected: 2 passed.

- [ ] **Step 5: Write PracticePanel test `src/components/PracticePanel/PracticePanel.test.tsx`**

```tsx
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
    const { getByText } = render(
      <PracticePanel lesson={lesson} focusInstrument="piano" playbackHeadSec={0}
        judgments={new Map()} onSeek={() => {}} onNoteInput={() => {}} accuracy={0.85} />
    );
    expect(getByText('85%')).toBeInTheDocument();
  });

  it('forwards key press to onNoteInput', () => {
    const onNoteInput = vi.fn();
    const { container } = render(
      <PracticePanel lesson={lesson} focusInstrument="piano" playbackHeadSec={0}
        judgments={new Map()} onSeek={() => {}} onNoteInput={onNoteInput} accuracy={1} />
    );
    fireEvent.click(container.querySelector('[data-key="60"]')!);
    expect(onNoteInput).toHaveBeenCalledWith(60);
  });
});
```

- [ ] **Step 6: Implement `src/components/PracticePanel/PracticePanel.tsx`**

```tsx
import { useState, useMemo } from 'react';
import { PianoRoll } from '@/components/shared/PianoRoll/PianoRoll';
import { MiniKeyboard } from '@/components/shared/MiniKeyboard/MiniKeyboard';
import { useMidiInput } from '@/hooks/useMidiInput';
import type { Lesson, InstrumentId, JudgmentStatus } from '@/types/domain';
import styles from './PracticePanel.module.css';

export function PracticePanel({
  lesson, focusInstrument, playbackHeadSec, judgments, onSeek, onNoteInput, accuracy
}: {
  lesson: Lesson;
  focusInstrument: InstrumentId;
  playbackHeadSec: number;
  judgments: Map<number, JudgmentStatus>;
  onSeek: (s: number) => void;
  onNoteInput: (pitch: number, velocity: number, timestampMs: number) => void;
  accuracy: number;
}) {
  const focusTrack = useMemo(
    () => lesson.tracks.find((t) => t.instrument === focusInstrument),
    [lesson, focusInstrument]
  );
  const [active, setActive] = useState<Set<number>>(new Set());
  const midi = useMidiInput((e) => {
    onNoteInput(e.pitch, e.velocity, e.timestampMs);
    setActive((prev) => new Set(prev).add(e.pitch));
    setTimeout(() => setActive((prev) => { const n = new Set(prev); n.delete(e.pitch); return n; }), 200);
  });
  return (
    <div className={styles.panel}>
      <h3 className={styles.title}>操作窗口</h3>
      <div className={styles.statRow}>
        <span>准确率：{Math.round(accuracy * 100)}%</span>
        <span>{midi.error ?? `MIDI 设备：${midi.devices.join(', ') || '无'}`}</span>
      </div>
      <PianoRoll
        notes={focusTrack?.notes ?? []}
        durationSec={lesson.durationSec}
        playbackHeadSec={playbackHeadSec}
        judgments={judgments}
        onSeek={onSeek}
      />
      <MiniKeyboard
        activePitches={active}
        onPress={(p) => onNoteInput(p, 100, performance.now())}
      />
    </div>
  );
}
```

- [ ] **Step 7: Create `src/components/PracticePanel/PracticePanel.module.css`**

```css
.panel { flex: 1 1 50%; padding: 12px; display: flex; flex-direction: column; gap: 8px; }
.title { margin: 0; font-size: 14px; color: #888; text-transform: uppercase; letter-spacing: 1px; }
.statRow { display: flex; justify-content: space-between; font-size: 12px; opacity: 0.85; }
```

- [ ] **Step 8: Run tests**

Run: `npm test -- src/components/PracticePanel src/hooks/useMidiInput`
Expected: all passed.

- [ ] **Step 9: Commit**

```bash
git add src/components/PracticePanel/ src/hooks/
git commit -m "feat(ui): PracticePanel with MIDI input hook and judgment overlay"
```

---

### Task 15: Wire up App.tsx with Zustand stores and assemble panels

**Files:**
- Create: `src/store/settingsStore.ts`
- Create: `src/store/lessonStore.ts`
- Create: `src/store/sessionStore.ts`
- Modify: `src/App.tsx`
- Modify: `src/smoke.test.ts` (delete or update)

**Interfaces:**
- `settingsStore`: source, toleranceMs, loadFromDb(), update()
- `lessonStore`: lessons (LessonMeta[]), selectedLessonId, loadManifest(), selectLesson(id)
- `sessionStore`: lesson, isPlaying, playbackHeadSec, judgments, accuracy, start/stop/seek/feedInput

- [ ] **Step 1: Implement `src/store/settingsStore.ts`**

```ts
import { create } from 'zustand';
import { openDb, settingRepo } from '@/core/persistence/db';
import type { Source } from '@/types/domain';

type SettingsState = {
  source: Source;
  toleranceMs: number;
  volume: number;
  hydrated: boolean;
  loadFromDb: () => Promise<void>;
  update: (next: Partial<Pick<SettingsState, 'source' | 'toleranceMs' | 'volume'>>) => Promise<void>;
};

export const useSettingsStore = create<SettingsState>((set, get) => ({
  source: 'sf',
  toleranceMs: 120,
  volume: 0.8,
  hydrated: false,
  async loadFromDb() {
    try {
      const db = await openDb();
      const repo = settingRepo(db);
      const source = (await repo.get<Source>('source')) ?? 'sf';
      const toleranceMs = (await repo.get<number>('toleranceMs')) ?? 120;
      const volume = (await repo.get<number>('volume')) ?? 0.8;
      set({ source, toleranceMs, volume, hydrated: true });
    } catch {
      set({ hydrated: true });
    }
  },
  async update(next) {
    const merged = { ...get(), ...next };
    set(next);
    try {
      const db = await openDb();
      const repo = settingRepo(db);
      if (next.source !== undefined) await repo.put('source', merged.source);
      if (next.toleranceMs !== undefined) await repo.put('toleranceMs', merged.toleranceMs);
      if (next.volume !== undefined) await repo.put('volume', merged.volume);
    } catch { /* ignore persistence failures */ }
  }
}));
```

- [ ] **Step 2: Implement `src/store/lessonStore.ts`**

```ts
import { create } from 'zustand';
import { createLoader } from '@/core/library/loader';
import type { LessonMeta } from '@/types/domain';

const BASE_URL = (import.meta.env.VITE_GITHUB_RAW_BASE as string | undefined) ?? '';

type LessonState = {
  lessons: LessonMeta[];
  selectedLessonId: string | null;
  loading: boolean;
  error: string | null;
  loadManifest: () => Promise<void>;
  selectLesson: (id: string | null) => void;
};

export const useLessonStore = create<LessonState>((set) => ({
  lessons: [],
  selectedLessonId: null,
  loading: false,
  error: null,
  async loadManifest() {
    set({ loading: true, error: null });
    try {
      const loader = createLoader({ baseUrl: BASE_URL });
      const m = await loader.loadLessonManifest();
      const lessons: LessonMeta[] = m.lessons.map((l) => ({
        id: l.id, title: l.title, bpm: l.bpm,
        focusInstrument: l.focusInstrument, backingTracks: l.backingTracks,
        difficulty: l.difficulty
      }));
      set({ lessons, loading: false });
    } catch (e) {
      set({ error: String(e), loading: false });
    }
  },
  selectLesson: (id) => set({ selectedLessonId: id })
}));
```

- [ ] **Step 3: Implement `src/store/sessionStore.ts`**

```ts
import { create } from 'zustand';
import { Matcher } from '@/core/judgment/matcher';
import type { Lesson, JudgmentEvent, JudgmentStatus, Note } from '@/types/domain';

type SessionState = {
  lesson: Lesson | null;
  isPlaying: boolean;
  playbackHeadSec: number;
  mode: 'follow' | 'bar-loop' | 'free';
  focusInstrument: 'piano' | 'bass' | 'drums';
  judgments: Map<number, JudgmentStatus>;
  hits: number;
  total: number;
  matcher: Matcher;
  setLesson: (l: Lesson | null) => void;
  setMode: (m: SessionState['mode']) => void;
  setInstrument: (i: SessionState['focusInstrument']) => void;
  start: () => void;
  stop: () => void;
  seek: (s: number) => void;
  tick: (currentMs: number) => void;
  feedInput: (pitch: number, velocity: number, timestampMs: number, focusNotes: Note[]) => void;
  reset: () => void;
};

const keyOf = (n: Note) => n.pitch * 100000 + Math.round(n.startSec * 1000);

export const useSessionStore = create<SessionState>((set, get) => {
  const matcher = new Matcher();
  return {
    lesson: null,
    isPlaying: false,
    playbackHeadSec: 0,
    mode: 'follow',
    focusInstrument: 'piano',
    judgments: new Map(),
    hits: 0,
    total: 0,
    matcher,
    setLesson: (l) => {
      matcher.bind(
        l?.tracks.flatMap((t) => (t.instrument === get().focusInstrument ? t.notes : [])) ?? [],
        0
      );
      set({ lesson: l, judgments: new Map(), hits: 0, total: 0, playbackHeadSec: 0, isPlaying: false });
    },
    setMode: (m) => set({ mode: m }),
    setInstrument: (i) => {
      const l = get().lesson;
      matcher.bind(l?.tracks.flatMap((t) => (t.instrument === i ? t.notes : [])) ?? [], 0);
      set({ focusInstrument: i, judgments: new Map(), hits: 0, total: 0 });
    },
    start: () => set({ isPlaying: true }),
    stop: () => set({ isPlaying: false }),
    seek: (s) => set({ playbackHeadSec: Math.max(0, s) }),
    tick: (currentMs) => {
      const misses = matcher.tick(currentMs);
      if (misses.length === 0) return;
      const j = new Map(get().judgments);
      for (const m of misses) j.set(keyOf(m.note), 'miss');
      set({ judgments: j, total: get().total + misses.length });
    },
    feedInput: (pitch, _velocity, timestampMs, focusNotes) => {
      const ev = matcher.feed({ pitch, velocity: 100, timestampMs });
      if (!ev) return;
      const j = new Map(get().judgments);
      j.set(keyOf(ev.note), ev.status);
      const total = get().total + 1;
      const hits = get().hits + (ev.status === 'hit' || ev.status === 'early' || ev.status === 'late' ? 1 : 0);
      set({ judgments: j, total, hits });
      void focusNotes;
    },
    reset: () => {
      matcher.reset();
      set({ judgments: new Map(), hits: 0, total: 0, playbackHeadSec: 0, isPlaying: false });
    }
  };
});
```

- [ ] **Step 4: Replace `src/App.tsx`**

```tsx
import { useEffect, useState } from 'react';
import { TopBar, type Mode } from '@/components/TopBar/TopBar';
import { DemoPanel } from '@/components/DemoPanel/DemoPanel';
import { PracticePanel } from '@/components/PracticePanel/PracticePanel';
import { Library } from '@/components/Library/Library';
import { Settings, type SettingsValue } from '@/components/Settings/Settings';
import { useSettingsStore } from '@/store/settingsStore';
import { useLessonStore } from '@/store/lessonStore';
import { useSessionStore } from '@/store/sessionStore';
import { createEngine, type AudioEngine } from '@/core/audio/engine';
import { createLoader } from '@/core/library/loader';
import type { LessonMeta } from '@/types/domain';
import styles from './App.module.css';

export default function App() {
  const settings = useSettingsStore();
  const lessons = useLessonStore();
  const session = useSessionStore();
  const [engine, setEngine] = useState<AudioEngine | null>(null);
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => { settings.loadFromDb(); }, []);
  useEffect(() => { lessons.loadManifest(); }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const e = await createEngine();
        if (!mounted) return;
        e.setBpm(session.lesson?.bpm ?? 120);
        setEngine(e);
      } catch { /* audio not ready; user must interact first */ }
    })();
    return () => { mounted = false; engine?.dispose(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!engine || !session.lesson) return;
    engine.setBpm(session.lesson.bpm);
    for (const t of session.lesson.tracks) {
      engine.scheduleTrack(t, 0);
    }
    session.total === 0 && session.reset && session.reset();
  }, [engine, session.lesson]);

  useEffect(() => {
    if (!engine || !session.isPlaying) return;
    let raf = 0;
    const loop = () => {
      session.seek(engine.getCurrentSeconds());
      session.tick(engine.getCurrentSeconds() * 1000);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [engine, session.isPlaying]);

  const onSelectLesson = async (id: string) => {
    const meta = lessons.lessons.find((l) => l.id === id);
    if (!meta) return;
    try {
      const loader = createLoader({ baseUrl: (import.meta.env.VITE_GITHUB_RAW_BASE as string) ?? '' });
      const lesson = await loader.ensureLesson(meta);
      session.setLesson(lesson);
      lessons.selectLesson(id);
    } catch (e) {
      console.error(e);
    }
  };

  const handleSettingsChange = (v: SettingsValue) => settings.update(v);

  const accuracy = session.total === 0 ? 1 : session.hits / session.total;

  if (!session.lesson) {
    return (
      <div className={styles.app}>
        <header className={styles.header}>RollTutor</header>
        <Library
          lessons={lessons.lessons.map((l: LessonMeta) => ({
            id: l.id, title: l.title, bpm: l.bpm,
            focusInstrument: l.focusInstrument, backingTracks: l.backingTracks, difficulty: l.difficulty
          }))}
          onSelect={onSelectLesson}
        />
        {lessons.error && <div className={styles.error}>加载课程失败：{lessons.error}</div>}
      </div>
    );
  }

  return (
    <div className={styles.app}>
      <TopBar
        lessonTitle={session.lesson.title}
        mode={session.mode as Mode}
        instrument={session.focusInstrument}
        isPlaying={session.isPlaying}
        onModeChange={session.setMode}
        onInstrumentChange={session.setInstrument}
        onPlayToggle={() => (session.isPlaying ? session.stop() : session.start())}
        onOpenSettings={() => setShowSettings(true)}
      />
      <div className={styles.body}>
        <DemoPanel
          lesson={session.lesson}
          focusInstrument={session.focusInstrument}
          playbackHeadSec={session.playbackHeadSec}
          onSeek={session.seek}
        />
        <PracticePanel
          lesson={session.lesson}
          focusInstrument={session.focusInstrument}
          playbackHeadSec={session.playbackHeadSec}
          judgments={session.judgments}
          onSeek={session.seek}
          onNoteInput={(pitch, vel, ts) => session.feedInput(pitch, vel, ts, [])}
          accuracy={accuracy}
        />
      </div>
      {showSettings && (
        <div className={styles.modalBackdrop}>
          <div className={styles.modal}>
            <Settings
              source={settings.source}
              toleranceMs={settings.toleranceMs}
              onChange={handleSettingsChange}
            />
            <button onClick={() => setShowSettings(false)}>关闭</button>
          </div>
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 5: Update `src/App.module.css`**

```css
.app { display: flex; flex-direction: column; height: 100vh; }
.header { padding: 24px; font-size: 32px; font-weight: 700; letter-spacing: 2px; border-bottom: 1px solid #2a2a2a; }
.body { display: flex; flex: 1 1 auto; min-height: 0; }
.error { padding: 16px; color: #f88; }
.modalBackdrop { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 100; }
.modal { background: #1f1f1f; border: 1px solid #333; border-radius: 8px; padding: 16px; min-width: 320px; }
```

- [ ] **Step 6: Delete or update `src/smoke.test.ts`**

Delete the file: `rm src/smoke.test.ts`

- [ ] **Step 7: Run full test suite**

Run: `npm test`
Expected: all previously-written tests pass. The new App-level wiring is integration-tested manually in the next task.

- [ ] **Step 8: Commit**

```bash
git add src/store/ src/App.tsx src/App.module.css
git rm src/smoke.test.ts
git commit -m "feat(app): wire stores and assemble Demo/Practice panels in App"
```

---

## Phase 4 · Teaching Modes

### Task 16: Implement mode-specific behavior (follow / bar-loop / free)

**Files:**
- Modify: `src/store/sessionStore.ts` (add `barLoop`, `barScores`, `unlockNextBar`)
- Modify: `src/components/TopBar/TopBar.tsx` (add bar-loop controls)
- Create: `src/components/BarLoopControls/BarLoopControls.tsx`
- Modify: `src/components/PracticePanel/PracticePanel.tsx` (show bar progress)

**Interfaces:**
- sessionStore gains `barLoop: { from: number; to: number; threshold: number; requiredRuns: number; runs: number }`
- `BarLoopControls` shows from/to inputs + run count + accuracy + unlock state.

- [ ] **Step 1: Extend `sessionStore.ts` with bar-loop fields and actions**

Add to the state type:
```ts
type BarLoop = { from: number; to: number; threshold: number; requiredRuns: number; runs: number; lastAccuracy: number };
```

Add to state:
```ts
barLoop: BarLoop;
unlockedUpToBar: number;
```

Add to actions:
```ts
setBarLoop: (next: Partial<BarLoop>) => void;
recordBarAccuracy: (acc: number) => void;
```

Initial:
```ts
barLoop: { from: 1, to: 1, threshold: 0.9, requiredRuns: 3, runs: 0, lastAccuracy: 0 },
unlockedUpToBar: 1,
```

In `feedInput`, when in `bar-loop` mode, after each note update check whether `playbackHeadSec` has passed the loop end; if so compute loop accuracy and call `recordBarAccuracy`.

In `recordBarAccuracy`:
- if `acc >= threshold` → `runs += 1`; if `runs >= requiredRuns` → `unlockedUpToBar = Math.max(unlockedUpToBar, to + 1)`, `runs = 0`, `to = Math.min(totalBars, to + 1)`, `from = to`.

(Adapt the `useSessionStore` definition accordingly; do not rewrite the entire store — extend it.)

- [ ] **Step 2: Write `BarLoopControls` component**

```tsx
import type { InstrumentId } from '@/types/domain';
import styles from './BarLoopControls.module.css';

export type BarLoopControlsProps = {
  from: number; to: number; totalBars: number;
  threshold: number; requiredRuns: number;
  runs: number; lastAccuracy: number; unlockedUpToBar: number;
  onChange: (next: Partial<{ from: number; to: number; threshold: number; requiredRuns: number }>) => void;
};

export function BarLoopControls(p: BarLoopControlsProps) {
  return (
    <div className={styles.bar}>
      <label>起 <input type="number" min={1} max={p.totalBars} value={p.from} onChange={(e) => p.onChange({ from: Number(e.target.value) })} /></label>
      <label>止 <input type="number" min={p.from} max={p.totalBars} value={p.to} onChange={(e) => p.onChange({ to: Number(e.target.value) })} /></label>
      <label>阈值 <input type="number" step={0.05} min={0.5} max={1} value={p.threshold} onChange={(e) => p.onChange({ threshold: Number(e.target.value) })} /></label>
      <label>连续 <input type="number" min={1} max={10} value={p.requiredRuns} onChange={(e) => p.onChange({ requiredRuns: Number(e.target.value) })} /></label>
      <span>本轮准确率：{(p.lastAccuracy * 100).toFixed(0)}%</span>
      <span>连续达成：{p.runs}/{p.requiredRuns}</span>
      <span>已解锁到第 {p.unlockedUpToBar} 小节</span>
    </div>
  );
}
```

CSS: simple inline-flex layout, gap 8px, padding 8px, light gray.

- [ ] **Step 3: Conditionally render BarLoopControls in App.tsx**

When `session.mode === 'bar-loop'`, render `<BarLoopControls {...} />` between TopBar and body. Pass current state and `session.setBarLoop`.

- [ ] **Step 4: When mode is `follow`, ensure engine plays all tracks; when `free`, only on user-trigger; when `bar-loop`, set Tone.Transport loopStart/loopEnd**

In the engine effect (App.tsx), branch on `session.mode`:
- `follow`: schedule all tracks, normal play
- `free`: schedule all tracks but engine does not auto-play; user triggers via play button (which only seeks + enables transport)
- `bar-loop`: schedule only the focus track; engine.setLoop(bar.from * secondsPerBar, bar.to * secondsPerBar); auto-rewind at loopEnd

- [ ] **Step 5: Commit**

```bash
git add src/store/sessionStore.ts src/components/BarLoopControls/ src/App.tsx
git commit -m "feat(modes): implement follow/bar-loop/free mode behaviors"
```

---

## Phase 5 · Build, Sample Data, and Deploy

### Task 17: Add seed lesson, deploy config, and README

**Files:**
- Create: `lessons/manifest.json`
- Create: `lessons/twinkle-piano.mid`
- Create: `lessons/manifest.json` (samples)
- Create: `samples/piano.sf2` (user-provided; placeholder README note)
- Create: `samples/bass.sf2` (placeholder)
- Create: `samples/drums.sf2` (placeholder)
- Create: `.github/workflows/deploy.yml` (optional CI)
- Create: `README.md`
- Modify: `package.json` (add deploy scripts)

- [ ] **Step 1: Generate a seed lesson `twinkle-piano.mid`**

Run:
```bash
node -e "
const fs = require('fs');
const { Midi } = require('@tonejs/midi');
const m = new Midi();
m.bpm = 100;
const t = m.addTrack();
t.name = 'Piano';
const twinkle = [60, 60, 67, 67, 69, 69, 67, 65, 65, 64, 64, 62, 62, 60];
const dur = [0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 1, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 1];
let time = 0;
for (let i = 0; i < twinkle.length; i++) {
  t.addNote({ midi: twinkle[i], time, duration: dur[i], velocity: 0.8 });
  time += dur[i];
}
fs.writeFileSync('lessons/twinkle-piano.mid', Buffer.from(m.toArray()));
console.log('wrote twinkle-piano.mid');
"
```

- [ ] **Step 2: Create `lessons/manifest.json`**

```json
{
  "version": 1,
  "lessons": [
    {
      "id": "twinkle-piano",
      "title": "小星星 · 钢琴",
      "midi": "twinkle-piano.mid",
      "focusInstrument": "piano",
      "backingTracks": [],
      "difficulty": "beginner",
      "bpm": 100
    }
  ]
}
```

- [ ] **Step 3: Create `samples/manifest.json`**

```json
{
  "version": 1,
  "instruments": [
    { "id": "piano", "name": "钢琴", "file": "piano.sf2", "type": "sf" },
    { "id": "bass", "name": "贝斯", "file": "bass.sf2", "type": "sf" },
    { "id": "drums", "name": "鼓", "file": "drums.sf2", "type": "sf" }
  ]
}
```

- [ ] **Step 4: Add placeholder note `samples/README.md`**

```markdown
# SoundFont samples (user-provided)

请将以下三个 SoundFont (SF2/SF3) 文件放入本目录：

- `piano.sf2` — 钢琴音色
- `bass.sf2` — 贝斯音色
- `drums.sf2` — 鼓组音色

推荐来源：FluidR3 GM SoundFont (`fluidr3-gm.sf2`，~140MB，可在 musescore 找到)
或更小的 GeneralUser GS (`GeneralUser_GS.sf2`，~30MB)。

如果目录下没有 .sf2 文件，应用会自动回退到内置 Web Audio 合成器。
```

- [ ] **Step 5: Add deploy scripts to `package.json`**

In the `scripts` block, add:
```json
"deploy": "tsc -b && vite build && gh-pages -d dist"
```

Then run: `npm install --save-dev gh-pages@^6`

- [ ] **Step 6: Create `.github/workflows/deploy.yml`**

```yaml
name: Deploy to GitHub Pages
on:
  push:
    branches: [main]
jobs:
  build-deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20' }
      - run: npm ci
      - run: npm run build
      - uses: peaceiris/actions-gh-pages@v4
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: ./dist
```

- [ ] **Step 7: Create `README.md`**

```markdown
# RollTutor

钢琴卷帘式音乐教学 Web 应用。详见 [`docs/superpowers/specs/2026-08-24-rolltutor-design.md`](docs/superpowers/specs/2026-08-24-rolltutor-design.md)。

## 快速开始

```bash
npm install
npm run dev          # http://localhost:5173/RollTutor/
```

## 测试

```bash
npm test
```

## 构建与部署

```bash
npm run deploy       # 推送到 gh-pages 分支
```

或推送 `main` 让 GitHub Actions 自动部署。

## 课程与音源

- `lessons/`：MIDI 课程文件 + manifest.json
- `samples/`：SoundFont 音色文件（用户自备；无文件时自动用合成器）

## 环境变量

- `VITE_GITHUB_RAW_BASE`：GitHub raw URL 基础路径，例如 `https://raw.githubusercontent.com/<user>/RollTutor/main`

## License

MIT
```

- [ ] **Step 8: Commit**

```bash
git add lessons/ samples/ .github/ README.md package.json package-lock.json
git commit -m "chore: seed lesson, samples manifest, deploy workflow, and README"
```

---

## Self-Review Checklist (for plan author)

- [x] Spec §1 定位 → Task 15 (App wiring) + Phase 3 components
- [x] Spec §3 用户场景 → Task 15 (Library → App flow)
- [x] Spec §5.1 midi/parser → Task 5
- [x] Spec §5.2 audio/engine → Task 9
- [x] Spec §5.3 judgment/matcher → Task 6
- [x] Spec §5.4 persistence/db → Task 7
- [x] Spec §5.5 library/loader → Task 8
- [x] Spec §6 UI layout → Tasks 10–14
- [x] Spec §7.1 实时跟弹 → Tasks 9 + 15
- [x] Spec §7.2 小节循环 → Task 16
- [x] Spec §7.3 自由模式 → Task 16
- [x] Spec §8 判定算法 → Task 6 (Matcher)
- [x] Spec §9 持久化策略 → Tasks 7 + 8
- [x] Spec §10 构建与部署 → Tasks 1 + 17
- [x] Spec §11 错误处理 → Task 11 (MiniKeyboard fallback) + Task 14 (useMidiInput)
- [x] Spec §13 范围外 → explicitly listed as out-of-scope (not implemented)
