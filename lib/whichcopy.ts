// Lesson 18.1: two copies of a server behind a distributor, with the old and the new MCP version.
export type Proto = 'old' | 'new';
export type Step = 'c' | 'A' | 'B'; // a call, or a restart of a copy
export interface Row {
  step: Step;
  copy?: 'A' | 'B';
  ok?: boolean;
}

export function play(proto: Proto, sticky: boolean, steps: Step[]): Row[] {
  // Old: the greeting goes to copy A, and only copy A remembers the client.
  let remembers = proto === 'old';
  let turn = proto === 'old' ? 1 : 0;
  return steps.map((step) => {
    if (step !== 'c') {
      if (step === 'A') remembers = false;
      return { step };
    }
    const copy = proto === 'old' && sticky ? 'A' : turn % 2 === 0 ? 'A' : 'B';
    turn += 1;
    return { step, copy, ok: proto === 'new' || (copy === 'A' && remembers) };
  });
}
