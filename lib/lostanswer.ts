// Lesson 15.4: a loan is ordered, the answer gets lost. Was it made or not?
export const STRATEGIES = [
  { id: 'again', name: 'Simply try again' },
  { id: 'stop', name: 'Give up and say "failed"' },
  { id: 'late', name: 'Try again, with a key only now' },
  { id: 'key', name: 'Same key in both calls' },
  { id: 'look', name: 'Look first, then decide' },
] as const;
export type StrategyId = (typeof STRATEGIES)[number]['id'];

/** A small server. It remembers keys, and repeats the old answer for a known key. */
class Server {
  loans = 0;
  private keys = new Set<string>();
  lend(key?: string) {
    if (key && this.keys.has(key)) return;
    if (key) this.keys.add(key);
    this.loans += 1;
  }
}

/** `arrived`: did the first order reach the server before the answer got lost? */
export function play(id: StrategyId, arrived: boolean) {
  const server = new Server();
  const log: string[] = [];
  const first = id === 'key' ? 'A7' : undefined;
  if (arrived) server.lend(first);
  log.push(`lend("violin"${first ? ', key A7' : ''}) → timeout`);
  if (id === 'stop') return { loans: server.loans, told: 0, log };
  if (id === 'look') {
    log.push(`show_loans() → ${server.loans ? 'violin' : 'nothing'}`);
    if (!server.loans) {
      server.lend();
      log.push('lend("violin") → done');
    }
  } else {
    const second = id === 'again' ? undefined : 'A7';
    server.lend(second);
    log.push(`lend("violin"${second ? ', key A7' : ''}) → done`);
  }
  return { loans: server.loans, told: 1, log };
}
