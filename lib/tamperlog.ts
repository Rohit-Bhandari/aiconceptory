// Lesson 21.12: every line of the log contains the fingerprint of the line before. Which tricks does this find?
const rotr = (x: number, n: number) => (x >>> n) | (x << (32 - n));

// The constants of SHA-256 are the first 32 bits behind the point of the square and cube roots of the first primes.
const PRIMES: number[] = [];
for (let n = 2; PRIMES.length < 64; n++) if (PRIMES.every((p) => n % p)) PRIMES.push(n);
const frac = (x: number) => Math.floor((x - Math.floor(x)) * 2 ** 32) | 0;
const START = PRIMES.slice(0, 8).map((p) => frac(Math.sqrt(p)));
const K = PRIMES.map((p) => frac(Math.cbrt(p)));

export function sha256(text: string): string {
  const bytes = [...new TextEncoder().encode(text)];
  const bits = bytes.length * 8;
  bytes.push(0x80);
  while (bytes.length % 64 !== 56) bytes.push(0);
  for (let i = 7; i >= 0; i--) bytes.push(Math.floor(bits / 2 ** (8 * i)) & 0xff);
  const h = [...START];
  for (let off = 0; off < bytes.length; off += 64) {
    const w: number[] = [];
    for (let i = 0; i < 16; i++) w.push((bytes[off + 4 * i] << 24) | (bytes[off + 4 * i + 1] << 16) | (bytes[off + 4 * i + 2] << 8) | bytes[off + 4 * i + 3]);
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w.push((w[i - 16] + s0 + w[i - 7] + s1) | 0);
    }
    let [a, b, c, d, e, f, g, x] = h;
    for (let i = 0; i < 64; i++) {
      const t1 = (x + (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0;
      const t2 = ((rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
      [a, b, c, d, e, f, g, x] = [(t1 + t2) | 0, a, b, c, (d + t1) | 0, e, f, g];
    }
    [a, b, c, d, e, f, g, x].forEach((v, i) => (h[i] = (h[i] + v) | 0));
  }
  return h.map((v) => (v >>> 0).toString(16).padStart(8, '0')).join('');
}

export type Line = { text: string; print: string };
export type Trick = 'none' | 'edit' | 'rebuild' | 'cut';

const TEXTS = [
  '09:02 loan 811 v7 score 71 yes',
  '09:15 loan 812 v7 score 38 no',
  '09:40 loan 813 v7 score 64 yes',
  '10:05 loan 814 v7 score 55 yes',
  '10:31 loan 815 v7 score 29 no',
];

export function build(texts: string[]): Line[] {
  let last = 'start';
  return texts.map((text) => ({ text, print: (last = sha256(`${last}|${text}`)) }));
}

export function log(trick: Trick): Line[] {
  const real = build(TEXTS);
  const forged = TEXTS.map((t, i) => (i === 1 ? t.replace('38 no', '61 yes') : t));
  if (trick === 'edit') return real.map((l, i) => ({ ...l, text: forged[i] }));
  if (trick === 'rebuild') return build(forged);
  if (trick === 'cut') return real.slice(0, 3);
  return real;
}

/** Index of the first line that does not fit, or -1. */
export function firstBroken(lines: Line[]): number {
  let last = 'start';
  return lines.findIndex((l) => sha256(`${last}|${l.text}`) !== (last = l.print));
}

/** What somebody else wrote down in the evening: number of lines and the last fingerprint. */
export const note = () => {
  const real = log('none');
  return { count: real.length, print: real[real.length - 1].print };
};
export const matchesNote = (lines: Line[]) => lines.length === note().count && lines[lines.length - 1].print === note().print;
