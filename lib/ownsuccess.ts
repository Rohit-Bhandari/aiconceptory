// Lesson 21.11: pipes that are inspected hardly burst. What does the model learn from this next year?
export type How = 'never' | 'naive' | 'control';
export const YEARS = 8;
const N = 1000;
const FACTOR = 10; // an inspected pipe bursts ten times less often
const LEFT = 50; // pipes of a risky kind that stay without an inspection on purpose
type Kind = 'iron' | 'plastic';
const KINDS: Kind[] = ['iron', 'plastic'];

/** Share that bursts if nobody does anything. A bad batch of plastic pipes shows itself from year 4 on. */
const natural = (kind: Kind, year: number) => (kind === 'iron' ? 0.2 : year < 4 ? 0.03 : 0.15);

export type Year = { year: number; inspected: Kind[]; bursts: number };

export function run(how: How): Year[] {
  let believed: Record<Kind, number> = { iron: 0.2, plastic: 0.03 };
  const out: Year[] = [];
  for (let year = 1; year <= YEARS; year++) {
    const inspected = KINDS.filter((k) => believed[k] > 0.1);
    const next = { ...believed };
    let bursts = 0;
    for (const k of KINDS) {
      const done = inspected.includes(k) ? N - (how === 'control' ? LEFT : 0) : 0;
      const withHelp = (done * natural(k, year)) / FACTOR;
      const without = (N - done) * natural(k, year);
      bursts += withHelp + without;
      if (how === 'naive') next[k] = (withHelp + without) / N;
      if (how === 'control') next[k] = without / (N - done);
    }
    out.push({ year, inspected, bursts });
    believed = next;
  }
  return out;
}
export const total = (how: How) => run(how).reduce((s, y) => s + y.bursts, 0);
