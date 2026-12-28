// Lesson 22.7: one month's bill of an invented lost-property service, and four ways to make it smaller. Euros.
export type Lever = 'cache' | 'batch' | 'cascade' | 'less';
export type Part = 'fixed' | 'fresh' | 'visible' | 'thought';
export const LEVERS: Lever[] = ['cache', 'batch', 'cascade', 'less'];
export const PARTS: Part[] = ['fixed', 'fresh', 'visible', 'thought'];
export type Bill = Record<Part, number>;

const DAY: Bill = { fixed: 4800, fresh: 400, visible: 600, thought: 1800 }; // somebody is waiting
const NIGHT: Bill = { fixed: 4000, fresh: 1600, visible: 600, thought: 3400 }; // nobody is waiting

/** What is left of the two jobs with these levers pulled. */
export function bill(on: ReadonlySet<Lever>): { day: Bill; night: Bill; total: number } {
  const job = (b: Bill, night: boolean): Bill => {
    const all = night ? (on.has('batch') ? 0.5 : 1) * (on.has('cascade') ? 0.05 + 0.25 : 1) : 1;
    return {
      fixed: b.fixed * all * (on.has('cache') ? 0.1 : 1),
      fresh: b.fresh * all,
      visible: b.visible * all,
      thought: b.thought * all * (on.has('less') ? 1 / 3 : 1),
    };
  };
  const day = job(DAY, false);
  const night = job(NIGHT, true);
  const total = PARTS.reduce((s, p) => s + day[p] + night[p], 0);
  return { day, night, total };
}

/** How much this lever saves, on top of those already pulled. */
export function saves(on: ReadonlySet<Lever>, lever: Lever): number {
  const without = new Set(on);
  without.delete(lever);
  return bill(without).total - bill(new Set([...without, lever])).total;
}
