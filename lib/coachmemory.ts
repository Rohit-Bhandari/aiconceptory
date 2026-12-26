// Lesson 15.6: the same messages, four kinds of memory, five questions.
export const MESSAGES = [
  { week: 1, text: 'My race is the Paris marathon on 12 April.', topic: 'race', value: 'Paris' },
  { week: 1, text: 'I am allergic to ibuprofen.', topic: 'allergy', value: 'ibuprofen' },
  { week: 2, text: 'My knee hurts. No hills for now.', topic: 'knee', value: 'hurts' },
  { week: 3, text: 'Plans changed. I will run in Hamburg on 26 April instead.', topic: 'race', value: 'Hamburg' },
  { week: 4, text: 'The doctor says everything has healed. Hills are fine.', topic: 'knee', value: 'healthy' },
  { week: 5, text: 'I ran 21 km on Sunday.', topic: 'run', value: '21 km' },
  { week: 5, text: 'What is a good breakfast?', topic: '', value: '' },
  { week: 5, text: 'It rained the whole time.', topic: '', value: '' },
];
export const QUESTIONS = [
  { text: 'What is my race?', topic: 'race', first: false, answer: 'Hamburg' },
  { text: 'Does my knee hurt?', topic: 'knee', first: false, answer: 'healthy' },
  { text: 'Am I allergic to anything?', topic: 'allergy', first: false, answer: 'ibuprofen' },
  { text: 'Which race did I plan first?', topic: 'race', first: true, answer: 'Paris' },
  { text: 'How far was my run on Sunday?', topic: 'run', first: false, answer: '21 km' },
];
export const MEMORIES = [
  { id: 'last', name: 'The last 3 messages' },
  { id: 'search', name: 'Keep all, search by words' },
  { id: 'overwrite', name: 'One line per topic' },
  { id: 'history', name: 'One line per topic, with history' },
] as const;
export type MemoryId = (typeof MEMORIES)[number]['id'];

const SMALL = new Set('i my is the on to am a what which does did how was will in for no it has are'.split(' '));
const words = (s: string) => new Set((s.toLowerCase().match(/[a-z0-9]+/g) ?? []).filter((w) => !SMALL.has(w)));

/** What this memory answers. "?" means: it does not know. */
export function recall(id: MemoryId, q: (typeof QUESTIONS)[number]): string {
  if (id === 'last') return MESSAGES.slice(-3).find((m) => m.topic === q.topic)?.value ?? '?';
  if (id === 'search') {
    const asked = words(q.text);
    let best = 0;
    let found = '?';
    for (const m of MESSAGES) {
      const w = words(m.text);
      const score = [...asked].filter((x) => w.has(x)).length / Math.sqrt(w.size);
      if (score > best) [best, found] = [score, m.value || '?'];
    }
    return found;
  }
  const known = MESSAGES.filter((m) => m.topic === q.topic);
  if (!known.length) return '?';
  return (id === 'history' && q.first ? known[0] : known[known.length - 1]).value;
}

/** What stands in this memory after five weeks. */
export function contents(id: MemoryId): string[] {
  if (id === 'last') return MESSAGES.slice(-3).map((m) => m.text);
  if (id === 'search') return MESSAGES.map((m) => m.text);
  const topics = [...new Set(MESSAGES.map((m) => m.topic).filter(Boolean))];
  return topics.map((t) => {
    const known = MESSAGES.filter((m) => m.topic === t);
    const now = known[known.length - 1];
    if (id === 'overwrite') return `${t}: ${now.value}`;
    const before = known.slice(0, -1).map((m) => `${m.value}, from week ${m.week}`);
    return `${t}: ${now.value} (since week ${now.week}${before.length ? `; before: ${before.join('; ')}` : ''})`;
  });
}
