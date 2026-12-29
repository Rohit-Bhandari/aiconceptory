/** One evening in a small hotel: a robot is told to bring Mrs Lindqvist her glasses. Which abilities does it need? */
export const PLACES = ['in the breakfast room', 'in the library', 'on the terrace', 'in the hall', 'in the sauna'];
export const LIMIT = 18; // minutes, then she is asleep
export type Skills = { memory: boolean; check: boolean; ask: boolean };
export type Outcome = 'right' | 'wrong' | 'empty' | 'gave up';
export type Night = { outcome: Outcome; log: [number, string][] };

function chance(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function night(seed: number, { memory, check, ask }: Skills): Night {
  // What the evening is like is drawn first, so that it stays the same whatever the robot can do.
  const r = chance(seed * 7919 + 13), guesses = r() < 0.7, where = Math.floor(r() * 5), moved = r() < 0.2, note = moved ? (where + 1 + Math.floor(r() * 4)) % 5 : (r(), where);
  const log: [number, string][] = []; let t = 0;
  const end = (outcome: Outcome, text: string): Night => { log.push([t, text]); return { outcome, log }; };
  if (ask) { t += 1; log.push([t, `Asks: “The ones for reading, or for wine?” – “For reading.”`]); }
  const thing = ask || guesses ? 'the reading glasses' : 'the wine glasses', all = PLACES.map((_, i) => i);
  if (memory) log.push([t, `Its notes say: last seen ${PLACES[note]}.`]);
  let found = false;
  for (const p of memory ? [note, ...all.filter((i) => i !== note)] : all) {
    if (t + 4 > LIMIT) return end('gave up', 'Reports: “I couldn’t find them in time.”');
    t += 4; found = p === where; log.push([t, `Looks ${PLACES[p]}: ${found ? `there are ${thing}.` : 'nothing.'}`]);
    if (found) break;
  }
  for (;;) {
    if (t + 2 > LIMIT) return end('gave up', 'Reports: “I didn’t manage it in time.”');
    t += 2; const holds = r() < 0.8, notices = r() < 0.9;
    if (check && !holds && notices) { log.push([t, 'Grasps, looks: the tray is empty. Once more.']); continue; }
    log.push([t, check ? 'Grasps, looks: all is well.' : 'Grasps.']);
    return end(!holds ? 'empty' : ask || guesses ? 'right' : 'wrong', 'Reports: “Done!”');
  }
}

export function season(s: Skills, nights = 2000): Record<Outcome, number> {
  const n = { right: 0, wrong: 0, empty: 0, 'gave up': 0 };
  for (let i = 1; i <= nights; i++) n[night(i, s).outcome] += 1 / nights;
  return n;
}
