// NumPy's broadcasting rule, for the interactive explorer in lesson 0.2.
// Shapes are compared from the rightmost dimension. Two sizes are compatible when they are equal
// or one of them is 1; a missing dimension counts as 1.
// Source: https://numpy.org/doc/stable/user/basics.broadcasting.html

export type Shape = number[];

/** Why a dimension got its result size. */
export type Rule = 'same' | 'a-is-1' | 'b-is-1' | 'a-missing' | 'b-missing' | 'clash';

export interface Row {
  a: number | null;
  b: number | null;
  /** null when this dimension clashes. */
  result: number | null;
  rule: Rule;
}

export interface BroadcastResult {
  ok: boolean;
  /** Present when ok. */
  shape?: Shape;
  /** NumPy's error text when not ok. */
  message?: string;
  /** One row per dimension, left to right, aligned on the right. */
  rows: Row[];
}

const MAX_DIMS = 6;
const MAX_SIZE = 100_000;

/** Reads "3, 4", "(3,4)", "(3,)", "3x4" or "3 4". Empty or "()" is a scalar. Returns null if invalid. */
export function parseShape(text: string): Shape | null {
  const inner = text.trim().replace(/^\(/, '').replace(/\)$/, '').trim();
  if (inner === '') return [];
  const parts = inner.split(/[\s,x×]+/).filter((p) => p !== '');
  if (parts.length === 0 || parts.length > MAX_DIMS) return null;
  const dims: number[] = [];
  for (const p of parts) {
    if (!/^\d+$/.test(p)) return null;
    const n = Number(p);
    if (n > MAX_SIZE) return null;
    dims.push(n);
  }
  return dims;
}

/** Formats a shape as NumPy prints it: (3,4), (3,) or (). */
export function formatShape(shape: Shape): string {
  if (shape.length === 1) return `(${shape[0]},)`;
  return `(${shape.join(',')})`;
}

export function broadcast(a: Shape, b: Shape): BroadcastResult {
  const n = Math.max(a.length, b.length);
  const rows: Row[] = [];
  let ok = true;
  for (let i = 0; i < n; i++) {
    // i counts dimensions from the left of the longer shape.
    const da = a[a.length - n + i] ?? null;
    const db = b[b.length - n + i] ?? null;
    let row: Row;
    if (da === null) row = { a: null, b: db, result: db, rule: 'a-missing' };
    else if (db === null) row = { a: da, b: null, result: da, rule: 'b-missing' };
    else if (da === db) row = { a: da, b: db, result: da, rule: 'same' };
    else if (da === 1) row = { a: da, b: db, result: db, rule: 'a-is-1' };
    else if (db === 1) row = { a: da, b: db, result: da, rule: 'b-is-1' };
    else {
      row = { a: da, b: db, result: null, rule: 'clash' };
      ok = false;
    }
    rows.push(row);
  }
  if (!ok) {
    return {
      ok: false,
      rows,
      message: `operands could not be broadcast together with shapes ${formatShape(a)} ${formatShape(b)}`,
    };
  }
  return { ok: true, shape: rows.map((r) => r.result as number), rows };
}
