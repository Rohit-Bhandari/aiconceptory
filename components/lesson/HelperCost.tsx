'use client';

import { useState } from 'react';
import { WINDOW, compare } from '@/lib/helpercost';

const button = 'rounded border border-fd-border px-2 py-0.5 text-xs hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold';
const SOURCES = [
  { v: 3, name: '3' },
  { v: 12, name: '12' },
  { v: 40, name: '40' },
];
const BACKGROUND = [
  { v: 0, name: 'None' },
  { v: 200, name: '20,000 tokens' },
];
const REPORT = [
  { v: 5, name: 'Short: 500' },
  { v: 50, name: 'Long: 5,000' },
];
const tokens = (n: number) => n.toLocaleString('en-US');

function Choice({ label, options, value, set }: { label: string; options: { v: number; name: string }[]; value: number; set: (v: number) => void }) {
  return (
    <div className="mt-2 flex flex-wrap items-center gap-1" role="group" aria-label={label}>
      <span className="mr-1 text-xs text-fd-muted-foreground">{label}:</span>
      {options.map((o) => (
        <button key={o.v} type="button" className={button} aria-pressed={o.v === value} onClick={() => set(o.v)}>
          {o.name}
        </button>
      ))}
    </div>
  );
}

export function HelperCost() {
  const [sources, setSources] = useState(12);
  const [background, setBackground] = useState(0);
  const [report, setReport] = useState(5);
  const { alone, helpers } = compare(sources, background, report);
  const ratio = helpers.price / alone.price;
  const verdict =
    !alone.fits && !helpers.fits
      ? 'Neither works. The long reports fill the main agent again.'
      : !alone.fits
        ? 'One agent is too full. Helpers can do it.'
        : ratio > 1.15
          ? `One agent can do it. Helpers cost ${ratio.toFixed(1)} times as much, but the main agent stays emptier.`
          : 'Both cost about the same. Helpers are faster, and the main agent stays almost empty.';

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0 font-medium">Read it yourself, or send one helper per source?</p>
      <Choice label="Sources" options={SOURCES} value={sources} set={setSources} />
      <Choice label="Background everyone needs" options={BACKGROUND} value={background} set={setBackground} />
      <Choice label="Report of a helper" options={REPORT} value={report} set={setReport} />
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {[
          { name: 'One agent', r: alone },
          { name: 'Main agent with helpers', r: helpers },
        ].map(({ name, r }) => (
          <div key={name}>
            <p className="m-0 font-medium">{name}</p>
            <div className="mt-2 h-3 overflow-hidden rounded bg-fd-muted" aria-hidden>
              <div className={`h-full ${r.fits ? 'bg-fd-foreground/60' : 'bg-red-600 dark:bg-red-400'}`} style={{ width: `${Math.min(100, (r.context / WINDOW) * 100)}%` }} />
            </div>
            <dl className="m-0 mt-2 grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 text-xs">
              <dt className="text-fd-muted-foreground">In its head at the end</dt>
              <dd className="m-0 text-right tabular-nums">
                {tokens(r.context * 100)}
                {!r.fits && ' (too full)'}
              </dd>
              <dt className="text-fd-muted-foreground">Price, all agents</dt>
              <dd className="m-0 text-right tabular-nums">{tokens(r.price * 10)}</dd>
              <dt className="text-fd-muted-foreground">Rounds of waiting</dt>
              <dd className="m-0 text-right tabular-nums">{r.rounds}</dd>
            </dl>
          </div>
        ))}
      </div>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">Price in tokens at full price. The bar is a window of 200,000 tokens, of which 20,000 stay free for the answer.</p>
      <div role="status" data-testid="helper-cost" className="mt-3 rounded bg-fd-muted p-3 font-medium">
        {verdict}
      </div>
    </figure>
  );
}
