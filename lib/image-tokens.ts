/** How many tokens a picture becomes under four published rules. */

/** Anthropic's published rule: the largest size that keeps the shape and fits both limits, then one token per 28 x 28 pixels. */
export function claudeTokens(width: number, height: number, maxEdge = 2576, maxTokens = 4784): { width: number; height: number; tokens: number } {
  const count = (w: number, h: number) => Math.ceil(w / 28) * Math.ceil(h / 28);
  const fits = (w: number, h: number) => Math.ceil(w / 28) * 28 <= maxEdge && Math.ceil(h / 28) * 28 <= maxEdge && count(w, h) <= maxTokens;
  if (fits(width, height)) return { width, height, tokens: count(width, height) };
  if (height > width) {
    const r = claudeTokens(height, width, maxEdge, maxTokens);
    return { width: r.height, height: r.width, tokens: r.tokens };
  }
  const ratio = width / height;
  const other = (w: number) => Math.max(pyRound(w / ratio), 1);
  let lo = 1;
  let hi = width;
  while (lo + 1 < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (fits(mid, other(mid))) lo = mid;
    else hi = mid;
  }
  return { width: lo, height: other(lo), tokens: count(lo, other(lo)) };
}

/** Python rounds halves to the even number. */
export function pyRound(x: number): number {
  const f = Math.floor(x);
  if (x - f !== 0.5) return Math.round(x);
  return f % 2 === 0 ? f : f + 1;
}

/** Qwen3-VL: sides rounded to multiples of 32, one token per 32 x 32 pixels, between 65,536 and 16,777,216 pixels. */
export function qwenTokens(width: number, height: number, unit = 32, min = 65536, max = 16777216): { width: number; height: number; tokens: number } {
  let h = pyRound(height / unit) * unit;
  let w = pyRound(width / unit) * unit;
  if (h * w > max) {
    const b = Math.sqrt((height * width) / max);
    h = Math.max(unit, Math.floor(height / b / unit) * unit);
    w = Math.max(unit, Math.floor(width / b / unit) * unit);
  } else if (h * w < min) {
    const b = Math.sqrt(min / (height * width));
    h = Math.ceil((height * b) / unit) * unit;
    w = Math.ceil((width * b) / unit) * unit;
  }
  return { width: w, height: h, tokens: (h * w) / (unit * unit) };
}

/** SmolVLM with tiles: long side scaled to 2,048, cut into 512 x 512 pieces, 64 tokens each, plus one small overview. */
export function smolTokens(width: number, height: number): { columns: number; rows: number; tokens: number } {
  const long = Math.max(width, height);
  const side = (x: number) => Math.max(1, Math.ceil(((x / long) * 2048) / 512 - 1e-9));
  const [columns, rows] = [side(width), side(height)];
  return { columns, rows, tokens: (columns * rows + 1) * 64 };
}

/** LLaVA-1.5: every picture becomes 336 x 336 pixels and 24 x 24 patches. */
export const LLAVA_TOKENS = 576;
