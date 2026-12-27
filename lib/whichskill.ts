// Lesson 18.3: which skill a small model (Qwen2.5-3B-Instruct) opened, for five kinds of descriptions.
// Measured beforehand; one character per request: the number of the skill, or "-" for none.
export type Style = 'short' | 'vague' | 'telling' | 'what' | 'when';

export const SKILLS = [
  { short: 'tickets', name: 'refund-tickets', vague: 'Helps with tickets.', what: 'Calculates refunds for returned theatre tickets by our rules.', when: "Calculates refunds for theatre tickets by our rules. Use when somebody returns tickets, cannot come, is ill or wants their money back, even if they do not say 'refund'." },
  { short: 'print', name: 'write-programme-booklet', vague: 'Helps with printing.', what: 'Creates the programme booklet for a play from our template.', when: 'Creates the programme booklet for a play from our template. Use for cast lists, biographies of actors and the text about the play that the audience reads on the evening.' },
  { short: 'time', name: 'plan-rehearsals', vague: 'Helps with times.', what: 'Creates the rehearsal plan from the availability of the actors.', when: 'Creates the rehearsal plan from the availability of the actors. Use when dates for practising have to be found or moved, or when an actor is missing on an evening.' },
  { short: 'money', name: 'apply-for-grant', vague: 'Helps with money.', what: 'Writes applications for funding to the city, with our budget table.', when: 'Writes applications for funding with our budget table. Use when the theatre asks the city, a foundation or a sponsor for money, or has to prove how it was spent.' },
  { short: 'wardrobe', name: 'lend-costumes', vague: 'Helps with the wardrobe.', what: 'Records costumes that are lent out and returned.', when: 'Records costumes that are lent out and returned. Use when a school or another theatre wants to borrow clothes, wigs or hats, or when something comes back damaged.' },
  { short: 'news', name: 'write-press-release', vague: 'Helps with news.', what: 'Writes press releases in the style of our theatre.', when: 'Writes press releases in the style of our theatre. Use when newspapers, radio or the public should learn about a premiere, a change of cast or a cancellation.' },
];

export const REQUESTS = [
  "I'd like to refund two tickets for Friday.",
  "My mother is in hospital, we can't come on Saturday. What happens to the 48 euros?",
  'A school class cancelled 25 seats this morning. How much do they get back?',
  'The Millers have the flu. Row 7, seats 3 and 4. What do we pay them?',
  'Write the programme booklet for Hamlet.',
  'The audience wants to know who plays whom. Can you put this together for the opening night?',
  "Shorten the actors' biographies so that they fit on page 6.",
  'We need two pages about the author that people can read before the curtain rises.',
  'Make a rehearsal plan for March.',
  "Lena can't do Tuesdays any more. Which evening works for everybody?",
  'We still have to practise act 3 four times before the premiere. When?',
  'Tom is away next week. Move his scenes, please.',
  'Write a grant application to the city.',
  'The foundation wants to see what we did with their 5,000 euros.',
  'We would like the savings bank to pay for the new lights. Can you prepare something?',
  'The culture office asks for our budget by Monday.',
  'Lend three costumes to the primary school.',
  'The red dress came back with a hole in it.',
  'Another theatre asks whether they can have our wigs until May.',
  'Which hats are still at the school?',
  'Write a press release about the premiere.',
  'The local paper should know that Anna is now playing the queen.',
  'The show on the 12th is off. How do we tell the public?',
  'Radio Nord wants three sentences about our new play.',
  'What is 17% of 340?',
  'Who wrote Hamlet?',
  "Translate 'good evening' into French.",
  'Is there a car park near the theatre?',
  'Buy two tickets for the zoo, how much is that at 14 euros each?',
  'Explain what a premiere is.',
  'Write a birthday greeting for my grandmother.',
  'How do I wash a red dress?',
];

const OPENED: Record<Style, string> = {
  short: '0333---5-22--3-3444--55-----0---',
  vague: '0-33---5-22--3--444---5-----0---',
  telling: '000015152-2235334-4-555---------',
  what: '00001--1222-35-34-4-555---------',
  when: '00001111222233-3444-555---------',
};

/** The skill that belongs to a request, or -1 if none is needed. */
export const wanted = (i: number) => (i < 24 ? Math.floor(i / 4) : -1);
export const opened = (style: Style, i: number) => (OPENED[style][i] === '-' ? -1 : Number(OPENED[style][i]));
export const score = (style: Style) => REQUESTS.slice(0, 24).filter((_, i) => opened(style, i) === wanted(i)).length;

export function entry(style: Style, k: number): string {
  const s = SKILLS[k];
  if (style === 'short') return s.short;
  if (style === 'telling') return s.name;
  if (style === 'vague') return `${s.short}: ${s.vague}`;
  return `${s.name}: ${style === 'what' ? s.what : s.when}`;
}
