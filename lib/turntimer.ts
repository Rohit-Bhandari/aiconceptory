/** Times in milliseconds. Each caller speaks in pieces; `done` says whether the text up to here sounds complete. */
export type Caller = { id: string; name: string; pieces: { text: string; from: number; to: number; done: boolean }[] };
export const CALLERS: Caller[] = [
  { id: 'yes', name: 'The quick one', pieces: [{ text: 'Yes, please.', from: 0, to: 600, done: true }] },
  { id: 'think', name: 'The thinker', pieces: [{ text: 'I’d like to …', from: 0, to: 700, done: false }, { text: '… change my appointment.', from: 2100, to: 3400, done: true }] },
  { id: 'number', name: 'The one with the number', pieces: [{ text: '0172 …', from: 0, to: 900, done: false }, { text: '445 …', from: 1900, to: 2600, done: false }, { text: '19.', from: 3500, to: 4000, done: true }] },
  { id: 'wait', name: 'The one who changes her mind', pieces: [{ text: 'Cancel it, please.', from: 0, to: 1000, done: true }, { text: 'No, wait! Move it to Friday.', from: 2600, to: 4200, done: true }] },
];
export const LISTEN = 150, THINK = 350, SPEAK = 200, PATIENCE = 2000;
export type Setup = { wait: number; meaning: boolean; early: boolean };

/** When does the agent decide that it is its turn, and when does one hear it? */
export function call(c: Caller, s: Setup) {
  for (let i = 0; i < c.pieces.length; i++) {
    const p = c.pieces[i];
    const wait = s.meaning && !p.done ? PATIENCE : s.wait;
    const next = c.pieces[i + 1]?.from ?? Infinity;
    if (p.to + wait >= next) continue; // the caller goes on before the wait is over
    const ready = s.early ? Math.max(wait, LISTEN + THINK) : wait + LISTEN + THINK;
    const heard = p.to + ready + SPEAK;
    if (heard >= next) continue; // the caller goes on before a sound is heard: the answer is thrown away
    return { decided: p.to + wait, heard, gap: heard - p.to, cut: next !== Infinity, at: i };
  }
  throw new Error('nobody finishes');
}
export function summary(s: Setup) {
  const r = CALLERS.map((c) => call(c, s));
  const good = r.filter((x) => !x.cut);
  return { r, cuts: r.length - good.length, gap: good.length ? good.reduce((a, x) => a + x.gap, 0) / good.length : 0 };
}
