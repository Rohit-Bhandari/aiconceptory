// Simple least-squares line fitting for the lesson 3.1 widget.

export type Pt = [number, number];

export interface Line {
  slope: number;
  intercept: number;
}

/** The least-squares line through the points: slope = cov(x, y) / var(x). */
export function fitLine(pts: Pt[]): Line {
  const n = pts.length;
  const mx = pts.reduce((s, p) => s + p[0], 0) / n;
  const my = pts.reduce((s, p) => s + p[1], 0) / n;
  let sxy = 0;
  let sxx = 0;
  for (const [x, y] of pts) {
    sxy += (x - mx) * (y - my);
    sxx += (x - mx) ** 2;
  }
  // All x equal: no slope can be learned, so return the flat line through the mean.
  const slope = sxx > 1e-12 ? sxy / sxx : 0;
  return { slope, intercept: my - slope * mx };
}

export const predict = (l: Line, x: number) => l.slope * x + l.intercept;

export const residuals = (l: Line, pts: Pt[]) => pts.map(([x, y]) => y - predict(l, x));

/** Sum of squared residuals. */
export const sse = (l: Line, pts: Pt[]) => residuals(l, pts).reduce((s, r) => s + r * r, 0);

/** R-squared: 1 - SSE / (total sum of squares around the mean of y). */
export function rSquared(l: Line, pts: Pt[]): number {
  const my = pts.reduce((s, p) => s + p[1], 0) / pts.length;
  const sst = pts.reduce((s, p) => s + (p[1] - my) ** 2, 0);
  return sst > 0 ? 1 - sse(l, pts) / sst : 0;
}
