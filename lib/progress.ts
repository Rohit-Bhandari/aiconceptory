import { useSyncExternalStore } from 'react';

export type ProgressRecord = {
  lesson_id: string;
  status: 'done';
  completed_at: string;
  quiz_score: number | null;
};

const PROGRESS_KEY = 'aiconceptory:progress:v1';
const LAST_VISITED_KEY = 'aiconceptory:last-visited:v1';

const EMPTY: Record<string, ProgressRecord> = Object.freeze({}) as Record<string, ProgressRecord>;

function storage(): Storage | null {
  try {
    if (typeof window === 'undefined') return null;
    return window.localStorage ?? null;
  } catch {
    return null;
  }
}

function isRecord(v: unknown): v is ProgressRecord {
  if (typeof v !== 'object' || v === null) return false;
  const r = v as Record<string, unknown>;
  return (
    typeof r.lesson_id === 'string' &&
    r.status === 'done' &&
    typeof r.completed_at === 'string' &&
    (r.quiz_score === null || typeof r.quiz_score === 'number')
  );
}

export function parseProgress(raw: string | null): Record<string, ProgressRecord> {
  if (!raw) return EMPTY;
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return EMPTY;
  }
  if (typeof data !== 'object' || data === null || Array.isArray(data)) return EMPTY;
  const entries: [string, ProgressRecord][] = [];
  for (const [key, value] of Object.entries(data)) {
    if (isRecord(value) && value.lesson_id === key) {
      entries.push([
        key,
        {
          lesson_id: value.lesson_id,
          status: 'done',
          completed_at: value.completed_at,
          quiz_score: value.quiz_score,
        },
      ]);
    }
  }
  // fromEntries defines own properties, so a "__proto__" key cannot set the prototype.
  return Object.fromEntries(entries);
}

// Cache so repeated reads return the same object until the stored string changes.
let cachedRaw: string | null | undefined;
let cachedValue: Record<string, ProgressRecord> = EMPTY;

function getSnapshot(): Record<string, ProgressRecord> {
  const ls = storage();
  if (!ls) return EMPTY;
  let raw: string | null;
  try {
    raw = ls.getItem(PROGRESS_KEY);
  } catch {
    return EMPTY;
  }
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedValue = parseProgress(raw);
  }
  return cachedValue;
}

const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void): () => void {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === PROGRESS_KEY) cb();
  };
  if (typeof window !== 'undefined') window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(cb);
    if (typeof window !== 'undefined') window.removeEventListener('storage', onStorage);
  };
}

export function writeProgress(next: Record<string, ProgressRecord>) {
  const ls = storage();
  if (!ls) return;
  try {
    ls.setItem(PROGRESS_KEY, JSON.stringify(next));
  } catch {
    // quota or private mode: ignore
  }
  notify();
}

export function readProgress(): Record<string, ProgressRecord> {
  return getSnapshot();
}

export function markDone(id: string): void {
  if (!storage()) return;
  writeProgress({
    ...readProgress(),
    [id]: { lesson_id: id, status: 'done', completed_at: new Date().toISOString(), quiz_score: null },
  });
}

export function markNotDone(id: string): void {
  if (!storage()) return;
  const rest = Object.fromEntries(Object.entries(readProgress()).filter(([key]) => key !== id));
  writeProgress(rest);
}

export function isDone(id: string): boolean {
  return Object.prototype.hasOwnProperty.call(readProgress(), id);
}

export function countDone(progress: Record<string, ProgressRecord>, ids: string[]): number {
  let n = 0;
  for (const id of ids) if (Object.prototype.hasOwnProperty.call(progress, id)) n++;
  return n;
}

export function useProgress(): Record<string, ProgressRecord> {
  return useSyncExternalStore(subscribe, getSnapshot, () => EMPTY);
}

export function setLastVisited(url: string): void {
  if (!url.startsWith('/learn/')) return;
  const ls = storage();
  if (!ls) return;
  try {
    ls.setItem(LAST_VISITED_KEY, JSON.stringify({ url, at: new Date().toISOString() }));
  } catch {
    // ignore
  }
}

export function getLastVisited(): string | null {
  const ls = storage();
  if (!ls) return null;
  try {
    const raw = ls.getItem(LAST_VISITED_KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as unknown;
    if (typeof v !== 'object' || v === null) return null;
    const url = (v as { url?: unknown }).url;
    return typeof url === 'string' && url.startsWith('/learn/') ? url : null;
  } catch {
    return null;
  }
}
