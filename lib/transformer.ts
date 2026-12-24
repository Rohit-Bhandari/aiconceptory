/** Position encodings and size arithmetic for Transformers. Checked against PyTorch and the transformers library in tests/transformer.test.tsx. */

/** Sinusoidal encoding of one position (Vaswani and colleagues, 2017). */
export function sinusoidal(pos: number, d: number, base = 10000): number[] {
  return Array.from({ length: d }, (_, i) => {
    const angle = pos / base ** ((2 * Math.floor(i / 2)) / d);
    return i % 2 ? Math.cos(angle) : Math.sin(angle);
  });
}

/** Rotation speed of each pair of dimensions, in radians per position. */
export function ropeSpeeds(d: number, base = 10000): number[] {
  return Array.from({ length: d / 2 }, (_, i) => base ** ((-2 * i) / d));
}

/** Rotates the pairs (x0, x1), (x2, x3), ... by pos × speed. */
export function applyRope(x: number[], pos: number, base = 10000): number[] {
  return ropeSpeeds(x.length, base).flatMap((s, i) => {
    const [a, b] = [x[2 * i], x[2 * i + 1]];
    const [c, n] = [Math.cos(pos * s), Math.sin(pos * s)];
    return [a * c - b * n, a * n + b * c];
  });
}

export const dot = (a: number[], b: number[]) => a.reduce((s, x, i) => s + x * b[i], 0);

export interface TransformerConfig {
  vocab: number;
  d: number;
  layers: number;
  /** Encoder layers; when above 0 the `layers` decoder layers also have cross-attention. */
  encoder: number;
  heads: number;
  /** Key/value heads; fewer than `heads` means grouped-query attention. */
  kvHeads: number;
  dff: number;
  /** SwiGLU-style feed-forward block: three weight matrices instead of two. */
  gated: boolean;
  bias: boolean;
  /** Numbers per norm: 2d for LayerNorm (scale and shift), d for RMSNorm. */
  rmsNorm: boolean;
  /** Learned position embeddings (0 for sinusoidal or RoPE). */
  learnedPositions: number;
  /** A norm after the last layer, as in pre-norm models. */
  finalNorm: boolean;
  /** The output layer reuses the token embedding. */
  tied: boolean;
}

export interface ParamCount {
  embeddings: number;
  attention: number;
  feedForward: number;
  norms: number;
  output: number;
  total: number;
}

export function countParams(c: TransformerConfig): ParamCount {
  const b = c.bias ? 1 : 0;
  const kv = (c.d / c.heads) * c.kvHeads;
  const att = 2 * (c.d * c.d + b * c.d) + 2 * (c.d * kv + b * kv);
  const ff = c.gated ? 3 * c.d * c.dff + b * (2 * c.dff + c.d) : 2 * c.d * c.dff + b * (c.dff + c.d);
  const norm = c.rmsNorm ? c.d : 2 * c.d;
  const cross = c.encoder > 0;
  const embeddings = c.vocab * c.d + c.learnedPositions * c.d;
  const attentionTotal = (c.encoder + c.layers * (cross ? 2 : 1)) * att;
  const feedForward = (c.encoder + c.layers) * ff;
  const norms = (c.encoder * 2 + c.layers * (cross ? 3 : 2) + (c.finalNorm ? 1 : 0)) * norm;
  const output = c.tied ? 0 : c.vocab * c.d;
  return { embeddings, attention: attentionTotal, feedForward, norms, output, total: embeddings + attentionTotal + feedForward + norms + output };
}

/**
 * Floating-point operations (2 per multiply-add) of one forward pass over T tokens without a cache.
 * `weights` is work done with the model's weight matrices, `scores` is q·k and the weighted sum of values.
 * For an encoder-decoder, both sides have T tokens. Norms, activations and softmax are left out, as in PyTorch's counter.
 */
export function countFlops(c: TransformerConfig, T: number): { weights: number; scores: number; total: number } {
  const p = countParams({ ...c, bias: false });
  const weights = 2 * T * (p.attention + p.feedForward + c.vocab * c.d);
  const attentions = c.encoder + c.layers * (c.encoder > 0 ? 2 : 1);
  const scores = 4 * attentions * T * T * c.d;
  return { weights, scores, total: weights + scores };
}

const gpt = { encoder: 0, gated: false, bias: true, rmsNorm: false, finalNorm: true, tied: true, vocab: 50257 };
const llama = { encoder: 0, gated: true, bias: false, rmsNorm: true, finalNorm: true, tied: false, learnedPositions: 0 };

export const MODELS: { id: string; name: string; config: TransformerConfig }[] = [
  {
    id: 'original',
    name: 'Original Transformer, base (2017)',
    config: { vocab: 37000, d: 512, layers: 6, encoder: 6, heads: 8, kvHeads: 8, dff: 2048, gated: false, bias: true, rmsNorm: false, learnedPositions: 0, finalNorm: false, tied: true },
  },
  { id: 'gpt2', name: 'GPT-2 small (2019)', config: { ...gpt, d: 768, layers: 12, heads: 12, kvHeads: 12, dff: 3072, learnedPositions: 1024 } },
  { id: 'gpt2-xl', name: 'GPT-2 XL (2019)', config: { ...gpt, d: 1600, layers: 48, heads: 25, kvHeads: 25, dff: 6400, learnedPositions: 1024 } },
  { id: 'gpt3', name: 'GPT-3 175B (2020)', config: { ...gpt, d: 12288, layers: 96, heads: 96, kvHeads: 96, dff: 49152, learnedPositions: 2048 } },
  { id: 'llama2-7b', name: 'Llama 2 7B (2023)', config: { ...llama, vocab: 32000, d: 4096, layers: 32, heads: 32, kvHeads: 32, dff: 11008 } },
  { id: 'llama3-8b', name: 'Llama 3 8B (2024)', config: { ...llama, vocab: 128256, d: 4096, layers: 32, heads: 32, kvHeads: 8, dff: 14336 } },
];
