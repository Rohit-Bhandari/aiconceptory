// Lesson 22.12: what happens to an invented swarm line if something breaks, and which part of the lab notices it.
export type Trouble = 'down' | 'slow' | 'loop' | 'typo' | 'prompt' | 'swap' | 'hornet';
export type Part = 'gateway' | 'exam' | 'traces';
export type Outcome = 'prevented' | 'softened' | 'hits';

type Facts = { inRepo: boolean; examCovers: boolean; gatewayActs: boolean; startFails?: boolean; leavesTrace: boolean };
/** Is it a change that passes through the repository? Do the 60 questions contain it? Has the gateway a rule for it? Can one see it in a trace? */
export const FACTS: Record<Trouble, Facts> = {
  down: { inRepo: false, examCovers: false, gatewayActs: true, leavesTrace: true },
  slow: { inRepo: false, examCovers: false, gatewayActs: true, leavesTrace: true },
  loop: { inRepo: false, examCovers: false, gatewayActs: true, leavesTrace: true },
  typo: { inRepo: true, examCovers: false, gatewayActs: true, startFails: true, leavesTrace: false },
  prompt: { inRepo: true, examCovers: true, gatewayActs: false, leavesTrace: true },
  swap: { inRepo: true, examCovers: true, gatewayActs: false, leavesTrace: true },
  hornet: { inRepo: false, examCovers: false, gatewayActs: false, leavesTrace: false },
};

export function whoStopsIt(trouble: Trouble, parts: Part[]): { outcome: Outcome; by: Part | null; minutes: number | null } {
  const f = FACTS[trouble];
  const has = (p: Part) => parts.includes(p);
  // without a gateway there is no list of routes that could contain a typing mistake
  if (f.startFails) return { outcome: 'prevented', by: has('gateway') ? 'gateway' : null, minutes: null };
  if (f.inRepo && f.examCovers && has('exam')) return { outcome: 'prevented', by: 'exam', minutes: null };
  const minutes = has('traces') && f.leavesTrace ? 5 : 180; // until the cause is found
  if (f.gatewayActs && has('gateway')) return { outcome: 'softened', by: 'gateway', minutes };
  return { outcome: 'hits', by: null, minutes };
}
