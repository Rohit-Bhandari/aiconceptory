// Lesson 20.6: two groups, one limit each. Three meanings of "fair", exact from normal curves.
export const SHARE = { a: 0.6, b: 0.3 }; // how many applicants are really suited
const SUITED = 65;
const OTHERS = 45;
const SPREAD = 12;

// Normal distribution, P(X > t), with the error function by its series (exact enough for these ranges).
function above(t: number, mean: number): number {
  const z = (t - mean) / (SPREAD * Math.SQRT2);
  let term = z;
  let sum = z;
  for (let n = 1; n < 80; n++) {
    term *= (-z * z) / n;
    sum += term / (2 * n + 1);
  }
  return 0.5 - sum / Math.sqrt(Math.PI);
}

export function group(limit: number, share: number) {
  const found = above(limit, SUITED);
  const chosen = share * found + (1 - share) * above(limit, OTHERS);
  return { chosen, found, right: (share * found) / chosen };
}

export const MEANINGS = [
  { id: 'chosen', label: 'Invited, of all applicants' },
  { id: 'found', label: 'Invited, of the suited ones' },
  { id: 'right', label: 'Suited, of the invited ones' },
] as const;

export function fairs(limitA: number, limitB: number) {
  const a = group(limitA, SHARE.a);
  const b = group(limitB, SHARE.b);
  return MEANINGS.map((m) => {
    const [x, y] = [a[m.id], b[m.id]];
    return { ...m, a: x, b: y, ok: Math.min(x, y) / Math.max(x, y) >= 0.8 };
  });
}
