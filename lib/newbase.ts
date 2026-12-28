// Lesson 22.8: the base model has a successor. What happens to the adapter? Invented numbers, patterned on UpgradeBench.
export type Task = 'sort' | 'write';
export type Next = 'continued' | 'fresh' | 'other';
export type Kept = 'labels' | 'inputs' | 'nothing';
export type Move = 'keep' | 'copy' | 'refresh' | 'retrain';
export type Row = { move: Move; quality: number | null; labels: number };

const NUMBERS: Record<Task, { bare: number; keep: number; retrain: number; copy: Record<Next, number | null> }> = {
  sort: { bare: 61, keep: 93, retrain: 93, copy: { continued: 93, fresh: 43, other: null } },
  write: { bare: 70, keep: 71, retrain: 76, copy: { continued: 75, fresh: 64, other: null } },
};
export const LABELS = 6000;

/** The four ways, with what each would score and how many labels people have to make. */
export function ways(task: Task, next: Next, kept: Kept, oldRuns: boolean): { bare: number; rows: Row[]; choice: Move } {
  const n = NUMBERS[task];
  const rows: Row[] = [
    { move: 'keep', quality: oldRuns ? n.keep : null, labels: 0 },
    { move: 'copy', quality: n.copy[next], labels: 0 },
    { move: 'refresh', quality: oldRuns && kept !== 'nothing' ? n.retrain : null, labels: 0 },
    { move: 'retrain', quality: n.retrain, labels: kept === 'labels' ? 0 : LABELS },
  ];
  const [keep, copy, refresh] = rows;
  let choice: Move = 'retrain';
  if (keep.quality !== null && n.retrain - keep.quality < 1) choice = 'keep';
  else if (copy.quality !== null && n.retrain - copy.quality <= 1) choice = 'copy';
  else if (kept !== 'labels' && refresh.quality !== null) choice = 'refresh';
  return { bare: n.bare, rows, choice };
}
