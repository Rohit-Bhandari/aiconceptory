// Lesson 16.2: how a context window of 200,000 tokens fills, step by step. All numbers in units of 100 tokens.
export const WINDOW = 2000;
const RESERVE = 200; // room for the answer
const RULES = 50;
const CALL = 5; // one thought and one call
const NOTE = 1; // "old result removed"
const KEEP = 10; // results that stay word for word
const SUMMARY = 50;
export type Strategy = 'keep' | 'clear' | 'compact';

export function fill(tools: number, result: number, steps: number, strategy: Strategy) {
  const fixed = RULES + tools;
  let summary = 0;
  let calls = 0;
  let results: number[] = [];
  let read = 0;
  let compactions = 0;
  const used: number[] = [];
  for (let step = 1; step <= steps; step++) {
    let size = fixed + summary + calls * CALL + results.reduce((a, b) => a + b, 0);
    if (strategy === 'compact' && size > 1600) {
      summary = SUMMARY;
      calls = 0;
      results = [];
      compactions += 1;
      size = fixed + summary;
    }
    if (size > WINDOW - RESERVE) return { fullAt: step, read, used, compactions };
    used.push(size);
    read += size; // everything is read again in each step
    calls += 1;
    results.push(result);
    if (strategy === 'clear' && results.length > KEEP) results[results.length - KEEP - 1] = NOTE;
  }
  return { fullAt: 0, read, used, compactions };
}
