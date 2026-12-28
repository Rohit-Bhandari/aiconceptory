'use client';

import { useState } from 'react';
import { START, year, type Compare } from '@/lib/slowslide';

const RULES: { id: Compare; label: string }[] = [
  { id: 'previous', label: 'with the version before' },
  { id: 'start', label: 'with the version from January (fixed point)' },
];
const TOLERANCES = [0, 10, 20, 30];
const x = (i: number) => 26 + i * 25;
const y = (q: number) => 10 + (91 - q) * 16;

export function SlowSlide() {
  const [compare, setCompare] = useState<Compare>('previous');
  const [tolerance, setTolerance] = useState(20);
  const releases = year(compare, tolerance);
  const end = releases[releases.length - 1].quality;
  const stopped = releases.filter((r) => !r.let);
  const goodStopped = stopped.filter((r) => r.real > 0).length;
  const lost = START / 10 - end;
  const points = [START / 10, ...releases.map((r) => r.quality)];

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <fieldset className="m-0 border-0 p-0">
        <legend className="font-medium">The gate compares each release …</legend>
        <div className="mt-2 space-y-1 text-xs">
          {RULES.map((r) => (
            <label key={r.id} className="flex items-start gap-2">
              <input type="radio" name="compare" className="mt-0.5" checked={compare === r.id} onChange={() => setCompare(r.id)} />
              {r.label}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className="m-0 mt-4 border-0 p-0">
        <legend className="font-medium">… and stops it if it is worse by more than</legend>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
          {TOLERANCES.map((t) => (
            <label key={t} className="flex items-center gap-2">
              <input type="radio" name="tolerance" checked={tolerance === t} onChange={() => setTolerance(t)} />
              {t / 10} points
            </label>
          ))}
        </div>
      </fieldset>
      <svg viewBox="0 0 345 126" className="mt-4 w-full" role="img" aria-label={`Real quality after each of 12 releases, from 90.0% to ${end.toFixed(1)}%`}>
        {[90, 88, 86, 84].map((q) => (
          <g key={q}>
            <line x1={24} x2={330} y1={y(q)} y2={y(q)} className="stroke-fd-border" strokeWidth={0.7} />
            <text x={2} y={y(q) + 3} className="fill-fd-muted-foreground" fontSize={8}>{q}%</text>
          </g>
        ))}
        <polyline points={points.map((q, i) => `${x(i)},${y(q)}`).join(' ')} fill="none" className="stroke-fd-primary" strokeWidth={2} />
        {releases.map((r, i) =>
          r.let ? (
            <circle key={i} cx={x(i + 1)} cy={y(r.quality)} r={3} className="fill-fd-primary" />
          ) : (
            <text key={i} x={x(i + 1)} y={y(r.quality) + 4} textAnchor="middle" fontSize={12} className="fill-fd-foreground">✕</text>
          ),
        )}
      </svg>
      <p className="m-0 text-xs text-fd-muted-foreground">Line: how good the assistant really is. ✕: this release was stopped.</p>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2">
        <strong className="tabular-nums">
          {end.toFixed(1)}% at the end of the year{lost > 0 ? `, ${lost.toFixed(1)} points lost.` : '.'}
        </strong>{' '}
        {stopped.length} of 12 releases stopped
        {goodStopped > 0 ? `, ${goodStopped} of them had themselves made it better.` : '.'}
      </p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">Invented numbers. The gate does not see the real quality, only an exam with a little good or bad luck.</p>
    </figure>
  );
}
