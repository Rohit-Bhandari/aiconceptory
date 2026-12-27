// Lesson 17.2: the same conversation with four arrangements. Counts every call to a model.
export type Topic = 'course' | 'bill';
export type Way = 'one' | 'router' | 'supervisor' | 'handoff';
export interface Call {
  who: string;
  what: string;
  row: number; // calls in the same row run at the same time
  toCustomer: boolean;
}
export interface Turn {
  topics: Topic[];
  calls: Call[];
  wait: number; // how many calls the customer waits for, one after the other
}

export const WAYS: { id: Way; name: string }[] = [
  { id: 'one', name: 'One agent' },
  { id: 'router', name: 'Router' },
  { id: 'supervisor', name: 'Supervisor' },
  { id: 'handoff', name: 'Handoff' },
];
export const TALKS: { id: string; name: string; says: string[]; turns: Topic[][] }[] = [
  { id: 'single', name: 'One question', says: ['Please book Lena into the course on Saturday.'], turns: [['course']] },
  { id: 'again', name: 'And once more', says: ['Please book Lena into the course on Saturday.', 'And her brother Tom too, please.'], turns: [['course'], ['course']] },
  { id: 'both', name: 'Two at once', says: ['Please book Lena into the course. And why did you charge me twice?'], turns: [['course', 'bill']] },
  { id: 'change', name: 'New topic', says: ['Please book Lena into the course on Saturday.', 'By the way, why did you charge me twice?'], turns: [['course'], ['bill']] },
];
const AGENT: Record<Topic, string> = { course: 'Courses', bill: 'Invoices' };
const TOOL: Record<Topic, string> = { course: 'uses the course calendar', bill: 'looks at the payments' };

export function play(way: Way, turns: Topic[][]): Turn[] {
  let active = 'Reception'; // only the handoff remembers who is speaking
  return turns.map((topics) => {
    const calls: Call[] = [];
    const add = (who: string, what: string, row: number, toCustomer = false) => calls.push({ who, what, row, toCustomer });
    if (way === 'one') {
      add('Agent', topics.map((t) => TOOL[t]).join(', and '), 0);
      add('Agent', 'answers', 1, true);
    } else if (way === 'handoff') {
      let row = 0;
      for (const t of topics) {
        if (active !== AGENT[t]) add(active, `hands over to ${AGENT[t]}`, row++);
        active = AGENT[t];
        add(active, TOOL[t], row++);
      }
      add(active, 'answers', row, true);
    } else {
      const boss = way === 'router' ? 'Router' : 'Supervisor';
      const join = way === 'supervisor' || topics.length > 1;
      add(boss, `sends it to ${topics.map((t) => AGENT[t]).join(' and ')}`, 0);
      for (const t of topics) {
        add(AGENT[t], TOOL[t], 1);
        add(AGENT[t], join ? `reports to the ${boss.toLowerCase()}` : 'answers', 2, !join);
      }
      if (join) add(boss, 'answers', 3, true);
    }
    return { topics, calls, wait: Math.max(...calls.map((c) => c.row)) + 1 };
  });
}
export const total = (turns: Turn[]) => turns.reduce((n, t) => n + t.calls.length, 0);
export const waits = (turns: Turn[]) => turns.reduce((n, t) => n + t.wait, 0);
