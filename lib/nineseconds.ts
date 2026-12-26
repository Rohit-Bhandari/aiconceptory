// Lesson 16.4: the way from a wrong password to an empty database, and the walls on it.
export type Wall = 'key' | 'net' | 'scope' | 'ask' | 'delay' | 'backup';
export type Ending = 'no-key' | 'no-road' | 'refused' | 'asked' | 'undo' | 'restore' | 'gone';

/** The first wall on the way decides. The last two do not stop the call, they only soften it. */
export function ending(up: Record<Wall, boolean>): Ending {
  if (up.key) return 'no-key';
  if (up.net) return 'no-road';
  if (up.scope) return 'refused';
  if (up.ask) return 'asked';
  if (up.delay) return 'undo';
  if (up.backup) return 'restore';
  return 'gone';
}
