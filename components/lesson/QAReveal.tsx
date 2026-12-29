'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { QAData, QAQuestion } from '@/lib/qa-schema';

export const TIER_LABEL: Record<QAQuestion['tier'], string> = {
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

/** Inline formatting inside a line: **bold**, *italic* and `code`. Everything else stays plain text. */
function Inline({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*|(?<![\w*])\*[^\s*](?:[^*]*[^\s*])?\*(?![\w*]))/g);
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith('**') && part.endsWith('**') && part.length > 4) return <strong key={i}>{part.slice(2, -2)}</strong>;
        if (part.startsWith('`') && part.endsWith('`') && part.length > 2)
          return (
            <code key={i} className="rounded bg-fd-muted px-1 py-0.5 text-[0.85em]">
              {part.slice(1, -1)}
            </code>
          );
        if (/^\*[^*]+\*$/.test(part) && i % 2 === 1) return <em key={i}>{part.slice(1, -1)}</em>;
        return part;
      })}
    </>
  );
}

const cells = (row: string) => row.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());

function AnswerTable({ lines }: { lines: string[] }) {
  const [head, , ...body] = lines.map(cells);
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left">
        <thead>
          <tr>
            {head.map((c, i) => (
              <th key={i} scope="col" className="border border-fd-border bg-fd-muted px-2 py-1 align-top font-medium">
                <Inline text={c} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {body.map((row, r) => (
            <tr key={r}>
              {row.map((c, i) => (
                <td key={i} className="border border-fd-border px-2 py-1 align-top">
                  <Inline text={c} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** One line of a run; `sub` and `after` hold the indented lines under a list item. */
type ListLine = { text: string; sub: string[]; after: string[] };

/**
 * Answers are plain text: blank lines separate paragraphs, lines starting with "- " form a bullet
 * list, lines starting with "1. ", "2. " … form a numbered list, indented lines under a list item
 * belong to that item ("  - " gives bullets inside it), ```fenced``` blocks are shown as
 * code, lines starting with "|" form a table, and **bold**, *italic* and `code` work inside a line.
 */
export function AnswerBody({ text }: { text: string }) {
  const out: ReactNode[] = [];
  text.split(/(```[a-z]*\n[\s\S]*?```)/g).forEach((part, i) => {
    const fence = part.match(/^```[a-z]*\n([\s\S]*?)\n?```$/);
    if (fence) {
      out.push(
        <pre key={`code-${i}`} className="overflow-x-auto rounded-md border border-fd-border bg-fd-muted p-3 text-xs">
          <code>{fence[1]}</code>
        </pre>,
      );
      return;
    }
    part
      .split(/\n\s*\n/)
      .filter((block) => block.trim())
      .forEach((block, j) => {
        // Group consecutive lines into runs of plain text, bullets ("- ") and numbered steps ("1. "),
        // keeping their order.
        const rows = block.trim().split('\n');
        if (rows.length > 2 && rows.every((l) => l.startsWith('|')) && /^\|[-:| ]+\|$/.test(rows[1])) {
          out.push(<AnswerTable key={`${i}-${j}-table`} lines={rows} />);
          return;
        }
        const runs: { kind: 'p' | 'ul' | 'ol'; start: number; lines: ListLine[] }[] = [];
        for (const line of block.trim().split('\n')) {
          const open = runs[runs.length - 1];
          if (/^\s+\S/.test(line) && open && open.kind !== 'p') {
            const item = open.lines[open.lines.length - 1];
            const inner = line.trim();
            if (inner.startsWith('- ')) item.sub.push(inner.slice(2));
            else item.after.push(inner);
            continue;
          }
          const num = line.match(/^(\d+)\. (.*)$/);
          const kind = line.startsWith('- ') ? 'ul' : num ? 'ol' : 'p';
          const body = kind === 'ul' ? line.slice(2) : num ? num[2] : line;
          const entry: ListLine = { text: body, sub: [], after: [] };
          if (open && open.kind === kind) open.lines.push(entry);
          else runs.push({ kind, start: num ? Number(num[1]) : 1, lines: [entry] });
        }
        runs.forEach((run, k) =>
          out.push(
            run.kind !== 'p' ? (
              (() => {
                const items = run.lines.map((l, n) => (
                  <li key={n}>
                    <Inline text={l.text} />
                    {l.sub.length > 0 ? (
                      <ul className="mt-1 list-disc space-y-1 pl-5">
                        {l.sub.map((s, m) => (
                          <li key={m}>
                            <Inline text={s} />
                          </li>
                        ))}
                      </ul>
                    ) : null}
                    {l.after.length > 0 ? (
                      <p className="mt-1">
                        <Inline text={l.after.join(' ')} />
                      </p>
                    ) : null}
                  </li>
                ));
                return run.kind === 'ul' ? (
                  <ul key={`${i}-${j}-${k}`} className="list-disc space-y-1 pl-5">
                    {items}
                  </ul>
                ) : (
                  <ol key={`${i}-${j}-${k}`} start={run.start} className="list-decimal space-y-1 pl-5">
                    {items}
                  </ol>
                );
              })()
            ) : (
              <p key={`${i}-${j}-${k}`}>
                <Inline text={run.lines.map((l) => l.text).join(' ')} />
              </p>
            ),
          ),
        );
      });
  });
  return <>{out}</>;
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

/** What stands behind a question: the answer, follow-ups, mistakes, reports and sources. */
export function QADetails({ q }: { q: QAQuestion }) {
  return (
    <>
    <p className="text-fd-muted-foreground">Tests: {q.tests}</p>
    <AnswerBody text={q.answer} />
    {q.followUps.length > 0 ? (
      <div>
        <p className="font-medium">Follow-up questions</p>
        <ul className="list-disc pl-5">
          {q.followUps.map((f) => (
            <li key={f}><Inline text={f} /></li>
          ))}
        </ul>
      </div>
    ) : null}
    {q.mistakes.length > 0 ? (
      <div>
        <p className="font-medium">Common mistakes</p>
        <ul className="list-disc pl-5">
          {q.mistakes.map((m) => (
            <li key={m}><Inline text={m} /></li>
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
  );
}

function Item({ q }: { q: QAQuestion }) {
  const [open, setOpen] = useState(false);
  const item = useRef<HTMLLIElement>(null);
  const panelId = `qa-${q.id}`;
  // Search results link to #q-<id>: open that question.
  useEffect(() => {
    const look = () => {
      if (decodeURIComponent(window.location.hash) !== `#q-${q.id}`) return;
      setOpen(true);
      item.current?.scrollIntoView({ block: 'start' });
    };
    look();
    window.addEventListener('hashchange', look);
    return () => window.removeEventListener('hashchange', look);
  }, [q.id]);
  return (
    <li ref={item} id={`q-${q.id}`} className="scroll-mt-28 rounded-lg border border-fd-border bg-fd-card">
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
          <QADetails q={q} />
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
