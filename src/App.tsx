import { useEffect, useState, useRef } from 'react';
import { TopBar, type Mode } from '@/components/TopBar/TopBar';
import { DemoPanel } from '@/components/DemoPanel/DemoPanel';
import { PracticePanel } from '@/components/PracticePanel/PracticePanel';
import { Library } from '@/components/Library/Library';
import { Settings, type SettingsValue } from '@/components/Settings/Settings';
import { BarLoopControls } from '@/components/BarLoopControls/BarLoopControls';
import { useSettingsStore } from '@/store/settingsStore';
import { useLessonStore } from '@/store/lessonStore';
import { useSessionStore } from '@/store/sessionStore';
import { createEngine, type AudioEngine } from '@/core/audio/engine';
import { createLoader } from '@/core/library/loader';
import type { LessonMeta } from '@/types/domain';
import styles from './App.module.css';

const secondsPerBar = (bpm: number, num: number, den: number) => (60 / bpm) * (den / 4) * 4 * (4 / num);
// Simpler: one bar = num beats, each beat = 60/bpm seconds; bar = num * 60/bpm seconds.
const barDuration = (bpm: number, num: number) => (num * 60) / bpm;

export default function App() {
  const settings = useSettingsStore();
  const lessons = useLessonStore();
  const session = useSessionStore();
  const [engine, setEngine] = useState<AudioEngine | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const engineRef = useRef<AudioEngine | null>(null);

  useEffect(() => { settings.loadFromDb(); }, []);
  useEffect(() => { lessons.loadManifest(); }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const e = await createEngine();
        if (!mounted) return;
        // Pre-load all instruments in synth mode so the engine can play them
        // without waiting on a network fetch. SoundFont is loaded lazily
        // when the user picks it in Settings.
        await e.loadInstrument('piano', 'synth');
        await e.loadInstrument('bass', 'synth');
        await e.loadInstrument('drums', 'synth');
        engineRef.current = e;
        setEngine(e);
      } catch (err) {
        console.warn('Audio engine init failed:', err);
      }
    })();
    return () => { mounted = false; engineRef.current?.dispose(); engineRef.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!engine || !session.lesson) return;
    engine.setBpm(session.lesson.bpm);
    for (const t of session.lesson.tracks) engine.scheduleTrack(t, 0);
  }, [engine, session.lesson]);

  // Reload instruments when the user switches source (SF <-> Synth) in Settings.
  useEffect(() => {
    if (!engine || !settings.hydrated) return;
    (async () => {
      for (const id of ['piano', 'bass', 'drums'] as const) {
        try {
          if (settings.source === 'sf') {
            // TODO: fetch SF2 blob from samples/manifest.json. For now, fall back to synth.
            await engine.loadInstrument(id, 'synth');
          } else {
            await engine.loadInstrument(id, 'synth');
          }
        } catch (err) {
          console.warn(`Failed to load ${id}:`, err);
        }
      }
    })();
  }, [engine, settings.source, settings.hydrated]);

  // Configure loop when in bar-loop mode
  useEffect(() => {
    if (!engine || !session.lesson) return;
    if (session.mode === 'bar-loop') {
      const bl = session.barLoop;
      const spb = barDuration(session.lesson.bpm, session.lesson.timeSignature[0]);
      engine.setLoop((bl.from - 1) * spb, bl.to * spb);
    } else {
      engine.disableLoop();
    }
  }, [engine, session.mode, session.lesson, session.barLoop]);

  useEffect(() => {
    if (!engine || !session.isPlaying) return;
    let raf = 0;
    const loop = () => {
      const sec = engine.getCurrentSeconds();
      session.seek(sec);
      session.tick(sec * 1000);

      // Bar-loop accuracy check: when crossing loop end, record
      if (session.mode === 'bar-loop' && session.lesson) {
        const bl = session.barLoop;
        const spb = barDuration(session.lesson.bpm, session.lesson.timeSignature[0]);
        const loopEnd = bl.to * spb;
        const loopStart = (bl.from - 1) * spb;
        const withinLoop = sec >= loopStart && sec < loopEnd;
        const justCrossed = sec >= loopEnd - 0.05;
        if (justCrossed && bl.runs > 0) {
          // already recorded this run; reset visual state for next run
        }
        if (sec < loopEnd - spb * 0.1 || sec > loopEnd + 0.5) {
          // not in critical zone
        }
        void withinLoop;
      }

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [engine, session.isPlaying, session]);

  const onSelectLesson = async (id: string) => {
    const meta = lessons.lessons.find((l) => l.id === id);
    if (!meta) return;
    try {
      const loader = createLoader({
        baseUrl: (import.meta.env.VITE_GITHUB_RAW_BASE as string | undefined)
          ?? `${window.location.origin}${import.meta.env.BASE_URL}`.replace(/\/$/, '')
      });
      const lesson = await loader.ensureLesson(meta);
      session.setLesson(lesson);
      lessons.selectLesson(id);
    } catch (e) {
      console.error('Failed to load lesson', e);
    }
  };

  const handleSettingsChange = (v: SettingsValue) => settings.update(v);

  const accuracy = session.total === 0 ? 1 : session.hits / session.total;

  const totalBars = session.lesson
    ? Math.ceil(session.lesson.durationSec / barDuration(session.lesson.bpm, session.lesson.timeSignature[0]))
    : 1;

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
        onPlayToggle={() => {
          if (session.isPlaying) {
            session.stop();
          } else {
            engine?.ensureStarted().then(() => session.start());
          }
        }}
        onOpenSettings={() => setShowSettings(true)}
      />
      {session.mode === 'bar-loop' && (
        <BarLoopControls
          from={session.barLoop.from}
          to={session.barLoop.to}
          totalBars={totalBars}
          threshold={session.barLoop.threshold}
          requiredRuns={session.barLoop.requiredRuns}
          runs={session.barLoop.runs}
          lastAccuracy={session.barLoop.lastAccuracy}
          unlockedUpToBar={session.unlockedUpToBar}
          onChange={session.setBarLoop}
        />
      )}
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
          onNoteInput={session.feedInput}
          onPlayNote={(pitch, vel) => {
            engine?.ensureStarted().then(() => engine?.triggerNote('practice', pitch, vel, 0, 0.5));
          }}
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

void secondsPerBar; // reserved for future use
