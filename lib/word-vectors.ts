// Static word vectors (GloVe, stored as int8 per word) and BERT context similarities for the WordVectors widget
// (lesson 7.2). Cosine similarity is scale-free, so each stored vector can have its own int8 scale.

import { fromBase64 } from './embed-search';

export interface ContextWord {
  senses: string[];
  sentences: string[];
  sims: number[][][]; // [layer][i][j] cosine similarity of the word's vector in sentences i and j
}

export interface WordVectorData {
  source: string;
  words: string[];
  dim: number;
  vectors: string;
  contexts: Record<string, ContextWord>;
  contextModel: string;
}

export interface Scored {
  word: string;
  score: number;
}

export class WordSpace {
  readonly words: string[];
  private readonly unit: Float64Array[];
  private readonly index: Map<string, number>;

  constructor(data: Pick<WordVectorData, 'words' | 'dim' | 'vectors'>) {
    const bytes = fromBase64(data.vectors);
    const q = new Int8Array(bytes.buffer, bytes.byteOffset, bytes.length);
    this.words = data.words;
    this.index = new Map(data.words.map((w, i) => [w, i]));
    this.unit = data.words.map((_, i) => {
      const v = new Float64Array(data.dim);
      let n = 0;
      for (let d = 0; d < data.dim; d++) {
        v[d] = q[i * data.dim + d];
        n += v[d] * v[d];
      }
      n = Math.sqrt(n);
      for (let d = 0; d < data.dim; d++) v[d] /= n;
      return v;
    });
  }

  has(word: string): boolean {
    return this.index.has(word);
  }

  private rank(query: Float64Array, exclude: Set<number>, k: number): Scored[] {
    const out: { i: number; s: number }[] = [];
    this.unit.forEach((v, i) => {
      if (exclude.has(i)) return;
      let s = 0;
      for (let d = 0; d < v.length; d++) s += v[d] * query[d];
      out.push({ i, s });
    });
    out.sort((a, b) => b.s - a.s || a.i - b.i);
    return out.slice(0, k).map(({ i, s }) => ({ word: this.words[i], score: s }));
  }

  neighbours(word: string, k = 8): Scored[] {
    const i = this.index.get(word);
    if (i === undefined) return [];
    return this.rank(this.unit[i], new Set([i]), k);
  }

  /** a is to b as c is to ?: the words nearest to b − a + c, leaving out a, b and c. */
  analogy(a: string, b: string, c: string, k = 5): Scored[] {
    const ids = [a, b, c].map((w) => this.index.get(w));
    if (ids.some((i) => i === undefined)) return [];
    const [ia, ib, ic] = ids as number[];
    const q = new Float64Array(this.unit[0].length);
    let n = 0;
    for (let d = 0; d < q.length; d++) {
      q[d] = this.unit[ib][d] - this.unit[ia][d] + this.unit[ic][d];
      n += q[d] * q[d];
    }
    n = Math.sqrt(n);
    for (let d = 0; d < q.length; d++) q[d] /= n;
    return this.rank(q, new Set([ia, ib, ic]), k);
  }
}

/** Mean similarity of pairs with the same sense and with different senses, at one layer. */
export function senseGap(c: ContextWord, layer: number): { same: number; different: number } {
  let same = 0;
  let ns = 0;
  let diff = 0;
  let nd = 0;
  const m = c.sims[layer];
  for (let i = 0; i < m.length; i++) {
    for (let j = i + 1; j < m.length; j++) {
      if (c.senses[i] === c.senses[j]) {
        same += m[i][j];
        ns++;
      } else {
        diff += m[i][j];
        nd++;
      }
    }
  }
  return { same: same / ns, different: diff / nd };
}
