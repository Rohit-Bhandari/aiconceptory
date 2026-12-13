import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import {
  markDone,
  markNotDone,
  isDone,
  readProgress,
  countDone,
  useProgress,
  setLastVisited,
  getLastVisited,
} from '@/lib/progress';

const KEY = 'gyanstack:progress:v1';
const LV = 'gyanstack:last-visited:v1';

beforeEach(() => localStorage.clear());

describe('progress store', () => {
  it('markDone stores a done record', () => {
    markDone('0-numpy');
    const r = readProgress()['0-numpy'];
    expect(r.status).toBe('done');
    expect(r.lesson_id).toBe('0-numpy');
    expect(r.quiz_score).toBeNull();
    expect(new Date(r.completed_at).toISOString()).toBe(r.completed_at);
    expect(isDone('0-numpy')).toBe(true);
  });

  it('markNotDone removes it', () => {
    markDone('0-numpy');
    markNotDone('0-numpy');
    expect(readProgress()['0-numpy']).toBeUndefined();
    expect(isDone('0-numpy')).toBe(false);
  });

  it('corrupted JSON gives empty progress', () => {
    localStorage.setItem(KEY, '{not json');
    expect(readProgress()).toEqual({});
  });

  it('array or wrong shape gives empty progress', () => {
    localStorage.setItem(KEY, '[1,2]');
    expect(readProgress()).toEqual({});
    localStorage.setItem(KEY, '"hello"');
    expect(readProgress()).toEqual({});
    localStorage.setItem(KEY, 'null');
    expect(readProgress()).toEqual({});
  });

  it('drops invalid entries but keeps valid ones', () => {
    const good = { lesson_id: 'a', status: 'done', completed_at: '2026-01-01T00:00:00.000Z', quiz_score: 3 };
    localStorage.setItem(
      KEY,
      JSON.stringify({
        a: good,
        b: { ...good, lesson_id: 'b', status: 'todo' },
        c: { ...good, lesson_id: 'other' },
        d: { lesson_id: 'd' },
        e: 5,
      }),
    );
    expect(Object.keys(readProgress())).toEqual(['a']);
  });

  it('countDone ignores ids not in knownIds', () => {
    markDone('0-numpy');
    markDone('removed-lesson');
    expect(countDone(readProgress(), ['0-numpy', '1-pandas'])).toBe(1);
  });

  it('last visited accepts only /learn/ urls', () => {
    expect(getLastVisited()).toBeNull();
    setLastVisited('https://evil.example/x');
    expect(getLastVisited()).toBeNull();
    setLastVisited('/learn/0/numpy');
    expect(getLastVisited()).toBe('/learn/0/numpy');
    localStorage.setItem(LV, JSON.stringify({ url: 'javascript:alert(1)', at: 'x' }));
    expect(getLastVisited()).toBeNull();
    localStorage.setItem(LV, '{bad');
    expect(getLastVisited()).toBeNull();
  });

  it('does not throw when storage writes fail', () => {
    const orig = Storage.prototype.setItem;
    Storage.prototype.setItem = () => {
      throw new Error('quota');
    };
    try {
      expect(() => markDone('x')).not.toThrow();
      expect(() => setLastVisited('/learn/a')).not.toThrow();
    } finally {
      Storage.prototype.setItem = orig;
    }
  });

  it('useProgress updates after markDone and keeps a stable snapshot', () => {
    const { result } = renderHook(() => useProgress());
    expect(result.current).toEqual({});
    const first = result.current;
    act(() => markDone('0-numpy'));
    expect(result.current['0-numpy'].status).toBe('done');
    const second = result.current;
    act(() => {
      window.dispatchEvent(new Event('storage'));
    });
    expect(result.current).toBe(second);
    expect(first).not.toBe(second);
  });
});
