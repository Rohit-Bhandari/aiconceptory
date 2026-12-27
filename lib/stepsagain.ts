// Lesson 21.4: something changes in a project. Which steps does a tool that compares fingerprints run again?
export const STEPS = ['clean', 'split', 'train', 'evaluate'] as const;
export const MINUTES = [40, 1, 180, 5];

/** `touches`: the steps that use the changed file directly. `same`: these steps still produce exactly the same result. */
type Change = { id: string; label: string; touches: number[]; same: boolean; note: string };
export const CHANGES: Change[] = [
  { id: 'nothing', label: 'Nothing', touches: [], same: true, note: 'All fingerprints are the same. Nothing to do.' },
  { id: 'rows', label: 'New measurements arrive', touches: [0], same: false, note: 'New data, so everything after it is new as well.' },
  { id: 'double', label: 'One measurement arrives a second time', touches: [0], same: true, note: 'Cleaning removes the duplicate, and its result has the same fingerprint as before. So the rest can stay.' },
  { id: 'comment', label: 'A comment in the cleaning code', touches: [0], same: true, note: 'The file has changed, so cleaning runs again. The result is the same, so it ends there.' },
  { id: 'rate', label: 'A setting of the training', touches: [2], same: false, note: 'Cleaning and splitting do not use this setting.' },
  { id: 'limit', label: 'The limit for the warning', touches: [3], same: false, note: 'The model stays as it is. It is only judged differently.' },
];

export function rerun(id: string, lock: boolean): number[] {
  if (id === 'library') return lock ? [0, 1, 2, 3] : [];
  const c = CHANGES.find((x) => x.id === id)!;
  const ran: number[] = [];
  let changedAbove = false;
  STEPS.forEach((_, i) => {
    if (c.touches.includes(i) || changedAbove) {
      ran.push(i);
      if (!c.same) changedAbove = true;
    }
  });
  return ran;
}

export function note(id: string, lock: boolean): string {
  if (id !== 'library') return CHANGES.find((x) => x.id === id)!.note;
  return lock
    ? 'The list of libraries is now one of the files being watched. So everything is calculated again.'
    : 'Careful! Nobody told the tool about the libraries. It says "nothing has changed", and that is wrong.';
}
