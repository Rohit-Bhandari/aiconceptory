// Nearest-neighbour search for the EmbeddingSearch widget (lesson 6.3).
// Cosine similarity is scale-free, so embeddings are stored as int8 vectors and pixels as uint8.

export type Vec = ArrayLike<number>;

export interface Hit {
  index: number;
  score: number;
}

/** base64 string to bytes. */
export function fromBase64(b64: string): Uint8Array {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

/** Splits n * d bytes into n vectors, read as signed (int8) or unsigned (uint8). */
export function toVectors(bytes: Uint8Array, d: number, signed: boolean): Int8Array[] | Uint8Array[] {
  const n = bytes.length / d;
  if (!Number.isInteger(n)) throw new Error(`length ${bytes.length} is not a multiple of ${d}`);
  if (signed) {
    const all = new Int8Array(bytes.buffer, bytes.byteOffset, bytes.length);
    return Array.from({ length: n }, (_, i) => all.subarray(i * d, (i + 1) * d));
  }
  return Array.from({ length: n }, (_, i) => bytes.subarray(i * d, (i + 1) * d));
}

export function cosine(a: Vec, b: Vec): number {
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  if (na === 0 || nb === 0) return 0;
  return dot / Math.sqrt(na * nb);
}

/** The k gallery items most similar to the query, best first. Ties go to the lower index. */
export function topK(query: Vec, gallery: Vec[], k: number, exclude = -1): Hit[] {
  const hits: Hit[] = [];
  gallery.forEach((g, index) => {
    if (index !== exclude) hits.push({ index, score: cosine(query, g) });
  });
  hits.sort((a, b) => b.score - a.score || a.index - b.index);
  return hits.slice(0, k);
}

/** Share of the k neighbours that have the query's label. */
export function precisionAtK(hits: Hit[], labels: number[], label: number): number {
  if (hits.length === 0) return 0;
  return hits.filter((h) => labels[h.index] === label).length / hits.length;
}

/**
 * Average precision@k when every gallery item is used once as the query
 * (leave-one-out: the item itself is excluded). queries[i] is the query version of item i,
 * which may differ from gallery[i] (for example a shifted copy).
 */
export function meanPrecisionAtK(queries: Vec[], gallery: Vec[], labels: number[], k: number): number {
  let total = 0;
  queries.forEach((q, i) => {
    total += precisionAtK(topK(q, gallery, k, i), labels, labels[i]);
  });
  return total / queries.length;
}

/** Moves a size x size image dx pixels to the right (negative: left), filling with zeros. */
export function shiftImage(img: Vec, dx: number, size = 28): Uint8Array {
  const out = new Uint8Array(size * size);
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const src = c - dx;
      if (src >= 0 && src < size) out[r * size + c] = img[r * size + src];
    }
  }
  return out;
}
