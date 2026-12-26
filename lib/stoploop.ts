// Lesson 15.3: what ends an agent loop? One call per step, and everything so far is read again each time.
export const CASES = [
  { id: 'normal', name: 'A normal task' },
  { id: 'down', name: 'The tool is broken' },
  { id: 'spelled', name: 'Broken, and spelled differently each time' },
  { id: 'new', name: 'Always tries something new' },
] as const;
export type CaseId = (typeof CASES)[number]['id'];
export interface Guards {
  steps: boolean;
  repeats: boolean;
  same: boolean; // ignore case, spaces and dashes when comparing
  money: boolean;
}
export type Reason = 'finished' | 'repeat' | 'steps' | 'money' | 'never';

export const MAX_STEPS = 15;
export const MAX_TOKENS = 20_000;
export const MAX_REPEATS = 3;
export const SHOWN = 200;
const SPELLINGS = ['INV-2291', 'inv-2291', 'INV 2291'];

export function argument(id: CaseId, step: number) {
  if (id === 'down') return 'INV-2291';
  if (id === 'spelled') return SPELLINGS[(step - 1) % 3];
  return id === 'new' ? `INV-${step}` : `step ${step}`;
}

export function runLoop(id: CaseId, g: Guards): { reason: Reason; steps: number; tokens: number } {
  let tokens = 0;
  let last = '';
  let streak = 0;
  for (let i = 1; i <= SHOWN; i++) {
    tokens += 500 + 250 * i;
    if (id === 'normal' && i === 6) return { reason: 'finished', steps: i, tokens };
    const raw = argument(id, i);
    const key = g.same ? raw.toLowerCase().replace(/[^a-z0-9]/g, '') : raw;
    streak = key === last ? streak + 1 : 1;
    last = key;
    if (g.repeats && streak === MAX_REPEATS) return { reason: 'repeat', steps: i, tokens };
    if (g.steps && i === MAX_STEPS) return { reason: 'steps', steps: i, tokens };
    if (g.money && tokens >= MAX_TOKENS) return { reason: 'money', steps: i, tokens };
  }
  return { reason: 'never', steps: SHOWN, tokens };
}
