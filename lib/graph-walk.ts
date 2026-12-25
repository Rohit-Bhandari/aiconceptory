export type Link = { a: string; relation: string; b: string; note: number };

/** Columns of the picture, and the way in which the walk goes: from the left to the bikes. */
export const COLUMNS = [
  ['Veldt', 'Marlo', 'Sundhavn', 'Nordhav Group', 'Helio Holding'],
  ['Meyer Drives', 'Oru Motors', 'Stoppa', 'Volta Cells', 'Radian Rubber', 'Lichtwerk'],
  ['Torva gearbox', 'Brisk motor', 'Halden brake', 'Pell battery', 'Grip tyre', 'Lumo light'],
  ['Falcon', 'Osprey', 'Heron', 'Wren', 'Swift', 'Robin'],
];
const column = (name: string) => COLUMNS.findIndex((c) => c.includes(name));

/** All links with their left and right end. */
export const directed = (links: Link[]) => links.map((l) => (column(l.a) < column(l.b) ? { from: l.a, to: l.b, note: l.note } : { from: l.b, to: l.a, note: l.note }));

/** Walks `steps` steps to the right. Returns the reached names of each step and the notes on complete ways to the last column. */
export function walk(links: Link[], start: string, steps: number) {
  const all = directed(links);
  const reached: string[][] = [[start]];
  for (let s = 0; s < steps; s++) reached.push([...new Set(all.filter((l) => reached[s].includes(l.from)).map((l) => l.to))]);
  const used = new Set<(typeof all)[number]>();
  for (let s = 0; s < steps; s++) all.filter((l) => reached[s].includes(l.from)).forEach((l) => used.add(l));
  return { reached, used: [...used], notes: [...new Set([...used].map((l) => l.note))].sort((x, y) => x - y) };
}
