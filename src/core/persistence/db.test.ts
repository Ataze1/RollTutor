import { describe, it, expect, beforeEach } from 'vitest';
import 'fake-indexeddb/auto';
import { openDb, lessonRepo, sampleRepo, progressRepo, settingRepo } from './db';

beforeEach(async () => {
  const db = await openDb();
  await Promise.all([
    db.clear('lessons'),
    db.clear('samples'),
    db.clear('progress'),
    db.clear('settings')
  ]);
  db.close();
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
    const base = { bpm: 120, timeSignature: [4, 4] as [number, number], durationSec: 5, focusInstrument: 'piano' as const, backingTracks: [] as ('piano' | 'bass' | 'drums')[], difficulty: 'beginner' as const };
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
