// Lesson 14.5: where to look first when an answer fails, and whether a difference between two versions is luck.

export type Part = 'search' | 'writing' | 'documents' | 'key';

export interface FerryCase {
  question: string;
  found: string;
  answer: string;
  /** Was everything found that the answer needs? null: the documents contain no answer. */
  complete: boolean | null;
  faithful: boolean;
  correct: boolean;
  why: string;
}

/** The table of the lesson as a rule. */
export function firstPart(c: Pick<FerryCase, 'complete' | 'faithful' | 'correct'>): Part | null {
  if (c.complete === null) return c.correct ? null : 'writing';
  if (c.correct) return c.complete ? null : c.faithful ? 'key' : 'search';
  if (!c.complete) return 'search';
  return c.faithful ? 'documents' : 'writing';
}

export const PARTS: { id: Part; label: string }[] = [
  { id: 'search', label: 'Search' },
  { id: 'writing', label: 'Writing' },
  { id: 'documents', label: 'Documents' },
  { id: 'key', label: 'Answer key' },
];

export const CASES: FerryCase[] = [
  {
    question: 'Can I take my bicycle on the last ferry on Sunday?',
    found: 'The rules for bicycles. Not the page that says: the last ship takes none.',
    answer: '“Yes, please reserve a place.”',
    complete: false,
    faithful: true,
    correct: false,
    why: 'The answer follows its text. But the decisive page was never found, so no prompt can help.',
  },
  {
    question: 'How long before departure must I be there with a car?',
    found: 'The right page: “Cars: 45 minutes before departure.”',
    answer: '“Please come 20 minutes before departure.”',
    complete: true,
    faithful: false,
    correct: false,
    why: 'The right text was there, and the model wrote something else.',
  },
  {
    question: 'What does a day ticket cost?',
    found: 'The price list, marked as current: “Day ticket 12 euros.” The real price has been 14 euros since May.',
    answer: '“12 euros.”',
    complete: true,
    faithful: true,
    correct: false,
    why: 'Search and model did their work. The page itself is out of date. Only a right answer from a person shows this.',
  },
  {
    question: 'Is there a lift on the Albatross?',
    found: 'A page “Travelling with a wheelchair” that says yes. The answer key only knows the page “Our ships”.',
    answer: '“Yes, to all decks.”',
    complete: false,
    faithful: true,
    correct: true,
    why: 'The second page is just as good. Nobody had marked it. Complete the key, and leave the search alone.',
  },
  {
    question: 'Which number do I call in an emergency at sea?',
    found: 'Three pages about lost luggage.',
    answer: '“112.” This is right, but stands on none of these pages.',
    complete: false,
    faithful: false,
    correct: true,
    why: 'The model knew it by itself. That was luck. Next time, it is a number that only your company knows.',
  },
  {
    question: 'Do you sell season tickets for students?',
    found: 'Nothing fits. The documents say nothing about it.',
    answer: '“Yes, with 30% off.”',
    complete: null,
    faithful: false,
    correct: false,
    why: 'There was nothing to find. The model should have said that it does not know.',
  },
];

/** Exact two-sided sign test: how often a result this uneven appears if both versions are equally good. */
export function luck(better: number, worse: number): number {
  const n = better + worse;
  if (n === 0) return 1;
  let term = 0.5 ** n; // P(X = n)
  let tail = 0;
  for (let i = n; i >= Math.max(better, worse); i--) {
    tail += term;
    term = (term * i) / (n - i + 1);
  }
  return Math.min(1, 2 * tail);
}
