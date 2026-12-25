export interface CacheModel {
  name: string;
  layers: number;
  /** Heads whose keys and values are stored. */
  kvHeads: number;
  headSize: number;
  /** Number of weights. */
  weights: number;
}

/** From the published configuration files. */
export const CACHE_MODELS: CacheModel[] = [
  { name: 'Llama 2 7B', layers: 32, kvHeads: 32, headSize: 128, weights: 6_738_415_616 },
  { name: 'Llama 3.1 8B', layers: 32, kvHeads: 8, headSize: 128, weights: 8_030_261_248 },
  { name: 'Llama 3.3 70B', layers: 80, kvHeads: 8, headSize: 128, weights: 70_553_706_496 },
];

/** 2 (keys and values) x layers x stored heads x size of a head x bytes per number. */
export const bytesPerToken = (m: CacheModel, bits = 16) => (2 * m.layers * m.kvHeads * m.headSize * bits) / 8;

/** A tenth of the memory stays free for working space. */
export const RESERVE = 0.1;

export function plan(m: CacheModel, cardGB: number, tokens: number, cacheBits: number) {
  const weights = (m.weights * 2) / 1e9;
  const perText = (bytesPerToken(m, cacheBits) * tokens) / 1e9;
  const room = cardGB * (1 - RESERVE) - weights;
  const texts = Math.max(0, Math.floor(room / perText));
  return { weights, perText, room, texts, cache: texts * perText };
}
