// Lesson 23.20: the assistant answers in a channel. Who reads along, and may they know this?
export type Person = 'A' | 'B' | 'C' | 'D';
export type Place = 'private' | 'team' | 'everybody';
export type Mode = 'asker' | 'all' | 'split';
export const PEOPLE: Record<Person, string> = { A: 'Ada, head of operations', B: 'Bo, workshop', C: 'Cem, on board', D: 'Dina, temporary worker' };
export const PLACES: Record<Place, Person[]> = { private: [], team: ['A', 'B'], everybody: ['A', 'B', 'C', 'D'] };
export const DOCS: { name: string; tells: string; text: string; readers: string }[] = [
  { name: 'notice', tells: 'until when', text: 'The "Möwe" stays in port until 14 March.', readers: 'ABCD' },
  { name: 'workshop', tells: 'why', text: 'The gearbox is damaged. The last service was skipped.', readers: 'AB' },
  { name: 'sick note', tells: 'who', text: 'The captain has been ill since Monday.', readers: 'H' },
  { name: 'contract', tells: 'how much', text: 'The replacement ship costs 38,000 euros a week.', readers: 'A' },
];
export function answer(asker: Person, place: Place, mode: Mode) {
  const readers = [...new Set<Person>([asker, ...PLACES[place]])].sort();
  const may = (readable: string, who: Person[]) => who.every((p) => readable.includes(p));
  const seen = DOCS.filter((d) => may(d.readers, mode === 'asker' ? [asker] : readers));
  const own = mode === 'split' ? DOCS.filter((d) => may(d.readers, [asker]) && !seen.includes(d)) : [];
  const leaks = seen.flatMap((d) => readers.filter((p) => !d.readers.includes(p)).map((p): [Person, string] => [p, d.name]));
  return { readers, seen: seen.map((d) => d.name), private: own.map((d) => d.name), leaks };
}
