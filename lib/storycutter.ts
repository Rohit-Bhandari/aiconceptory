/** An answer that is far too long. Cut it until the person opposite can write down what they need. */
export type Kind = 'context' | 'action' | 'result' | 'learned' | 'filler';
export type Line = { id: string; kind: Kind; text: string; mine?: string; note?: number };
export const NOTES = ['What was at stake', 'How the cause was found', 'How the damage was stopped', 'What keeps it from happening again', 'What was learned'];
export const LINES: Line[] = [
  { id: 'who', kind: 'context', text: 'We plan the lunches for 40 school canteens.' },
  { id: 'stack', kind: 'context', text: 'The company was founded in 2009, and our data platform has three layers, a message queue and a job that runs every night at two.' },
  { id: 'model', kind: 'context', text: 'A model that I had built tells each kitchen how many meals to cook.' },
  { id: 'team', kind: 'context', text: 'There were six of us, two of them in another office, and our manager had only just started, so it was all a bit difficult.' },
  { id: 'call', kind: 'context', text: 'One Tuesday, a cook rang. For the third day running, there hadn’t been enough food.' },
  { id: 'cause', kind: 'action', text: 'We looked into it.', mine: 'I compared what the model received with what the schools had entered. The number of absent children was suddenly a percentage.', note: 1 },
  { id: 'blame', kind: 'filler', text: 'It wasn’t really our fault, because the school software had been updated and nobody had told us.' },
  { id: 'stop', kind: 'action', text: 'We fixed it quickly.', mine: 'Within the hour, I set all 40 kitchens back to last week’s numbers. Then I rang the 14 schools that were affected.', note: 2 },
  { id: 'damage', kind: 'result', text: 'It had gone on for nine days, and about 2,300 lunches were missing.', note: 0 },
  { id: 'guard', kind: 'action', text: 'After that, we improved the monitoring.', mine: 'I built a check. If an input suddenly looks different from last month, the kitchen gets last week’s number, and I get a call.', note: 3 },
  { id: 'since', kind: 'result', text: 'It has gone off three times since. No child noticed.' },
  { id: 'lesson', kind: 'learned', text: 'I had only watched the model’s error, and that arrives a week late. Today, I watch what goes in first.', note: 4 },
  { id: 'happy', kind: 'filler', text: 'So in the end, everything went well and everybody was very satisfied.' },
];
export const WORDS_PER_SECOND = 2.5;
export const LIMIT = 60;
export const seconds = (text: string) => text.split(/\s+/).length / WORDS_PER_SECOND;
export type Edit = Record<string, 'keep' | 'mine' | 'cut'>;
export const said = (l: Line, e: Edit) => (e[l.id] === 'cut' ? '' : e[l.id] === 'mine' && l.mine ? l.mine : l.text);
export function review(e: Edit) {
  const kept = LINES.filter((l) => e[l.id] !== 'cut'), time = (ls: Line[]) => ls.reduce((s, l) => s + seconds(said(l, e)), 0), total = time(kept);
  const share = (k: Kind) => (total ? time(kept.filter((l) => l.kind === k)) / total : 0);
  // a sentence only counts if it says what was done; "we looked into it" gives nothing to write down
  const notes = NOTES.map((_, i) => kept.some((l) => l.note === i && (!l.mine || e[l.id] === 'mine')));
  return { total, context: share('context'), action: share('action'), result: share('result'), learned: share('learned'), filler: share('filler'), notes, noted: notes.filter(Boolean).length };
}
