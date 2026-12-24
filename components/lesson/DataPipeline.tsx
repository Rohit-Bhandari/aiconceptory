'use client';

import { useState } from 'react';

const BLUE = '#2563eb';

export interface PipelineStep {
  name: string;
  does: string;
  removes: string;
  risk: string;
  /** Trillions of tokens left after this step, where the FineWeb paper reports it. */
  left?: number;
}

/** The FineWeb recipe (arXiv 2406.17557), in order. */
export const STEPS: PipelineStep[] = [
  { name: 'Block bad sites', does: 'Drops whole websites that are on a blocklist, before any text is read.', removes: 'Adult, malware and spam sites.', risk: 'A list can wrongly include health or support sites.' },
  { name: 'Extract the text', does: 'Takes the main text out of the HTML page.', removes: 'Menus, cookie banners, scripts and footers.', risk: 'Tables, code and formulas are easily lost.' },
  { name: 'Detect the language', does: 'A small classifier guesses the language. FineWeb keeps pages scored at least 0.65 for English.', removes: 'Pages in other languages.', risk: 'Dialects, mixed-language pages and very short texts are often misjudged.' },
  { name: 'Apply quality rules', does: 'Simple rules look at length, repetition and whether the page reads like sentences.', removes: 'Keyword lists, broken text and near-empty pages.', risk: 'Poems, code and lists of facts can look like junk.', left: 36 },
  { name: 'Remove near-copies', does: 'Finds pages that share most of their wording and keeps one of them.', removes: 'Mirrors, templates and reposts.', risk: 'Going too far keeps the worst pages, as the FineWeb team found.', left: 20 },
  { name: 'Final filters', does: 'Extra rules chosen by training test models, then email and public IP addresses are masked.', removes: 'Leftover junk and some personal data.', risk: 'Names and addresses in plain text still get through.', left: 15 },
  { name: 'Keep only educational pages', does: 'An optional last step: a classifier scores how educational each page is. The result is FineWeb-Edu.', removes: 'More than 90% of what was left.', risk: 'The model sees less everyday language and fewer topics.', left: 1.3 },
];

const AMOUNTS = STEPS.filter((s) => s.left !== undefined);

export function DataPipeline() {
  const [i, setI] = useState(0);
  const s = STEPS[i];
  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="m-0 text-sm">Pick a step of the FineWeb recipe to see what it does, and what it can get wrong.</p>
      <div className="mt-3 flex flex-wrap gap-1 text-sm" role="group" aria-label="Pipeline step">
        {STEPS.map((x, k) => (
          <button
            key={x.name}
            type="button"
            aria-pressed={k === i}
            onClick={() => setI(k)}
            className="rounded border border-fd-border px-2.5 py-1 hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold"
          >
            {k + 1}. {x.name}
          </button>
        ))}
      </div>
      <dl className="m-0 mt-4 space-y-2 text-sm" data-testid="step">
        <div>
          <dt className="font-semibold">What it does</dt>
          <dd className="m-0">{s.does}</dd>
        </div>
        <div>
          <dt className="font-semibold">What it removes</dt>
          <dd className="m-0">{s.removes}</dd>
        </div>
        <div>
          <dt className="font-semibold">What can go wrong</dt>
          <dd className="m-0">{s.risk}</dd>
        </div>
      </dl>
      <div className="mt-4 border-t border-fd-border pt-3 text-sm">
        <p className="m-0 font-semibold">Text left, in trillions of tokens</p>
        <ul className="m-0 mt-2 list-none space-y-2 p-0">
          {AMOUNTS.map((a) => (
            <li key={a.name}>
              <div className="flex justify-between gap-3">
                <span className={a === s ? 'font-semibold' : ''}>After step {STEPS.indexOf(a) + 1}</span>
                <span className="tabular-nums">{a.left} trillion</span>
              </div>
              <div className="mt-0.5 h-3 rounded-sm bg-fd-muted">
                <div className="h-3 rounded-sm" style={{ width: `${(100 * a.left!) / AMOUNTS[0].left!}%`, background: BLUE, opacity: a === s ? 1 : 0.55 }} />
              </div>
            </li>
          ))}
        </ul>
        <p className="m-0 mt-2 text-xs text-fd-muted-foreground">Rounded figures from the FineWeb paper (2024), which covers 96 Common Crawl snapshots. The paper gives no token counts for steps 1 to 3.</p>
      </div>
    </figure>
  );
}
