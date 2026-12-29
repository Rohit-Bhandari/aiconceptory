// Lesson 23.8: how old may each number be? Waiting times at airport security, all values invented.
export type Age = 'night' | 'minutes' | 'live';
export const FEATURES = [
  { id: 'usual', name: 'Usual wait at this hour', off: { night: 0, minutes: 0, live: 0 } },
  { id: 'booked', name: 'Passengers booked today', off: { night: 0.2, minutes: 0.1, live: 0.1 } },
  { id: 'delays', name: 'Delayed flights', off: { night: 1.5, minutes: 0.2, live: 0.2 } },
  { id: 'lanes', name: 'Lanes that are open', off: { night: 3, minutes: 0.5, live: 0.4 } },
  { id: 'queue', name: 'People in the queue', off: { night: 6, minutes: 2.2, live: 0.3 } },
  { id: 'gate', name: 'Terminal of the person asking', off: { night: 1.2, minutes: 1, live: 0 }, inRequest: true },
] as const;
export type Feature = (typeof FEATURES)[number]['id'];
export const BASE = 3; // minutes that nobody can predict
export const DAYS = { night: 0.2, minutes: 1, live: 4 } as const; // days of work per month and number
export type Choice = Record<Feature, Age>;

export function fresh(choice: Choice) {
  const off = FEATURES.reduce((a, f) => a + f.off[choice[f.id]], BASE);
  const days = FEATURES.reduce((a, f) => a + (choice[f.id] === 'live' && 'inRequest' in f ? 0 : DAYS[choice[f.id]]), 0);
  return { off, days };
}
