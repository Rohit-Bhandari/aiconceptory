// Lesson 22.6: one request, three places to put the clock. Invented times in milliseconds.
export type Clock = 'status' | 'chunk' | 'word';
export type Request = {
  id: string;
  label: string;
  status: number; // "200 OK" arrives
  chunk: number; // first piece from the provider, visible or not
  word: number; // first word that a person can read in the app
  stop: number; // the last piece arrives
  complete: boolean;
};
export const REQUESTS: Request[] = [
  { id: 'plain', label: 'An ordinary answer', status: 200, chunk: 600, word: 700, stop: 4000, complete: true },
  { id: 'thinks', label: 'The model thinks first', status: 200, chunk: 700, word: 8200, stop: 11000, complete: true },
  { id: 'collects', label: 'Something on the way collects the text', status: 200, chunk: 600, word: 6400, stop: 6400, complete: true },
  { id: 'breaks', label: 'The connection breaks off', status: 200, chunk: 600, word: 700, stop: 2100, complete: false },
];

export function read(id: string, clock: Clock): { shows: number; waits: number; hidden: number; complete: boolean } {
  const r = REQUESTS.find((q) => q.id === id)!;
  return { shows: r[clock], waits: r.word, hidden: r.word - r[clock], complete: r.complete };
}
