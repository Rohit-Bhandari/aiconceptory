// Lesson 17.3: the life of an A2A task, between a publisher (client) and a printer (server).
export type State = 'submitted' | 'working' | 'input-required' | 'completed' | 'canceled' | 'rejected' | 'failed';
export type Action = 'order' | 'message' | 'cancel' | 'start' | 'ask' | 'finish' | 'reject' | 'fail';
export interface Desk {
  tasks: State[]; // all of them belong to the same conversation (contextId)
  log: { who: 'publisher' | 'printer'; text: string; error?: boolean }[];
}

export const EMPTY: Desk = { tasks: [], log: [] };
const FINAL: State[] = ['completed', 'canceled', 'rejected', 'failed'];
export const isFinal = (s: State | undefined) => !!s && FINAL.includes(s);

const SERVER: Partial<Record<Action, { from: State[]; to: State; text: string }>> = {
  start: { from: ['submitted'], to: 'working', text: 'We are working on it.' },
  ask: { from: ['submitted', 'working'], to: 'input-required', text: 'Matt or glossy cover?' },
  finish: { from: ['working'], to: 'completed', text: 'Finished. The delivery note is attached.' },
  reject: { from: ['submitted'], to: 'rejected', text: 'We do not print this format.' },
  fail: { from: ['working'], to: 'failed', text: 'The machine broke down.' },
};

/** Can this side do it now? The client may always try, and then gets an error. */
export function allowed(desk: Desk, action: Action): boolean {
  const now = desk.tasks.at(-1);
  if (action === 'order') return !now || isFinal(now);
  if (action === 'message' || action === 'cancel') return !!now;
  return !!now && SERVER[action]!.from.includes(now);
}

export function act(desk: Desk, action: Action): Desk {
  if (!allowed(desk, action)) return desk;
  const tasks = [...desk.tasks];
  const log = [...desk.log];
  const last = tasks.length - 1;
  const now = tasks[last];
  if (action === 'order') {
    tasks.push('submitted');
    log.push({ who: 'publisher', text: tasks.length === 1 ? 'Please print 2,000 garden books.' : 'A new order, please. It belongs to the last one.' });
  } else if (action === 'message') {
    log.push({ who: 'publisher', text: now === 'input-required' ? 'Matt, please.' : 'And please hurry.' });
    if (isFinal(now)) log.push({ who: 'printer', text: 'Error: this task is closed. Please begin a new one.', error: true });
    else if (now === 'input-required') tasks[last] = 'working';
  } else if (action === 'cancel') {
    log.push({ who: 'publisher', text: 'Please stop.' });
    if (isFinal(now)) log.push({ who: 'printer', text: 'Error: this task cannot be cancelled any more.', error: true });
    else tasks[last] = 'canceled';
  } else {
    const step = SERVER[action]!;
    tasks[last] = step.to;
    log.push({ who: 'printer', text: step.text });
  }
  return { tasks, log };
}
