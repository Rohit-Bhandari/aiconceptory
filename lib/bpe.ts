// Byte-pair encoding for the BpeStepper widget (lesson 7.1). It reproduces the Hugging Face `tokenizers`
// BpeTrainer with a Whitespace pre-tokenizer and end_of_word_suffix "</w>":
// - words are split by the pattern \w+|[^\w\s]+ and counted;
// - the starting vocabulary is every character (sorted by code point), then every word-final character with the
//   suffix (sorted), then one new token per merge, in that order;
// - each step merges the most frequent adjacent pair; ties go to the pair whose token ids are smallest.
// One difference: the library numbers word-final tokens in hash-map order, which changes from run to run, so it
// can break a tie between two such tokens differently each time. Here they are sorted, which is deterministic.
// Checked against tokenizers 0.23 in tests/bpe.test.tsx, on the merges five library runs agree on.

export const SUFFIX = '</w>';

export interface BpeStep {
  pair: [string, string];
  count: number;
  /** Every pair count before this merge, most frequent first (ties as the trainer breaks them). */
  candidates: { pair: [string, string]; count: number }[];
}

export interface BpeState {
  /** Distinct words with their counts, in first-seen order. */
  words: { word: string; count: number; pieces: string[] }[];
  vocab: string[];
  merges: BpeStep[];
}

export function preTokenize(text: string): string[] {
  return text.match(/[\p{L}\p{N}\p{M}_]+|[^\p{L}\p{N}\p{M}_\s]+/gu) ?? [];
}

function initial(text: string): { words: BpeState['words']; ids: Map<string, number>; vocab: string[] } {
  const counts = new Map<string, number>();
  for (const w of preTokenize(text)) counts.set(w, (counts.get(w) ?? 0) + 1);
  const words = [...counts].map(([word, count]) => {
    const chars = [...word];
    const pieces = [...chars.slice(0, -1), chars[chars.length - 1] + SUFFIX];
    return { word, count, pieces };
  });
  const cmp = (a: string, b: string) => {
    const x = [...a].map((c) => c.codePointAt(0)!);
    const y = [...b].map((c) => c.codePointAt(0)!);
    for (let i = 0; i < Math.min(x.length, y.length); i++) if (x[i] !== y[i]) return x[i] - y[i];
    return x.length - y.length;
  };
  const chars = [...new Set(words.flatMap((w) => [...w.word]))].sort(cmp);
  const finals = [...new Set(words.map((w) => w.pieces[w.pieces.length - 1]))].sort(cmp);
  const vocab = [...chars, ...finals];
  const ids = new Map(vocab.map((t, i) => [t, i]));
  return { words, ids, vocab };
}

function pairCounts(words: BpeState['words']): Map<string, { pair: [string, string]; count: number }> {
  const m = new Map<string, { pair: [string, string]; count: number }>();
  for (const { pieces, count } of words) {
    for (let i = 0; i + 1 < pieces.length; i++) {
      const key = pieces[i] + '\u0000' + pieces[i + 1];
      const e = m.get(key);
      if (e) e.count += count;
      else m.set(key, { pair: [pieces[i], pieces[i + 1]], count });
    }
  }
  return m;
}

/** Trains up to maxMerges merges (fewer if every word becomes a single token). */
export function trainBpe(text: string, maxMerges: number): BpeState {
  const { words, ids, vocab } = initial(text);
  const merges: BpeStep[] = [];
  while (merges.length < maxMerges) {
    const all = [...pairCounts(words).values()];
    if (all.length === 0) break;
    all.sort((a, b) => b.count - a.count || ids.get(a.pair[0])! - ids.get(b.pair[0])! || ids.get(a.pair[1])! - ids.get(b.pair[1])!);
    const best = all[0];
    merges.push({ pair: best.pair, count: best.count, candidates: all.slice(0, 8) });
    const merged = best.pair[0] + best.pair[1];
    if (!ids.has(merged)) {
      ids.set(merged, vocab.length);
      vocab.push(merged);
    }
    for (const w of words) w.pieces = applyMerge(w.pieces, best.pair);
  }
  return { words, vocab, merges };
}

export function applyMerge(pieces: string[], [a, b]: [string, string]): string[] {
  const out: string[] = [];
  for (let i = 0; i < pieces.length; i++) {
    if (i + 1 < pieces.length && pieces[i] === a && pieces[i + 1] === b) {
      out.push(a + b);
      i++;
    } else out.push(pieces[i]);
  }
  return out;
}

/**
 * Tokenises new text with learned merges, as a trained BPE model does: start from characters and keep applying
 * the earliest-learned merge that is present, until none applies. Characters never seen in training stay alone
 * (a real model would map them to an unknown token, or to bytes in byte-level BPE).
 */
export function encodeWord(word: string, merges: [string, string][]): string[] {
  const chars = [...word];
  if (chars.length === 0) return [];
  let pieces = [...chars.slice(0, -1), chars[chars.length - 1] + SUFFIX];
  const rank = new Map(merges.map(([a, b], i) => [a + '\u0000' + b, i]));
  for (;;) {
    let best = -1;
    let bestRank = Infinity;
    for (let i = 0; i + 1 < pieces.length; i++) {
      const r = rank.get(pieces[i] + '\u0000' + pieces[i + 1]);
      if (r !== undefined && r < bestRank) {
        bestRank = r;
        best = i;
      }
    }
    if (best < 0) return pieces;
    pieces = applyMerge(pieces, [pieces[best], pieces[best + 1]]);
  }
}

export function encode(text: string, merges: [string, string][]): string[] {
  return preTokenize(text).flatMap((w) => encodeWord(w, merges));
}
