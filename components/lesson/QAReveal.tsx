'use client';

import { useState } from 'react';
import type { QAData, QAQuestion } from '@/lib/qa-schema';

const TIER_LABEL: Record<QAQuestion['tier'], string> = {
  must: 'Must know',
  often: 'Often asked',
  senior: 'Senior level',
};

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function formatDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

function host(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

const linkClass =
  'underline underline-offset-2 hover:text-fd-foreground focus-visible:outline-2 focus-visible:outline-fd-ring';

function Item({ q }: { q: QAQuestion }) {
  const [open, setOpen] = useState(false);
  const panelId = `qa-${q.id}`;
  return (
    <li className="rounded-lg border border-fd-border bg-fd-card">
      <h3 className="m-0 text-base font-medium">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((v) => !v)}
          className="flex w-full flex-col items-start gap-1.5 rounded-lg px-4 py-3 text-left focus-visible:outline-2 focus-visible:outline-fd-ring"
        >
          <span
            className={
              q.tier === 'must'
                ? 'rounded-full border border-fd-primary px-2 py-0.5 text-xs text-fd-primary'
                : 'rounded-full border border-fd-border px-2 py-0.5 text-xs text-fd-muted-foreground'
            }
          >
            {TIER_LABEL[q.tier]}
          </span>
          <span className="sr-only">: </span>
          <span>{q.question}</span>
        </button>
      </h3>
      <div id={panelId} hidden={!open} className="space-y-3 border-t border-fd-border px-4 py-3 text-sm">
        {open ? (
          <>
          <p className="text-fd-muted-foreground">Tests: {q.tests}</p>
          {q.answer.split(/\n\s*\n/).map((para, i) => (
            <p key={i}>{para}</p>
          ))}
          {q.followUps.length > 0 ? (
            <div>
              <p className="font-medium">Follow-up questions</p>
              <ul className="list-disc pl-5">
                {q.followUps.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </div>
          ) : null}
          {q.mistakes.length > 0 ? (
            <div>
              <p className="font-medium">Common mistakes</p>
              <ul className="list-disc pl-5">
                {q.mistakes.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </div>
          ) : null}
          {q.reported.length > 0 ? (
            <p>
              <span className="font-medium">Reported at: </span>
              {q.reported.map((r, i) => (
                <span key={`${r.company}-${r.year}`}>
                  {i > 0 ? ', ' : ''}
                  <a href={r.source} target="_blank" rel="noopener noreferrer" className={linkClass}>
                    {r.company} {r.year}
                  </a>
                </span>
              ))}
            </p>
          ) : null}
          {q.sources.length > 0 ? (
            <p className="text-fd-muted-foreground">
              <span className="font-medium">Sources: </span>
              {q.sources.map((s, i) => (
                <span key={s}>
                  {i > 0 ? ', ' : ''}
                  <a href={s} target="_blank" rel="noopener noreferrer" className={linkClass}>
                    {host(s)}
                  </a>
                </span>
              ))}
            </p>
          ) : null}
          </>
        ) : null}
      </div>
    </li>
  );
}

export function QAReveal({ data }: { data: QAData }) {
  return (
    <div className="not-prose my-6 max-w-3xl">
      {/* The lesson's own "## Interview questions" heading sits above this, so it adds none. */}
      <p className="mb-4 mt-0 text-sm text-fd-muted-foreground">
        {data.researched ? `Q&A last researched ${formatDate(data.researched)}. ` : ''}Try answering before you open each one.
      </p>
      <ul className="m-0 list-none space-y-3 p-0">
        {data.questions.map((q) => (
          <Item key={q.id} q={q} />
        ))}
      </ul>
    </div>
  );
}
