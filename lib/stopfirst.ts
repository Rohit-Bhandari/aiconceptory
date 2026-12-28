// Lesson 22.10: one incident at an invented night-train company, minute by minute from the moment the mistake begins.
export type Notice = 'live' | 'evening' | 'complaints';
export type Move = 'search' | 'back' | 'topic' | 'off';
export type Cause = 'ours' | 'provider';
export const REFUND = 3; // refund questions per minute
export const ALL = 12; // all questions per minute
export const EVERY = 5; // every fifth refund answer is wrong
export const NOTICED: Record<Notice, number> = { live: 8, evening: 240, complaints: 95 };
const SEARCH = 45;
const REPAIR = 30;
const LOOK = 10; // until one sees that going back did not help
export const TAKES = { back: 5, topic: 2, off: 1 };

export type Incident = { noticed: number; stopped: number; repaired: number; wrong: number; byHand: number };

/** Number of wrong answers given before this minute. */
export const wrongBefore = (minute: number) => Math.floor((minute * REFUND) / EVERY);

export function incident(notice: Notice, move: Move, cause: Cause): Incident {
  const noticed = NOTICED[notice];
  const work = SEARCH + REPAIR;
  const helps = move !== 'back' || cause === 'ours';
  let stopped = noticed + work;
  let repaired = stopped;
  let byHand = 0;
  if (move !== 'search') {
    // going back in vain: look for ten minutes, then hand the topic to people after all
    stopped = noticed + TAKES[move] + (helps ? 0 : LOOK + TAKES.topic);
    repaired = stopped + work;
    const perMinute = move === 'off' ? ALL : move === 'topic' || !helps ? REFUND : 0;
    byHand = perMinute * work;
  }
  return { noticed, stopped, repaired, wrong: wrongBefore(stopped), byHand };
}
