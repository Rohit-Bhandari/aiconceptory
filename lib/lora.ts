export interface ModelShape {
  name: string;
  hidden: number;
  mlp: number;
  layers: number;
  heads: number;
  kvHeads: number;
  vocab: number;
  tied: boolean;
}

export const MODELS: ModelShape[] = [
  { name: 'SmolLM2 135M', hidden: 576, mlp: 1536, layers: 30, heads: 9, kvHeads: 3, vocab: 49152, tied: true },
  { name: 'Llama 3.1 8B', hidden: 4096, mlp: 14336, layers: 32, heads: 32, kvHeads: 8, vocab: 128256, tied: false },
  { name: 'Llama 3.3 70B', hidden: 8192, mlp: 28672, layers: 80, heads: 64, kvHeads: 8, vocab: 128256, tied: false },
];

export const PLACES = ['attention: q, v', 'all attention', 'attention and MLP'] as const;
export type Place = (typeof PLACES)[number];

/** [inputs, outputs] of the linear layers in one block. */
function layers(m: ModelShape): Record<string, [number, number]> {
  const kv = (m.hidden / m.heads) * m.kvHeads;
  return { q: [m.hidden, m.hidden], k: [m.hidden, kv], v: [m.hidden, kv], o: [m.hidden, m.hidden], gate: [m.hidden, m.mlp], up: [m.hidden, m.mlp], down: [m.mlp, m.hidden] };
}

const NAMES: Record<Place, string[]> = {
  'attention: q, v': ['q', 'v'],
  'all attention': ['q', 'k', 'v', 'o'],
  'attention and MLP': ['q', 'k', 'v', 'o', 'gate', 'up', 'down'],
};

/** Weights trained by LoRA: rank x (inputs + outputs) for every chosen layer. */
export function loraWeights(m: ModelShape, place: Place, rank: number): number {
  const all = layers(m);
  return m.layers * NAMES[place].reduce((s, n) => s + rank * (all[n][0] + all[n][1]), 0);
}

export function modelWeights(m: ModelShape): { linear: number; other: number; total: number } {
  const linear = m.layers * Object.values(layers(m)).reduce((s, [i, o]) => s + i * o, 0);
  const other = m.vocab * m.hidden * (m.tied ? 1 : 2) + m.hidden * (2 * m.layers + 1); // embeddings, output layer and norms
  return { linear, other, total: linear + other };
}

export type Method = 'full' | 'LoRA' | 'QLoRA';

/** Bytes for weights, gradients and optimiser. Activations come on top and depend on batch size and text length. */
export function trainingBytes(m: ModelShape, method: Method, place: Place, rank: number): number {
  const { linear, other, total } = modelWeights(m);
  if (method === 'full') return total * (2 + 2 + 8); // 16-bit weights and gradients, two 32-bit Adam values
  const added = loraWeights(m, place, rank) * (4 + 4 + 8); // the small matrices are trained in 32 bits
  const frozen = method === 'LoRA' ? total * 2 : linear * (0.5 + 0.127 / 8) + other * 2; // NF4 with double quantisation
  return frozen + added;
}
