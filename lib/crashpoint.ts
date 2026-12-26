// Lesson 16.6: a job with four steps crashes directly after step k. The effect has happened, the note has not.
export const STEPS = ['quotes', 'choose', 'order', 'mail'] as const;
export type Step = (typeof STEPS)[number];
export type Way = 'over' | 'status' | 'number';

/** How often each step really took effect, before and after the crash together. */
export function counts(crash: number, way: Way): Record<Step, number> {
  const result = {} as Record<Step, number>;
  STEPS.forEach((step, i) => {
    const place = i + 1;
    const ranBefore = place <= crash;
    const noted = way !== 'over' && place < crash;
    const recognised = way === 'number' && ranBefore && (step === 'order' || step === 'mail');
    result[step] = (ranBefore ? 1 : 0) + (noted || recognised ? 0 : 1);
  });
  return result;
}
