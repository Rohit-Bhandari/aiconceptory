// Lesson 17.5: which lines run again after a pause, a crash or a double click.
export type Build = 'raw' | 'one' | 'steps';
export type Event = 'none' | 'crash' | 'twice';
export type Line = 'mail' | 'wait' | 'book';

/** Each inner list is one start of the program. */
export function starts(build: Build, event: Event): Line[][] {
  // With everything in one step, the step begins again at its first line.
  const resumed: Line[] = build === 'one' ? ['mail', 'book'] : ['book'];
  return [['mail', 'wait'], resumed, ...(event === 'none' ? [] : [resumed])];
}

export function result(build: Build, event: Event, key: boolean) {
  const lines = starts(build, event).flat();
  const count = (l: Line) => lines.filter((x) => x === l).length;
  return { messages: count('mail'), bookings: key ? Math.min(1, count('book')) : count('book') };
}
