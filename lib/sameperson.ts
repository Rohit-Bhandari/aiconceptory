// Lesson 23.18: ten lines from closing credits. Who is the same person?
export type Line = { first: string; last: string; job: string; city: string; mail: string; from: number; to: number; person: string };
const l = (first: string, last: string, job: string, city: string, mail: string, from: number, to: number, person: string): Line => ({ first, last, job, city, mail, from, to, person });
export const LINES: Line[] = [
  l('Ana', 'Silva', 'sound', 'Lisbon', 'ana@', 2004, 2012, 'A'),
  l('A.', 'Silva', 'sound', 'Lisbon', '', 2009, 2009, 'A'),
  l('Ana', 'Silva-Berg', 'sound', 'Berlin', 'ana@', 2015, 2024, 'A'),
  l('Ana', 'Silva', 'sound', 'Porto', '', 2011, 2019, 'B'),
  l('Ana', 'Silva', 'sound', 'Porto', '', 2021, 2021, 'B'),
  l('Yusra', 'Qandil', 'light', 'Amman', '', 2006, 2010, 'C'),
  l('Y.', 'Qandil', 'light', 'Berlin', '', 2019, 2025, 'C'),
  l('Jan', 'Berg', 'camera', 'Oslo', 'berg@', 1978, 1999, 'D'),
  l('Jan', 'Berg', 'camera', 'Oslo', 'berg@', 2008, 2024, 'E'),
  l('Jan', 'Berg', 'camera', 'Bergen', '', 2016, 2016, 'E'),
];
const RARE: Record<string, number> = { Silva: 1, Berg: 3, Qandil: 8 };

/** Points for "the same person": each clue speaks for it or against it. */
export function points(a: Line, b: Line, rare: boolean, years: boolean) {
  const shared = a.last.split('-').filter((x) => b.last.split('-').includes(x));
  let s = shared.length ? Math.max(...shared.map((x) => (rare ? RARE[x] : 4))) : -8;
  const initial = (a.first.endsWith('.') || b.first.endsWith('.')) && a.first[0] === b.first[0];
  s += a.first === b.first ? 3 : initial ? 1 : -6;
  s += a.job === b.job ? 3 : -4;
  s += a.city === b.city ? 2 : -1;
  if (a.mail && b.mail) s += a.mail === b.mail ? 6 : -2;
  if (years && Math.max(a.from, b.from) - Math.min(a.to, b.to) > 7) s -= 12;
  return s;
}
export function resolve(line: number, rare: boolean, years: boolean) {
  const group = LINES.map((_, i) => i);
  const pairs: [number, number][] = LINES.flatMap((_, i) => LINES.slice(i + 1).map((_, k): [number, number] => [i, i + 1 + k]));
  for (const [i, j] of pairs) {
    if (points(LINES[i], LINES[j], rare, years) < line) continue;
    const [keep, drop] = [Math.min(group[i], group[j]), Math.max(group[i], group[j])];
    group.forEach((g, k) => g === drop && (group[k] = keep));
  }
  const groups = [...new Set(group)].map((g) => LINES.map((_, i) => i).filter((i) => group[i] === g));
  const same = (i: number, j: number) => LINES[i].person === LINES[j].person;
  return {
    groups,
    wrong: pairs.filter(([i, j]) => group[i] === group[j] && !same(i, j)).length,
    missed: pairs.filter(([i, j]) => group[i] !== group[j] && same(i, j)).length,
  };
}
