// Lesson 14.7: four bad answers of a coffee machine assistant, station by station.
export const STATIONS = [
  { id: 'read', label: 'Stored text' },
  { id: 'pieces', label: 'Pieces' },
  { id: 'found', label: 'First 100 results' },
  { id: 'sorted', label: 'Best 5 after sorting' },
  { id: 'prompt', label: 'Final prompt' },
  { id: 'answer', label: 'Model' },
] as const;
export type Station = (typeof STATIONS)[number]['id'];

export interface Trace {
  name: string;
  question: string;
  answer: string;
  sentence: string;
  passed: Record<Exclude<Station, 'answer'>, string>;
  repair: string;
}

const clean = (s: string) => s.replace(/\s+/g, ' ').trim().toLowerCase();

/** The first station whose output no longer contains the right sentence. If all do, the model had it. */
export function firstLost(t: Trace): Station {
  for (const { id } of STATIONS) {
    if (id === 'answer') return id;
    if (!clean(t.passed[id]).includes(clean(t.sentence))) return id;
  }
  return 'answer';
}

const NOZZLE = 'X200S: Press the milk button for five seconds. The nozzle cleans itself.';
const FILTER = 'Change the water filter every two months.';
const VINEGAR = 'Never use vinegar. It damages the seals.';

export const TRACES: Trace[] = [
  {
    name: 'Milk nozzle',
    question: 'How do I clean the milk nozzle of the X200S?',
    answer: 'Pull off the nozzle and put it into warm water.',
    sentence: NOZZLE,
    passed: {
      read: `… ${NOZZLE} …`,
      pieces: `Piece 88: ${NOZZLE}`,
      found: `1. X200: Pull off the nozzle … 2. X210: Pull off the nozzle … 3. X300: … 4. X200: … 5. X210: … 6. ${NOZZLE}`,
      sorted: '1. X200: Pull off the nozzle … 2. X210: Pull off the nozzle … 3. X300: … 4. X200: … 5. X210: …',
      prompt: 'Five passages about the X200, X210 and X300.',
    },
    repair: 'It was in place 6, and only 5 go on. Recognise “X200S” in the question, and search only in its manual.',
  },
  {
    name: 'Error E07',
    question: 'My machine shows E07. What now?',
    answer: 'I find nothing about E07.',
    sentence: 'E07 – Water tank not in place – Push it in until it clicks.',
    passed: {
      read: 'E05 E06 E07 Pump blocked Too hot Water tank not in place Call service Wait 10 minutes Push it in until it clicks.',
      pieces: 'Piece 31: E05 E06 E07 Pump blocked Too hot Water tank not in place Call service …',
      found: '1. Cleaning the water tank … 2. Pump … 3. Service addresses …',
      sorted: '1. Cleaning the water tank … 2. Service addresses …',
      prompt: 'Passages about cleaning and addresses.',
    },
    repair: 'The table in the PDF was read column by column. Read it row by row, and make one piece from each row.',
  },
  {
    name: 'Vinegar',
    question: 'Can I descale with vinegar?',
    answer: 'Yes, vinegar is a well-known household remedy.',
    sentence: VINEGAR,
    passed: {
      read: `Care: ${VINEGAR} Use the original descaler.`,
      pieces: `Piece 12: Care: ${VINEGAR}`,
      found: `1. ${VINEGAR} 2. Vinegar is often used for kettles.`,
      sorted: `1. ${VINEGAR} 2. Vinegar is often used for kettles.`,
      prompt: `[1] ${VINEGAR} [2] Vinegar is often used for kettles. Question: Can I descale with vinegar?`,
    },
    repair: 'The model had the sentence. It must quote the deciding sentence first, and each statement is checked. Repeat it ten times.',
  },
  {
    name: 'Water filter',
    question: 'How often do I change the filter of the X300?',
    answer: 'The manual does not say how often.',
    sentence: FILTER,
    passed: {
      read: `X300, chapter 5, Water. The filter protects the machine from limescale. It sits behind the tank. ${FILTER}`,
      pieces: `Piece 57: X300, Water. The filter protects the machine from limescale. It sits behind the tank. ${FILTER}`,
      found: `1. X300, Water. The filter protects … It sits behind the tank. ${FILTER}`,
      sorted: `1. X300, Water. The filter protects … It sits behind the tank. ${FILTER}`,
      prompt: '[1] X300, Water. The filter protects the machine from limescale. It sits behind the ta',
    },
    repair: 'Found in place 1, but cut off after a fixed number of letters. Only send whole pieces, and report what does not fit.',
  },
];
