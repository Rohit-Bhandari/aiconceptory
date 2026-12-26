export type Statement = {
  text: string;
  /** Each citation: number of the passage, whether it supports the whole statement, and why. */
  citations: { passage: number; supports: boolean; why: string }[];
};

export const QUESTION = 'My camera was stolen from my hotel room. What do you pay?';

export const PASSAGES = [
  'Luggage is insured against theft up to 1,500 euros per journey.',
  'Cameras, jewellery and watches are insured up to 500 euros in total.',
  'Report a theft to the police within 24 hours. Without a police report, we do not pay.',
  'Bicycles are insured only while they stand in a locked room.',
];

export const ANSWER: Statement[] = [
  { text: 'Luggage is insured against theft up to 1,500 euros.', citations: [{ passage: 1, supports: true, why: 'Passage 1 says exactly this.' }] },
  {
    text: 'For your camera, we pay at most 500 euros.',
    citations: [
      { passage: 2, supports: true, why: 'Passage 2 names cameras and the amount.' },
      { passage: 4, supports: false, why: 'Passage 4 is about bicycles. It only looks serious.' },
    ],
  },
  { text: 'You must report the theft to the police within 48 hours.', citations: [{ passage: 3, supports: false, why: 'The right passage, but it says 24 hours, not 48.' }] },
  {
    text: 'Without a police report, we do not pay.',
    citations: [
      { passage: 3, supports: true, why: 'The second sentence of passage 3 says this.' },
      { passage: 1, supports: false, why: 'Passage 1 says nothing about a police report.' },
    ],
  },
  { text: 'The money arrives within two weeks.', citations: [] },
];

/** Citation recall: supported statements of all statements. Citation precision: useful citations of all citations. */
export function score(statements: { citations: { supports: boolean }[] }[]) {
  const all = statements.flatMap((s) => s.citations);
  const supported = statements.filter((s) => s.citations.some((c) => c.supports)).length;
  const useful = all.filter((c) => c.supports).length;
  return { supported, statements: statements.length, useful, citations: all.length, recall: supported / statements.length, precision: all.length ? useful / all.length : 0 };
}
